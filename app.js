/* ======================================================================
   НАСТРОЙКИ ИВЕНТА И ИНТЕГРАЦИИ С БАНКОМ DELTAMINE
   ====================================================================== */
const EVENT_CONFIG = {
  serverIp: "MC.DELTA-MINE.FUN",
  mcVersion: "Minecraft Java 1.20.4 – 1.21.x",
  organizerDiscord: "9mice_viperr",
  deltaBankUrl: "https://delta-mine.fun",
  bankRecipient: "viperr",
  bankTransferCode: "11105",
  paymentNote: "Оплачивать АРы нужно одним переводом на точную сумму на счёт viperr (код перевода: 11105).",
  verifyApiUrl: "/api"
};

const ZONES = {
  MAIN_HALL: { key: "MAIN_HALL", short: "ЗАЛ", title: "ОБЫЧНЫЙ ЗАЛ (ТАНЦПОЛ)", floor: "1 ЯРУС · ПЕРЕД СЦЕНОЙ", priceNum: 16, priceText: "16 АР", color: "#38bdf8" },
  SIDE_LEFT: { key: "SIDE_LEFT", short: "БОКОВОЙ", title: "ЛЕВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СЛЕВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  SIDE_RIGHT: { key: "SIDE_RIGHT", short: "БОКОВОЙ", title: "ПРАВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СПРАВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  VIP: { key: "VIP", short: "VIP", title: "VIP ЛОЖА", floor: "2 ЯРУС · ПО ЦЕНТРУ", priceNum: 32, priceText: "32 АР", color: "#f59e0b" }
};

const MERCH_CATALOG = {
  MERCH_HEAD_KAI: { key: "MERCH_HEAD_KAI", title: "Голова Kai Angel", priceNum: 10, priceText: "10 АР", desc: "Коллекционная голова Kai Angel", color: "#38bdf8" },
  MERCH_HEAD_9MICE: { key: "MERCH_HEAD_9MICE", title: "Голова 9mice", priceNum: 10, priceText: "10 АР", desc: "Коллекционная голова 9mice", color: "#e11d48" },
  MERCH_SHIELD_RR: { key: "MERCH_SHIELD_RR", title: "Щит с узором RR", priceNum: 10, priceText: "10 АР", desc: "Кастомный щит с эмблемой RR", color: "#e4e4e7" },
  MERCH_SIGN: { key: "MERCH_SIGN", title: "Роспись", priceNum: 8, priceText: "8 АР", desc: "Именная роспись (укажи пожелание)", color: "#f59e0b" },
  MERCH_VINYL: { key: "MERCH_VINYL", title: "Пластинка с треком Viperr", priceNum: 10, priceText: "10 АР", desc: "Пластинка с любым треком Kai Angel / 9mice", color: "#38bdf8" }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hydrateEventConfigUI() {
  document.getElementById('hudServerIp').textContent = EVENT_CONFIG.serverIp;
  document.getElementById('bankNickVal').textContent = EVENT_CONFIG.bankRecipient;
  document.getElementById('bankCodeVal').textContent = EVENT_CONFIG.bankTransferCode;

  document.getElementById('modalBankTarget').textContent = EVENT_CONFIG.bankRecipient;
  document.getElementById('modalBankCode').textContent = EVENT_CONFIG.bankTransferCode;
  document.getElementById('openDeltaBankBtn').href = EVENT_CONFIG.deltaBankUrl;

  document.getElementById('merchBankTarget').textContent = EVENT_CONFIG.bankRecipient;
  document.getElementById('merchBankCode').textContent = EVENT_CONFIG.bankTransferCode;
  document.getElementById('openMerchDeltaBankBtn').href = EVENT_CONFIG.deltaBankUrl;

  document.getElementById('eventIpVal').textContent = EVENT_CONFIG.serverIp;
  document.getElementById('eventVersionVal').textContent = EVENT_CONFIG.mcVersion;
  document.getElementById('eventSupportVal').textContent = EVENT_CONFIG.organizerDiscord;
  document.getElementById('eventPayRuleVal').textContent = EVENT_CONFIG.paymentNote;
}
hydrateEventConfigUI();

/* ======================================================================
   ТЕМЫ САЙТА (В Т.Ч. НГ ТЕМА СО СНЕГОМ), СТИЛЬ PNG-БИЛЕТА И НАСТРОЙКИ
   ====================================================================== */
const settingsModal = document.getElementById('settingsModal');
const snowCanvas = document.getElementById('snowCanvas');
const snowCtx = snowCanvas.getContext('2d');
let snowRaf = null;
let snowflakes = [];
let currentSiteTheme = localStorage.getItem('viperr_site_theme') || 'crimson';
let currentTicketStyle = localStorage.getItem('viperr_ticket_style') || 'black';

function getThemeEyeHex(theme) {
  return (theme === 'diamond' || theme === 'newyear') ? 0x38bdf8 : 0xff1a40;
}

function getThemeEyeCss(theme) {
  return (theme === 'diamond' || theme === 'newyear') ? '#38bdf8' : '#e11d48';
}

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

let update3DTheme = () => {};

function applySiteTheme(theme) {
  currentSiteTheme = theme;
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
  update3DTheme(theme);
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

document.getElementById('openSettingsBtn').addEventListener('click', () => settingsModal.classList.add('open'));
document.getElementById('closeSettingsBtn').addEventListener('click', () => settingsModal.classList.remove('open'));
settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) settingsModal.classList.remove('open'); });

applySiteTheme(currentSiteTheme);
applyTicketStyle(currentTicketStyle);

/* ======================================================================
   БЕЗОПАСНЫЙ GPU-КУРСОР, БЛИК НА КАРТОЧКАХ И УСИЛЕННЫЕ ИСКРЫ ПРИ КЛИКЕ
   ====================================================================== */
const cursor = document.getElementById('cursor');
const cursorRing = document.getElementById('cursorRing');
const heroEmblem = document.getElementById('heroEmblem');
const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
let heroMouseNormX = 0, heroMouseNormY = 0;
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
    heroMouseNormX = (mouseX / Math.max(1, window.innerWidth) - 0.5) * 2;
    heroMouseNormY = (mouseY / Math.max(1, window.innerHeight) - 0.5) * 2;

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
  if (!isDesktopPointer || !cursor || !cursorRing || !el) return;
  el.addEventListener('mouseenter', () => { cursor.classList.add('hovering'); cursorRing.classList.add('hovering'); });
  el.addEventListener('mouseleave', () => { cursor.classList.remove('hovering'); cursorRing.classList.remove('hovering'); });
}
document.querySelectorAll('a, button, input, .arena-card, .hero-emblem-card').forEach(bindCursorHover);

document.querySelectorAll('.arena-card, .terminal-wrap').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
});

// Яркие хромированные/неоновые искры + ударная волна-кольцо (включены всегда)
document.addEventListener('click', (e) => {
  if (e.detail === 0 && e.clientX === 0 && e.clientY === 0) return;
  const cx = e.clientX;
  const cy = e.clientY;

  const wave = document.createElement('div');
  wave.className = 'click-shockwave';
  wave.style.setProperty('--sx', cx + 'px');
  wave.style.setProperty('--sy', cy + 'px');
  document.body.appendChild(wave);
  setTimeout(() => wave.remove(), 440);

  const count = 14;
  for (let i = 0; i < count; i++) {
    const sp = document.createElement('div');
    sp.className = i % 2 === 0 ? 'click-spark' : 'click-spark neon';
    const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.34;
    const dist = 42 + Math.random() * 64;
    const len = 12 + Math.random() * 14;
    const dur = 0.42 + Math.random() * 0.18;
    const deg = (ang * 180) / Math.PI;

    sp.style.setProperty('--sx', cx + 'px');
    sp.style.setProperty('--sy', cy + 'px');
    sp.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
    sp.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
    sp.style.setProperty('--ang', deg.toFixed(1) + 'deg');
    sp.style.setProperty('--slen', len.toFixed(1) + 'px');
    sp.style.setProperty('--sdur', dur.toFixed(2) + 's');
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 620);
  }
});

/* ======================================================================
   3D-СЦЕНА (THREE.JS r149): ЗМЕИ (HERO, FOOTER) + АНГЕЛЫ "SHH" (СЦЕНА)
   ====================================================================== */
let triggerHero3DSurge = () => {};

