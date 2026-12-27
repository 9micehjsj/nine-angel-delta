/* ======================================================================
   НАСТРОЙКИ ИВЕНТА И ИНТЕГРАЦИИ С БАНКОМ DELTAMINE
   ====================================================================== */
const EVENT_CONFIG = {
  eventDate: "ДД.ММ.ГГГГ · 19:00 МСК",
  eventDoors: "Запуск зрителей на арену за 30 минут до начала (в 18:30 МСК)",
  serverIp: "MC.DELTA-MINE.FUN",
  mcVersion: "Minecraft Java 1.20.4 – 1.21.x",
  warpCommand: "/warp viperr",
  voiceMod: "Plasmo Voice (обязателен для звука концерта)",
  dressCode: "ALL BLACK // NO ARMOR · NO ELYTRA",
  rules: "Вход строго без брони и элитр — оставьте их в эндер-сундуке у входа.",
  organizerContact: "Discord / TG: @viperr_support",
  deltaBankUrl: "https://delta-mine.fun",
  bankRecipient: "VipeRR",
  bankRecipientAlt: "9mice",
  paymentNote: "Оплачивать АРы нужно одним переводом на точную сумму (16 / 24 / 32 АР) на счёт VipeRR (или 9mice).",
  verifyApiUrl: "/api"
};

