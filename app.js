:root {
  --bg-void: #020203;
  --bg-panel: #08080c;
  --bg-card: #0e0e15;
  --border-dim: rgba(255, 255, 255, 0.12);
  --border-bright: rgba(255, 255, 255, 0.42);
  --text-main: #f4f4f5;
  --text-muted: #71717a;
  --accent: #e11d48;
  --accent-soft: rgba(225, 29, 72, 0.16);
  --accent-glow: rgba(225, 29, 72, 0.5);
  --diamond: #38bdf8;
  --gold: #f59e0b;
  --ok: #22c55e;
  --chrome-grad: linear-gradient(135deg, #fff 0%, #9ca3af 34%, #27272a 50%, #e4e4e7 75%, #fff 100%);
  --font-display: 'Syne', sans-serif;
  --font-goth: 'UnifrakturMaguntia', serif;
  --font-poster: 'Oswald', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --font-pixel: 'Silkscreen', monospace;
}

body.theme-chrome {
  --accent: #e4e4e7;
  --accent-soft: rgba(255, 255, 255, 0.12);
  --accent-glow: rgba(255, 255, 255, 0.36);
}
body.theme-diamond {
  --accent: #38bdf8;
  --accent-soft: rgba(56, 189, 248, 0.16);
  --accent-glow: rgba(56, 189, 248, 0.48);
}
body.theme-newyear {
  --bg-void: #030712;
  --bg-panel: #080f1f;
  --accent: #38bdf8;
  --accent-soft: rgba(56, 189, 248, 0.16);
  --accent-glow: rgba(56, 189, 248, 0.5);
  --border-dim: rgba(186, 230, 253, 0.18);
  --border-bright: rgba(186, 230, 253, 0.48);
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
input, textarea, .selectable-text, .terminal-output, .term-line { user-select: text; -webkit-user-select: text; }
::selection { background: var(--accent); color: #ffffff; }

html {
  scroll-behavior: smooth;
  background: var(--bg-void);
  color: var(--text-main);
  font-family: var(--font-mono);
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.25) #050507;
}
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: #050507; }
::-webkit-scrollbar-thumb { background: linear-gradient(180deg, rgba(255, 255, 255, 0.28), var(--accent)); border-radius: 2px; }

body {
  background: var(--bg-void);
  overflow-x: clip;
  position: relative;
  line-height: 1.5;
  transition: background-color .35s ease;
}

body.glitch-burst { animation: bodyGlitch 0.38s steps(2, end); }
body.overload-shake { animation: overloadShake 0.45s cubic-bezier(.36, .07, .19, .97); }
@keyframes bodyGlitch {
  0% { transform: translate3d(5px, -2px, 0); filter: hue-rotate(60deg) contrast(1.3); }
  50% { transform: translate3d(-5px, 2px, 0); filter: invert(0.12) saturate(1.5); }
  100% { transform: translate3d(0, 0, 0); filter: none; }
}
@keyframes overloadShake {
  0%, 100% { transform: translate3d(0, 0, 0); }
  15% { transform: translate3d(-6px, 3px, 0); }
  30% { transform: translate3d(6px, -4px, 0); }
  45% { transform: translate3d(-4px, -2px, 0); }
  65% { transform: translate3d(4px, 3px, 0); }
  85% { transform: translate3d(-2px, 1px, 0); }
}

.overload-flash {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 99980;
  opacity: 0;
  background: radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.42), var(--accent-glow) 45%, transparent 78%);
  mix-blend-mode: screen;
}
.overload-flash.active { animation: overloadPulse 0.55s ease-out forwards; }
@keyframes overloadPulse {
  0% { opacity: 0.95; }
  100% { opacity: 0; }
}

/* Оверлей сканлайнов и плёночного зерна */
.viperr-fx-overlay {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9000;
  opacity: 0.4;
  background-image:
    repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.018) 0px, rgba(255, 255, 255, 0.018) 1px, transparent 1px, transparent 3px),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.065'/%3E%3C/svg%3E");
}

/* Хромированные угловые засечки */
.hud-reticles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  background:
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 0 0 / 14px 1.5px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 0 0 / 1.5px 14px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 100% 0 / 14px 1.5px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 100% 0 / 1.5px 14px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 0 100% / 14px 1.5px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 0 100% / 1.5px 14px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 100% 100% / 14px 1.5px no-repeat,
    linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)) 100% 100% / 1.5px 14px no-repeat;
}

/* Новогодний снег и гирлянда */
#snowCanvas { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 8000; display: none; }
body.theme-newyear #snowCanvas { display: block; }