(function initViper3DSystem() {
  if (typeof THREE === 'undefined') return;

  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (!gl) return;
  } catch {
    return;
  }

  function createStudioEnvTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');

    const base = ctx.createLinearGradient(0, 0, 0, 256);
    base.addColorStop(0.0, '#181820');
    base.addColorStop(0.45, '#050508');
    base.addColorStop(0.55, '#0a0a10');
    base.addColorStop(1.0, '#020204');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 256);

    const addBand = (x, y, w, h, cEdge, cMid) => {
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, cEdge);
      g.addColorStop(0.5, cMid);
      g.addColorStop(1, cEdge);
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    };

    addBand(24, 12, 200, 46, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.98)');
    addBand(268, 10, 215, 40, 'rgba(255,255,255,0)', 'rgba(244,244,250,0.94)');
    addBand(0, 106, 512, 18, 'rgba(255,255,255,0)', 'rgba(232,232,242,0.88)');
    addBand(30, 148, 170, 14, 'rgba(255,255,255,0)', 'rgba(185,195,215,0.62)');
    addBand(310, 150, 180, 14, 'rgba(255,255,255,0)', 'rgba(215,222,240,0.68)');
    addBand(90, 208, 330, 24, 'rgba(255,255,255,0)', 'rgba(128,134,156,0.48)');

    const v1 = ctx.createLinearGradient(64, 0, 124, 0);
    v1.addColorStop(0, 'rgba(255,255,255,0)');
    v1.addColorStop(0.5, 'rgba(255,255,255,0.82)');
    v1.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = v1;
    ctx.fillRect(64, 30, 60, 175);

    const v2 = ctx.createLinearGradient(356, 0, 420, 0);
    v2.addColorStop(0, 'rgba(255,255,255,0)');
    v2.addColorStop(0.5, 'rgba(240,245,255,0.78)');
    v2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = v2;
    ctx.fillRect(356, 26, 64, 180);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  // Процедурные ромбовидные чешуйки гадюки (albedo + bump), чтобы змеи выглядели как змеи, а не прутья
  function createViperScaleTextures(variant = 'chrome') {
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = 256;
    colorCanvas.height = bumpCanvas.height = 256;
    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    const isSteel = variant === 'steel';
    cCtx.fillStyle = isSteel ? '#181820' : '#4a4a56';
    cCtx.fillRect(0, 0, 256, 256);
    bCtx.fillStyle = '#181818';
    bCtx.fillRect(0, 0, 256, 256);

    const rows = 14;
    const cols = 10;
    const dx = 256 / rows;
    const dy = 256 / cols;

    for (let r = -1; r <= rows; r++) {
      for (let col = -1; col <= cols; col++) {
        const cx = r * dx + (col % 2 === 0 ? 0 : dx * 0.5);
        const cy = col * dy;

        // Ромбовидная чешуйка
        const drawDiamond = (ctx, pad) => {
          ctx.beginPath();
          ctx.moveTo(cx + dx * (0.58 - pad), cy);
          ctx.lineTo(cx, cy + dy * (0.54 - pad));
          ctx.lineTo(cx - dx * (0.50 - pad), cy);
          ctx.lineTo(cx, cy - dy * (0.54 - pad));
          ctx.closePath();
        };

        // Позиция относительно спины/брюха (v от 0 до 1 по Y)
        const vNorm = ((cy % 256) + 256) % 256 / 256;
        const isBelly = vNorm > 0.36 && vNorm < 0.64;

        const gCol = cCtx.createLinearGradient(cx - dx * 0.4, cy, cx + dx * 0.4, cy);
        if (isBelly) {
          gCol.addColorStop(0, isSteel ? '#626270' : '#d4d4de');
          gCol.addColorStop(1, isSteel ? '#9090a2' : '#ffffff');
        } else {
          const darkPatch = (r + Math.floor(col / 2)) % 3 === 0;
          gCol.addColorStop(0, isSteel ? '#252530' : (darkPatch ? '#6e6e7d' : '#b8b8c8'));
          gCol.addColorStop(1, isSteel ? (darkPatch ? '#4a4a58' : '#7f7f92') : '#f6f6fc');
        }
        cCtx.fillStyle = gCol;
        drawDiamond(cCtx, 0.06);
        cCtx.fill();

        const gBump = bCtx.createLinearGradient(cx - dx * 0.4, cy, cx + dx * 0.4, cy);
        gBump.addColorStop(0, '#555555');
        gBump.addColorStop(0.7, '#d8d8d8');
        gBump.addColorStop(1, '#ffffff');
        bCtx.fillStyle = gBump;
        drawDiamond(bCtx, 0.08);
        bCtx.fill();
      }
    }

    const colorTex = new THREE.CanvasTexture(colorCanvas);
    colorTex.wrapS = colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(14, 2);
    colorTex.encoding = THREE.sRGBEncoding;

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(14, 2);

    return { colorTex, bumpTex };
  }

  const sharedEnvTexture = createStudioEnvTexture();
  const scaleTexturesChrome = createViperScaleTextures('chrome');
  const scaleTexturesSteel = createViperScaleTextures('steel');
  const eyeMaterialRegistry = [];
  const accentLightRegistry = [];

  function createSnakeSkinMaterial(variant = 'chrome') {
    const tex = variant === 'steel' ? scaleTexturesSteel : scaleTexturesChrome;
    return new THREE.MeshStandardMaterial({
      color: variant === 'steel' ? 0xb4b4c4 : 0xffffff,
      map: tex.colorTex,
      bumpMap: tex.bumpTex,
      bumpScale: 0.028,
      metalness: 0.90,
      roughness: 0.18,
      envMapIntensity: 1.65
    });
  }

  function createChromeMaterial(variant = 'chrome') {
    if (variant === 'steel') {
      return new THREE.MeshStandardMaterial({
        color: 0x525260,
        metalness: 0.92,
        roughness: 0.16,
        envMapIntensity: 1.6
      });
    }
    return new THREE.MeshStandardMaterial({
      color: 0xe9e9f2,
      metalness: 0.93,
      roughness: 0.14,
      envMapIntensity: 1.65
    });
  }

  function createEyeMaterial() {
    const eyeHex = getThemeEyeHex(currentSiteTheme);
    const mat = new THREE.MeshStandardMaterial({
      color: eyeHex,
      emissive: eyeHex,
      emissiveIntensity: 2.9,
      roughness: 0.08,
      metalness: 0.12
    });
    eyeMaterialRegistry.push(mat);
    return mat;
  }

  update3DTheme = (theme) => {
    const hex = getThemeEyeHex(theme);
    for (const mat of eyeMaterialRegistry) {
      mat.color.setHex(hex);
      mat.emissive.setHex(hex);
    }
    for (const light of accentLightRegistry) {
      light.color.setHex(hex);
    }
  };

  // Плавная стройная геометрия змеи с капюшоном гадюки и длинным сужением к хвосту (Parallel Transport Frame)
  function buildViperBodyGeometry(curve, opts = {}) {
    const tubularSegments = opts.tubularSegments || 120;
    const radialSegments = opts.radialSegments || 20;
    const maxRadius = opts.maxRadius || 0.105;
    const initialDorsal = (opts.initialDorsal || new THREE.Vector3(0, 1, 0)).clone().normalize();

    const points = [];
    const tangents = [];
    const normals = [];
    const binormals = [];

    for (let i = 0; i <= tubularSegments; i++) {
      const u = i / tubularSegments;
      points.push(curve.getPointAt(u));
      tangents.push(curve.getTangentAt(u).normalize());
    }

    let n0 = initialDorsal.clone().addScaledVector(tangents[0], -initialDorsal.dot(tangents[0]));
    if (n0.lengthSq() < 1e-6) {
      const fallback = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
      n0 = fallback.addScaledVector(tangents[0], -fallback.dot(tangents[0]));
    }
    n0.normalize();
    normals.push(n0);
    binormals.push(new THREE.Vector3().crossVectors(tangents[0], n0).normalize());

    const qStep = new THREE.Quaternion();
    for (let i = 1; i <= tubularSegments; i++) {
      qStep.setFromUnitVectors(tangents[i - 1], tangents[i]);
      const n = normals[i - 1].clone().applyQuaternion(qStep);
      n.addScaledVector(tangents[i], -n.dot(tangents[i])).normalize();
      const b = new THREE.Vector3().crossVectors(tangents[i], n).normalize();
      normals.push(n);
      binormals.push(b);
    }

    const cols = radialSegments + 1;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= tubularSegments; i++) {
      const u = i / tubularSegments;
      const p = points[i];
      const N = normals[i];
      const B = binormals[i];

      // Тонкая шея у основания черепа -> выраженный капюшон -> грациозное сужение к кончику хвоста
      const neckPinch = 0.72 + 0.28 * Math.sin(Math.min(u / 0.12, 1) * Math.PI * 0.5);
      const hoodFlare = 1.0 + 0.26 * Math.exp(-Math.pow((u - 0.13) / 0.08, 2));
      const tailT = Math.max(0, (u - 0.24) / 0.76);
      const taper = Math.pow(Math.max(0.01, 1 - tailT), 0.92);
      const baseR = i === tubularSegments ? 0.002 * maxRadius : maxRadius * neckPinch * hoodFlare * taper;

      // Расширение в капюшоне по ширине B
      const hoodLateral = 1.06 + 0.34 * Math.exp(-Math.pow((u - 0.13) / 0.08, 2));

      for (let j = 0; j <= radialSegments; j++) {
        const v = j / radialSegments;
        const theta = v * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        // Аккуратный гладкий спинной хребет без ребристых колец
        const ridge = cosT > 0.25 ? Math.pow(cosT, 6) * 0.20 * (1 - 0.55 * u) : 0;
        const rN = baseR * ((cosT < 0 ? 0.80 : 0.96) + ridge) * cosT;
        const rB = baseR * hoodLateral * sinT;

        positions.push(
          p.x + N.x * rN + B.x * rB,
          p.y + N.y * rN + B.y * rB,
          p.z + N.z * rN + B.z * rB
        );
        uvs.push(u, v);
      }
    }

    for (let i = 0; i < tubularSegments; i++) {
      for (let j = 0; j < radialSegments; j++) {
        const a = i * cols + j;
        const b = (i + 1) * cols + j;
        const c = (i + 1) * cols + (j + 1);
        const d = i * cols + (j + 1);
        indices.push(a, d, b);
        indices.push(d, c, b);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const nAttr = geo.attributes.normal;
    for (let i = 0; i <= tubularSegments; i++) {
      const idx0 = (i * cols) * 3;
      const idxLast = (i * cols + radialSegments) * 3;
      const nx = nAttr.array[idx0] + nAttr.array[idxLast];
      const ny = nAttr.array[idx0 + 1] + nAttr.array[idxLast + 1];
      const nz = nAttr.array[idx0 + 2] + nAttr.array[idxLast + 2];
      const len = Math.hypot(nx, ny, nz) || 1;
      nAttr.array[idx0] = nAttr.array[idxLast] = nx / len;
      nAttr.array[idx0 + 1] = nAttr.array[idxLast + 1] = ny / len;
      nAttr.array[idx0 + 2] = nAttr.array[idxLast + 2] = nz / len;
    }
    nAttr.needsUpdate = true;

    return {
      geometry: geo,
      neckFrame: {
        pos: points[0],
        tangent: tangents[0],
        normal: normals[0],
        binormal: binormals[0]
      }
    };
  }

  function buildUpperSkullGeometry() {
    const steps = 18;
    const rad = 18;
    const cols = rad + 1;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = -0.14 + t * 1.18;

      let halfW;
      if (t < 0.28) {
        halfW = 0.30 + 0.38 * Math.sin((t / 0.28) * Math.PI * 0.5);
      } else {
        const st = (t - 0.28) / 0.72;
        halfW = 0.68 * (1 - Math.pow(st, 1.35)) + 0.08 * (1 - st);
      }
      if (t > 0.94) halfW *= Math.max(0.06, (1 - t) / 0.06);

      const archH = t < 0.34
        ? 0.27 + 0.14 * (t / 0.34)
        : 0.41 * (1 - Math.pow((t - 0.34) / 0.66, 1.15)) + 0.06;

      for (let j = 0; j <= rad; j++) {
        const theta = (j / rad) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        let x = sinT * halfW;
        let y;

        if (cosT >= -0.12) {
          y = Math.max(0, cosT) * archH;
          const browMask = Math.exp(-Math.pow((t - 0.52) / 0.16, 2));
          const sideMask = Math.exp(-Math.pow((Math.abs(sinT) - 0.68) / 0.22, 2));
          y += browMask * sideMask * 0.15;
          if (t > 0.4 && Math.abs(sinT) < 0.3) {
            y -= 0.03 * (1 - Math.abs(sinT) / 0.3);
          }
        } else {
          y = 0.02 + (cosT + 0.12) * 0.05;
          x *= 0.86;
        }

        if (i === 0 || i === steps) {
          const capScale = i === 0 ? 0.52 : 0.04;
          x *= capScale;
          y *= capScale;
        }
        positions.push(x, y, z);
      }
    }

    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < rad; j++) {
        const a = i * cols + j;
        const b = (i + 1) * cols + j;
        const c = (i + 1) * cols + (j + 1);
        const d = i * cols + (j + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function buildLowerJawGeometry() {
    const steps = 14;
    const rad = 14;
    const cols = rad + 1;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = t * 0.92;
      const halfW = t < 0.25
        ? 0.34 + 0.12 * (t / 0.25)
        : 0.46 * (1 - Math.pow((t - 0.25) / 0.75, 1.35)) + 0.05;
      const depth = 0.14 * (1 - 0.55 * t);

      for (let j = 0; j <= rad; j++) {
        const theta = (j / rad) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        let x = sinT * (i === steps ? 0.04 : halfW);
        let y = cosT < 0 ? cosT * depth : cosT * 0.03;
        if (i === 0) { x *= 0.62; y *= 0.62; }
        positions.push(x, y, z);
      }
    }

    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < rad; j++) {
        const a = i * cols + j;
        const b = (i + 1) * cols + j;
        const c = (i + 1) * cols + (j + 1);
        const d = i * cols + (j + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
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
  const sharedFangMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.45,
    roughness: 0.10,
    emissive: 0x27272e
  });
  const sharedTongueMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.25
  });
  const sharedPupilMat = new THREE.MeshBasicMaterial({ color: 0x040406 });

  function buildViperHeadGroup(bodyMat, headScale = 0.36) {
    const headRoot = new THREE.Group();
    const scaled = new THREE.Group();
    scaled.scale.setScalar(headScale);
    headRoot.add(scaled);

    const upperSkull = new THREE.Mesh(sharedUpperSkullGeo, bodyMat);
    scaled.add(upperSkull);

    // Острые надбровные рога-гребни
    [-1, 1].forEach(side => {
      const brow = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.50, 6), bodyMat);
      brow.position.set(side * 0.36, 0.28, 0.38);
      brow.rotation.set(-Math.PI * 0.35, side * 0.26, side * -0.45);
      brow.scale.set(0.62, 1, 0.95);
      scaled.add(brow);
    });

    // Крупные выразительные светящиеся глаза гадюки
    const eyeMat = createEyeMaterial();
    const eyeGeo = new THREE.SphereGeometry(0.105, 14, 12);
    const pupilGeo = new THREE.BoxGeometry(0.025, 0.13, 0.042);

    [-1, 1].forEach(side => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.35, 0.15, 0.55);
      eyeGroup.rotation.set(-0.12, side * 0.34, side * -0.18);

      const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
      eyeMesh.scale.set(0.76, 0.65, 1.42);
      eyeGroup.add(eyeMesh);

      const pupil = new THREE.Mesh(pupilGeo, sharedPupilMat);
      pupil.position.set(side * 0.068, 0, 0.025);
      eyeGroup.add(pupil);

      scaled.add(eyeGroup);
    });

    // Выразительные острые клыки
    const fangGeo = new THREE.ConeGeometry(0.042, 0.29, 10);
    [-1, 1].forEach(side => {
      const fang = new THREE.Mesh(fangGeo, sharedFangMat);
      fang.position.set(side * 0.14, -0.11, 0.75);
      fang.rotation.set(Math.PI + 0.20, 0, side * -0.08);
      scaled.add(fang);
    });

    // Широко приоткрытая челюсть
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.04, 0.04);
    jawPivot.rotation.x = 0.40;
    const lowerJaw = new THREE.Mesh(sharedLowerJawGeo, bodyMat);
    jawPivot.add(lowerJaw);

    const lowerToothGeo = new THREE.ConeGeometry(0.024, 0.13, 8);
    [-1, 1].forEach(side => {
      const lt = new THREE.Mesh(lowerToothGeo, sharedFangMat);
      lt.position.set(side * 0.10, 0.045, 0.72);
      lt.rotation.x = -0.14;
      jawPivot.add(lt);
    });
    scaled.add(jawPivot);

    // Длинный заметный раздвоенный язык
    const tonguePivot = new THREE.Group();
    tonguePivot.position.set(0, -0.04, 0.45);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.72, 6), sharedTongueMat);
    stem.rotation.x = Math.PI * 0.5;
    stem.position.z = 0.36;
    tonguePivot.add(stem);

    [-1, 1].forEach(side => {
      const fork = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.24, 6), sharedTongueMat);
      fork.rotation.x = Math.PI * 0.5;
      fork.rotation.z = side * -0.48;
      fork.position.set(side * 0.048, 0, 0.78);
      tonguePivot.add(fork);
    });
    scaled.add(tonguePivot);

    return { headRoot, jawPivot, tonguePivot, eyeMat };
  }

  function createViperFromCurve(curve, opts = {}) {
    const skinMat = createSnakeSkinMaterial(opts.variant || 'chrome');
    const { geometry, neckFrame } = buildViperBodyGeometry(curve, opts);
    const bodyMesh = new THREE.Mesh(geometry, skinMat);

    const headScale = opts.headScale || 0.36;
    const headRig = buildViperHeadGroup(skinMat, headScale);

    const forward = neckFrame.tangent.clone().negate();
    const basis = new THREE.Matrix4().makeBasis(neckFrame.binormal, neckFrame.normal, forward);
    headRig.headRoot.quaternion.setFromRotationMatrix(basis);
    headRig.headRoot.position.copy(neckFrame.pos);

    const viperGroup = new THREE.Group();
    viperGroup.add(bodyMesh);
    viperGroup.add(headRig.headRoot);

    return {
      group: viperGroup,
      headRoot: headRig.headRoot,
      baseHeadQuat: headRig.headRoot.quaternion.clone(),
      jawPivot: headRig.jawPivot,
      tonguePivot: headRig.tonguePivot,
      eyeMat: headRig.eyeMat,
      phase: opts.phase || 0
    };
  }

  function animateViperFace(viper, elapsed, surge = 0) {
    const p = elapsed + viper.phase;
    viper.jawPivot.rotation.x = 0.36 + Math.sin(p * 2.1) * 0.065 + surge * 0.22;

    const cycle = (p * 0.58) % 1;
    const active = cycle < 0.38 ? Math.sin((cycle / 0.38) * Math.PI) : 0;
    const ext = Math.max(active, surge * 0.9);
    viper.tonguePivot.scale.z = 0.32 + ext * 1.1;
    viper.tonguePivot.rotation.x = ext > 0.15 ? Math.sin(p * 28) * 0.15 : 0;
    viper.tonguePivot.rotation.y = ext > 0.15 ? Math.cos(p * 18) * 0.10 : 0;

    viper.eyeMat.emissiveIntensity = 2.7 + Math.sin(p * 3.0) * 0.45 + surge * 3.4;
  }

  /* --------------------------------------------------------------------
     СКУЛЬПТУРНЫЙ 3D-АНГЕЛ В ПРОФИЛЬ С ЖЕСТОМ "SHH" ДЛЯ СЦЕНЫ
     -------------------------------------------------------------------- */
  function buildShhAngelGroup(side) {
    // side = -1 (левый ангел, смотрит направо к центру), +1 (правый ангел, смотрит налево к центру)
    const root = new THREE.Group();
    const angelMat = createChromeMaterial('chrome');
    const wingFeatherMat = createChromeMaterial('chrome');
    const wingDarkMat = createChromeMaterial('steel');
    const eyeMat = createEyeMaterial();

    // 1. Драпированное платье / силуэт тела (Lathe + складки ткани)
    const robeProfile = [
      new THREE.Vector2(0.36, -0.96),
      new THREE.Vector2(0.30, -0.68),
      new THREE.Vector2(0.22, -0.38),
      new THREE.Vector2(0.145, -0.06),
      new THREE.Vector2(0.125, 0.12),
      new THREE.Vector2(0.175, 0.34),
      new THREE.Vector2(0.135, 0.43),
      new THREE.Vector2(0.068, 0.47),
      new THREE.Vector2(0.058, 0.54)
    ];
    const robeGeo = new THREE.LatheGeometry(robeProfile, 28);
    const rPos = robeGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const x = rPos.getX(i);
      const y = rPos.getY(i);
      const z = rPos.getZ(i);
      const ang = Math.atan2(z, x);
      const hemWeight = Math.max(0, (0.15 - y) / 1.1);
      const pleat = 1 + Math.sin(ang * 9) * 0.08 * hemWeight;
      // Слегка более изящный плоский профиль по бокам
      rPos.setXYZ(i, x * pleat * 0.88, y, z * pleat);
    }
    robeGeo.computeVertexNormals();
    const robeMesh = new THREE.Mesh(robeGeo, angelMat);
    root.add(robeMesh);

    // 2. Голова с классическим профилем (нос, подбородок, волосы, глаза) + нимб
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.67, 0.02);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), angelMat);
    skull.scale.set(0.84, 1.08, 0.96);
    headPivot.add(skull);

    // Выраженный профиль носа и нижней части лица (видно сбоку!)
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 6), angelMat);
    nose.position.set(0, 0.005, 0.145);
    nose.rotation.x = Math.PI * 0.38;
    nose.scale.set(0.65, 1, 0.9);
    headPivot.add(nose);

    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), angelMat);
    chin.position.set(0, -0.105, 0.095);
    chin.scale.set(0.85, 0.8, 1.0);
    headPivot.add(chin);

    // Волосы / готические локоны назад
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.162, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68), wingDarkMat);
    hairCrown.position.set(0, 0.02, -0.025);
    hairCrown.rotation.x = -0.35;
    hairCrown.scale.set(0.88, 1.05, 1.04);
    headPivot.add(hairCrown);

    [-1, 1].forEach(s => {
      const lock = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28, 7), wingDarkMat);
      lock.position.set(s * 0.10, -0.07, -0.06);
      lock.rotation.set(Math.PI + 0.25, 0, s * 0.15);
      headPivot.add(lock);
    });

    // Глаза ангела в цвет темы
    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), eyeMat);
      eye.position.set(s * 0.055, 0.02, 0.13);
      eye.scale.set(1.1, 0.65, 0.8);
      headPivot.add(eye);
    });

    // Наклонённый хромированный нимб
    const haloMesh = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.017, 12, 64), angelMat);
    haloMesh.position.set(0, 0.24, -0.03);
    haloMesh.rotation.x = Math.PI * 0.5 - 0.26;
    headPivot.add(haloMesh);

    root.add(headPivot);

    // 3. Рука с жестом "SHH" (на стороне, обращённой к зрителю, чтобы силуэт был чётко виден)
    const armSide = side < 0 ? -1 : 1;

    const shoulderPos = new THREE.Vector3(armSide * 0.15, 0.37, 0.02);
    const elbowPos = new THREE.Vector3(armSide * 0.19, 0.18, 0.17);
    const wristPos = new THREE.Vector3(armSide * 0.04, 0.45, 0.205);

    const makeLimb = (pA, pB, rA, rB) => {
      const curve = new THREE.LineCurve3(pA, pB);
      const len = pA.distanceTo(pB);
      const geo = new THREE.CylinderGeometry(rB, rA, len, 12);
      const mesh = new THREE.Mesh(geo, angelMat);
      mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(0.5));
      return mesh;
    };

    const shhArmGroup = new THREE.Group();
    shhArmGroup.add(makeLimb(shoulderPos, elbowPos, 0.048, 0.040));
    shhArmGroup.add(makeLimb(elbowPos, wristPos, 0.038, 0.028));

    // Локтевой сустав для плавности
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.039, 10, 10), angelMat);
    elbowJoint.position.copy(elbowPos);
    shhArmGroup.add(elbowJoint);

    // Кисть и палец у губ ("SHH")
    const handGroup = new THREE.Group();
    handGroup.position.copy(wristPos);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), angelMat);
    palm.scale.set(0.8, 1.15, 0.7);
    handGroup.add(palm);

    // Вытянутый вертикально указательный палец прямо перед губами
    const fingerStart = new THREE.Vector3(-armSide * 0.02, 0.02, -0.005);
    const fingerTip = new THREE.Vector3(-armSide * 0.035, 0.165, -0.025);
    handGroup.add(makeLimb(fingerStart, fingerTip, 0.012, 0.007));

    // Сложенные остальные пальцы
    const curledFingers = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), angelMat);
    curledFingers.position.set(armSide * 0.015, 0.035, 0.01);
    curledFingers.scale.set(0.9, 1.1, 0.9);
    handGroup.add(curledFingers);

    shhArmGroup.add(handGroup);
    root.add(shhArmGroup);

    // Вторая рука спокойно опущена вдоль платья
    const offSide = -armSide;
    const shOff = new THREE.Vector3(offSide * 0.15, 0.37, 0.0);
    const elOff = new THREE.Vector3(offSide * 0.21, 0.10, -0.02);
    const wrOff = new THREE.Vector3(offSide * 0.19, -0.18, 0.05);
    root.add(makeLimb(shOff, elOff, 0.046, 0.038));
    root.add(makeLimb(elOff, wrOff, 0.036, 0.026));

    // 4. Пышные многослойные хромированные крылья с перьями
    const featherGeo = new THREE.ConeGeometry(0.065, 1.0, 5);
    featherGeo.translate(0, 0.5, 0);
    featherGeo.scale(1.0, 1.0, 0.22);

    const wingPivots = [];
    [-1, 1].forEach(wSide => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(wSide * 0.09, 0.36, -0.12);

      // Верхний веер длинных маховых перьев
      const primaryCount = 10;
      for (let f = 0; f < primaryCount; f++) {
        const u = f / (primaryCount - 1);
        const fMesh = new THREE.Mesh(featherGeo, f % 3 === 1 ? wingDarkMat : wingFeatherMat);
        const len = 0.62 + Math.sin(u * Math.PI * 0.85) * 0.52;
        fMesh.scale.set(0.95 - u * 0.35, len, 1.0);
        fMesh.position.set(wSide * (0.04 + u * 0.12), u * 0.08, -u * 0.06);
        fMesh.rotation.z = wSide * -(0.32 + u * 1.15);
        fMesh.rotation.x = -0.32 - (1 - u) * 0.25;
        fMesh.rotation.y = wSide * -0.18;
        wingPivot.add(fMesh);
      }

      // Нижний каскад второстепенных перьев
      const secondaryCount = 7;
      for (let f = 0; f < secondaryCount; f++) {
        const u = f / (secondaryCount - 1);
        const fMesh = new THREE.Mesh(featherGeo, wingDarkMat);
        const len = 0.42 + (1 - u) * 0.34;
        fMesh.scale.set(0.85 - u * 0.25, len, 0.9);
        fMesh.position.set(wSide * (0.05 + u * 0.10), -0.05 - u * 0.12, -0.04 - u * 0.03);
        fMesh.rotation.z = wSide * -(1.45 + u * 0.85);
        fMesh.rotation.x = -0.22;
        wingPivot.add(fMesh);
      }

      // Базовый разворот крыльев красиво назад за спину
      wingPivot.rotation.y = wSide * -0.42;
      root.add(wingPivot);
      wingPivots.push({ pivot: wingPivot, wSide });
    });

    // Разворот ангела в 3/4 профиль лицом к центру сцены (левый смотрит вправо, правый — влево)
    root.rotation.y = side < 0 ? 1.12 : -1.12;

    return { root, headPivot, haloMesh, wingPivots, shhArmGroup, phase: side < 0 ? 0 : 1.1 };
  }

  function setupManagedRenderer(canvas, fov, near, far) {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;

    const scene = new THREE.Scene();
    scene.environment = sharedEnvTexture;

    const camera = new THREE.PerspectiveCamera(fov, 1, near, far);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x161620, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(getThemeEyeHex(currentSiteTheme), 1.55);
    rimLight.position.set(-5, 2, -3);
    scene.add(rimLight);
    accentLightRegistry.push(rimLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.9);
    fillLight.position.set(-4, -3, 5);
    scene.add(fillLight);

    return { renderer, scene, camera, rimLight };
  }

  function registerVisibilityLoop(targetEl, onResize, onTick) {
    let rafId = null;
    let isVisible = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const syncSize = () => onResize();

    const loop = (now) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      onTick(elapsed, dt);
      rafId = requestAnimationFrame(loop);
    };

    const startIfReady = () => {
      if (isVisible && !document.hidden && !rafId) {
        lastTime = performance.now();
        syncSize();
        rafId = requestAnimationFrame(loop);
      }
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          isVisible = entry.isIntersecting;
          if (isVisible) startIfReady();
        }
      }, { threshold: 0.02 });
      io.observe(targetEl);
    } else {
      isVisible = true;
      startIfReady();
    }

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => syncSize());
      ro.observe(targetEl);
    } else {
      window.addEventListener('resize', syncSize);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startIfReady();
    });
  }

  /* --------------------------------------------------------------------
     1. HERO: ДВЕ ПЕРЕПЛЕТАЮЩИЕСЯ ЗМЕИ-ГАДЮКИ ВОКРУГ 3D-КОЛЬЦА И RR
     -------------------------------------------------------------------- */
  try {
    const heroCanvas = document.getElementById('heroSnakesCanvas');
    if (heroCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(heroCanvas, 38, 0.1, 40);
      camera.position.set(0, 0, 10.8);

      const heroRig = new THREE.Group();
      scene.add(heroRig);

      const ringMat = createChromeMaterial('steel');
      const trimMat = createChromeMaterial('chrome');
      const mainRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.048, 16, 108), ringMat);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.018, 10, 108), trimMat);
      heroRig.add(mainRing, innerRing);

      const surgeLight = new THREE.PointLight(getThemeEyeHex(currentSiteTheme), 0, 12);
      surgeLight.position.set(0, 0, 2.4);
      heroRig.add(surgeLight);
      accentLightRegistry.push(surgeLight);

      function makeHeroSnakeCurve(angleOffset) {
        const pts = [];
        const steps = 46;
        const startA = 0.70 + angleOffset;
        const arc = Math.PI * 1.55;

        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = startA + u * arc;
          // Плавные широкие S-изгибы вместо мелкой гофры
          const rWave = Math.sin(u * Math.PI * 2.6) * 0.34;
          const zWave = Math.cos(u * Math.PI * 2.6) * 0.36;

          // Голова и шея выразительно выныривают вперёд и направляются в 3/4 к зрителю
          const frontLift = Math.exp(-u * 12) * 0.92;
          const inwardNeck = Math.exp(-u * 10) * 0.28;
          const r = 2.40 + rWave - inwardNeck;
          const z = zWave + frontLift;

          pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
        }
        return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      }

      const heroSnakeA = createViperFromCurve(makeHeroSnakeCurve(0), {
        variant: 'chrome',
        maxRadius: 0.115,
        headScale: 0.38,
        tubularSegments: 120,
        initialDorsal: new THREE.Vector3(0, 0, 1),
        phase: 0
      });
      const heroSnakeB = createViperFromCurve(makeHeroSnakeCurve(Math.PI), {
        variant: 'steel',
        maxRadius: 0.115,
        headScale: 0.38,
        tubularSegments: 120,
        initialDorsal: new THREE.Vector3(0, 0, 1),
        phase: 1.7
      });

      heroRig.add(heroSnakeA.group, heroSnakeB.group);

      let surgeEnergy = 0;
      let spinImpulse = 0;
      triggerHero3DSurge = () => {
        surgeEnergy = 1.0;
        spinImpulse += Math.PI * 1.25;
      };

      let smoothRotX = 0;
      let smoothRotY = 0;
      const tmpQuat = new THREE.Quaternion();
      const tmpEuler = new THREE.Euler();

      registerVisibilityLoop(
        heroCanvas,
        () => {
          const w = Math.max(1, heroCanvas.clientWidth);
          const h = Math.max(1, heroCanvas.clientHeight);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        },
        (elapsed, dt) => {
          surgeEnergy = Math.max(0, surgeEnergy - dt * 1.15);
          spinImpulse *= Math.exp(-dt * 3.8);

          const targetX = heroMouseNormY * 0.24;
          const targetY = heroMouseNormX * 0.30;
          smoothRotX += (targetX - smoothRotX) * Math.min(1, dt * 6);
          smoothRotY += (targetY - smoothRotY) * Math.min(1, dt * 6);

          heroRig.rotation.x = smoothRotX + Math.sin(elapsed * 0.9) * 0.04;
          heroRig.rotation.y = smoothRotY + Math.cos(elapsed * 0.7) * 0.05;
          heroRig.rotation.z = elapsed * 0.16 + spinImpulse;
          heroRig.position.y = Math.sin(elapsed * 1.35) * 0.08;

          surgeLight.intensity = surgeEnergy * 5.2;

          [heroSnakeA, heroSnakeB].forEach((s) => {
            tmpEuler.set(heroMouseNormY * 0.20, heroMouseNormX * 0.24, 0);
            tmpQuat.setFromEuler(tmpEuler);
            s.headRoot.quaternion.copy(s.baseHeadQuat).multiply(tmpQuat);
            animateViperFace(s, elapsed, surgeEnergy);
          });

          renderer.render(scene, camera);
        }
      );
    }
  } catch (err) {
    console.warn('[Viper3D Hero]', err);
  }

  /* --------------------------------------------------------------------
     2. MAIN STAGE: ДВА 3D-АНГЕЛА В ПРОФИЛЬ С ЖЕСТОМ "SHH" ПО БОКАМ СЦЕНЫ
     -------------------------------------------------------------------- */
  try {
    const stageBanner = document.getElementById('stageBanner');
    const stageCanvas = document.getElementById('stageAngelsCanvas');
    if (stageBanner && stageCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(stageCanvas, 34, 0.1, 40);
      camera.position.set(0, 0.08, 6.2);

      const leftHolder = new THREE.Group();
      const rightHolder = new THREE.Group();
      scene.add(leftHolder, rightHolder);

      const leftAngel = buildShhAngelGroup(-1);
      const rightAngel = buildShhAngelGroup(1);

      leftHolder.add(leftAngel.root);
      rightHolder.add(rightAngel.root);

      const updateStageAnchors = () => {
        const w = Math.max(1, stageCanvas.clientWidth);
        const h = Math.max(1, stageCanvas.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const compact = w < 640;
        const sc = compact ? 0.68 : (w < 960 ? 0.88 : 1.04);
        const anchorX = Math.max(1.30, halfW * (compact ? 0.78 : 0.73));

        leftHolder.position.set(-anchorX, -0.02, 0);
        leftHolder.scale.setScalar(sc);

        rightHolder.position.set(anchorX, -0.02, 0);
        rightHolder.scale.setScalar(sc);
      };

      const animateAngel = (angel, elapsed) => {
        const t = elapsed + angel.phase;
        angel.root.position.y = Math.sin(t * 1.4) * 0.045;
        angel.haloMesh.rotation.z = t * 0.6;
        angel.headPivot.rotation.x = Math.sin(t * 1.2) * 0.03;

        angel.wingPivots.forEach(({ pivot, wSide }) => {
          pivot.rotation.y = wSide * (-0.40 + Math.sin(t * 1.6) * 0.07);
          pivot.rotation.z = wSide * (Math.cos(t * 1.6) * 0.035);
        });
      };

      registerVisibilityLoop(
        stageBanner,
        updateStageAnchors,
        (elapsed) => {
          animateAngel(leftAngel, elapsed);
          animateAngel(rightAngel, elapsed);
          renderer.render(scene, camera);
        }
      );
    }
  } catch (err) {
    console.warn('[Viper3D Stage Angels]', err);
  }

  /* --------------------------------------------------------------------
     3. FOOTER: КОМПАКТНЫЙ СКРУЧЕННЫЙ 3D-УРОБОРОС НАД ЛОГОТИПОМ VIPERR
     -------------------------------------------------------------------- */
  try {
    const footerCanvas = document.getElementById('footerSnakeCanvas');
    if (footerCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(footerCanvas, 34, 0.1, 30);
      camera.position.set(0, 1.35, 4.5);
      camera.lookAt(0, 0, 0);

      const ouroRig = new THREE.Group();
      scene.add(ouroRig);

      const pts = [];
      const steps = 42;
      const startA = 0.25;
      const sweep = Math.PI * 1.78;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startA + u * sweep;
        const r = 1.08 + Math.sin(u * Math.PI * 3) * 0.08;
        const y = Math.sin(u * Math.PI * 2) * 0.16 + (u < 0.14 ? (0.14 - u) * 0.72 : 0);
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const ouroCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);

      const ouroSnake = createViperFromCurve(ouroCurve, {
        variant: 'chrome',
        maxRadius: 0.115,
        headScale: 0.36,
        tubularSegments: 108,
        initialDorsal: new THREE.Vector3(0, 1, 0),
        phase: 0.8
      });
      ouroRig.add(ouroSnake.group);
      ouroRig.rotation.x = 0.36;

      registerVisibilityLoop(
        footerCanvas,
        () => {
          const w = Math.max(1, footerCanvas.clientWidth);
          const h = Math.max(1, footerCanvas.clientHeight);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        },
        (elapsed) => {
          ouroRig.rotation.y = elapsed * 0.45;
          ouroRig.position.y = Math.sin(elapsed * 1.6) * 0.05;
          animateViperFace(ouroSnake, elapsed, 0);
          renderer.render(scene, camera);
        }
      );
    }
  } catch (err) {
    console.warn('[Viper3D Footer]', err);
  }
})();