const ZONES = {
  MAIN_HALL: { key: "MAIN_HALL", short: "МОШПИТ", title: "ОБЫЧНЫЙ ЗАЛ (МОШПИТ)", floor: "1 ЯРУС · ПЕРЕД СЦЕНОЙ", priceNum: 16, priceText: "16 АР", color: "#38bdf8" },
  SIDE_LEFT: { key: "SIDE_LEFT", short: "БОКОВОЙ", title: "ЛЕВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СЛЕВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  SIDE_RIGHT: { key: "SIDE_RIGHT", short: "БОКОВОЙ", title: "ПРАВЫЙ БОКОВОЙ", floor: "2 ЯРУС · СПРАВА", priceNum: 24, priceText: "24 АР", color: "#e11d48" },
  VIP: { key: "VIP", short: "VIP", title: "VIP ЛОЖА", floor: "2 ЯРУС · ПО ЦЕНТРУ", priceNum: 32, priceText: "32 АР", color: "#f59e0b" }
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
  document.getElementById('modalBankTarget').textContent = EVENT_CONFIG.bankRecipient;
  document.getElementById('openDeltaBankBtn').href = EVENT_CONFIG.deltaBankUrl;

  document.getElementById('eventDateVal').textContent = EVENT_CONFIG.eventDate;
  document.getElementById('eventDoorsVal').textContent = EVENT_CONFIG.eventDoors;
  document.getElementById('eventIpVal').textContent = EVENT_CONFIG.serverIp;
  document.getElementById('eventVersionVal').textContent = EVENT_CONFIG.mcVersion;
  document.getElementById('eventWarpVal').textContent = EVENT_CONFIG.warpCommand;
  document.getElementById('eventVoiceVal').textContent = EVENT_CONFIG.voiceMod;
  document.getElementById('eventDressCodeVal').textContent = EVENT_CONFIG.dressCode;
  document.getElementById('eventRulesVal').textContent = EVENT_CONFIG.rules;
  document.getElementById('eventSupportVal').textContent = EVENT_CONFIG.organizerContact;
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

let update3DSnakesTheme = () => {};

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
  update3DSnakesTheme(theme);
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
   ПРОРАБОТАННЫЕ 3D-ЗМЕИ (THREE.JS r149): HERO, СЦЕНА И ФУТЕР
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

    // Студийные софтбоксы для реалистичных бликов жидкого хрома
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

  const sharedEnvTexture = createStudioEnvTexture();
  const eyeMaterialRegistry = [];
  const accentLightRegistry = [];

  function createChromeMaterial(variant = 'chrome') {
    if (variant === 'steel') {
      return new THREE.MeshStandardMaterial({
        color: 0x4e4e5c,
        metalness: 0.92,
        roughness: 0.17,
        envMapIntensity: 1.55
      });
    }
    return new THREE.MeshStandardMaterial({
      color: 0xe6e6ee,
      metalness: 0.93,
      roughness: 0.14,
      envMapIntensity: 1.6
    });
  }

  function createEyeMaterial() {
    const eyeHex = getThemeEyeHex(currentSiteTheme);
    const mat = new THREE.MeshStandardMaterial({
      color: eyeHex,
      emissive: eyeHex,
      emissiveIntensity: 2.6,
      roughness: 0.1,
      metalness: 0.15
    });
    eyeMaterialRegistry.push(mat);
    return mat;
  }

  update3DSnakesTheme = (theme) => {
    const hex = getThemeEyeHex(theme);
    for (const mat of eyeMaterialRegistry) {
      mat.color.setHex(hex);
      mat.emissive.setHex(hex);
    }
    for (const light of accentLightRegistry) {
      light.color.setHex(hex);
    }
  };

  // Геометрия тела змеи через Parallel Transport Frame (без скручивания)
  function buildViperBodyGeometry(curve, opts = {}) {
    const tubularSegments = opts.tubularSegments || 108;
    const radialSegments = opts.radialSegments || 20;
    const maxRadius = opts.maxRadius || 0.16;
    const scaleRows = opts.scaleRows || 38;
    const scaleCols = opts.scaleCols || 6;
    const ridgeCount = opts.ridgeCount || 34;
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

      const neck = 0.78 + 0.24 * Math.sin(Math.min(u / 0.22, 1) * Math.PI * 0.5);
      const tailT = Math.max(0, (u - 0.30) / 0.70);
      const taper = Math.pow(Math.max(0.014, 1 - tailT), 0.76);
      const baseR = i === tubularSegments ? 0.002 * maxRadius : maxRadius * neck * taper;

      for (let j = 0; j <= radialSegments; j++) {
        const v = j / radialSegments;
        const theta = v * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const ridge = cosT > 0.15
          ? Math.pow(cosT, 6) * 0.26 * (1 - 0.42 * u) * (0.86 + 0.24 * Math.sin(u * Math.PI * 2 * ridgeCount))
          : 0;

        let scaleDisp = 0;
        if (cosT > -0.45) {
          const s1 = Math.sin(u * scaleRows * Math.PI * 2 + theta * scaleCols);
          const s2 = Math.sin(u * scaleRows * Math.PI * 2 - theta * scaleCols);
          scaleDisp = (Math.abs(s1 * s2) - 0.38) * 0.055 * (1 - 0.48 * u);
        } else {
          scaleDisp = Math.sin(u * scaleRows * Math.PI * 1.35) * 0.03 * (1 - 0.45 * u);
        }

        const rN = baseR * ((cosT < 0 ? 0.86 : 1.0) + ridge + scaleDisp) * cosT;
        const rB = baseR * (1.08 + scaleDisp) * sinT;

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

    // Сглаживание шва j = 0 и j = radialSegments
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

  // Скульптурный череп верхней челюсти гадюки
  function buildUpperSkullGeometry() {
    const steps = 18;
    const rad = 18;
    const cols = rad + 1;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = -0.14 + t * 1.14;

      // Треугольный силуэт: широкие ядовитые железы сзади -> узкая морда
      let halfW;
      if (t < 0.30) {
        halfW = 0.34 + 0.30 * Math.sin((t / 0.30) * Math.PI * 0.5);
      } else {
        const st = (t - 0.30) / 0.70;
        halfW = 0.64 * (1 - Math.pow(st, 1.32)) + 0.08 * (1 - st);
      }
      if (t > 0.94) halfW *= Math.max(0.06, (1 - t) / 0.06);

      const archH = t < 0.35
        ? 0.28 + 0.14 * (t / 0.35)
        : 0.42 * (1 - Math.pow((t - 0.35) / 0.65, 1.15)) + 0.06;

      for (let j = 0; j <= rad; j++) {
        const theta = (j / rad) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        let x = sinT * halfW;
        let y;

        if (cosT >= -0.12) {
          y = Math.max(0, cosT) * archH;
          // Надбровные гребни над глазами
          const browMask = Math.exp(-Math.pow((t - 0.52) / 0.16, 2));
          const sideMask = Math.exp(-Math.pow((Math.abs(sinT) - 0.68) / 0.22, 2));
          y += browMask * sideMask * 0.13;
          // Лёгкая центральная ложбина на морде
          if (t > 0.4 && Math.abs(sinT) < 0.3) {
            y -= 0.03 * (1 - Math.abs(sinT) / 0.3);
          }
          // Скрытая чешуя / грани
          if (t < 0.35 && cosT > 0.6) {
            y += 0.02 * Math.sin(t * 28);
          }
        } else {
          // Утопленное нёбо для приоткрытой пасти
          y = 0.02 + (cosT + 0.12) * 0.05;
          x *= 0.86;
        }

        if (i === 0 || i === steps) {
          const capScale = i === 0 ? 0.58 : 0.04;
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

  // Скульптурная нижняя челюсть
  function buildLowerJawGeometry() {
    const steps = 14;
    const rad = 14;
    const cols = rad + 1;
    const positions = [];
    const indices = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const z = t * 0.90;
      const halfW = t < 0.25
        ? 0.36 + 0.10 * (t / 0.25)
        : 0.46 * (1 - Math.pow((t - 0.25) / 0.75, 1.35)) + 0.05;
      const depth = 0.14 * (1 - 0.55 * t);

      for (let j = 0; j <= rad; j++) {
        const theta = (j / rad) * Math.PI * 2;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);

        let x = sinT * (i === steps ? 0.04 : halfW);
        let y = cosT < 0 ? cosT * depth : cosT * 0.03;
        if (i === 0) { x *= 0.65; y *= 0.65; }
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
    metalness: 0.55,
    roughness: 0.12,
    emissive: 0x18181c
  });
  const sharedTongueMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x881337,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.3
  });
  const sharedPupilMat = new THREE.MeshBasicMaterial({ color: 0x050507 });

  function buildViperHeadGroup(bodyMat, headScale = 0.28) {
    const headRoot = new THREE.Group();
    const scaled = new THREE.Group();
    scaled.scale.setScalar(headScale);
    headRoot.add(scaled);

    // Череп + выступающие надбровные шипы-дуги
    const upperSkull = new THREE.Mesh(sharedUpperSkullGeo, bodyMat);
    scaled.add(upperSkull);

    [-1, 1].forEach(side => {
      const brow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 6), bodyMat);
      brow.position.set(side * 0.33, 0.27, 0.40);
      brow.rotation.set(-Math.PI * 0.36, side * 0.24, side * -0.42);
      brow.scale.set(0.65, 1, 0.95);
      scaled.add(brow);
    });

    // Светящиеся глаза гадюки + вертикальный зрачок
    const eyeMat = createEyeMaterial();
    const eyeGeo = new THREE.SphereGeometry(0.088, 14, 12);
    const pupilGeo = new THREE.BoxGeometry(0.022, 0.11, 0.036);

    [-1, 1].forEach(side => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.33, 0.15, 0.54);
      eyeGroup.rotation.set(-0.14, side * 0.36, side * -0.18);

      const eyeMesh = new THREE.Mesh(eyeGeo, eyeMat);
      eyeMesh.scale.set(0.72, 0.62, 1.38);
      eyeGroup.add(eyeMesh);

      const pupil = new THREE.Mesh(pupilGeo, sharedPupilMat);
      pupil.position.set(side * 0.056, 0, 0.02);
      eyeGroup.add(pupil);

      scaled.add(eyeGroup);
    });

    // Два острых клыка верхней челюсти
    const fangGeo = new THREE.ConeGeometry(0.034, 0.23, 10);
    [-1, 1].forEach(side => {
      const fang = new THREE.Mesh(fangGeo, sharedFangMat);
      fang.position.set(side * 0.13, -0.09, 0.72);
      fang.rotation.set(Math.PI + 0.22, 0, side * -0.08);
      scaled.add(fang);
    });

    // Приоткрытая нижняя челюсть
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.03, 0.04);
    jawPivot.rotation.x = 0.28;
    const lowerJaw = new THREE.Mesh(sharedLowerJawGeo, bodyMat);
    jawPivot.add(lowerJaw);

    // Мини-клыки снизу
    const lowerToothGeo = new THREE.ConeGeometry(0.02, 0.11, 8);
    [-1, 1].forEach(side => {
      const lt = new THREE.Mesh(lowerToothGeo, sharedFangMat);
      lt.position.set(side * 0.09, 0.04, 0.70);
      lt.rotation.x = -0.15;
      jawPivot.add(lt);
    });
    scaled.add(jawPivot);

    // Раздвоенный шевелящийся язык
    const tonguePivot = new THREE.Group();
    tonguePivot.position.set(0, -0.02, 0.42);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.56, 6), sharedTongueMat);
    stem.rotation.x = Math.PI * 0.5;
    stem.position.z = 0.28;
    tonguePivot.add(stem);

    [-1, 1].forEach(side => {
      const fork = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.18, 6), sharedTongueMat);
      fork.rotation.x = Math.PI * 0.5;
      fork.rotation.z = side * -0.45;
      fork.position.set(side * 0.038, 0, 0.62);
      tonguePivot.add(fork);
    });
    scaled.add(tonguePivot);

    return { headRoot, jawPivot, tonguePivot, eyeMat };
  }

  function createViperFromCurve(curve, opts = {}) {
    const bodyMat = createChromeMaterial(opts.variant || 'chrome');
    const { geometry, neckFrame } = buildViperBodyGeometry(curve, opts);
    const bodyMesh = new THREE.Mesh(geometry, bodyMat);

    const headScale = opts.headScale || (opts.maxRadius ? opts.maxRadius * 1.95 : 0.30);
    const headRig = buildViperHeadGroup(bodyMat, headScale);

    // Выравнивание головы по базису (B0, N0, -T0) на точке шеи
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
    // Плавное дыхание пасти + шипение при всплеске
    viper.jawPivot.rotation.x = 0.25 + Math.sin(p * 2.1) * 0.055 + surge * 0.19;

    // Периодическое высовывание и дрожание раздвоенного языка
    const cycle = (p * 0.55) % 1;
    const active = cycle < 0.32 ? Math.sin((cycle / 0.32) * Math.PI) : 0;
    const ext = Math.max(active, surge * 0.85);
    viper.tonguePivot.scale.z = 0.25 + ext * 1.05;
    viper.tonguePivot.rotation.x = ext > 0.15 ? Math.sin(p * 28) * 0.14 : 0;
    viper.tonguePivot.rotation.y = ext > 0.15 ? Math.cos(p * 18) * 0.09 : 0;

    viper.eyeMat.emissiveIntensity = 2.4 + Math.sin(p * 3.0) * 0.4 + surge * 3.4;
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

    const hemi = new THREE.HemisphereLight(0xffffff, 0x161620, 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(getThemeEyeHex(currentSiteTheme), 1.5);
    rimLight.position.set(-5, 2, -3);
    scene.add(rimLight);
    accentLightRegistry.push(rimLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 0.85);
    fillLight.position.set(-4, -3, 5);
    scene.add(fillLight);

    return { renderer, scene, camera, rimLight };
  }

  const sceneControllers = [];

  function registerVisibilityLoop(targetEl, onResize, onTick) {
    let rafId = null;
    let isVisible = false;
    let lastTime = performance.now();
    let elapsed = 0;

    const syncSize = () => {
      onResize();
    };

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

    sceneControllers.push({ syncSize });
  }

  /* --------------------------------------------------------------------
     1. HERO: ДВЕ ПЕРЕПЛЕТАЮЩИЕСЯ ЗМЕИ ВОКРУГ 3D-КОЛЬЦА И ЭМБЛЕМЫ RR
     -------------------------------------------------------------------- */
  try {
    const heroCanvas = document.getElementById('heroSnakesCanvas');
    if (heroCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(heroCanvas, 38, 0.1, 40);
      camera.position.set(0, 0, 10.6);

      const heroRig = new THREE.Group();
      scene.add(heroRig);

      // Внутренний просвет кольца обрамляет SVG-звезду RR
      const ringMat = createChromeMaterial('steel');
      const trimMat = createChromeMaterial('chrome');
      const mainRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.058, 16, 108), ringMat);
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.022, 10, 108), trimMat);
      heroRig.add(mainRing, innerRing);

      // Декоративные засечки по сторонам света 3D-кольца
      [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(ang => {
        const notch = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
        notch.position.set(Math.cos(ang) * 2.38, Math.sin(ang) * 2.38, 0);
        notch.scale.set(0.7, 1.35, 0.7);
        notch.rotation.z = ang;
        heroRig.add(notch);
      });

      const surgeLight = new THREE.PointLight(getThemeEyeHex(currentSiteTheme), 0, 12);
      surgeLight.position.set(0, 0, 2.2);
      heroRig.add(surgeLight);
      accentLightRegistry.push(surgeLight);

      function makeHeroSnakeCurve(angleOffset) {
        const pts = [];
        const steps = 42;
        const startA = 0.52 + angleOffset;
        const arc = Math.PI * 1.92;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = startA + u * arc;
          const wave = Math.sin(u * Math.PI * 5.0) * 0.24;
          const rWave = Math.cos(u * Math.PI * 5.0) * 0.20;
          // Шея плавно выходит вперёд к зрителю, чтобы голова смотрела вперёд
          const headLift = Math.exp(-u * 11) * 0.58;
          const r = 2.38 + rWave + Math.exp(-u * 9) * 0.14;
          const z = wave + headLift;
          pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z));
        }
        return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      }

      const heroSnakeA = createViperFromCurve(makeHeroSnakeCurve(0), {
        variant: 'chrome',
        maxRadius: 0.145,
        headScale: 0.29,
        tubularSegments: 112,
        scaleRows: 42,
        initialDorsal: new THREE.Vector3(0, 0, 1),
        phase: 0
      });
      const heroSnakeB = createViperFromCurve(makeHeroSnakeCurve(Math.PI), {
        variant: 'steel',
        maxRadius: 0.145,
        headScale: 0.29,
        tubularSegments: 112,
        scaleRows: 42,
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
          heroRig.rotation.z = elapsed * 0.18 + spinImpulse;
          heroRig.position.y = Math.sin(elapsed * 1.35) * 0.08;

          surgeLight.intensity = surgeEnergy * 5.2;

          // Лёгкое слежение голов гадюк за курсором
          [heroSnakeA, heroSnakeB].forEach((s) => {
            tmpEuler.set(heroMouseNormY * 0.18, heroMouseNormX * 0.22, 0);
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
     2. MAIN STAGE: ДВЕ СИММЕТРИЧНЫЕ 3D-ЗМЕИ-СТРАЖИ НА ОБЩЕМ КАНВАСЕ
     -------------------------------------------------------------------- */
  try {
    const stageBanner = document.getElementById('stageBanner');
    const stageCanvas = document.getElementById('stageSnakesCanvas');
    if (stageBanner && stageCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(stageCanvas, 34, 0.1, 40);
      camera.position.set(0, 0.05, 6.2);

      const leftHolder = new THREE.Group();
      const rightHolder = new THREE.Group();
      scene.add(leftHolder, rightHolder);

      function makeGuardianCurve(side) {
        // side: -1 (левый страж), +1 (правый страж) — зеркально без отрицательного scale
        const pts = [
          new THREE.Vector3(side * -0.18,  0.66,  0.54), // голова (смотрит слегка к центру)
          new THREE.Vector3(side * -0.02,  0.58,  0.22), // шея
          new THREE.Vector3(side *  0.24,  0.24, -0.05), // изгиб капюшона
          new THREE.Vector3(side *  0.04, -0.14,  0.14), // средний S-изгиб
          new THREE.Vector3(side * -0.26, -0.44,  0.22), // петля основания
          new THREE.Vector3(side *  0.28, -0.66,  0.08), // кольцо сзади
          new THREE.Vector3(side *  0.46, -0.74, -0.24), // хвост уходит в тень
          new THREE.Vector3(side *  0.10, -0.76, -0.44)
        ];
        return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.55);
      }

      const leftGuard = createViperFromCurve(makeGuardianCurve(-1), {
        variant: 'chrome',
        maxRadius: 0.135,
        headScale: 0.28,
        tubularSegments: 100,
        scaleRows: 34,
        initialDorsal: new THREE.Vector3(0, 0.35, 1),
        phase: 0
      });

      const rightGuard = createViperFromCurve(makeGuardianCurve(1), {
        variant: 'chrome',
        maxRadius: 0.135,
        headScale: 0.28,
        tubularSegments: 100,
        scaleRows: 34,
        initialDorsal: new THREE.Vector3(0, 0.35, 1),
        phase: 1.55
      });

      leftHolder.add(leftGuard.group);
      rightHolder.add(rightGuard.group);

      const updateStageAnchors = () => {
        const w = Math.max(1, stageCanvas.clientWidth);
        const h = Math.max(1, stageCanvas.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const compact = w < 640;
        const sc = compact ? 0.62 : (w < 960 ? 0.82 : 0.96);
        const anchorX = Math.max(1.25, halfW * (compact ? 0.78 : 0.74));

        leftHolder.position.set(-anchorX, 0.02, 0);
        leftHolder.scale.setScalar(sc);
        leftHolder.rotation.y = 0.26;

        rightHolder.position.set(anchorX, 0.02, 0);
        rightHolder.scale.setScalar(sc);
        rightHolder.rotation.y = -0.26;
      };

      registerVisibilityLoop(
        stageBanner,
        updateStageAnchors,
        (elapsed) => {
          leftGuard.group.position.y = Math.sin(elapsed * 1.4) * 0.04;
          leftGuard.group.rotation.z = Math.sin(elapsed * 0.95) * 0.03;

          rightGuard.group.position.y = Math.sin(elapsed * 1.4 + 0.6) * 0.04;
          rightGuard.group.rotation.z = -Math.sin(elapsed * 0.95 + 0.6) * 0.03;

          animateViperFace(leftGuard, elapsed, 0);
          animateViperFace(rightGuard, elapsed, 0);

          renderer.render(scene, camera);
        }
      );
    }
  } catch (err) {
    console.warn('[Viper3D Stage]', err);
  }

  /* --------------------------------------------------------------------
     3. FOOTER: КОМПАКТНЫЙ СКРУЧЕННЫЙ 3D-УРОБОРОС НАД ЛОГОТИПОМ VIPERR
     -------------------------------------------------------------------- */
  try {
    const footerCanvas = document.getElementById('footerSnakeCanvas');
    if (footerCanvas) {
      const { renderer, scene, camera } = setupManagedRenderer(footerCanvas, 34, 0.1, 30);
      camera.position.set(0, 1.35, 4.4);
      camera.lookAt(0, 0, 0);

      const ouroRig = new THREE.Group();
      scene.add(ouroRig);

      const pts = [];
      const steps = 40;
      const startA = 0.28;
      const sweep = Math.PI * 1.76;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = startA + u * sweep;
        const r = 1.02 + Math.sin(u * Math.PI * 3) * 0.06;
        const y = Math.sin(u * Math.PI * 2) * 0.14 + (u < 0.12 ? (0.12 - u) * 0.6 : 0);
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const ouroCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);

      const ouroSnake = createViperFromCurve(ouroCurve, {
        variant: 'chrome',
        maxRadius: 0.155,
        headScale: 0.30,
        tubularSegments: 100,
        scaleRows: 34,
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
document.getElementById('copyEventWarpBtn').addEventListener('click', () => {
  copyRawText(EVENT_CONFIG.warpCommand, `Команда ${EVENT_CONFIG.warpCommand} скопирована!`);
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
  return { cls: 'main', label: 'МОШПИТ' };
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
   СИМУЛЯТОР ВИДА С МЕСТА (POV) СО ЗМЕЯМИ ПО БОКАМ СЦЕНЫ
   ====================================================================== */
const povPanel = document.getElementById('povPanel');
const povCanvas = document.getElementById('povCanvas');
const povCtx = povCanvas.getContext('2d');
let currentPovZone = null;
let povRaf = null;
let povTick = 0;

function drawPovSnakeSilhouette(ctx, x, baseY, scale, side, tick, eyeColor) {
  // side: -1 (слева от сцены), +1 (справа от сцены)
  const sway = Math.sin(tick * 1.5 + (side > 0 ? 1.1 : 0)) * 3.5;
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(side * scale, scale);

  // Тело и поднятый капюшон гадюки
  ctx.fillStyle = '#181822';
  ctx.strokeStyle = 'rgba(228, 228, 236, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.bezierCurveTo(-34, -22, -8, -36, -12 + sway * 0.4, -64);
  ctx.bezierCurveTo(-15 + sway * 0.6, -86, 4 + sway, -98, 22 + sway, -90);
  ctx.bezierCurveTo(28 + sway, -84, 24 + sway, -76, 13 + sway, -76);
  ctx.bezierCurveTo(6 + sway * 0.7, -64, 14 + sway * 0.4, -34, 2, -14);
  ctx.bezierCurveTo(-6, -4, 18, 0, 26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Раздвоенный язык
  ctx.strokeStyle = eyeColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(24 + sway, -82);
  ctx.lineTo(35 + sway, -79);
  ctx.lineTo(40 + sway, -83);
  ctx.moveTo(35 + sway, -79);
  ctx.lineTo(40 + sway, -75);
  ctx.stroke();

  // Светящийся глаз змеи
  ctx.save();
  ctx.shadowColor = eyeColor;
  ctx.shadowBlur = 10;
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.ellipse(14 + sway, -86, 3.6, 2.1, -0.22, 0, Math.PI * 2);
  ctx.fill();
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

  // Сама сцена и экран VIPERR LIVE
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

  // Силуэты двух змей-стражей с горящими глазами по бокам сцены
  const snakeScale = isVip ? 0.68 : (isLeft || isRight ? 0.78 : 0.92);
  drawPovSnakeSilhouette(povCtx, stageX + stageW * 0.11, floorY, snakeScale, 1, povTick, eyeColor);
  drawPovSnakeSilhouette(povCtx, stageX + stageW * 0.89, floorY, snakeScale, -1, povTick, eyeColor);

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
   ПОКУПКА БИЛЕТА, АВТОПРОВЕРКА, ПОВТОРНЫЙ ЗАКАЗ И СКАЧИВАНИЕ PNG (4 СТИЛЯ)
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
    note.textContent = 'Переведи АРы с указанного ника на счёт VipeRR (или 9mice) одним точным переводом — оплата подтвердится автоматически.';
    return;
  }
  const saved = localStorage.getItem(`viperr_ticket_${currentZoneKey}_${nick}`);
  note.innerHTML = saved
    ? `Оформляется новый билет. <span style="color:var(--gold)">(Ваш прошлый код: ${escapeHtml(saved)})</span>`
    : 'Переведи АРы с указанного ника на счёт VipeRR (или 9mice) одним точным переводом — оплата подтвердится автоматически.';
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
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeTicketModal(); settingsModal.classList.remove('open'); } });
document.getElementById('verifyPaymentBtn').addEventListener('click', () => verifyPayment(false));
buyAnotherTicketBtn.addEventListener('click', startAnotherTicketOrder);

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
  try {
    await document.fonts.ready;
  } catch {}

  const nick = mcNickInput.value.trim() || 'ViperrGuest';
  const z = ZONES[currentZoneKey];
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d');

  // 4 стиля PNG-билета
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

  // Тонкая готическая диагональная сетка на фоне билета
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let gx = -630; gx < 1200; gx += 46) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + 630, 630); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx + 630, 0); ctx.lineTo(gx, 630); ctx.stroke();
  }
  ctx.restore();

  // Водяной знак RR готическим шрифтом
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  ctx.font = '320px UnifrakturMaguntia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('RR', 1135, 420);
  ctx.restore();

  // Двойная рамка + хромированные угловые засечки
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

  // Готический орнамент-сигил с клыками/крыльями над разделителем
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
  ctx.fillStyle = pal.title; ctx.font = 'bold 50px Syne, sans-serif'; ctx.fillText('VIPERR // DELTA CONCERT', 70, 112);
  ctx.fillStyle = '#a1a1aa'; ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(`KAI ANGEL & 9MICE · ${pal.tag} · ${EVENT_CONFIG.serverIp}`, 70, 148);
  ctx.textAlign = 'right'; ctx.fillStyle = z.color; ctx.font = 'bold 34px "JetBrains Mono", monospace'; ctx.fillText(z.priceText, 1128, 116);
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
  ctx.fillStyle = z.color; ctx.font = 'bold 26px "JetBrains Mono", monospace'; ctx.fillText(`${z.title} (${z.floor})`, 280, 372);
  ctx.fillStyle = '#71717a'; ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText(`DRESS CODE: ALL BLACK · NO ARMOR · ${EVENT_CONFIG.warpCommand.toUpperCase()}`, 280, 408);

  ctx.fillStyle = 'rgba(4,4,8,0.88)'; ctx.fillRect(70, 445, 1060, 110);
  ctx.strokeStyle = z.color; ctx.lineWidth = 2; ctx.strokeRect(70, 445, 1060, 110);
  ctx.fillStyle = '#94a3b8'; ctx.font = '16px "JetBrains Mono", monospace'; ctx.fillText('ACCESS CODE (КОД ПРОХОДА НА АРЕНУ)', 100, 482);
  ctx.fillStyle = generatedCode ? '#22c55e' : '#e11d48'; ctx.font = 'bold 34px "JetBrains Mono", monospace';
  ctx.fillText(generatedCode || `ОЖИДАЕТСЯ ОПЛАТА (${currentTransferTag})`, 100, 528);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#52525b';
  ctx.font = '24px UnifrakturMaguntia, serif';
  ctx.fillText('Viperr Cult', 1102, 525);
  ctx.textAlign = 'left';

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