.ny-garland {
  display: none;
  position: absolute;
  bottom: -5px;
  left: 0;
  right: 0;
  height: 6px;
  pointer-events: none;
  background-image:
    radial-gradient(circle, #ef4444 2px, transparent 3px),
    radial-gradient(circle, #38bdf8 2px, transparent 3px),
    radial-gradient(circle, #f59e0b 2px, transparent 3px),
    radial-gradient(circle, #22c55e 2px, transparent 3px);
  background-size: 80px 6px;
  background-position: 0 0, 20px 0, 40px 0, 60px 0;
  animation: garlandGlow 1.8s infinite alternate ease-in-out;
}
body.theme-newyear .ny-garland { display: block; }
@keyframes garlandGlow { 0% { opacity: .55; } 100% { opacity: 1; } }

/* Искры и волна при клике */
.click-shockwave {
  position: fixed;
  left: 0;
  top: 0;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid #ffffff;
  box-shadow: 0 0 16px var(--accent), inset 0 0 10px var(--accent);
  pointer-events: none;
  z-index: 99989;
  will-change: transform, opacity;
  animation: shockwaveExpand 0.42s cubic-bezier(0.12, 0.88, 0.28, 1) forwards;
}
@keyframes shockwaveExpand {
  0% { opacity: 0.95; transform: translate3d(calc(var(--sx) - 7px), calc(var(--sy) - 7px), 0) scale(0.45); }
  100% { opacity: 0; transform: translate3d(calc(var(--sx) - 7px), calc(var(--sy) - 7px), 0) scale(6.4); }
}

.click-spark {
  position: fixed;
  left: 0;
  top: 0;
  width: var(--slen, 16px);
  height: 3px;
  pointer-events: none;
  z-index: 99990;
  clip-path: polygon(0 50%, 35% 0%, 100% 50%, 35% 100%);
  background: linear-gradient(90deg, transparent 0%, var(--accent) 45%, #ffffff 100%);
  box-shadow: 0 0 12px var(--accent), 0 0 5px #ffffff;
  will-change: transform, opacity;
  animation: sparkFly var(--sdur, 0.54s) cubic-bezier(0.12, 0.9, 0.25, 1) forwards;
}
.click-spark.neon {
  background: linear-gradient(90deg, transparent 0%, #ffffff 30%, var(--accent) 100%);
  box-shadow: 0 0 16px var(--accent), 0 0 8px var(--accent-glow);
}
body.theme-newyear .click-spark {
  background: linear-gradient(90deg, transparent 0%, #38bdf8 45%, #e0f2fe 100%);
  box-shadow: 0 0 14px #38bdf8, 0 0 6px #ffffff;
}
@keyframes sparkFly {
  0% { opacity: 1; transform: translate3d(var(--sx), calc(var(--sy) - 1.5px), 0) rotate(var(--ang)) scaleX(0.75) scaleY(1); }
  35% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(calc(var(--sx) + var(--dx)), calc(var(--sy) + var(--dy) - 1.5px), 0) rotate(var(--ang)) scaleX(0.25) scaleY(0.4); }
}

/* Безопасный GPU-курсор */
@media (hover: hover) and (pointer: fine) {
  body.custom-cursor-ready, body.custom-cursor-ready a, body.custom-cursor-ready button, body.custom-cursor-ready input { cursor: none !important; }
  .custom-cursor { position: fixed; top: 0; left: 0; width: 18px; height: 18px; pointer-events: none; z-index: 99999; opacity: 0; will-change: transform; transform: translate3d(-100px, -100px, 0); }
  body.custom-cursor-ready .custom-cursor, body.custom-cursor-ready .custom-cursor-ring { opacity: 1; }
  .custom-cursor::before, .custom-cursor::after { content: ''; position: absolute; background: #fff; box-shadow: 0 0 6px rgba(255, 255, 255, 0.7); }
  .custom-cursor::before { top: 50%; left: 0; width: 100%; height: 1.5px; transform: translateY(-50%); }
  .custom-cursor::after { left: 50%; top: 0; height: 100%; width: 1.5px; transform: translateX(-50%); }
  .custom-cursor-ring { position: fixed; top: 0; left: 0; width: 34px; height: 34px; border: 1px solid rgba(255, 255, 255, 0.42); border-radius: 50%; pointer-events: none; z-index: 99998; opacity: 0; will-change: transform; transform: translate3d(-100px, -100px, 0); transition: width .15s ease, height .15s ease, border-color .15s ease; }
  .custom-cursor.hovering::before, .custom-cursor.hovering::after { background: var(--accent); }
  .custom-cursor-ring.hovering { width: 46px; height: 46px; border-color: var(--accent); box-shadow: 0 0 18px var(--accent-glow); }
}
@media (hover: none), (pointer: coarse) { .custom-cursor, .custom-cursor-ring { display: none !important; } }

/* Заставка */
#preloader {
  position: fixed;
  inset: 0;
  z-index: 10000;
  overflow-y: auto;
  background-color: #020203;
  background-image:
    radial-gradient(circle at 50% 42%, #1b1120 0%, #020203 65%),
    linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px);
  background-size: auto, 48px 48px, 48px 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  transition: opacity .5s ease, visibility .5s ease;
}
#preloader.hidden { opacity: 0; visibility: hidden; pointer-events: none; }
.preloader-frame {
  position: relative;
  overflow: hidden;
  width: 100%;
  max-width: 540px;
  padding: 2.2rem 1.8rem 1.8rem;
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: linear-gradient(180deg, rgba(12, 12, 18, 0.94), rgba(4, 4, 7, 0.96));
  box-shadow: 0 30px 90px rgba(0, 0, 0, 0.95), 0 0 65px var(--accent-glow);
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: auto;
}
.preloader-scanline {
  position: absolute;
  left: 0;
  right: 0;
  height: 120px;
  top: -120px;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.05), transparent);
  pointer-events: none;
  animation: preScan 4.2s linear infinite;
}
@keyframes preScan { from { transform: translateY(0); } to { transform: translateY(720px); } }
.preloader-enter-btn { position: relative; z-index: 10; min-width: 220px; }
.preloader-telemetry-top,
.preloader-telemetry-bot {
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: .6rem;
  font-size: .56rem;
  letter-spacing: .18em;
  color: var(--text-muted);
  text-transform: uppercase;
}
.preloader-telemetry-top { margin-bottom: 1.35rem; }
.preloader-telemetry-bot { margin-top: 1.45rem; padding-top: .85rem; border-top: 1px dashed rgba(255, 255, 255, 0.12); }
.preloader-orbit {
  position: relative;
  padding: 15px;
  margin-bottom: 1.2rem;
  border: 1px dashed rgba(255, 255, 255, 0.26);
  border-radius: 50%;
  box-shadow: 0 0 38px var(--accent-glow);
}
.preloader-orbit-ring {
  position: absolute;
  inset: -8px;
  border-radius: 50%;
  border: 1px solid transparent;
  border-top-color: var(--accent);
  border-bottom-color: rgba(255, 255, 255, 0.45);
  animation: spinSlow 6s linear infinite reverse;
}
.preloader-sigil { width: 132px; height: 132px; display: block; animation: spinSlow 18s linear infinite; filter: drop-shadow(0 0 24px rgba(255, 255, 255, 0.3)); }
@keyframes spinSlow { from { transform: rotate(0); } to { transform: rotate(360deg); } }
.preloader-title {
  font-family: var(--font-goth);
  font-size: clamp(2.9rem, 7.2vw, 4.7rem);
  letter-spacing: .08em;
  background: var(--chrome-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  text-align: center;
  margin-bottom: .3rem;
  line-height: 1;
}
.preloader-sub { font-size: .68rem; color: var(--text-muted); letter-spacing: .22em; text-transform: uppercase; margin-bottom: 1.1rem; text-align: center; }
.preloader-boot { width: 100%; margin-bottom: 1.35rem; }
.preloader-boot-bar { width: 100%; height: 2px; background: rgba(255, 255, 255, 0.1); overflow: hidden; margin-bottom: .5rem; }
.preloader-boot-bar span { display: block; height: 100%; width: 45%; background: linear-gradient(90deg, transparent, var(--accent), #fff, transparent); animation: bootSweep 1.6s ease-in-out infinite; }
@keyframes bootSweep { from { transform: translateX(-120%); } to { transform: translateX(320%); } }
.preloader-boot-text { font-size: .56rem; letter-spacing: .2em; text-align: center; color: #a1a1aa; }

/* Хром и перелив */
.chrome-text {
  background: linear-gradient(180deg, #fff 0%, #e4e4e7 36%, #52525b 52%, #e4e4e7 84%, #fff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.chrome-shimmer {
  background: linear-gradient(105deg, #fff 0%, #d4d4d8 26%, #52525b 42%, #ffffff 50%, #52525b 58%, #e4e4e7 74%, #fff 100%);
  background-size: 240% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: chromeShimmer 7s linear infinite;
}
@keyframes chromeShimmer {
  0% { background-position: 180% 0; }
  100% { background-position: -60% 0; }
}

/* Один семантический H1 с сохранением сетки 3 колонок */
.sr-merged-h1 { display: contents; }

.hero-artist {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: clamp(2.8rem, 6vw, 5.8rem);
  line-height: .88;
  text-transform: uppercase;
  letter-spacing: -.04em;
}
.hero-artist.left { text-align: right; }
.hero-artist.right { text-align: left; }
.hero-artist span.goth {
  display: block;
  font-family: var(--font-goth);
  font-weight: 400;
  font-size: .42em;
  letter-spacing: .08em;
  color: var(--accent);
  margin-bottom: .25rem;
  text-transform: none;
  transition: text-shadow .35s ease, letter-spacing .35s ease;
}
.hero-artist.glitch-hover:hover span.goth { letter-spacing: .12em; text-shadow: 0 0 18px var(--accent-glow); }

.artist-main {
  position: relative;
  display: inline-block;
  white-space: pre-line;
  transition: transform .35s cubic-bezier(.22, 1, .36, 1), filter .35s ease;
}
.artist-main::before,
.artist-main::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  white-space: pre-line;
  pointer-events: none;
  background: none;
  -webkit-background-clip: initial;
  background-clip: initial;
  opacity: 0;
  transition: opacity .35s ease, transform .35s ease;
  mix-blend-mode: screen;
}
.artist-main::before { color: var(--accent); text-shadow: -2px 0 14px var(--accent-glow); }
.artist-main::after { color: var(--diamond); text-shadow: 2px 0 14px rgba(56, 189, 248, 0.55); }

.hero-artist.glitch-hover:hover .artist-main {
  filter: drop-shadow(-3px 0 12px var(--accent-glow)) drop-shadow(3px 0 12px rgba(56, 189, 248, 0.48));
  animation: artistCoreGlitch 1.7s cubic-bezier(.45, 0, .55, 1) infinite;
}
.hero-artist.glitch-hover:hover .artist-main::before { opacity: 0.94; animation: artistGlitchSliceA 1.15s cubic-bezier(.4, 0, .2, 1) infinite; }
.hero-artist.glitch-hover:hover .artist-main::after { opacity: 0.9; animation: artistGlitchSliceB 0.95s cubic-bezier(.4, 0, .2, 1) infinite; }

@keyframes artistCoreGlitch {
  0%, 100% { transform: translate3d(0, 0, 0) skewX(0deg); }
  18% { transform: translate3d(-1.5px, 0.5px, 0) skewX(-1.5deg); }
  22% { transform: translate3d(2px, -0.5px, 0) skewX(2deg); }
  36% { transform: translate3d(0, 0, 0) skewX(0deg); }
  58% { transform: translate3d(1.5px, 0, 0) skewX(1.2deg); }
  63% { transform: translate3d(-2px, 0.5px, 0) skewX(-2.2deg); }
  75% { transform: translate3d(0, 0, 0) skewX(0deg); }
}
@keyframes artistGlitchSliceA {
  0%   { transform: translate3d(-3px, 0, 0); clip-path: inset(8% 0 68% 0); }
  18%  { transform: translate3d(6px, -1px, 0) skewX(-5deg); clip-path: inset(18% 0 54% 0); }
  34%  { transform: translate3d(-5px, 1px, 0) skewX(4deg); clip-path: inset(44% 0 32% 0); }
  52%  { transform: translate3d(7px, 0, 0) skewX(-3deg); clip-path: inset(64% 0 12% 0); }
  70%  { transform: translate3d(-4px, -1px, 0) skewX(6deg); clip-path: inset(26% 0 46% 0); }
  86%  { transform: translate3d(4px, 1px, 0) skewX(-2deg); clip-path: inset(72% 0 6% 0); }
  100% { transform: translate3d(-3px, 0, 0); clip-path: inset(8% 0 68% 0); }
}
@keyframes artistGlitchSliceB {
  0%   { transform: translate3d(3px, 0, 0); clip-path: inset(58% 0 16% 0); }
  20%  { transform: translate3d(-6px, 1px, 0) skewX(5deg); clip-path: inset(38% 0 36% 0); }
  40%  { transform: translate3d(5px, -1px, 0) skewX(-4deg); clip-path: inset(12% 0 62% 0); }
  60%  { transform: translate3d(-7px, 0, 0) skewX(3deg); clip-path: inset(70% 0 8% 0); }
  80%  { transform: translate3d(4px, 1px, 0) skewX(-5deg); clip-path: inset(28% 0 48% 0); }
  100% { transform: translate3d(3px, 0, 0); clip-path: inset(58% 0 16% 0); }
}

/* Кнопки */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .5rem;
  padding: .82rem 1.45rem;
  font-family: var(--font-mono);
  font-size: .74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .12em;
  border: 1px solid var(--border-bright);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0.01));
  color: var(--text-main);
  text-decoration: none;
  position: relative;
  overflow: hidden;
  transition: background .2s, color .2s, border-color .2s, box-shadow .2s, transform .15s;
  cursor: pointer;
  white-space: nowrap;
}
.btn:hover { background: #fff; color: #000; border-color: #fff; box-shadow: 0 0 26px rgba(255, 255, 255, 0.28); }
.btn:active { transform: scale(0.97); }
.btn-accent { border-color: var(--accent); background: linear-gradient(180deg, var(--accent-soft), rgba(225, 29, 72, 0.06)); color: #fff; box-shadow: 0 0 20px var(--accent-soft); }
body.theme-newyear .btn-accent { background: linear-gradient(180deg, rgba(56, 189, 248, 0.24), rgba(56, 189, 248, 0.08)); }
.btn-accent:hover { background: var(--accent); color: #fff; border-color: var(--accent); box-shadow: 0 0 30px var(--accent-glow); }
body.theme-chrome .btn-accent:hover { color: #000; }
.btn-sm { padding: .46rem .8rem; font-size: .64rem; letter-spacing: .09em; }

.mini-copy-btn {
  padding: .22rem .52rem;
  font-family: var(--font-mono);
  font-size: .56rem;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  border: 1px solid var(--border-bright);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  cursor: pointer;
  transition: all .15s ease;
  flex-shrink: 0;
}
.mini-copy-btn:hover:not(:disabled) { background: #fff; color: #000; border-color: #fff; }
.mini-copy-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.btn-copy-hot { border-color: var(--accent); background: var(--accent); color: #fff; box-shadow: 0 0 14px var(--accent-glow); }
body.theme-chrome .btn-copy-hot { color: #000; }

/* Навигация + scroll progress */
.hud-nav {
  position: sticky;
  top: 0;
  z-index: 500;
  background: rgba(4, 4, 6, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-dim);
  padding: .65rem 1.4rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .9rem;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.6);
}
body.theme-newyear .hud-nav { background: rgba(3, 7, 18, 0.94); }
.scroll-progress {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  width: 0%;
  background: linear-gradient(90deg, var(--accent), #fff, var(--diamond));
  box-shadow: 0 0 12px var(--accent-glow);
  pointer-events: none;
  z-index: 5;
}
.hud-brand { display: flex; align-items: center; gap: .65rem; text-decoration: none; color: #fff; flex-shrink: 0; }
.hud-brand-text { font-family: var(--font-display); font-weight: 800; font-size: .98rem; letter-spacing: .14em; }
.hud-status { display: flex; align-items: center; gap: .85rem; font-size: .68rem; letter-spacing: .09em; color: var(--text-muted); }
.hud-sep { opacity: .4; }
.hud-ip-wrap { display: inline-flex; align-items: center; gap: .45rem; }
.hud-copy-btn {
  padding: .16rem .45rem;
  font-family: var(--font-mono);
  font-size: .54rem;
  font-weight: 700;
  letter-spacing: .08em;
  border: 1px solid var(--border-dim);
  background: rgba(255, 255, 255, 0.05);
  color: #d4d4d8;
  cursor: pointer;
  transition: all .15s ease;
}
.hud-copy-btn:hover { background: #fff; color: #000; border-color: #fff; }
.live-dot { display: inline-block; width: 7px; height: 7px; background: var(--ok); border-radius: 50%; margin-right: 4px; box-shadow: 0 0 9px var(--ok); animation: livePulse 2s ease-in-out infinite; flex-shrink: 0; }
@keyframes livePulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(0.8); } }
.hud-controls { display: flex; align-items: center; gap: .45rem; flex-wrap: nowrap; }
.hud-vault-btn { gap: .4rem; }
.vault-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--accent);
  color: #fff;
  font-size: .56rem;
  font-weight: 800;
}
body.theme-chrome .vault-badge { color: #000; }
@media (max-width: 1080px) { .hud-status { display: none; } }
@media (max-width: 640px) {
  .hud-nav { padding: .55rem .8rem; gap: .4rem; }
  .hud-brand-text { font-size: .82rem; }
  .hud-sfx-btn { display: none; }
  .hud-controls .btn-sm { padding: .4rem .55rem; font-size: .58rem; }
}

/* Общая сетка секций + Reveal */
.container { max-width: 1360px; margin: 0 auto; padding: 0 1.4rem; }
section { padding: 4.3rem 0; position: relative; border-bottom: 1px solid var(--border-dim); }
.section-head { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.25rem; }
.section-kicker { display: flex; align-items: center; gap: .75rem; font-size: .7rem; letter-spacing: .26em; text-transform: uppercase; color: var(--accent); margin-bottom: .65rem; }
.section-kicker::before { content: ''; width: 26px; height: 1px; background: var(--accent); }
.section-title { font-family: var(--font-display); font-size: clamp(1.9rem, 4.5vw, 3.3rem); font-weight: 800; line-height: .96; letter-spacing: -.02em; text-transform: uppercase; margin-bottom: .35rem; }
.live-stats-chip {
  display: inline-flex;
  align-items: center;
  gap: .5rem;
  padding: .5rem .88rem;
  border: 1px solid var(--border-bright);
  background: rgba(8, 8, 14, 0.9);
  font-size: .68rem;
  letter-spacing: .1em;
  color: #e4e4e7;
}
.live-stats-chip strong { color: var(--diamond); font-family: var(--font-pixel); }

.reveal { opacity: 0; transform: translate3d(0, 22px, 0); transition: opacity .65s cubic-bezier(.22, 1, .36, 1), transform .65s cubic-bezier(.22, 1, .36, 1); }
.reveal.in-view { opacity: 1; transform: translate3d(0, 0, 0); }

/* HERO */
.hero {
  min-height: calc(100vh - 56px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2.3rem 0 2.2rem;
  position: relative;
  background:
    radial-gradient(circle at 50% 42%, rgba(255, 255, 255, 0.07) 0%, transparent 52%),
    radial-gradient(circle at 80% 20%, var(--accent-glow) 0%, transparent 48%),
    radial-gradient(circle at 20% 80%, rgba(56, 189, 248, 0.09) 0%, transparent 44%),
    linear-gradient(180deg, var(--bg-void) 0%, #07070d 100%);
  overflow: hidden;
}
.hero::before {
  content: '';
  position: absolute;
  inset: -20%;
  pointer-events: none;
  z-index: 1;
  background:
    conic-gradient(from 155deg at 50% 8%, transparent 0deg, var(--accent-glow) 11deg, transparent 26deg, rgba(255, 255, 255, 0.09) 42deg, transparent 60deg),
    conic-gradient(from 195deg at 50% 8%, transparent 0deg, rgba(56, 189, 248, 0.13) 14deg, transparent 34deg);
  opacity: 0.6;
  animation: heroLasers 9s ease-in-out infinite alternate;
}
.hero::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: 0; height: 34%;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(ellipse at 50% 100%, var(--accent-glow) 0%, transparent 72%);
  opacity: 0.36;
}
@keyframes heroLasers {
  0% { transform: rotate(-5deg) scale(1); opacity: 0.45; }
  100% { transform: rotate(5deg) scale(1.06); opacity: 0.78; }
}
.hero-vignette { position: absolute; inset: 0; pointer-events: none; z-index: 1; background: radial-gradient(circle at 50% 50%, transparent 52%, rgba(0, 0, 0, 0.72) 100%); }
.hero-watermark { position: absolute; left: 50%; top: 46%; transform: translate(-50%, -50%); font-family: var(--font-goth); font-size: clamp(18rem, 42vw, 34rem); line-height: 1; color: rgba(255, 255, 255, 0.024); pointer-events: none; z-index: 1; }
.hero-grid-bg { position: absolute; inset: 0; background-image: linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px); background-size: 64px 64px; pointer-events: none; }
.hero-inner { width: 100%; display: flex; flex-direction: column; flex: 1; justify-content: space-between; }
.hero-top-meta { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; font-size: .68rem; color: var(--text-muted); letter-spacing: .2em; text-transform: uppercase; position: relative; z-index: 2; }
.hero-meta-accent { color: var(--accent); font-weight: 700; }
.hero-center { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 2rem; margin: 1.5rem 0; }

.hero-emblem-stage {
  perspective: 900px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  min-width: clamp(280px, 31vw, 390px);
  min-height: clamp(280px, 31vw, 390px);
}
.emblem-telemetry {
  position: absolute;
  font-family: var(--font-mono);
  font-size: .54rem;
  letter-spacing: .16em;
  color: rgba(255, 255, 255, 0.42);
  pointer-events: none;
  z-index: 4;
}
.emblem-telemetry.tl { top: 8px; left: 4px; }
.emblem-telemetry.tr { top: 8px; right: 4px; color: var(--accent); }
.emblem-telemetry.bl { bottom: 8px; left: 4px; }
.emblem-telemetry.br { bottom: 8px; right: 4px; color: var(--ok); }

#heroSnakesCanvas {
  position: absolute;
  left: 50%;
  top: 50%;
  width: clamp(340px, 39vw, 480px);
  height: clamp(340px, 39vw, 480px);
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 3;
}
.hero-emblem-card {
  width: clamp(210px, 23vw, 270px);
  height: clamp(210px, 23vw, 270px);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 2;
  will-change: transform;
  background: transparent;
  border: none;
  cursor: pointer;
}
.hero-emblem-svg { filter: drop-shadow(0 0 28px rgba(255, 255, 255, 0.24)); pointer-events: none; }
.hero-emblem-ring { position: absolute; inset: 0; border: 1px dashed rgba(255, 255, 255, 0.25); border-radius: 50%; animation: spinSlow 28s linear infinite; pointer-events: none; }
.hero-emblem-ring-inner { position: absolute; inset: 18px; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 50%; pointer-events: none; }
.hero-emblem-pulse { position: absolute; inset: 6px; border-radius: 50%; border: 1px solid var(--accent); opacity: 0; animation: emblemBreath 3.6s ease-out infinite; pointer-events: none; }
@keyframes emblemBreath {
  0% { opacity: 0.55; transform: scale(0.92); }
  100% { opacity: 0; transform: scale(1.25); }
}

.hero-bottom { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 1.45rem; }
.hero-cta-row { display: flex; flex-wrap: wrap; justify-content: center; gap: .9rem; }
.hero-specs { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--border-bright); background: linear-gradient(180deg, rgba(16, 16, 22, 0.9), rgba(7, 7, 10, 0.96)); box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65); }
.spec-box { padding: .95rem 1.2rem; border-right: 1px solid var(--border-dim); text-align: center; transition: background .2s ease; }
.spec-box:hover { background: rgba(255, 255, 255, 0.03); }
.spec-box:last-child { border-right: none; }
.spec-label { font-size: .6rem; color: var(--text-muted); letter-spacing: .18em; text-transform: uppercase; margin-bottom: .25rem; }
.spec-val { font-size: .92rem; font-weight: 700; font-family: var(--font-pixel); }
.spec-sub { font-size: .6rem; color: #a1a1aa; margin-top: .22rem; letter-spacing: .08em; }

@media (max-width: 960px) {
  .hero-center { grid-template-columns: 1fr; text-align: center; gap: 1.2rem; }
  .hero-artist.left, .hero-artist.right { text-align: center; }
  .emblem-telemetry { display: none; }
}
@media (max-width: 600px) {
  .hero-specs { grid-template-columns: 1fr; }
  .spec-box { border-right: none; border-bottom: 1px solid var(--border-dim); }
  .spec-box:last-child { border-bottom: none; }
  #heroSnakesCanvas { width: 320px; height: 320px; }
}

/* Манифест и живая лента */
.manifesto-bar {
  overflow: hidden;
  border-top: 1px solid var(--border-dim);
  border-bottom: 1px solid var(--border-dim);
  background: linear-gradient(90deg, #050508, #14101a, #050508);
  padding: .48rem 0;
  white-space: nowrap;
}
.manifesto-track {
  display: inline-flex;
  align-items: center;
  gap: 1.8rem;
  font-size: .64rem;
  font-weight: 700;
  letter-spacing: .24em;
  text-transform: uppercase;
  color: #e4e4e7;
  will-change: transform;
  animation: manifestoScroll 28s linear infinite;
}
.manifesto-sep { color: var(--accent); }
@keyframes manifestoScroll { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }

.attendees-bar { border-bottom: 1px solid var(--border-dim); background: #06060a; padding: .62rem 0; overflow: hidden; display: flex; align-items: center; position: relative; }
.attendees-label { position: relative; z-index: 3; background: var(--accent); color: #fff; font-size: .6rem; font-weight: 800; letter-spacing: .14em; padding: .28rem .75rem; margin-left: 1rem; flex-shrink: 0; text-transform: uppercase; box-shadow: 0 0 18px var(--accent-glow); }
body.theme-chrome .attendees-label { color: #000; }
.attendees-viewport { flex: 1; overflow: hidden; display: flex; mask-image: linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent); }
.attendees-track { display: flex; align-items: center; gap: 1rem; white-space: nowrap; will-change: transform; animation: attendeesScroll 38s linear infinite; padding-left: 1rem; }
.attendees-viewport:hover .attendees-track { animation-play-state: paused; }
@keyframes attendeesScroll { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-50%, 0, 0); } }
.attendee-pill { display: inline-flex; align-items: center; gap: .45rem; padding: .24rem .62rem; background: rgba(255, 255, 255, 0.04); border: 1px solid var(--border-dim); font-size: .68rem; color: #e4e4e7; }
.attendee-pill img { width: 18px; height: 18px; image-rendering: pixelated; border: 1px solid rgba(255, 255, 255, 0.25); }
.attendee-zone { font-size: .56rem; padding: 1px 5px; border: 1px solid currentColor; letter-spacing: .08em; }
.attendee-zone.vip { color: var(--gold); }
.attendee-zone.main { color: var(--diamond); }
.attendee-zone.side { color: var(--accent); }

/* Информация для гостей */
.event-info-panel {
  position: relative;
  margin-bottom: 1.5rem;
  border: 1px solid var(--border-bright);
  background: linear-gradient(180deg, rgba(16, 16, 26, 0.96) 0%, rgba(6, 6, 10, 0.98) 100%);
  padding: 1.25rem 1.4rem;
  box-shadow: 0 20px 55px rgba(0, 0, 0, 0.72);
}
.event-info-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .6rem; padding-bottom: .75rem; margin-bottom: 1rem; border-bottom: 1px solid var(--border-dim); font-size: .66rem; letter-spacing: .18em; color: var(--text-muted); }
.event-info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .85rem; }
@media (max-width: 900px) { .event-info-grid { grid-template-columns: 1fr; } }
.event-info-card { background: rgba(4, 4, 8, 0.88); border: 1px solid var(--border-dim); padding: .9rem 1rem; display: flex; flex-direction: column; gap: .35rem; transition: border-color .2s ease; }
.event-info-card:hover { border-color: var(--border-bright); }
.event-info-warn { border-color: rgba(225, 29, 72, 0.45); background: radial-gradient(circle at 100% 0%, rgba(225, 29, 72, 0.16), rgba(4, 4, 8, 0.94) 72%); }
body.theme-newyear .event-info-warn { border-color: rgba(56, 189, 248, 0.45); background: radial-gradient(circle at 100% 0%, rgba(56, 189, 248, 0.16), rgba(4, 8, 18, 0.94) 72%); }
.event-info-label { font-size: .58rem; letter-spacing: .16em; color: var(--text-muted); text-transform: uppercase; }
.event-info-val-row { display: flex; align-items: center; justify-content: space-between; gap: .5rem; flex-wrap: wrap; }
.event-info-val { font-size: .84rem; font-weight: 700; color: #fff; word-break: break-word; }
.event-info-sub { font-size: .66rem; color: #a1a1aa; line-height: 1.45; }

/* Арена и главная сцена */
.arena-architect {
  background:
    linear-gradient(to right, rgba(255, 255, 255, 0.022) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.022) 1px, transparent 1px),
    #050508;
  background-size: 32px 32px;
  border: 1px solid var(--border-bright);
  padding: 1.55rem;
  position: relative;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.8);
}
.arena-legend-bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.25rem; padding-bottom: .9rem; border-bottom: 1px solid var(--border-dim); font-size: .7rem; color: var(--text-muted); }
.legend-pills { display: flex; flex-wrap: wrap; gap: .65rem; }
.legend-pill { display: inline-flex; align-items: center; gap: .45rem; padding: .22rem .6rem; border: 1px solid var(--border-dim); background: rgba(0, 0, 0, 0.65); font-size: .63rem; color: #d4d4d8; }
.legend-dot { width: 8px; height: 8px; display: inline-block; }

.stage-banner {
  border: 1.5px solid rgba(255, 255, 255, 0.56);
  background:
    radial-gradient(ellipse at 50% 0%, var(--accent-glow) 0%, rgba(8, 8, 14, 0.98) 72%),
    linear-gradient(180deg, rgba(18, 18, 28, 0.95) 0%, rgba(4, 4, 7, 1) 100%);
  padding: 2rem 1.5rem;
  min-height: 255px;
  margin-bottom: 1.1rem;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: .55rem;
  box-shadow: 0 22px 55px rgba(0, 0, 0, 0.9), inset 0 0 70px rgba(255, 255, 255, 0.045);
}
.stage-banner::before {
  content: '';
  position: absolute;
  inset: -10% -20%;
  pointer-events: none;
  z-index: 1;
  background:
    radial-gradient(ellipse at 25% 95%, rgba(255, 255, 255, 0.14) 0%, transparent 45%),
    radial-gradient(ellipse at 75% 95%, var(--accent-glow) 0%, transparent 48%),
    radial-gradient(ellipse at 50% 100%, rgba(56, 189, 248, 0.15) 0%, transparent 56%);
  animation: stageSmokeDrift 7s ease-in-out infinite alternate;
}
.stage-banner::after {
  content: '';
  position: absolute;
  inset: -30%;
  pointer-events: none;
  z-index: 1;
  background:
    conic-gradient(from 160deg at 20% 0%, transparent 0deg, rgba(255, 255, 255, 0.12) 10deg, transparent 22deg),
    conic-gradient(from 180deg at 80% 0%, transparent 0deg, var(--accent-glow) 12deg, transparent 24deg);
  animation: stageBeamSweep 6s ease-in-out infinite alternate;
}
@keyframes stageSmokeDrift { 0% { transform: translate3d(-4%, 2%, 0) scale(1); opacity: 0.72; } 100% { transform: translate3d(4%, -2%, 0) scale(1.08); opacity: 1; } }
@keyframes stageBeamSweep { 0% { transform: rotate(-4deg); opacity: 0.55; } 100% { transform: rotate(4deg); opacity: 0.92; } }

#stageSnakesCanvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; }
.stage-banner-content { position: relative; z-index: 4; display: flex; flex-direction: column; align-items: center; gap: .5rem; max-width: 56%; text-align: center; text-shadow: 0 3px 20px rgba(0, 0, 0, 0.95); }
.stage-live-badge { display: inline-flex; align-items: center; gap: .4rem; padding: .22rem .68rem; border: 1px solid rgba(255, 255, 255, 0.25); background: rgba(4, 4, 8, 0.78); font-size: .56rem; font-weight: 700; letter-spacing: .22em; color: #e4e4e7; }
.stage-banner-title { font-family: var(--font-display); font-weight: 800; font-size: clamp(1.35rem, 3vw, 2.2rem); letter-spacing: .2em; text-transform: uppercase; text-align: center; }
.stage-sub { font-size: .66rem; letter-spacing: .24em; color: #e4e4e7; }
.stage-eq { display: flex; align-items: flex-end; gap: 4px; height: 18px; margin-top: .25rem; }
.stage-eq span { width: 3px; height: 100%; background: linear-gradient(180deg, #fff, var(--accent)); transform-origin: bottom; animation: eqBounce 1.1s ease-in-out infinite; }
.stage-eq span:nth-child(2) { animation-delay: .12s; }
.stage-eq span:nth-child(3) { animation-delay: .28s; }
.stage-eq span:nth-child(4) { animation-delay: .05s; }
.stage-eq span:nth-child(5) { animation-delay: .35s; }
.stage-eq span:nth-child(6) { animation-delay: .18s; }
.stage-eq span:nth-child(7) { animation-delay: .42s; }
.stage-eq span:nth-child(8) { animation-delay: .09s; }
.stage-eq span:nth-child(9) { animation-delay: .24s; }
@keyframes eqBounce { 0%, 100% { transform: scaleY(0.22); } 50% { transform: scaleY(1); } }
@media (max-width: 640px) { .stage-banner { min-height: 185px; padding: 1.25rem .9rem; } .stage-banner-content { max-width: 62%; } }

/* POV симулятор */
.pov-panel { display: none; margin-bottom: 1.15rem; border: 1px solid var(--border-bright); background: #040407; overflow: hidden; box-shadow: 0 18px 45px rgba(0, 0, 0, 0.75); }
.pov-panel.open { display: block; }
.pov-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .6rem; padding: .6rem 1rem; background: #0b0b12; border-bottom: 1px solid var(--border-dim); font-size: .7rem; }
.pov-actions { display: flex; gap: .4rem; flex-wrap: wrap; }
#povCanvas { width: 100%; height: auto; aspect-ratio: 920 / 255; display: block; background: #020204; }

/* Карточки зон */
.arena-floor-grid { display: grid; grid-template-columns: 200px 1fr 200px; grid-template-rows: auto auto; gap: 1rem; align-items: stretch; }
.arena-card, .terminal-wrap { overflow: hidden; position: relative; }
.arena-card::after, .terminal-wrap::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; background: radial-gradient(300px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.11), transparent 70%); transition: opacity .25s ease; }
.arena-card:hover::after, .terminal-wrap:hover::after { opacity: 1; }
.arena-card { background: linear-gradient(180deg, rgba(16, 16, 24, 0.96), rgba(8, 8, 12, 0.98)); border: 1px solid var(--border-dim); padding: 1.15rem 1rem; display: flex; flex-direction: column; justify-content: space-between; text-align: left; transition: transform .22s cubic-bezier(.22, 1, .36, 1), border-color .22s ease, box-shadow .22s ease; color: var(--text-main); font-family: var(--font-mono); }
.arena-card:hover { transform: translateY(-4px); }
.arena-card:has(.card-primary-action:focus-visible) { outline: 2px solid #fff; outline-offset: 2px; }
.card-primary-action { position: absolute; inset: 0; z-index: 1; background: transparent; border: none; cursor: pointer; }
.card-content-layer { position: relative; z-index: 2; pointer-events: none; }
.arena-card.elevated { border-top: 3px solid rgba(255, 255, 255, 0.6); box-shadow: 0 14px 32px rgba(0, 0, 0, 0.75); background: linear-gradient(180deg, rgba(24, 24, 34, 0.96) 0%, rgba(10, 10, 14, 0.98) 100%); }
.arena-card.main-hall { border-color: rgba(56, 189, 248, 0.55); background: radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.16), rgba(8, 8, 14, 0.98) 72%); min-height: 290px; text-align: center; align-items: center; padding: 2rem 2.2rem; }
.arena-card.main-hall:hover { border-color: var(--diamond); box-shadow: 0 0 38px rgba(56, 189, 248, 0.28); }
.arena-card.side-wing { border-color: rgba(225, 29, 72, 0.48); border-top: 3px solid var(--accent); min-height: 290px; padding: 1rem .95rem; }
.arena-card.side-wing:hover { border-color: var(--accent); box-shadow: 0 0 32px var(--accent-glow); }
.arena-card.vip-box { width: 58%; max-width: 400px; justify-self: center; border-color: rgba(245, 158, 11, 0.58); border-top: 3px solid var(--gold); background: radial-gradient(circle at 50% 0%, rgba(245, 158, 11, 0.16), rgba(10, 10, 14, 0.98) 78%); text-align: center; align-items: center; min-height: 112px; padding: .9rem 1rem; }
.arena-card.vip-box:hover { border-color: var(--gold); box-shadow: 0 0 32px rgba(245, 158, 11, 0.28); }
.arena-card.facility { border-style: dashed; border-color: rgba(255, 255, 255, 0.26); background: rgba(7, 7, 11, 0.96); min-height: 112px; padding: .85rem .9rem; cursor: pointer; }
.arena-card.facility:hover { border-style: solid; border-color: #fff; box-shadow: 0 0 24px rgba(255, 255, 255, 0.15); }

.zone-top-bar { display: flex; justify-content: space-between; align-items: center; gap: .4rem; width: 100%; margin-bottom: .5rem; }
.zone-pov-btn { position: relative; z-index: 4; pointer-events: auto; border: 1px solid rgba(255, 255, 255, 0.3); background: rgba(4, 4, 8, 0.88); color: #e4e4e7; font-family: var(--font-mono); font-size: .56rem; font-weight: 700; padding: .18rem .45rem; letter-spacing: .06em; transition: all .15s; cursor: pointer; }
.zone-pov-btn:hover { background: #fff; color: #000; border-color: #fff; }
.floor-tag { display: inline-block; font-size: .55rem; letter-spacing: .12em; padding: .18rem .45rem; text-transform: uppercase; border: 1px solid currentColor; }
.floor-tag.f1 { color: var(--diamond); background: rgba(56, 189, 248, 0.08); }
.floor-tag.f2 { color: var(--accent); background: rgba(225, 29, 72, 0.1); }
.floor-tag.fvip { color: var(--gold); background: rgba(245, 158, 11, 0.12); }
.floor-tag.fsub { color: #a1a1aa; border-color: rgba(255, 255, 255, 0.25); }
.zone-name { font-family: var(--font-display); font-weight: 800; font-size: 1.02rem; text-transform: uppercase; letter-spacing: .03em; margin-bottom: .35rem; color: #fff; }
.zone-desc { font-size: .69rem; color: #a1a1aa; line-height: 1.45; margin-bottom: .75rem; }
.zone-price-row { display: flex; align-items: center; justify-content: space-between; width: 100%; gap: .4rem; padding-top: .6rem; border-top: 1px dashed rgba(255, 255, 255, 0.15); }
.zone-price { font-family: var(--font-pixel); font-size: .86rem; font-weight: 700; }
.zone-cta-mini { font-size: .58rem; letter-spacing: .08em; text-transform: uppercase; color: #fff; opacity: .9; }

@media (max-width: 960px) {
  .arena-floor-grid { grid-template-columns: 1fr; }
  .arena-card.main-hall { order: 1; min-height: auto; padding: 1.5rem 1.2rem; }
  .arena-card.side-left { order: 2; min-height: auto; }
  .arena-card.side-right { order: 3; min-height: auto; }
  .arena-card.vip-box { order: 4; width: 100%; max-width: none; min-height: auto; }
  .arena-card.merch-card { order: 5; min-height: auto; }
  .arena-card.bar-card { order: 6; min-height: auto; }
}

/* Мерч/Бар дровер с SVG-карточками */
.facility-drawer { margin-top: 1.15rem; padding: 1.25rem 1.35rem; background: #09090f; border: 1px solid var(--border-bright); display: none; align-items: flex-start; justify-content: space-between; gap: 1.25rem; flex-wrap: wrap; }
.facility-drawer.open { display: flex; }
.merch-catalog-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: .7rem; margin-top: .75rem; width: 100%; }
.merch-catalog-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: .65rem;
  padding: .8rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(0, 0, 0, 0.35));
  border: 1px solid var(--border-dim);
  transition: border-color .18s ease, transform .18s ease;
}
.merch-catalog-card:hover { border-color: var(--border-bright); transform: translateY(-2px); }
.merch-svg-box { width: 42px; height: 42px; display: flex; align-items: center; justify-content: center; background: #040407; border: 1px solid var(--border-dim); flex-shrink: 0; }

.bank-copy-bar { margin-top: 1.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .8rem; padding: .95rem 1.25rem; background: linear-gradient(90deg, #08080e, #120e18, #08080e); border: 1px solid var(--border-bright); }
.bank-val-line { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; margin-top: 4px; font-size: .78rem; }
.bank-code-chip { padding: .16rem .5rem; border: 1px solid var(--border-bright); background: rgba(255, 255, 255, 0.06); font-size: .68rem; letter-spacing: .08em; }

/* 02 // RR SOUND DECK */
.vibe-section { background: radial-gradient(circle at 18% 50%, var(--accent-soft), transparent 45%), #030306; }
.vibe-deck {
  position: relative;
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 2rem;
  align-items: center;
  padding: 1.8rem;
  border: 1px solid var(--border-bright);
  background: linear-gradient(135deg, rgba(14, 14, 22, 0.96), rgba(4, 4, 8, 0.98));
  box-shadow: 0 26px 70px rgba(0, 0, 0, 0.85);
}
@media (max-width: 820px) { .vibe-deck { grid-template-columns: 1fr; justify-items: center; text-align: center; } }
.vibe-vinyl-wrap { display: flex; align-items: center; justify-content: center; }
.vibe-vinyl {
  width: 205px;
  height: 205px;
  border-radius: 50%;
  background: radial-gradient(circle, #18181b 0%, #050507 52%, #111118 54%, #020203 100%);
  border: 2px solid rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 38px rgba(0, 0, 0, 0.9), 0 0 28px var(--accent-soft);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: spinSlow 4.8s linear infinite;
  animation-play-state: paused;
}
.vibe-vinyl.spinning { animation-play-state: running; box-shadow: 0 0 42px var(--accent-glow), inset 0 0 24px rgba(255, 255, 255, 0.14); }
.vibe-grooves {
  position: absolute;
  inset: 12px;
  border-radius: 50%;
  background: repeating-radial-gradient(circle, rgba(255, 255, 255, 0.06) 0px, rgba(255, 255, 255, 0.06) 1px, transparent 2px, transparent 5px);
}
.vibe-label {
  position: relative;
  z-index: 2;
  width: 78px;
  height: 78px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #1e1b26, #06060a);
  border: 1.5px solid var(--accent);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.vibe-label-rr { font-family: var(--font-goth); font-size: 1.65rem; line-height: 1; color: #fff; }
.vibe-label-sub { font-size: .48rem; letter-spacing: .16em; color: var(--accent); margin-top: 2px; }
.vibe-controls-panel { width: 100%; display: flex; flex-direction: column; gap: .95rem; }
.vibe-head-row { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: .6rem; }
.vibe-mode-title { font-family: var(--font-display); font-size: 1.28rem; font-weight: 800; color: #fff; letter-spacing: .04em; }
.vibe-mode-sub { font-size: .68rem; color: var(--text-muted); margin-top: 2px; }
.vibe-status-pill { padding: .24rem .62rem; font-size: .58rem; font-weight: 800; letter-spacing: .16em; border: 1px solid var(--border-dim); color: var(--text-muted); background: #040407; }
.vibe-status-pill.live { border-color: var(--accent); color: #fff; background: var(--accent); box-shadow: 0 0 18px var(--accent-glow); }
body.theme-chrome .vibe-status-pill.live { color: #000; }
#vibeCanvas { width: 100%; height: 112px; display: block; background: #040408; border: 1px solid var(--border-dim); }
.vibe-presets { display: flex; flex-wrap: wrap; gap: .5rem; }
.vibe-preset-btn {
  padding: .46rem .8rem;
  background: #050509;
  border: 1px solid var(--border-dim);
  color: #a1a1aa;
  font-family: var(--font-mono);
  font-size: .64rem;
  font-weight: 700;
  cursor: pointer;
  transition: all .15s;
}
.vibe-preset-btn:hover { border-color: #fff; color: #fff; }
.vibe-preset-btn.active { border-color: var(--accent); color: #fff; background: var(--accent-soft); }
.vibe-bottom-row { display: flex; align-items: center; flex-wrap: wrap; gap: 1rem; }
.vibe-vol-wrap { display: inline-flex; align-items: center; gap: .6rem; font-size: .62rem; letter-spacing: .14em; color: var(--text-muted); }
.vibe-vol-wrap input[type="range"] { width: 130px; accent-color: var(--accent); cursor: pointer; }

/* Консоль */
.bottom-console-section { padding: 3.8rem 0 2.4rem; border-bottom: none; background: linear-gradient(180deg, var(--bg-void) 0%, #020203 100%); }
.terminal-wrap { background: #030305; border: 1px solid var(--border-bright); max-width: 920px; margin: 0 auto; position: relative; box-shadow: 0 24px 70px rgba(0, 0, 0, 0.85); }
.terminal-bar { padding: .6rem 1rem; background: #0c0c12; border-bottom: 1px solid var(--border-dim); display: flex; justify-content: space-between; align-items: center; font-size: .66rem; color: var(--text-muted); gap: .5rem; }
.terminal-output { padding: 1.1rem; height: 235px; overflow-y: auto; font-size: .76rem; line-height: 1.65; color: #a1a1aa; }
.term-line.sys { color: #fff; }
.term-line.err { color: var(--accent); }
.term-line.ar { color: var(--diamond); }
.term-line.vip { color: var(--gold); }
.term-line.ok { color: var(--ok); }
.slash-menu-wrapper { position: relative; }
.slash-autocomplete { position: absolute; bottom: 100%; left: 0; right: 0; background: #09090d; border: 1px solid var(--border-bright); border-bottom: none; max-height: 260px; overflow-y: auto; display: none; z-index: 600; }
.slash-autocomplete.open { display: block; }
.slash-head { padding: .42rem 1rem; font-size: .58rem; letter-spacing: .16em; color: var(--text-muted); background: #0f0f15; border-bottom: 1px solid var(--border-dim); display: flex; justify-content: space-between; }
.slash-item { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .64rem 1rem; background: transparent; border: none; border-bottom: 1px solid rgba(255, 255, 255, 0.05); color: #fff; font-family: var(--font-mono); text-align: left; cursor: pointer; }
.slash-item:hover, .slash-item.selected { background: var(--accent-soft); }
.slash-cmd { font-weight: 700; font-size: .78rem; color: var(--diamond); min-width: 130px; }
.slash-desc { font-size: .71rem; color: #d4d4d8; flex: 1; }
.slash-hint { font-size: .56rem; color: var(--text-muted); border: 1px solid var(--border-dim); padding: 2px 6px; }
.terminal-input-row { display: flex; align-items: center; border-top: 1px solid var(--border-dim); padding: .62rem 1rem; background: #060609; gap: .6rem; }
.slash-trigger-btn { background: rgba(56, 189, 248, 0.12); border: 1px solid rgba(56, 189, 248, 0.45); color: var(--diamond); font-family: var(--font-mono); font-weight: 800; font-size: .84rem; padding: .22rem .58rem; cursor: pointer; }
.slash-trigger-btn:hover { background: var(--diamond); color: #000; }
.terminal-input { flex: 1; background: transparent; border: none; outline: none; color: #fff; font-family: var(--font-mono); font-size: .82rem; }

/* Футер */
footer { padding: 1.5rem 1.5rem 2.8rem; text-align: center; font-size: .68rem; color: var(--text-muted); letter-spacing: .15em; }
.footer-snake-wrap { width: 175px; height: 125px; margin: 0 auto 0.25rem; position: relative; }
#footerSnakeCanvas { width: 100%; height: 100%; display: block; pointer-events: none; }
.footer-rr { font-family: var(--font-goth); font-size: 2.35rem; color: #fff; margin-bottom: .35rem; display: block; }
.footer-links { margin-top: .85rem; display: flex; justify-content: center; align-items: center; gap: .65rem; flex-wrap: wrap; }
.footer-link-btn { background: transparent; border: none; color: #a1a1aa; font-family: var(--font-mono); font-size: .62rem; letter-spacing: .14em; cursor: pointer; transition: color .15s; }
.footer-link-btn:hover { color: #fff; }

/* Модалки */
.modal-backdrop { position: fixed; inset: 0; z-index: 9500; background: rgba(0, 0, 0, 0.92); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 1rem; opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .2s ease, visibility .2s ease; overflow-y: auto; }
.modal-backdrop.open { opacity: 1; visibility: visible; pointer-events: auto; }
.modal-box { width: 100%; max-width: 820px; background: linear-gradient(180deg, #0b0b12, #050508); border: 1px solid var(--border-bright); padding: 1.75rem; position: relative; box-shadow: 0 24px 80px rgba(0, 0, 0, 0.96), 0 0 46px var(--accent-soft); margin: auto; }
.modal-close { position: absolute; top: 1rem; right: 1rem; z-index: 5; background: #040405; border: 1px solid var(--border-dim); color: #fff; width: 34px; height: 34px; font-family: var(--font-mono); cursor: pointer; }
.modal-close:hover { background: var(--accent); border-color: var(--accent); }
body.theme-chrome .modal-close:hover { color: #000; }
.modal-heading { font-family: var(--font-display); font-size: 1.38rem; text-transform: uppercase; }
.pay-steps { display: flex; align-items: center; gap: .5rem; margin-top: .5rem; font-size: .58rem; letter-spacing: .14em; color: var(--text-muted); }
.pay-step { padding: .18rem .48rem; border: 1px solid var(--border-dim); background: #040407; }
.pay-step.active { border-color: var(--diamond); color: var(--diamond); }
.pay-step-sep { opacity: .45; }

.modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1rem; }
@media (max-width: 740px) { .modal-grid { grid-template-columns: 1fr; } }
.tier-switch-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: .45rem; margin-bottom: .9rem; }
.merch-switch-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .4rem; margin-bottom: .9rem; }
@media (max-width: 480px) { .merch-switch-grid { grid-template-columns: repeat(2, 1fr); } }
.tier-mini-btn { padding: .52rem .4rem; background: #040405; border: 1px solid var(--border-dim); color: var(--text-muted); font-family: var(--font-mono); font-size: .62rem; text-align: center; transition: all .15s; cursor: pointer; }
.tier-mini-btn.active { border-color: #fff; color: #fff; background: rgba(255, 255, 255, 0.1); }
.tier-mini-btn strong { display: block; font-family: var(--font-pixel); font-size: .72rem; margin-top: 2px; color: var(--diamond); }
.form-group { margin-bottom: .85rem; }
.form-group label { display: block; font-size: .6rem; letter-spacing: .14em; text-transform: uppercase; color: var(--text-muted); margin-bottom: .35rem; }
.form-input { width: 100%; background: #030304; border: 1px solid var(--border-dim); color: #fff; font-family: var(--font-mono); font-size: .86rem; padding: .66rem .86rem; outline: none; transition: border-color .15s; }
.form-input:focus { border-color: #fff; }
.form-input[readonly] { border-color: rgba(34, 197, 94, 0.55); color: #86efac; background: rgba(34, 197, 94, 0.06); }

.bank-pay-box { background: #030305; border: 1px solid var(--border-dim); padding: .75rem; font-size: .72rem; line-height: 1.65; }
.bank-pay-line { display: flex; align-items: center; justify-content: space-between; gap: .5rem; flex-wrap: wrap; margin-bottom: .2rem; }
.bank-tag-alert {
  margin-top: .55rem;
  padding: .62rem .7rem;
  border: 1.5px solid var(--accent);
  background: var(--accent-soft);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: .6rem;
  flex-wrap: wrap;
  box-shadow: 0 0 18px var(--accent-soft);
}
.tag-alert-label { display: block; font-size: .54rem; letter-spacing: .12em; color: #f4f4f5; opacity: .88; }
.tag-alert-value { font-family: var(--font-pixel); font-size: .96rem; color: #fff; letter-spacing: .08em; }
.modal-cta-row { display: flex; gap: .5rem; flex-wrap: wrap; }
.poll-meter { width: 100%; height: 2px; background: rgba(255, 255, 255, 0.08); margin-top: .55rem; overflow: hidden; }
.poll-meter-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--diamond), var(--accent)); transition: width .2s linear; }
.verify-status-note { font-size: .68rem; color: var(--text-muted); margin-top: .45rem; line-height: 1.45; }

/* Голографическая карточка билета + 3D tilt */
.holo-ticket {
  background: linear-gradient(135deg, #101018 0%, #050508 55%, #171722 100%);
  border: 1px solid rgba(255, 255, 255, 0.36);
  padding: 1.2rem;
  position: relative;
  overflow: hidden;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.78);
  transition: transform .18s ease-out;
  transform-style: preserve-3d;
}
.holo-ticket::before {
  content: '';
  position: absolute;
  inset: -60%;
  background: linear-gradient(115deg, transparent 35%, rgba(255, 255, 255, 0.09) 46%, rgba(56, 189, 248, 0.14) 50%, rgba(225, 29, 72, 0.12) 54%, transparent 65%);
  pointer-events: none;
  animation: holoSheen 5.5s ease-in-out infinite;
}
@keyframes holoSheen { 0% { transform: translateX(-45%) rotate(12deg); } 50% { transform: translateX(45%) rotate(12deg); } 100% { transform: translateX(-45%) rotate(12deg); } }
.ticket-top-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed rgba(255, 255, 255, 0.22); padding-bottom: .72rem; margin-bottom: .95rem; position: relative; z-index: 1; }
.ticket-brand { font-family: var(--font-goth); font-size: 1.75rem; line-height: 1; }
.ticket-sub { font-size: .56rem; color: var(--text-muted); letter-spacing: .16em; }
.ticket-body-row { display: flex; gap: .8rem; align-items: center; margin-bottom: .95rem; position: relative; z-index: 1; }
.mc-avatar-box { width: 64px; height: 64px; border: 1px solid rgba(255, 255, 255, 0.34); background: #020203; flex-shrink: 0; }
.mc-avatar-box img { width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; }
.ticket-nick { font-family: var(--font-display); font-size: 1.18rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mini-qr-canvas { width: 48px; height: 48px; border: 1px solid rgba(255, 255, 255, 0.28); background: #030305; image-rendering: pixelated; flex-shrink: 0; }
.pass-code-box { margin-top: .75rem; padding: .85rem; background: rgba(3, 3, 5, 0.94); border: 1px dashed var(--border-bright); text-align: center; position: relative; z-index: 1; }
.pass-code-row { display: flex; flex-direction: column; align-items: center; gap: .45rem; margin-top: .32rem; }
.pass-code-value { font-family: var(--font-pixel); font-size: 1.08rem; letter-spacing: .14em; color: var(--diamond); }
.ticket-style-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: .35rem; margin-top: .55rem; }
.tstyle-btn { padding: .4rem .25rem; font-family: var(--font-mono); font-size: .58rem; font-weight: 700; border: 1px solid var(--border-dim); background: #040406; color: var(--text-muted); text-align: center; transition: all .15s; cursor: pointer; }
.tstyle-btn.active { border-color: #fff; color: #fff; background: rgba(255, 255, 255, 0.12); }

/* Vault («Мои чеки») */
.vault-list { display: flex; flex-direction: column; gap: .65rem; max-height: 55vh; overflow-y: auto; padding-right: 4px; }
.vault-empty { padding: 2rem 1rem; text-align: center; border: 1px dashed var(--border-dim); color: var(--text-muted); font-size: .76rem; }
.vault-item { padding: .85rem 1rem; background: #050509; border: 1px solid var(--border-dim); display: flex; flex-direction: column; gap: .45rem; }
.vault-item-top { display: flex; justify-content: space-between; align-items: center; gap: .5rem; flex-wrap: wrap; font-size: .74rem; }
.vault-item-code { font-family: var(--font-pixel); font-size: .92rem; color: var(--ok); letter-spacing: .1em; }
.vault-item-actions { display: flex; gap: .45rem; flex-wrap: wrap; margin-top: .2rem; }

/* Настройки */
.settings-grid { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; margin-bottom: 1.15rem; }
.setting-card-btn { padding: .72rem .78rem; background: #040407; border: 1px solid var(--border-dim); color: #e4e4e7; font-family: var(--font-mono); font-size: .7rem; font-weight: 700; text-align: left; display: flex; align-items: center; gap: .6rem; transition: all .15s; cursor: pointer; }
.setting-card-btn.active { border-color: var(--accent); background: rgba(255, 255, 255, 0.1); color: #fff; }
.swatch-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.settings-toggle-row { display: flex; justify-content: space-between; align-items: center; gap: .8rem; padding-top: .78rem; margin-top: .5rem; border-top: 1px solid var(--border-dim); }

/* Toast */
.toast { position: fixed; bottom: 1.4rem; right: 1.4rem; z-index: 9900; background: #0a0a0f; border: 1px solid #fff; color: #fff; padding: .75rem 1.15rem; font-size: .72rem; letter-spacing: .1em; pointer-events: none; transform: translate3d(0, 140%, 0); opacity: 0; transition: transform .25s ease, opacity .25s ease; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.85); }
.toast.show { transform: translate3d(0, 0, 0); opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  .reveal { opacity: 1; transform: none; }
}