/* ======================================================================
   СЕКРЕТНАЯ ПАСХАЛКА: 5 КЛИКОВ ПО ЗВЕЗДЕ RR + PRELOADER + TOAST
   ====================================================================== */
let starClicks = 0, starResetTimer = null;
function triggerGlitchOverload(fromEasterEgg = false) {
  document.body.classList.add('glitch-burst');
  setTimeout(() => document.body.classList.remove('glitch-burst'), 380);
  triggerHero3DSurge();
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

function copyRawText(txt, msg) {
  if (!txt) return;
  navigator.clipboard.writeText(txt).then(() => showToast(msg)).catch(() => showToast(txt));
}

function copyTextValue(elId, msg) {
  const el = document.getElementById(elId);
  if (!el) return;
  copyRawText(el.textContent.trim(), msg);
}

document.getElementById('hudCopyIpBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.serverIp, `IP ${EVENT_CONFIG.serverIp} скопирован!`);
});
document.getElementById('copyEventIpBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.serverIp, `IP ${EVENT_CONFIG.serverIp} скопирован!`);
});
document.getElementById('copySupportBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.organizerDiscord, `Discord ${EVENT_CONFIG.organizerDiscord} скопирован!`);
});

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
  return { cls: 'main', label: 'ЗАЛ' };
}

function createAttendeePillNode(item) {
  const b = zoneBadgeInfo(item.zone);
  const safe = String(item.nick || 'Steve').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Steve';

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
  const track = document.getElementById('attendeesTrack');
  track.innerHTML = '';

  const frag = document.createDocumentFragment();
  combined.forEach(item => frag.appendChild(createAttendeePillNode(item)));
  combined.forEach(item => frag.appendChild(createAttendeePillNode(item)));
  track.appendChild(frag);
}
loadAttendeesTicker();
setInterval(loadAttendeesTicker, 30000);

/* ======================================================================
   СИМУЛЯТОР ВИДА С МЕСТА (POV) С ДВУМЯ АНГЕЛАМИ "SHH" ПО БОКАМ СЦЕНЫ
   ====================================================================== */
const povPanel = document.getElementById('povPanel');
const povCanvas = document.getElementById('povCanvas');
const povCtx = povCanvas.getContext('2d');
let currentPovZone = null;
let povRaf = null;
let povTick = 0;

function drawPovAngelSilhouette(ctx, x, baseY, scale, side, tick, eyeColor) {
  // side: 1 (слева от сцены, смотрит вправо), -1 (справа от сцены, смотрит влево)
  const floatY = Math.sin(tick * 1.4 + (side < 0 ? 0.9 : 0)) * 3.0;
  const wingBreath = Math.sin(tick * 1.6 + (side < 0 ? 0.9 : 0)) * 0.05;

  ctx.save();
  ctx.translate(x, baseY + floatY);
  ctx.scale(side * scale, scale);

  // Многослойное крыло ангела за спиной (слева от профиля)
  ctx.save();
  ctx.translate(-8, -76);
  ctx.rotate(wingBreath);
  ctx.fillStyle = '#181824';
  ctx.strokeStyle = 'rgba(228, 228, 238, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-24, -46, -46, -34);
  ctx.quadraticCurveTo(-34, -18, -50, -14);
  ctx.quadraticCurveTo(-30, 0, -42, 8);
  ctx.quadraticCurveTo(-22, 18, -32, 32);
  ctx.quadraticCurveTo(-12, 26, -4, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Струящееся платье / силуэт ангела
  ctx.fillStyle = '#12121a';
  ctx.strokeStyle = 'rgba(235, 235, 244, 0.78)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.quadraticCurveTo(-14, -38, -8, -68);
  ctx.lineTo(10, -68);
  ctx.quadraticCurveTo(14, -36, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Голова в профиль (смотрит вправо к центру сцены: лоб, нос, губы, подбородок)
  ctx.beginPath();
  ctx.moveTo(-6, -70);
  ctx.quadraticCurveTo(-14, -84, -8, -96);
  ctx.quadraticCurveTo(2, -104, 12, -96);
  ctx.lineTo(13, -90);
  ctx.lineTo(18, -86); // нос
  ctx.lineTo(14, -83);
  ctx.lineTo(15, -79); // губы
  ctx.lineTo(11, -73); // подбородок
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Локоны волос сзади
  ctx.beginPath();
  ctx.moveTo(-8, -95);
  ctx.quadraticCurveTo(-18, -80, -14, -64);
  ctx.stroke();

  // Рука с жестом "SHH" (локоть впереди и указательный палец вертикально у губ)
  ctx.fillStyle = '#1b1b26';
  ctx.strokeStyle = 'rgba(244, 244, 250, 0.88)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, -64);
  ctx.lineTo(22, -48); // локоть
  ctx.lineTo(17, -75); // кисть к губам
  ctx.lineTo(12, -75);
  ctx.lineTo(15, -53);
  ctx.lineTo(1, -61);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Указательный палец вертикально у губ ("SHH")
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(15.5, -74);
  ctx.lineTo(15.5, -88);
  ctx.stroke();

  // Светящийся глаз и сияющий нимб над головой
  ctx.save();
  ctx.shadowColor = eyeColor;
  ctx.shadowBlur = 9;
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.ellipse(9, -89, 2.4, 1.4, -0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(1, -108, 13, 3.6, -0.16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawPovFrame() {
  if (!povPanel.classList.contains('open') || !currentPovZone) {
    povRaf = null;
    return;
  }
  povTick += 0.04;
  const w = povCanvas.width, h = povCanvas.height;
  povCtx.fillStyle = '#040409';
  povCtx.fillRect(0, 0, w, h);

  const isVip = currentPovZone === 'VIP';
  const isLeft = currentPovZone === 'SIDE_LEFT';
  const isRight = currentPovZone === 'SIDE_RIGHT';
  const stageW = isVip ? 380 : (isLeft || isRight ? 420 : 620);
  const stageH = isVip ? 105 : (isLeft || isRight ? 120 : 155);
  const shiftX = isLeft ? 95 : (isRight ? -95 : 0);
  const stageX = (w - stageW) / 2 + shiftX;
  const stageY = isVip ? 42 : (isLeft || isRight ? 54 : 58);
  const eyeColor = getThemeEyeCss(currentSiteTheme);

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

  // Сцена и экран VIPERR LIVE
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

  // Два красивых ангела в профиль с жестом "SHH" по бокам сцены
  const angelScale = isVip ? 0.68 : (isLeft || isRight ? 0.78 : 0.92);
  drawPovAngelSilhouette(povCtx, stageX + stageW * 0.13, floorY, angelScale, 1, povTick, eyeColor);
  drawPovAngelSilhouette(povCtx, stageX + stageW * 0.87, floorY, angelScale, -1, povTick, eyeColor);

  // Зрители в зале (впереди снизу)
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
    (isLeft || isRight ? 'ВИД С БОКОВОЙ ТРИБУНЫ · ВЫСОКИЙ УГОЛ' : 'ПЕРВЫЕ РЯДЫ У СЦЕНЫ · ГЛАВНЫЙ ТАНЦПОЛ'),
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
   МЕРЧ (С ПРЕДЗАКАЗОМ) И БАР
   ====================================================================== */
function toggleFacility(type) {
  const drawer = document.getElementById('facilityDrawer');
  const txt = document.getElementById('facilityText');
  txt.innerHTML = '';

  if (type === 'merch') {
    const title = document.createElement('div');
    title.innerHTML = `<strong style="color:var(--diamond)">[ ПОКУПКА МЕРЧА · ПРЕДЗАКАЗ ПОД ЛЕВЫМ ЯРУСОМ ]</strong>`;
    txt.appendChild(title);

    const list = document.createElement('div');
    list.className = 'merch-catalog-list';

    Object.values(MERCH_CATALOG).forEach((item) => {
      const row = document.createElement('div');
      row.className = 'merch-catalog-row';

      const info = document.createElement('div');
      info.innerHTML = `<b>${escapeHtml(item.title)}</b> — <span style="color:${item.color};font-weight:700">${escapeHtml(item.priceText)}</span> <span style="color:#a1a1aa;font-size:.7rem;">(${escapeHtml(item.desc)})</span>`;

      const orderBtn = document.createElement('button');
      orderBtn.type = 'button';
      orderBtn.className = 'btn btn-sm btn-accent';
      orderBtn.textContent = `ПРЕДЗАКАЗ · ${item.priceText}`;
      orderBtn.addEventListener('click', () => openMerchModal(item.key));

      row.append(info, orderBtn);
      list.appendChild(row);
    });
    txt.appendChild(list);
  } else {
    txt.innerHTML = `<strong style="color:var(--accent)">[ БАР · ПОД ПРАВЫМ БОКОВЫМ ]</strong><br/>` +
      `• Коктейль «Heavy Metal» (Скорость II) — 3 АР<br/>` +
      `• Напиток «Lipstick» (пивоварня Delta) — 2 АР<br/>` +
      `• Сет закусок для танцпола — 2 АР <span style="color:var(--gold)">(Для VIP 32 АР — бесплатно!)</span>`;
  }
  drawer.classList.add('open');
}

/* ======================================================================
   ОБЩИЕ ХЕЛПЕРЫ ДЛЯ PNG И АВАТАРОК
   ====================================================================== */
function getFallbackAvatarSVG(nick) {
  const hash = [...nick].reduce((a, c) => a + c.charCodeAt(0), 0);
  const eye = hash % 2 === 0 ? '#e11d48' : '#ffffff';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#18181b"/><rect width="8" height="2" fill="#09090b"/><rect x="1" y="3" width="2" height="1" fill="${eye}"/><rect x="5" y="3" width="2" height="1" fill="${eye}"/><rect x="2" y="6" width="4" height="1" fill="#3f3f46"/></svg>`);
}

async function renderViperrPassPNG({ nick, subtitleTop, itemTitle, itemSub, priceText, accentColor, code, transferTag, filenamePrefix }) {
  try {
    await document.fonts.ready;
  } catch {}

  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d');

  const palettes = {
    black:   { bg1: '#050507', bg2: '#131318', border: 'rgba(255,255,255,0.42)', title: '#ffffff', tag: 'ALL BLACK EDITION', accent: '#e11d48' },
    chrome:  { bg1: '#18181b', bg2: '#3f3f46', border: '#ffffff', title: '#f4f4f5', tag: 'LIQUID CHROME EDITION', accent: '#ffffff' },
    blood:   { bg1: '#140308', bg2: '#3b0714', border: '#e11d48', title: '#ffe4e6', tag: 'BLOOD CRIMSON EDITION', accent: '#fb7185' },
    newyear: { bg1: '#030816', bg2: '#0f2140', border: '#38bdf8', title: '#e0f2fe', tag: '❄ NEW YEAR EDITION ❄', accent: '#38bdf8' }
  };
  const pal = palettes[currentTicketStyle] || palettes.black;

  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, pal.bg1); bgGrad.addColorStop(1, pal.bg2);
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, 1200, 630);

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

  ctx.strokeStyle = pal.border; ctx.lineWidth = 4; ctx.strokeRect(28, 28, 1144, 574);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(42, 42, 1116, 546);

  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  const drawReticle = (rx, ry, sx, sy) => {
    ctx.beginPath();
    ctx.moveTo(rx + sx * 28, ry); ctx.lineTo(rx, ry); ctx.lineTo(rx, ry + sy * 28);
    ctx.stroke();
  };
  drawReticle(24, 24, 1, 1);
  drawReticle(1176, 24, -1, 1);
  drawReticle(24, 606, 1, -1);
  drawReticle(1176, 606, -1, -1);

  ctx.save();
  ctx.translate(930, 112);
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-48, 0); ctx.lineTo(-14, -12); ctx.lineTo(0, -34); ctx.lineTo(14, -12); ctx.lineTo(48, 0);
  ctx.lineTo(14, 12); ctx.lineTo(0, 34); ctx.lineTo(-14, 12); ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px UnifrakturMaguntia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('RR', 0, 8);
  ctx.restore();

  if (currentTicketStyle === 'newyear') {
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    ctx.font = '24px monospace';
    [[64, 72], [1114, 72], [1114, 578], [64, 578]].forEach(([sx, sy]) => ctx.fillText('❄', sx, sy));
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.title; ctx.font = 'bold 48px Syne, sans-serif'; ctx.fillText(subtitleTop, 70, 112);
  ctx.fillStyle = '#a1a1aa'; ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(`KAI ANGEL & 9MICE · ${pal.tag} · ${EVENT_CONFIG.serverIp}`, 70, 148);
  ctx.textAlign = 'right'; ctx.fillStyle = accentColor; ctx.font = 'bold 34px "JetBrains Mono", monospace'; ctx.fillText(priceText, 1128, 116);
  ctx.textAlign = 'left';

  ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath(); ctx.moveTo(70, 185); ctx.lineTo(1130, 185); ctx.stroke(); ctx.setLineDash([]);

  const avX = 70, avY = 225, avSize = 175;
  ctx.fillStyle = '#030304'; ctx.fillRect(avX, avY, avSize, avSize);
  ctx.strokeStyle = pal.border; ctx.lineWidth = 2; ctx.strokeRect(avX, avY, avSize, avSize);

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
  ctx.fillStyle = accentColor; ctx.font = 'bold 26px "JetBrains Mono", monospace'; ctx.fillText(itemTitle, 280, 372);
  ctx.fillStyle = '#71717a'; ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText(itemSub, 280, 408);

  ctx.fillStyle = 'rgba(4,4,8,0.88)'; ctx.fillRect(70, 445, 1060, 110);
  ctx.strokeStyle = accentColor; ctx.lineWidth = 2; ctx.strokeRect(70, 445, 1060, 110);
  ctx.fillStyle = '#94a3b8'; ctx.font = '16px "JetBrains Mono", monospace'; ctx.fillText('VERIFIED CODE (КОД ПОДТВЕРЖДЕНИЯ)', 100, 482);
  ctx.fillStyle = code ? '#22c55e' : '#e11d48'; ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(code || `ОЖИДАЕТСЯ ОПЛАТА (${transferTag})`, 100, 528);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#52525b';
  ctx.font = '24px UnifrakturMaguntia, serif';
  ctx.fillText('Viperr Cult', 1102, 525);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `${filenamePrefix}-${nick}-${currentTicketStyle}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/* ======================================================================
   МОДАЛКА БИЛЕТОВ
   ====================================================================== */
const ticketModal = document.getElementById('ticketModal');
const mcNickInput = document.getElementById('mcNickInput');
const mcAvatarImg = document.getElementById('mcAvatarImg');
const copyPassCodeBtn = document.getElementById('copyPassCodeBtn');
const buyAnotherTicketBtn = document.getElementById('buyAnotherTicketBtn');

let currentZoneKey = 'MAIN_HALL';
let currentOrderId = null;
let currentOrderSig = null;
let currentOrderCreatedAt = null;
let currentTransferTag = 'VPR-....';
let generatedCode = null;
let autoCheckTimer = null;
let orderResyncTimer = null;

function resetPassCodeUI() {
  document.getElementById('passCodeLabel').textContent = 'КОД ПРОХОДА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('passCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('passCodeValue').style.color = 'var(--diamond)';
  copyPassCodeBtn.disabled = true;
  buyAnotherTicketBtn.style.display = 'none';
}

function clearOrderState() {
  currentOrderId = null;
  currentOrderSig = null;
  currentOrderCreatedAt = null;
  currentTransferTag = 'VPR-....';
  document.getElementById('modalTransferTag').textContent = currentTransferTag;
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

  document.querySelectorAll('#ticketModal .tier-mini-btn').forEach(b => {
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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: currentOrderId,
        zone: currentZoneKey,
        nick: mcNickInput.value.trim()
      })
    });
    if (res.ok) {
      const data = await res.json();
      currentOrderId = data.orderId;
      currentOrderSig = data.orderSig || null;
      currentOrderCreatedAt = data.createdAt || null;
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

  if (!currentOrderId || !currentOrderSig) {
    await syncOrderWithBackend();
  }
  if (!silent) note.textContent = `Проверяем поступление ${z.priceText} от игрока ${nick} в банке Дельты...`;

  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/verify-ticket`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: currentOrderId,
        nick,
        zone: z.key,
        tag: currentTransferTag,
        createdAt: currentOrderCreatedAt,
        orderSig: currentOrderSig
      })
    });
    const data = await res.json();
    if (data.paid && data.code) {
      generatedCode = data.code;
      stopAutoCheck();
      localStorage.setItem(`viperr_ticket_${z.key}_${nick.toLowerCase()}`, data.code);
      document.getElementById('passCodeLabel').textContent = 'ОПЛАТА ПОДТВЕРЖДЕНА! ТВОЙ КОД ПРОХОДА:';
      document.getElementById('passCodeValue').textContent = generatedCode;
      document.getElementById('passCodeValue').style.color = '#22c55e';
      copyPassCodeBtn.disabled = false;
      buyAnotherTicketBtn.style.display = 'inline-flex';
      note.innerHTML = `<span style="color:#22c55e">Успешно! Поступило ${escapeHtml(data.paidAmount || z.priceNum)} АР. Скачай билет (.PNG) или оформи ещё один.</span>`;
      showToast('ОПЛАТА ПОДТВЕРЖДЕНА! КОД ВЫДАН');
      loadAttendeesTicker();
    } else if (data.insufficient) {
      note.innerHTML = `<span style="color:var(--accent)">Найден перевод на ${escapeHtml(data.received)} АР, но нужно минимум ${escapeHtml(data.required)} АР!</span>`;
      if (!silent) showToast(`МАЛО АР: ${data.received} ИЗ ${data.required}`);
    } else if (data.error && !silent) {
      note.innerHTML = `<span style="color:var(--accent)">${escapeHtml(data.error)}</span>`;
    } else if (!silent) {
      note.innerHTML = `<span style="color:var(--accent)">Перевод ${escapeHtml(z.priceText)} от ${escapeHtml(nick)} пока не найден.</span> Сайт проверяет банк каждые 5 сек.`;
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
  if (!nick) {
    note.textContent = `Переведи АРы с указанного ника на счёт ${EVENT_CONFIG.bankRecipient} (код ${EVENT_CONFIG.bankTransferCode}) одним точным переводом — оплата подтвердится автоматически.`;
    return;
  }
  const saved = localStorage.getItem(`viperr_ticket_${currentZoneKey}_${nick}`);
  note.innerHTML = saved
    ? `Оформляется новый билет. <span style="color:var(--gold)">(Ваш прошлый код: ${escapeHtml(saved)})</span>`
    : `Переведи АРы с указанного ника на счёт ${escapeHtml(EVENT_CONFIG.bankRecipient)} (код ${escapeHtml(EVENT_CONFIG.bankTransferCode)}) одним точным переводом — оплата подтвердится автоматически.`;
}

async function openTicketModal(zoneKey) {
  currentZoneKey = zoneKey || 'MAIN_HALL';
  generatedCode = null;
  clearOrderState();
  resetPassCodeUI();
  syncModalUI();
  showPreviousTicketHint();
  ticketModal.classList.add('open');
  await syncOrderWithBackend();
  startAutoCheck();
}

async function selectZoneInModal(zoneKey) {
  const wasPaid = Boolean(generatedCode);
  currentZoneKey = zoneKey;
  generatedCode = null;
  if (wasPaid) clearOrderState();
  resetPassCodeUI();
  syncModalUI();
  showPreviousTicketHint();
  await syncOrderWithBackend();
  startAutoCheck();
}

async function startAnotherTicketOrder() {
  generatedCode = null;
  clearOrderState();
  resetPassCodeUI();
  syncModalUI();
  showPreviousTicketHint();
  await syncOrderWithBackend();
  startAutoCheck();
  mcNickInput.focus();
  showToast('НОВЫЙ ЗАКАЗ СОЗДАН');
}

mcNickInput.addEventListener('input', () => {
  const wasPaid = Boolean(generatedCode);
  generatedCode = null;
  if (wasPaid) {
    clearOrderState();
    clearTimeout(orderResyncTimer);
    orderResyncTimer = setTimeout(() => { syncOrderWithBackend(); }, 280);
  }
  resetPassCodeUI();
  syncModalUI();
  showPreviousTicketHint();
  startAutoCheck();
});

function closeTicketModal() { ticketModal.classList.remove('open'); stopAutoCheck(); }
document.getElementById('closeModalBtn').addEventListener('click', closeTicketModal);
ticketModal.addEventListener('click', (e) => { if (e.target === ticketModal) closeTicketModal(); });
document.getElementById('verifyPaymentBtn').addEventListener('click', () => verifyPayment(false));
buyAnotherTicketBtn.addEventListener('click', startAnotherTicketOrder);

document.getElementById('copyModalBankBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.bankRecipient, `Счёт ${EVENT_CONFIG.bankRecipient} скопирован!`);
});
document.getElementById('copyModalCodeBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.bankTransferCode, `Код перевода ${EVENT_CONFIG.bankTransferCode} скопирован!`);
});
document.getElementById('copyTagBtn').addEventListener('click', () => {
  if (!currentTransferTag || currentTransferTag.includes('....')) {
    showToast('Тег ещё загружается...');
    return;
  }
  copyRawText(currentTransferTag, `Тег ${currentTransferTag} скопирован!`);
});

copyPassCodeBtn.addEventListener('click', () => {
  if (!generatedCode) {
    showToast('Сначала оплатите билет!');
    return;
  }
  copyRawText(generatedCode, `Код ${generatedCode} скопирован!`);
});

document.getElementById('downloadTicketBtn').addEventListener('click', async () => {
  const nick = mcNickInput.value.trim() || 'ViperrGuest';
  const z = ZONES[currentZoneKey];
  await renderViperrPassPNG({
    nick,
    subtitleTop: 'VIPERR // DELTA CONCERT',
    itemTitle: `${z.title} (${z.floor})`,
    itemSub: `СЧЁТ: ${EVENT_CONFIG.bankRecipient.toUpperCase()} (${EVENT_CONFIG.bankTransferCode}) · DISCORD: ${EVENT_CONFIG.organizerDiscord}`,
    priceText: z.priceText,
    accentColor: z.color,
    code: generatedCode,
    transferTag: currentTransferTag,
    filenamePrefix: 'VIPERR-TICKET'
  });
  showToast('БИЛЕТ СКАЧАН (.PNG)');
});

/* ======================================================================
   МОДАЛКА ПРЕДЗАКАЗА МЕРЧА
   ====================================================================== */
const merchModal = document.getElementById('merchModal');
const merchNickInput = document.getElementById('merchNickInput');
const merchNoteInput = document.getElementById('merchNoteInput');
const merchAvatarImg = document.getElementById('merchAvatarImg');
const copyMerchPassCodeBtn = document.getElementById('copyMerchPassCodeBtn');
const buyAnotherMerchBtn = document.getElementById('buyAnotherMerchBtn');

let currentMerchKey = 'MERCH_HEAD_KAI';
let merchOrderId = null;
let merchOrderSig = null;
let merchOrderCreatedAt = null;
let merchTransferTag = 'VPR-....';
let merchGeneratedCode = null;
let merchAutoCheckTimer = null;
let merchResyncTimer = null;
let merchAvTimer = null;

function resetMerchCodeUI() {
  document.getElementById('merchPassCodeLabel').textContent = 'КОД ВЫДАЧИ МЕРЧА (ПОСЛЕ ОПЛАТЫ АР)';
  document.getElementById('merchPassCodeValue').textContent = 'ОЖИДАНИЕ ОПЛАТЫ...';
  document.getElementById('merchPassCodeValue').style.color = 'var(--diamond)';
  copyMerchPassCodeBtn.disabled = true;
  buyAnotherMerchBtn.style.display = 'none';
}

function clearMerchOrderState() {
  merchOrderId = null;
  merchOrderSig = null;
  merchOrderCreatedAt = null;
  merchTransferTag = 'VPR-....';
  document.getElementById('merchTransferTag').textContent = merchTransferTag;
}

function syncMerchModalUI() {
  const m = MERCH_CATALOG[currentMerchKey];
  const nick = merchNickInput.value.trim() || 'Игрок';
  const note = merchNoteInput.value.trim();
  const safeNick = nick.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 16) || 'Steve';

  document.getElementById('merchModalHeading').textContent = `${m.title} · ${m.priceText}`;
  document.getElementById('merchBankAmount').textContent = m.priceText;
  document.getElementById('merchTransferTag').textContent = merchTransferTag;
  document.getElementById('merchCardPriceTag').textContent = m.priceText;
  document.getElementById('merchNickDisplay').textContent = nick;
  document.getElementById('merchItemDisplay').textContent = m.title;
  document.getElementById('merchItemDisplay').style.color = m.color;
  document.getElementById('merchNoteDisplay').textContent = note ? `Пожелание: ${note}` : m.desc;

  document.querySelectorAll('#merchModal .merch-mini-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.merchKey === currentMerchKey);
  });

  clearTimeout(merchAvTimer);
  merchAvTimer = setTimeout(() => {
    merchAvatarImg.onerror = () => { merchAvatarImg.src = getFallbackAvatarSVG(safeNick); };
    merchAvatarImg.src = `https://mc-heads.net/avatar/${encodeURIComponent(safeNick)}/128`;
  }, 240);
}

async function syncMerchOrderWithBackend() {
  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: merchOrderId,
        zone: currentMerchKey,
        nick: merchNickInput.value.trim(),
        note: merchNoteInput.value.trim()
      })
    });
    if (res.ok) {
      const data = await res.json();
      merchOrderId = data.orderId;
      merchOrderSig = data.orderSig || null;
      merchOrderCreatedAt = data.createdAt || null;
      merchTransferTag = data.tag;
      document.getElementById('merchTransferTag').textContent = merchTransferTag;
    }
  } catch {}
}

async function verifyMerchPayment(silent = false) {
  const nick = merchNickInput.value.trim();
  const noteText = merchNoteInput.value.trim();
  const m = MERCH_CATALOG[currentMerchKey];
  const statusEl = document.getElementById('merchVerifyStatusNote');

  if (!nick || nick.length < 2) {
    if (!silent) { showToast('СНАЧАЛА ВВЕДИ СВОЙ НИК НА DELTAMINE!'); merchNickInput.focus(); }
    return;
  }
  if (merchGeneratedCode) return;

  if (!merchOrderId || !merchOrderSig) {
    await syncMerchOrderWithBackend();
  }
  if (!silent) statusEl.textContent = `Проверяем оплату ${m.priceText} за "${m.title}" от ${nick}...`;

  try {
    const res = await fetch(`${EVENT_CONFIG.verifyApiUrl}/verify-ticket`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: merchOrderId,
        nick,
        zone: m.key,
        note: noteText,
        tag: merchTransferTag,
        createdAt: merchOrderCreatedAt,
        orderSig: merchOrderSig
      })
    });
    const data = await res.json();
    if (data.paid && data.code) {
      merchGeneratedCode = data.code;
      stopMerchAutoCheck();
      localStorage.setItem(`viperr_merch_${m.key}_${nick.toLowerCase()}`, data.code);
      document.getElementById('merchPassCodeLabel').textContent = 'ПРЕДЗАКАЗ ПОДТВЕРЖДЁН! КОД ВЫДАЧИ:';
      document.getElementById('merchPassCodeValue').textContent = merchGeneratedCode;
      document.getElementById('merchPassCodeValue').style.color = '#22c55e';
      copyMerchPassCodeBtn.disabled = false;
      buyAnotherMerchBtn.style.display = 'inline-flex';
      statusEl.innerHTML = `<span style="color:#22c55e">Успешно! Поступило ${escapeHtml(data.paidAmount || m.priceNum)} АР. Предзаказ оформлен — сохрани код или чек (.PNG).</span>`;
      showToast('ПРЕДЗАКАЗ МЕРЧА ПОДТВЕРЖДЁН!');
    } else if (data.insufficient) {
      statusEl.innerHTML = `<span style="color:var(--accent)">Найден перевод на ${escapeHtml(data.received)} АР, но нужно минимум ${escapeHtml(data.required)} АР!</span>`;
      if (!silent) showToast(`МАЛО АР: ${data.received} ИЗ ${data.required}`);
    } else if (data.error && !silent) {
      statusEl.innerHTML = `<span style="color:var(--accent)">${escapeHtml(data.error)}</span>`;
    } else if (!silent) {
      statusEl.innerHTML = `<span style="color:var(--accent)">Перевод ${escapeHtml(m.priceText)} от ${escapeHtml(nick)} пока не найден.</span> Сайт проверяет банк каждые 5 сек.`;
    }
  } catch {
    if (!silent) statusEl.innerHTML = `<span style="color:var(--accent)">Ошибка связи с сервером проверки.</span>`;
  }
}

function startMerchAutoCheck() {
  stopMerchAutoCheck();
  merchAutoCheckTimer = setInterval(() => {
    if (merchModal.classList.contains('open') && !merchGeneratedCode && merchNickInput.value.trim().length >= 2) {
      verifyMerchPayment(true);
    }
  }, 5000);
}
function stopMerchAutoCheck() {
  if (merchAutoCheckTimer) { clearInterval(merchAutoCheckTimer); merchAutoCheckTimer = null; }
}

function showPreviousMerchHint() {
  const nick = merchNickInput.value.trim().toLowerCase();
  const statusEl = document.getElementById('merchVerifyStatusNote');
  if (!nick) {
    statusEl.textContent = `Переведи АРы с указанного ника на счёт ${EVENT_CONFIG.bankRecipient} (код ${EVENT_CONFIG.bankTransferCode}) — предзаказ подтвердится автоматически.`;
    return;
  }
  const saved = localStorage.getItem(`viperr_merch_${currentMerchKey}_${nick}`);
  statusEl.innerHTML = saved
    ? `Оформляется новый предзаказ. <span style="color:var(--gold)">(Ваш прошлый код: ${escapeHtml(saved)})</span>`
    : `Переведи АРы с указанного ника на счёт ${escapeHtml(EVENT_CONFIG.bankRecipient)} (код ${escapeHtml(EVENT_CONFIG.bankTransferCode)}) — предзаказ подтвердится автоматически.`;
}

async function openMerchModal(merchKey) {
  currentMerchKey = MERCH_CATALOG[merchKey] ? merchKey : 'MERCH_HEAD_KAI';
  merchGeneratedCode = null;
  clearMerchOrderState();
  resetMerchCodeUI();
  if (!merchNickInput.value.trim() && mcNickInput.value.trim()) {
    merchNickInput.value = mcNickInput.value.trim();
  }
  syncMerchModalUI();
  showPreviousMerchHint();
  merchModal.classList.add('open');
  await syncMerchOrderWithBackend();
  startMerchAutoCheck();
}

async function selectMerchInModal(merchKey) {
  if (!MERCH_CATALOG[merchKey]) return;
  const wasPaid = Boolean(merchGeneratedCode);
  currentMerchKey = merchKey;
  merchGeneratedCode = null;
  if (wasPaid) clearMerchOrderState();
  resetMerchCodeUI();
  syncMerchModalUI();
  showPreviousMerchHint();
  await syncMerchOrderWithBackend();
  startMerchAutoCheck();
}

async function startAnotherMerchOrder() {
  merchGeneratedCode = null;
  clearMerchOrderState();
  resetMerchCodeUI();
  syncMerchModalUI();
  showPreviousMerchHint();
  await syncMerchOrderWithBackend();
  startMerchAutoCheck();
  merchNickInput.focus();
  showToast('НОВЫЙ ПРЕДЗАКАЗ СОЗДАН');
}

merchNickInput.addEventListener('input', () => {
  const wasPaid = Boolean(merchGeneratedCode);
  merchGeneratedCode = null;
  if (wasPaid) {
    clearMerchOrderState();
    clearTimeout(merchResyncTimer);
    merchResyncTimer = setTimeout(() => { syncMerchOrderWithBackend(); }, 280);
  }
  resetMerchCodeUI();
  syncMerchModalUI();
  showPreviousMerchHint();
  startMerchAutoCheck();
});

merchNoteInput.addEventListener('input', () => {
  syncMerchModalUI();
});

function closeMerchModal() { merchModal.classList.remove('open'); stopMerchAutoCheck(); }
document.getElementById('closeMerchModalBtn').addEventListener('click', closeMerchModal);
merchModal.addEventListener('click', (e) => { if (e.target === merchModal) closeMerchModal(); });
document.getElementById('verifyMerchPaymentBtn').addEventListener('click', () => verifyMerchPayment(false));
buyAnotherMerchBtn.addEventListener('click', startAnotherMerchOrder);

document.getElementById('copyMerchBankBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.bankRecipient, `Счёт ${EVENT_CONFIG.bankRecipient} скопирован!`);
});
document.getElementById('copyMerchCodeBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.bankTransferCode, `Код перевода ${EVENT_CONFIG.bankTransferCode} скопирован!`);
});
document.getElementById('copyMerchTagBtn').addEventListener('click', () => {
  if (!merchTransferTag || merchTransferTag.includes('....')) {
    showToast('Тег ещё загружается...');
    return;
  }
  copyRawText(merchTransferTag, `Тег ${merchTransferTag} скопирован!`);
});

copyMerchPassCodeBtn.addEventListener('click', () => {
  if (!merchGeneratedCode) {
    showToast('Сначала оплатите предзаказ!');
    return;
  }
  copyRawText(merchGeneratedCode, `Код ${merchGeneratedCode} скопирован!`);
});

document.getElementById('downloadMerchBtn').addEventListener('click', async () => {
  const nick = merchNickInput.value.trim() || 'ViperrGuest';
  const note = merchNoteInput.value.trim();
  const m = MERCH_CATALOG[currentMerchKey];
  await renderViperrPassPNG({
    nick,
    subtitleTop: 'VIPERR // MERCH PRE-ORDER',
    itemTitle: m.title.toUpperCase(),
    itemSub: note ? `ПОЖЕЛАНИЕ: ${note}` : `ВЫДАЧА ПОД ЛЕВЫМ ЯРУСОМ · DISCORD: ${EVENT_CONFIG.organizerDiscord}`,
    priceText: m.priceText,
    accentColor: m.color,
    code: merchGeneratedCode,
    transferTag: merchTransferTag,
    filenamePrefix: 'VIPERR-MERCH'
  });
  showToast('ЧЕК ПРЕДЗАКАЗА СКАЧАН (.PNG)');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeTicketModal();
    closeMerchModal();
    settingsModal.classList.remove('open');
  }
});

/* ======================================================================
   КОНСОЛЬ: КОМАНДЫ + ГЕНЕРАТОР VIPERR-НИКА (/nick) + НЕЙРОНКА ДАБЛ Р (/ask ИЛИ ТЕКСТ)
   ====================================================================== */
const COMMANDS = [
  { cmd: "/price", desc: "Показать цены всех зон (16 / 24 / 32 АР)", hint: "PRICES" },
  { cmd: "/buy_16", desc: "Купить билет в Обычный зал (16 АР)", hint: "16 АР" },
  { cmd: "/buy_24", desc: "Купить билет на Боковой ярус (24 АР)", hint: "24 АР" },
  { cmd: "/buy_32", desc: "Купить VIP Ложу сверху (32 АР)", hint: "32 АР" },
  { cmd: "/merch", desc: "Открыть предзаказ мерча (8–10 АР)", hint: "MERCH" },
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

function runViperrNickGen(rawNick) {
  const base = (rawNick || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14) || 'Steve';
  const leet = base.replace(/e/gi, '3').replace(/a/gi, '4').replace(/i/gi, '1');
  const variants = [`9${base}`, `Kai_${leet}`, `xX_${base}_RR`, `orph3us_${base}`];
  const roles = [
    "Зажжёт главный танцпол прямо у колонок",
    "Скупит весь бар ещё до выхода артистов",
    "Будет охранять вход в VIP, хотя сам в обычном зале",
    "Оформит предзаказ пластинки и росписи ещё до шоу",
    "Стильный наблюдатель на втором ярусе"
  ];
  const hash = [...base].reduce((a, c) => a + c.charCodeAt(0), 0);
  printTerm(`[RR.IDENTITY] Твой новый Viperr-ник: ${variants[hash % variants.length]} (или ${variants[(hash + 1) % variants.length]})`, 'ar');
  printTerm(`[РОЛЬ НА КОНЦЕРТЕ] ${roles[hash % roles.length]}`, 'vip');
}

function askDoubleROracle(question) {
  const q = question.toLowerCase();
  const openers = ["Yo, слушай сюда, в этой сууке", "Брат, no cap, на движе", "Real shit, в этом void'е", "В этой сууке только правда, listen:"];
  const op = openers[Math.floor(Math.random() * openers.length)];

  let reply = "";
  if (q.includes("вип") || q.includes("vip") || q.includes("32")) {
    reply = `${op} VIP за 32 АР — это pure luxury, еда фри и вид top-tier. Если есть АРы — бери even without thinking.`;
  } else if (q.includes("танцпол") || q.includes("16") || q.includes("зал")) {
    reply = `${op} за 16 АР на главном танцполе будет полный chaos и heavy metal. Если хочешь быть у самой сцены — твой place прямо там.`;
  } else if (q.includes("боков") || q.includes("24")) {
    reply = `${op} боковые за 24 АР — это clean обзор сверху без лишнего шума. Smart выбор, for real.`;
  } else if (q.includes("мерч") || q.includes("пластинк") || q.includes("щит") || q.includes("голов") || q.includes("роспис") || q.includes("бар")) {
    reply = `${op} хватай голову Kai или 9mice за 10 АР и роспись за 8 по предзаказу — счёт viperr, код 11105. Drip гарантирован, no cap.`;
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
      printTerm('• Обычный зал (танцпол): 16 АР', 'ar');
      printTerm('• Боковые трибуны (2 ярус, без VIP-вещей): 24 АР', 'err');
      printTerm('• VIP Ложа (2 ярус, еда + оформление): 32 АР', 'vip');
      break;
    case '/buy_16': openTicketModal('MAIN_HALL'); printTerm('Открыто окно покупки: Обычный зал (16 АР)', 'ar'); break;
    case '/buy_24': openTicketModal('SIDE_LEFT'); printTerm('Открыто окно покупки: Боковой ярус (24 АР)', 'err'); break;
    case '/buy_32': openTicketModal('VIP'); printTerm('Открыто окно покупки: VIP Ложа (32 АР)', 'vip'); break;
    case '/merch': openMerchModal('MERCH_HEAD_KAI'); printTerm('Открыт предзаказ мерча (8–10 АР)', 'ar'); break;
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

    const cmdEl = document.createElement('span');
    cmdEl.className = 'slash-cmd';
    cmdEl.textContent = item.cmd;

    const descEl = document.createElement('span');
    descEl.className = 'slash-desc';
    descEl.textContent = item.desc;

    const hintEl = document.createElement('span');
    hintEl.className = 'slash-hint';
    hintEl.textContent = item.hint;

    btn.append(cmdEl, document.createTextNode(' '), descEl, document.createTextNode(' '), hintEl);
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
syncMerchModalUI();
