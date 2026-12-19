// src/qqSpeedHud.js
// 大丰漫游 — 仿《QQ飞车》端游经典漂移集气与氮气竞速 HUD（纯离线、零外部资源）

const ALLOWED_MODES = new Set([1, 2, 4]);

const MODE_META = {
  1: { label: '自行车', maxKmh: 70, majorStep: 10, minorDiv: 2, labelStep: 10, redStart: 50 },
  2: { label: '汽车', maxKmh: 180, majorStep: 20, minorDiv: 2, labelStep: 20, redStart: 140 },
  4: { label: '摩托', maxKmh: 140, majorStep: 10, minorDiv: 2, labelStep: 20, redStart: 110 },
};

const DIAL_SIZE = 176;
const DIAL_DPR = 2;
const DIAL_CX = DIAL_SIZE * 0.5;
const DIAL_CY = DIAL_SIZE * 0.5;
const START_ANG = (150 * Math.PI) / 180;
const END_ANG = (390 * Math.PI) / 180;
const SPAN_ANG = END_ANG - START_ANG; // 240 deg

// 预生成确定性速度线粒子池（零每帧 GC）
const SPEED_RAY_COUNT = 48;
const SPEED_RAYS = Array.from({ length: SPEED_RAY_COUNT }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 4.56) * 24634.6345;
  const s3 = Math.sin(i * 39.425 + 7.89) * 19531.1234;
  const r1 = s1 - Math.floor(s1);
  const r2 = s2 - Math.floor(s2);
  const r3 = s3 - Math.floor(s3);
  return {
    angle: (i / SPEED_RAY_COUNT) * Math.PI * 2 + (r1 - 0.5) * 0.11,
    phase: r2,
    speed: 1.35 + r3 * 1.45,
    innerFrac: 0.44 + r1 * 0.24,
    lenFrac: 0.24 + r2 * 0.28,
    width: 1.4 + r3 * 2.8,
    tier: i % 3,
  };
});

const state = {
  initialized: false,
  visible: false,
  hudRoot: null,
  onNitro: null,
  onMiniBoost: null,

  // DOM & Canvas 引用
  speedCanvas: null,
  speedCtx: null,
  panelEl: null,
  dialCanvas: null,
  dialCtx: null,
  n2oSlots: [],
  miniBtn: null,
  miniTimerEl: null,
  chargeWrap: null,
  chargeFill: null,
  chargePctEl: null,
  bannerEl: null,
  bannerTextEl: null,
  bannerSubEl: null,

  // Canvas 尺寸与脏标记
  speedW: 0,
  speedH: 0,
  speedDpr: 1,
  speedDirty: false,
  lastDialKey: '',

  // 动画内部时钟与平滑值
  animTime: 0,
  displayKmh: 0,
  displayCharge: 0,
  chargeIsPct: false,
  miniReadyPeak: 1,

  // 特技/边沿检测状态
  prevMode: -1,
  prevNitroTime: 0,
  prevMiniTime: 0,
  prevCards: 0,
  prevCharge: 0,
  prevDrifting: false,
  driftingDur: 0,
  driftGainAccum: 0,
  lastMiniTriggerAt: -99,
  lastNitroTriggerAt: -99,
  miniStreak: 0,
  lastWheelieBannerAt: -99,
  lastLeanBannerAt: -99,
  leanHoldDur: 0,
  wasWheelie: false,
  bannerPriority: 0,
  bannerUntil: 0,
  bannerHideTimer: 0,
  lastExtBanner: '',

  // DOM 差异缓存（避免高频无意义写入）
  dom: {
    n2oCards: -1,
    nitroActive: false,
    miniReady: false,
    miniBarStep: -1,
    chargePctInt: -1,
    chargeBarStep: -1,
    drifting: false,
    chargeFull: false,
    boostMode: 0,
  },
};

function safeNum(v, fallback = 0) {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return v < lo ? lo : v > hi ? hi : v;
}

function drawRoundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function createN2oBottleSvg(idx) {
  const gid = `qqN2oBodyGrad_${idx}`;
  const hid = `qqN2oShineGrad_${idx}`;
  return `
    <svg class="qq-n2o-svg" viewBox="0 0 36 52" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#9BF7FF"/>
          <stop offset="35%" stop-color="#00D8FF"/>
          <stop offset="78%" stop-color="#007BFF"/>
          <stop offset="100%" stop-color="#003E9C"/>
        </linearGradient>
        <linearGradient id="${hid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.92)"/>
          <stop offset="55%" stop-color="rgba(255,255,255,0.18)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
        </linearGradient>
      </defs>
      <rect class="qq-n2o-valve" x="14" y="2" width="8" height="4" rx="1.2"/>
      <rect class="qq-n2o-neck" x="15.5" y="6" width="5" height="4.5" rx="1"/>
      <path class="qq-n2o-shell" fill="url(#${gid})"
        d="M11 12.5 C11 10.2 13.4 9.5 18 9.5 C22.6 9.5 25 10.2 25 12.5 L27.2 17.5 C27.8 18.8 28 20.1 28 21.6 L28 44.5 C28 47.4 25.7 49.5 22.8 49.5 L13.2 49.5 C10.3 49.5 8 47.4 8 44.5 L8 21.6 C8 20.1 8.2 18.8 8.8 17.5 Z"/>
      <rect class="qq-n2o-band" x="8" y="22.5" width="20" height="14.5" rx="1"/>
      <path class="qq-n2o-shine" fill="url(#${hid})" d="M11 16.5 L14.2 16.5 L13.4 46 L10.6 46 Z"/>
      <text class="qq-n2o-label" x="18" y="33.2" text-anchor="middle">N2O</text>
    </svg>
  `;
}

function createBoltSvg() {
  return `
    <svg class="qq-mini-bolt" viewBox="0 0 16 18" aria-hidden="true">
      <path d="M9.8 0.8 L1.8 10.1 L7.3 10.1 L5.9 17.2 L14.2 7.5 L8.6 7.5 Z"/>
    </svg>
  `;
}

function readTelemetry(drive) {
  const sport = (drive && typeof drive.sport === 'object' && drive.sport) ? drive.sport : {};
  const mode = Number.isFinite(drive.mode) ? (drive.mode | 0) : 0;

  // 读取车速 km/h（兼容 kmh / speedKmh / speed(m/s)）
  let rawKmh = 0;
  if (Number.isFinite(drive.kmh)) {
    rawKmh = drive.kmh;
  } else if (Number.isFinite(drive.speedKmh)) {
    rawKmh = drive.speedKmh;
  } else if (Number.isFinite(sport.kmh)) {
    rawKmh = sport.kmh;
  } else if (Number.isFinite(drive.speed)) {
    rawKmh = drive.speed * 3.6;
  }
  const kmh = clamp(Math.abs(rawKmh), 0, 420);

  // 读取集气值并归一化到 0..1（自动适配 0..1 与 0..100）
  let charge = 0;
  if (Number.isFinite(sport.chargePct)) {
    charge = sport.chargePct / 100;
  } else if (Number.isFinite(sport.nitroPct)) {
    charge = sport.nitroPct / 100;
  } else {
    const rawCharge = Number.isFinite(sport.nitroCharge) ? sport.nitroCharge
      : Number.isFinite(sport.charge) ? sport.charge
      : Number.isFinite(sport.nitro) ? sport.nitro
      : Number.isFinite(sport.gauge) ? sport.gauge
      : Number.isFinite(sport.gas) ? sport.gas
      : Number.isFinite(drive.nitro) ? drive.nitro
      : 0;
    const rawMax = Number.isFinite(sport.chargeMax) && sport.chargeMax > 0 ? sport.chargeMax
      : Number.isFinite(sport.nitroMax) && sport.nitroMax > 0 ? sport.nitroMax
      : 0;
    if (rawMax > 0) {
      charge = rawCharge / rawMax;
    } else {
      if (rawCharge > 1.05) state.chargeIsPct = true;
      charge = state.chargeIsPct ? rawCharge / 100 : rawCharge;
    }
  }
  charge = clamp(charge, 0, 1);

  const nitroTime = Math.max(0, safeNum(sport.nitroTime, 0));
  const miniBoostTime = Math.max(0, safeNum(sport.miniBoostTime, 0));
  const miniReady = typeof sport.miniReady === 'boolean'
    ? (sport.miniReady ? 1 : 0)
    : Math.max(0, safeNum(sport.miniReady, 0));
  const n2oCards = clamp(Math.floor(safeNum(sport.n2oCards, 0)), 0, 2);

  const driftAngle = Math.abs(safeNum(sport.driftAngle, safeNum(sport.slipAngle, 0)));
  const isDrifting = Boolean(
    sport.drifting
    || sport.isDrifting
    || drive.drifting
    || safeNum(sport.driftTime, 0) > 0.02
    || safeNum(sport.drift, 0) > 0.18
    || (driftAngle > 0.10 && kmh > 14)
  );

  const wheeliePitch = Math.abs(safeNum(sport.wheeliePitch, safeNum(sport.wheelieAngle, 0)));
  const isWheelie = (mode === 1 || mode === 4) && Boolean(
    sport.wheelie
    || sport.isWheelie
    || safeNum(sport.wheelieTime, 0) > 0.05
    || wheeliePitch > 0.16
  );

  const leanAbs = Math.max(
    Math.abs(safeNum(sport.lean, 0)),
    Math.abs(safeNum(sport.leanAngle, 0)),
    Math.abs(safeNum(sport.roll, 0)),
    Math.abs(safeNum(drive.lean, 0))
  );

  const isExtremeLeanFlag = Boolean(sport.extremeLean || sport.superLean);
  const isCwwFlag = Boolean(sport.cww || sport.isCww || sport.cwwBoost);
  const isDoubleMiniFlag = Boolean(sport.doubleMini || sport.doubleBoost || safeNum(sport.miniCombo, 0) >= 2);

  const extBanner = typeof sport.comboTag === 'string' && sport.comboTag && safeNum(sport.comboTimer, 1) > 0
    ? sport.comboTag
    : typeof sport.bannerText === 'string' && sport.bannerText
    ? sport.bannerText
    : typeof sport.trickText === 'string' && sport.trickText
      ? sport.trickText
      : typeof sport.stuntText === 'string' && sport.stuntText
        ? sport.stuntText
        : '';

  return {
    mode,
    kmh,
    charge,
    nitroTime,
    miniBoostTime,
    miniReady,
    n2oCards,
    isDrifting,
    isWheelie,
    leanAbs,
    isExtremeLeanFlag,
    isCwwFlag,
    isDoubleMiniFlag,
    extBanner,
    realGear: mode === 2 ? drive.car?.gear : drive.cycle?.gear,
  };
}

function mountDom(hudRoot) {
  // 1. 全屏边缘速度线层
  let speedCanvas = document.getElementById('speedLinesCanvas');
  if (!speedCanvas) {
    speedCanvas = document.createElement('canvas');
    speedCanvas.id = 'speedLinesCanvas';
    speedCanvas.className = 'qq-speed-lines is-hidden';
    speedCanvas.setAttribute('aria-hidden', 'true');
    hudRoot.appendChild(speedCanvas);
  }
  state.speedCanvas = speedCanvas;
  state.speedCtx = speedCanvas.getContext('2d');

  // 2. 中下方连喷特技跳字 Banner
  let bannerEl = document.getElementById('qqComboBanner');
  if (!bannerEl) {
    bannerEl = document.createElement('div');
    bannerEl.id = 'qqComboBanner';
    bannerEl.className = 'qq-combo-banner is-hidden';
    bannerEl.setAttribute('aria-live', 'polite');
    bannerEl.innerHTML = `
      <div class="qq-combo-streak" aria-hidden="true"></div>
      <div class="qq-combo-main">
        <span class="qq-combo-wing qq-combo-wing-l" aria-hidden="true"></span>
        <span class="qq-combo-text"></span>
        <span class="qq-combo-wing qq-combo-wing-r" aria-hidden="true"></span>
      </div>
      <div class="qq-combo-sub"></div>
    `;
    hudRoot.appendChild(bannerEl);
  }
  state.bannerEl = bannerEl;
  state.bannerTextEl = bannerEl.querySelector('.qq-combo-text');
  state.bannerSubEl = bannerEl.querySelector('.qq-combo-sub');

  // 3. 右下角竞速仪表 + 集气氮气槽面板
  let panelEl = document.getElementById('qqSpeedPanel');
  if (!panelEl) {
    panelEl = document.createElement('div');
    panelEl.id = 'qqSpeedPanel';
    panelEl.className = 'qq-speed-panel is-hidden';
    panelEl.innerHTML = `
      <div class="qq-panel-top">
        <div class="qq-side-col">
          <div class="qq-n2o-rack" aria-label="N2O 氮气卡槽">
            <button type="button" class="qq-n2o-slot" data-slot="0" data-filled="0" tabindex="-1" title="释放 N2O 大喷 [Ctrl]">
              <span class="qq-n2o-glow" aria-hidden="true"></span>
              ${createN2oBottleSvg(0)}
              <span class="qq-key-badge">Ctrl</span>
            </button>
            <button type="button" class="qq-n2o-slot" data-slot="1" data-filled="0" tabindex="-1" title="释放 N2O 大喷 [Ctrl]">
              <span class="qq-n2o-glow" aria-hidden="true"></span>
              ${createN2oBottleSvg(1)}
              <span class="qq-key-badge">Ctrl</span>
            </button>
          </div>
          <button type="button" class="qq-mini-btn" data-ready="0" tabindex="-1" title="触发小喷 [Shift]">
            <span class="qq-mini-inner">
              ${createBoltSvg()}
              <span class="qq-mini-label">小喷就绪</span>
              <span class="qq-mini-key">Shift</span>
            </span>
            <span class="qq-mini-timer" aria-hidden="true"></span>
          </button>
        </div>
        <div class="qq-dial-wrap">
          <canvas class="qq-dial-canvas" width="${DIAL_SIZE * DIAL_DPR}" height="${DIAL_SIZE * DIAL_DPR}" aria-label="竞速车速表"></canvas>
        </div>
      </div>
      <div class="qq-charge-bar-wrap" data-drifting="0" data-full="0" data-boost="0">
        <div class="qq-charge-header">
          <span class="qq-charge-tag">N2O 集气</span>
          <span class="qq-charge-pct">0%</span>
        </div>
        <div class="qq-charge-track">
          <div class="qq-charge-fill"></div>
          <div class="qq-charge-ticks" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    `;
    hudRoot.appendChild(panelEl);
  }

  state.panelEl = panelEl;
  state.dialCanvas = panelEl.querySelector('.qq-dial-canvas');
  state.dialCtx = state.dialCanvas.getContext('2d');
  state.n2oSlots = Array.from(panelEl.querySelectorAll('.qq-n2o-slot'));
  state.miniBtn = panelEl.querySelector('.qq-mini-btn');
  state.miniTimerEl = panelEl.querySelector('.qq-mini-timer');
  state.chargeWrap = panelEl.querySelector('.qq-charge-bar-wrap');
  state.chargeFill = panelEl.querySelector('.qq-charge-fill');
  state.chargePctEl = panelEl.querySelector('.qq-charge-pct');

  // 交互事件：阻止向底层 3D 画布冒泡，并在点击后失焦防止空格误触
  const stopPointer = (e) => {
    e.stopPropagation();
  };

  for (const slot of state.n2oSlots) {
    slot.addEventListener('pointerdown', stopPointer);
    slot.addEventListener('click', (e) => {
      e.stopPropagation();
      slot.blur();
      if (typeof state.onNitro === 'function') {
        state.onNitro();
      }
    });
  }

  if (state.miniBtn) {
    state.miniBtn.addEventListener('pointerdown', stopPointer);
    state.miniBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.miniBtn.blur();
      if (typeof state.onMiniBoost === 'function') {
        state.onMiniBoost();
      }
    });
  }
}

function clearSpeedLines() {
  if (!state.speedCtx || !state.speedCanvas) return;
  if (state.speedDirty) {
    state.speedCtx.setTransform(1, 0, 0, 1, 0, 0);
    state.speedCtx.clearRect(0, 0, state.speedCanvas.width, state.speedCanvas.height);
    state.speedDirty = false;
  }
}

function renderSpeedLines(nitroTime, miniBoostTime, kmh) {
  const ctx = state.speedCtx;
  const canvas = state.speedCanvas;
  if (!ctx || !canvas) return;

  const isNitro = nitroTime > 0;
  const isMini = miniBoostTime > 0;

  if (!isNitro && !isMini) {
    clearSpeedLines();
    return;
  }

  const w = Math.max(1, window.innerWidth | 0);
  const h = Math.max(1, window.innerHeight | 0);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  if (w !== state.speedW || h !== state.speedH || dpr !== state.speedDpr) {
    state.speedW = w;
    state.speedH = h;
    state.speedDpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = h * 0.5;
  const diagR = Math.max(10, Math.hypot(cx, cy));
  const speedFactor = clamp(0.68 + kmh / 240, 0.68, 1.35);
  const t = state.animTime;

  const isCww = isNitro && isMini;
  const fadeAlpha = isNitro
    ? clamp(nitroTime < 0.35 ? nitroTime / 0.35 : 1, 0.15, 1)
    : clamp(miniBoostTime < 0.22 ? miniBoostTime / 0.22 : 1, 0.15, 1);

  // 1. 边缘柔光晕影（中心完全透明，绝不遮挡道路视野）
  const vignette = ctx.createRadialGradient(cx, cy, diagR * 0.42, cx, cy, diagR * 1.04);
  if (isNitro) {
    vignette.addColorStop(0, 'rgba(0, 210, 255, 0)');
    vignette.addColorStop(0.68, `rgba(0, 200, 255, ${(0.07 * fadeAlpha).toFixed(3)})`);
    vignette.addColorStop(1, `rgba(0, 125, 255, ${(0.28 * fadeAlpha).toFixed(3)})`);
  } else {
    vignette.addColorStop(0, 'rgba(255, 190, 70, 0)');
    vignette.addColorStop(0.72, `rgba(255, 178, 60, ${(0.06 * fadeAlpha).toFixed(3)})`);
    vignette.addColorStop(1, `rgba(255, 125, 25, ${(0.22 * fadeAlpha).toFixed(3)})`);
  }
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // 2. 放射状高速速度线（大喷：蓝青长锐线；小喷：暖金短促线；叠喷：蓝金双色）
  const rayCount = isNitro ? SPEED_RAY_COUNT : 30;
  const rateScale = (isNitro ? 3.2 : 4.2) * speedFactor;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (let i = 0; i < rayCount; i++) {
    const ray = SPEED_RAYS[i];
    const cycle = (ray.phase + t * ray.speed * rateScale) % 1;
    const pulse = Math.sin(cycle * Math.PI);
    if (pulse <= 0.04) continue;

    // 线条沿径向由内向外爆发冲刺
    const baseInner = isNitro ? ray.innerFrac : (0.56 + (ray.innerFrac - 0.44) * 0.9);
    const r0 = diagR * (baseInner + cycle * 0.18);
    const rayLen = diagR * (isNitro ? ray.lenFrac : ray.lenFrac * 0.62) * (0.75 + pulse * 0.45);
    const r1 = r0 + rayLen;

    const jitter = Math.sin(t * 22 + i * 3.1) * 0.004;
    const ang = ray.angle + jitter;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const px = -sin;
    const py = cos;

    const x0 = cx + cos * r0;
    const y0 = cy + sin * r0;
    const x1 = cx + cos * r1;
    const y1 = cy + sin * r1;

    const halfW = ray.width * (isNitro ? 0.92 : 0.72) * (0.65 + pulse * 0.5);
    const lineAlpha = pulse * fadeAlpha * (ray.tier === 0 ? 0.78 : 0.48);

    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    const useGold = !isNitro || (isCww && ray.tier === 2);
    if (useGold) {
      grad.addColorStop(0, 'rgba(255, 224, 130, 0)');
      grad.addColorStop(0.35, `rgba(255, 184, 77, ${(lineAlpha * 0.75).toFixed(3)})`);
      grad.addColorStop(0.85, `rgba(255, 245, 200, ${lineAlpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
    } else {
      grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      grad.addColorStop(0.32, `rgba(0, 229, 255, ${(lineAlpha * 0.78).toFixed(3)})`);
      grad.addColorStop(0.82, `rgba(215, 252, 255, ${lineAlpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 140, 255, 0)');
    }

    // 内尖外粗锥形光刃
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 + px * halfW, y1 + py * halfW);
    ctx.lineTo(x1 - px * halfW, y1 - py * halfW);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
  state.speedDirty = true;
}

function computeGear(mode, displayKmh, nitroTime) {
  const meta = MODE_META[mode] || MODE_META[2];
  if (nitroTime > 0) return 6;
  const ratio = clamp(displayKmh / Math.max(1, meta.maxKmh * 0.84), 0, 1);
  return clamp(Math.floor(ratio * 6) + 1, 1, 6);
}

function renderDial(tel) {
  const ctx = state.dialCtx;
  if (!ctx) return;

  const meta = MODE_META[tel.mode] || MODE_META[2];
  const kmh = clamp(state.displayKmh, 0, 420);
  const charge = clamp(state.displayCharge, 0, 1);
  const isNitro = tel.nitroTime > 0;
  const isMini = tel.miniBoostTime > 0;
  const isCww = isNitro && isMini;
  const isFull = charge >= 0.992 || (tel.n2oCards >= 2 && charge >= 0.95);
  const gear = Number.isFinite(tel.realGear) && tel.realGear !== 0 ? tel.realGear : computeGear(tel.mode, kmh, tel.nitroTime);

  // 静止且无流光动画时跳过重绘
  const needsAnim = isNitro || isMini || tel.isDrifting || isFull || Math.abs(tel.kmh - kmh) > 0.15;
  const staticKey = `${tel.mode}|${Math.round(kmh * 4)}|${Math.round(charge * 200)}|${gear}|${tel.n2oCards}`;
  if (!needsAnim && staticKey === state.lastDialKey) {
    return;
  }
  state.lastDialKey = needsAnim ? '' : staticKey;

  const t = state.animTime;
  const cx = DIAL_CX;
  const cy = DIAL_CY;
  const speedRatio = clamp(kmh / meta.maxKmh, 0, 1.03);
  const jitter = (isNitro || speedRatio > 0.88) ? Math.sin(t * 48) * 0.009 : 0;
  const needleAng = START_ANG + clamp(speedRatio, 0, 1.02) * SPAN_ANG + jitter;

  ctx.setTransform(DIAL_DPR, 0, 0, DIAL_DPR, 0, 0);
  ctx.clearRect(0, 0, DIAL_SIZE, DIAL_SIZE);

  // 1. 深海钛黑半透底盘
  const baseGrad = ctx.createRadialGradient(cx, cy - 12, 8, cx, cy, 82);
  baseGrad.addColorStop(0, 'rgba(18, 34, 58, 0.88)');
  baseGrad.addColorStop(0.58, 'rgba(9, 17, 31, 0.92)');
  baseGrad.addColorStop(1, 'rgba(4, 9, 18, 0.96)');

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 81, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // 外缘钛金属双环
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = isNitro
    ? 'rgba(0, 235, 255, 0.72)'
    : isMini
      ? 'rgba(255, 196, 86, 0.68)'
      : 'rgba(128, 185, 232, 0.36)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 78.2, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.stroke();

  // 内科技装饰环
  ctx.beginPath();
  ctx.arc(cx, cy, 67.5, START_ANG, END_ANG);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(110, 180, 235, 0.22)';
  ctx.stroke();

  // 2. 外圈 240° 弧形 N2O 集气进度环
  const R_CHARGE = 73.5;
  ctx.lineCap = 'butt';

  // 暗槽底轨
  ctx.beginPath();
  ctx.arc(cx, cy, R_CHARGE, START_ANG, END_ANG);
  ctx.lineWidth = 7.4;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.085)';
  ctx.stroke();

  // 集气动态流光填充弧
  const displayFill = isNitro ? Math.max(charge, clamp(tel.nitroTime / 2.8, 0.15, 1)) : charge;
  if (displayFill > 0.004) {
    const fillEnd = START_ANG + displayFill * SPAN_ANG;
    const flowShift = (Math.sin(t * 6.5) + 1) * 0.5;
    const chargeGrad = ctx.createLinearGradient(cx - 75, cy + 40, cx + 75, cy - 40);

    if (isNitro) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 14);
      chargeGrad.addColorStop(0, '#009DFF');
      chargeGrad.addColorStop(0.5, pulse > 0.5 ? '#7CFFFF' : '#00E5FF');
      chargeGrad.addColorStop(1, isCww ? '#FFE07D' : '#FFFFFF');
    } else if (isFull) {
      const flash = 0.5 + 0.5 * Math.sin(t * 13);
      chargeGrad.addColorStop(0, flash > 0.5 ? '#66F3FF' : '#00D4FF');
      chargeGrad.addColorStop(0.5, '#FFFFFF');
      chargeGrad.addColorStop(1, flash > 0.5 ? '#FFFFFF' : '#00E5FF');
    } else if (tel.isDrifting) {
      // 漂移时：青蓝 #00E5FF → 暖金 #FFB84D 实时流光
      chargeGrad.addColorStop(0, '#00E5FF');
      chargeGrad.addColorStop(clamp(0.42 + flowShift * 0.24, 0.2, 0.8), '#56F2FF');
      chargeGrad.addColorStop(1, '#FFB84D');
    } else {
      chargeGrad.addColorStop(0, '#008CFF');
      chargeGrad.addColorStop(0.55, '#00E5FF');
      chargeGrad.addColorStop(1, '#8CF7FF');
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R_CHARGE, START_ANG, fillEnd);
    ctx.lineWidth = 7.4;
    ctx.strokeStyle = chargeGrad;
    ctx.shadowColor = isFull || isNitro
      ? 'rgba(130, 248, 255, 0.92)'
      : tel.isDrifting
        ? 'rgba(255, 184, 77, 0.82)'
        : 'rgba(0, 229, 255, 0.65)';
    ctx.shadowBlur = isFull || isNitro ? 10 : tel.isDrifting ? 8 : 5;
    ctx.stroke();

    // 漂移/满气沿弧扫动高光条
    if ((tel.isDrifting || isFull || isNitro) && displayFill > 0.08) {
      const sweepSpan = 0.28;
      const sweepPos = (t * (isNitro ? 1.8 : 1.35)) % Math.max(0.08, displayFill);
      const s0 = START_ANG + Math.max(0, sweepPos - sweepSpan * 0.5) * SPAN_ANG;
      const s1 = START_ANG + Math.min(displayFill, sweepPos + sweepSpan * 0.5) * SPAN_ANG;
      if (s1 > s0 + 0.01) {
        ctx.beginPath();
        ctx.arc(cx, cy, R_CHARGE, s0, s1);
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = isFull || isNitro ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 232, 165, 0.85)';
        ctx.shadowBlur = 8;
        ctx.stroke();
      }
    }

    // 集气弧尖端能量光点
    const tipX = cx + Math.cos(fillEnd) * R_CHARGE;
    const tipY = cy + Math.sin(fillEnd) * R_CHARGE;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3.1, 0, Math.PI * 2);
    ctx.fillStyle = tel.isDrifting ? '#FFF3CC' : '#FFFFFF';
    ctx.shadowBlur = 9;
    ctx.fill();
    ctx.restore();
  }

  // 外圈分段微隔断（机械装甲刻度感）
  ctx.save();
  ctx.strokeStyle = 'rgba(6, 13, 24, 0.78)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 12; i++) {
    const a = START_ANG + (i / 12) * SPAN_ANG;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(cx + cos * (R_CHARGE - 4.2), cy + sin * (R_CHARGE - 4.2));
    ctx.lineTo(cx + cos * (R_CHARGE + 4.2), cy + sin * (R_CHARGE + 4.2));
    ctx.stroke();
  }
  ctx.restore();

  // 3. 车速扫描扇形余辉
  if (speedRatio > 0.01) {
    const sweepGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, 65);
    if (isNitro) {
      sweepGrad.addColorStop(0, 'rgba(0, 229, 255, 0.02)');
      sweepGrad.addColorStop(1, 'rgba(0, 229, 255, 0.22)');
    } else if (isMini) {
      sweepGrad.addColorStop(0, 'rgba(255, 184, 77, 0.02)');
      sweepGrad.addColorStop(1, 'rgba(255, 184, 77, 0.22)');
    } else {
      sweepGrad.addColorStop(0, 'rgba(0, 180, 255, 0.01)');
      sweepGrad.addColorStop(1, 'rgba(0, 195, 255, 0.14)');
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 64.5, START_ANG, Math.min(END_ANG + 0.04, needleAng));
    ctx.closePath();
    ctx.fillStyle = sweepGrad;
    ctx.fill();
  }

  // 4. 速度刻度盘 + 数字刻度
  const totalSteps = Math.round((meta.maxKmh / meta.majorStep) * meta.minorDiv);
  ctx.font = 'italic 700 8.5px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= totalSteps; i++) {
    const frac = i / totalSteps;
    const val = frac * meta.maxKmh;
    const ang = START_ANG + frac * SPAN_ANG;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const isMajor = i % meta.minorDiv === 0;
    const isRed = val >= meta.redStart - 0.01;
    const isLit = val <= kmh + 0.5;

    const rOut = 64.2;
    const rIn = isMajor ? 56.2 : 59.8;

    ctx.beginPath();
    ctx.moveTo(cx + cos * rIn, cy + sin * rIn);
    ctx.lineTo(cx + cos * rOut, cy + sin * rOut);
    ctx.lineWidth = isMajor ? 1.8 : 1.05;
    if (isRed) {
      ctx.strokeStyle = isLit ? '#FF5E74' : 'rgba(255, 78, 102, 0.55)';
    } else if (isLit) {
      ctx.strokeStyle = isNitro ? '#7EFAFF' : isMini ? '#FFD57A' : '#E4F7FF';
    } else {
      ctx.strokeStyle = isMajor ? 'rgba(182, 214, 240, 0.52)' : 'rgba(150, 185, 218, 0.28)';
    }
    ctx.stroke();

    if (isMajor && Math.round(val) % meta.labelStep === 0 && val <= meta.maxKmh) {
      const rNum = 47.4;
      const nx = cx + cos * rNum;
      const ny = cy + sin * rNum;
      ctx.fillStyle = isRed
        ? (isLit ? '#FF7588' : 'rgba(255, 110, 130, 0.65)')
        : (isLit ? 'rgba(235, 250, 255, 0.92)' : 'rgba(165, 198, 226, 0.55)');
      ctx.fillText(String(Math.round(val)), nx, ny);
    }
  }

  // 5. 动感发光指针（置于中央数字下方，保证读数 100% 锐利）
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(needleAng);

  const needleColor = isNitro ? '#00F0FF' : isMini ? '#FFC84A' : '#FF5A36';
  const needleGrad = ctx.createLinearGradient(-12, 0, 63, 0);
  needleGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  needleGrad.addColorStop(0.28, needleColor);
  needleGrad.addColorStop(0.85, needleColor);
  needleGrad.addColorStop(1, '#FFFFFF');

  ctx.shadowColor = needleColor;
  ctx.shadowBlur = isNitro || isMini ? 11 : 7;
  ctx.fillStyle = needleGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -2.2);
  ctx.lineTo(62.5, -0.75);
  ctx.lineTo(64.5, 0);
  ctx.lineTo(62.5, 0.75);
  ctx.lineTo(-11, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 中央暗透数字底核（柔化指针穿过的视觉干扰）
  const hubGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
  hubGrad.addColorStop(0, 'rgba(7, 15, 28, 0.90)');
  hubGrad.addColorStop(0.76, 'rgba(7, 15, 28, 0.72)');
  hubGrad.addColorStop(1, 'rgba(7, 15, 28, 0)');
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = hubGrad;
  ctx.fill();

  // 6. 居中斜体大字时速
  const kmhInt = Math.round(kmh);
  const kmhStr = String(kmhInt);
  const fontSize = kmhInt >= 100 ? 33 : 37;

  ctx.save();
  ctx.font = `italic 900 ${fontSize}px "Segoe UI", "DIN Alternate", "Arial Black", "Helvetica Neue", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const txtGrad = ctx.createLinearGradient(cx, cy - 22, cx, cy + 16);
  if (isCww) {
    txtGrad.addColorStop(0, '#FFFFFF');
    txtGrad.addColorStop(0.45, '#72F6FF');
    txtGrad.addColorStop(1, '#FFD55C');
    ctx.shadowColor = 'rgba(0, 229, 255, 0.95)';
    ctx.shadowBlur = 14;
  } else if (isNitro) {
    txtGrad.addColorStop(0, '#FFFFFF');
    txtGrad.addColorStop(0.55, '#B6FCFF');
    txtGrad.addColorStop(1, '#00E5FF');
    ctx.shadowColor = 'rgba(0, 229, 255, 0.92)';
    ctx.shadowBlur = 13;
  } else if (isMini) {
    txtGrad.addColorStop(0, '#FFFDF0');
    txtGrad.addColorStop(0.5, '#FFE07D');
    txtGrad.addColorStop(1, '#FF9E2C');
    ctx.shadowColor = 'rgba(255, 184, 77, 0.88)';
    ctx.shadowBlur = 11;
  } else {
    txtGrad.addColorStop(0, '#FFFFFF');
    txtGrad.addColorStop(0.68, '#EAF6FF');
    txtGrad.addColorStop(1, '#A9CCE8');
    ctx.shadowColor = 'rgba(0, 175, 255, 0.35)';
    ctx.shadowBlur = 6;
  }

  // 斜体字符中心视觉微向左校正 1.5px
  ctx.fillStyle = txtGrad;
  ctx.fillText(kmhStr, cx - 1.5, cy - 2);

  // KM/H 单位标
  ctx.shadowBlur = 0;
  ctx.font = 'italic 700 9px "Segoe UI", "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = isNitro ? '#8CF8FF' : isMini ? '#FFD98E' : 'rgba(155, 200, 232, 0.78)';
  ctx.fillText('KM/H', cx, cy + 19);
  ctx.restore();

  // 7. 底部档位 / 模式徽章（自行车 / 摩托 / 汽车 · D1-D6）
  const badgeW = 104;
  const badgeH = 21;
  const badgeX = cx - badgeW * 0.5;
  const badgeY = 126;

  ctx.save();
  drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10.5);
  ctx.fillStyle = 'rgba(6, 15, 28, 0.88)';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = isNitro
    ? 'rgba(0, 229, 255, 0.75)'
    : isMini
      ? 'rgba(255, 190, 80, 0.72)'
      : 'rgba(115, 180, 230, 0.36)';
  ctx.stroke();

  const textY = badgeY + badgeH * 0.5 + 0.5;
  const gearText = gear < 0 ? 'R' : `D${gear}`;
  ctx.textBaseline = 'middle';

  // 左半：载具模式
  ctx.font = '700 10.5px "PingFang SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif';
  const modeW = ctx.measureText(meta.label).width;
  const dotW = 12;
  ctx.font = 'italic 900 11.5px "Segoe UI", "Arial Black", system-ui, sans-serif';
  const gearW = ctx.measureText(gearText).width;

  const totalW = modeW + dotW + gearW;
  const startX = cx - totalW * 0.5;

  ctx.textAlign = 'left';
  ctx.font = '700 10.5px "PingFang SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(222, 240, 255, 0.92)';
  ctx.fillText(meta.label, startX, textY);

  // 分隔点
  ctx.beginPath();
  ctx.arc(startX + modeW + dotW * 0.5, textY - 0.5, 1.6, 0, Math.PI * 2);
  ctx.fillStyle = isNitro ? '#00E5FF' : isMini ? '#FFB84D' : '#58C4FF';
  ctx.fill();

  // 右半：档位 D1-D6
  ctx.font = 'italic 900 11.5px "Segoe UI", "Arial Black", system-ui, sans-serif';
  ctx.fillStyle = isNitro
    ? '#6CF7FF'
    : (isMini || gear >= 5)
      ? '#FFCE5C'
      : '#7FE6FF';
  ctx.fillText(gearText, startX + modeW + dotW, textY);

  // 底部三颗微状态 LED（左:漂移 中:满气 右:喷射）
  const ledY = 156;
  const leds = [
    { x: cx - 12, on: tel.isDrifting, col: '#FFB84D' },
    { x: cx, on: isFull || tel.n2oCards > 0, col: '#00E5FF' },
    { x: cx + 12, on: isNitro || isMini, col: isNitro ? '#70F8FF' : '#FFAE38' },
  ];
  for (const led of leds) {
    ctx.beginPath();
    ctx.arc(led.x, ledY, led.on ? 2.4 : 1.7, 0, Math.PI * 2);
    ctx.fillStyle = led.on ? led.col : 'rgba(130, 165, 195, 0.25)';
    if (led.on) {
      ctx.shadowColor = led.col;
      ctx.shadowBlur = 6;
    } else {
      ctx.shadowBlur = 0;
    }
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function triggerBanner(text, theme = 'drift', priority = 1, subText = '') {
  const el = state.bannerEl;
  if (!el || !text) return;

  const now = state.animTime;
  // 正在播放更高优先级特技前段时，不被低级弹字打断
  if (now < state.bannerUntil && priority < state.bannerPriority && (state.bannerUntil - now) > 0.75) {
    return;
  }

  state.bannerPriority = priority;
  state.bannerUntil = now + 1.55;

  if (state.bannerHideTimer) {
    clearTimeout(state.bannerHideTimer);
    state.bannerHideTimer = 0;
  }

  state.bannerTextEl.textContent = text;
  state.bannerSubEl.textContent = subText;
  el.setAttribute('data-theme', theme);
  el.classList.remove('is-hidden', 'is-pop');
  // 仅在低频特技触发瞬间重置关键帧动画
  void el.offsetWidth;
  el.classList.add('is-pop');

  state.bannerHideTimer = window.setTimeout(() => {
    state.bannerHideTimer = 0;
    if (state.bannerEl) {
      state.bannerEl.classList.remove('is-pop');
      state.bannerEl.classList.add('is-hidden');
    }
  }, 1580);
}

function classifyExtBanner(text) {
  if (text.includes('CWW') || text.includes('大喷') || text.includes('N2O')) return { theme: 'cww', priority: 4, sub: 'NITRO OVERDRIVE' };
  if (text.includes('双喷')) return { theme: 'double', priority: 3, sub: 'DOUBLE BOOST' };
  if (text.includes('小喷')) return { theme: 'mini', priority: 2, sub: 'MINI BOOST' };
  if (text.includes('翘头') || text.includes('压弯')) return { theme: 'stunt', priority: 2, sub: 'EXTREME STUNT' };
  return { theme: 'drift', priority: 1, sub: 'DRIFT CHARGE' };
}

function detectTricks(tel, dt) {
  const now = state.animTime;

  // 载具模式切换时重置边沿基准，防止误弹字
  if (state.prevMode !== tel.mode) {
    state.prevMode = tel.mode;
    state.prevNitroTime = tel.nitroTime;
    state.prevMiniTime = tel.miniBoostTime;
    state.prevCards = tel.n2oCards;
    state.prevCharge = tel.charge;
    state.prevDrifting = tel.isDrifting;
    state.driftingDur = 0;
    state.driftGainAccum = 0;
    state.leanHoldDur = 0;
    state.miniStreak = 0;
    state.lastMiniTriggerAt = -99;
    state.lastNitroTriggerAt = -99;
    state.bannerPriority = 0;
    state.bannerUntil = 0;
    state.wasWheelie = tel.isWheelie;
    if (tel.extBanner && (tel.nitroTime > 0.05 || tel.miniBoostTime > 0.05)) {
      state.lastExtBanner = tel.extBanner;
      const meta = classifyExtBanner(tel.extBanner);
      triggerBanner(tel.extBanner, meta.theme, meta.priority, meta.sub);
    } else {
      state.lastExtBanner = tel.extBanner;
    }
    return;
  }

  // 0. 兼容外部显式传入的特技文案
  if (tel.extBanner && tel.extBanner !== state.lastExtBanner) {
    state.lastExtBanner = tel.extBanner;
    const meta = classifyExtBanner(tel.extBanner);
    triggerBanner(tel.extBanner, meta.theme, meta.priority, meta.sub);
  } else if (!tel.extBanner) {
    state.lastExtBanner = '';
  }

  // 1. 检测大喷触发（N2O 启动或刷新）
  const nitroStarted = (tel.nitroTime > 0.05 && state.prevNitroTime <= 0.02)
    || (tel.nitroTime > state.prevNitroTime + 0.35);

  // 2. 检测小喷触发（启动或连喷刷新）
  const miniStarted = (tel.miniBoostTime > 0.05 && state.prevMiniTime <= 0.02)
    || (tel.miniBoostTime > state.prevMiniTime + 0.14);

  if (nitroStarted) {
    state.lastNitroTriggerAt = now;
    const isCww = tel.isCwwFlag
      || tel.miniBoostTime > 0.02
      || (now - state.lastMiniTriggerAt) <= 1.35;
    if (isCww) {
      triggerBanner('CWW 氮气大喷!', 'cww', 4, 'CWW SUPER NITRO');
    } else {
      triggerBanner('N2O 氮气大喷!', 'cww', 4, 'N2O NITRO BOOST');
    }
  }

  if (miniStarted) {
    const dtMini = now - state.lastMiniTriggerAt;
    state.miniStreak = dtMini <= 1.45 ? state.miniStreak + 1 : 1;
    state.lastMiniTriggerAt = now;

    if (tel.nitroTime > 0.05 || tel.isCwwFlag) {
      triggerBanner('CWW 氮气大喷!', 'cww', 4, 'WCW / CWW COMBO');
    } else if (tel.isDoubleMiniFlag || state.miniStreak >= 2) {
      triggerBanner('双喷!', 'double', 3, 'DOUBLE MINI BOOST');
    } else {
      triggerBanner('小喷!', 'mini', 2, 'MINI BOOST');
    }
  }

  // 3. 漂移集气累计与结算（兼容集满回绕进 N2O 卡）
  let chargeDelta = tel.charge - state.prevCharge;
  if (tel.n2oCards > state.prevCards || chargeDelta < -0.5) {
    const gainedCards = Math.max(1, tel.n2oCards - state.prevCards);
    chargeDelta = (gainedCards - state.prevCharge) + tel.charge;
  }

  if (tel.isDrifting) {
    state.driftingDur += dt;
    if (chargeDelta > 0 && chargeDelta < 1.8) {
      state.driftGainAccum += chargeDelta;
    }
  } else if (state.prevDrifting) {
    const pct = Math.round(clamp(state.driftGainAccum * 100, 0, 100));
    if (pct >= 6 && state.driftingDur >= 0.18) {
      triggerBanner(`漂移集气 +${pct}%`, 'drift', 1, 'DRIFT CHARGE');
    }
    state.driftingDur = 0;
    state.driftGainAccum = 0;
  } else {
    state.driftingDur = 0;
    state.driftGainAccum = 0;
  }

  // 4. 翘头特技（自行车/摩托）
  if (tel.isWheelie && !state.wasWheelie && (now - state.lastWheelieBannerAt) > 2.2) {
    state.lastWheelieBannerAt = now;
    triggerBanner('翘头特技!', 'stunt', 2, 'WHEELIE STUNT');
  }
  state.wasWheelie = tel.isWheelie;

  // 5. 极限压弯（摩托/自行车大倾角，或外部标志）
  const isLeaningHard = tel.isExtremeLeanFlag
    || ((tel.mode === 4 || tel.mode === 1) && tel.leanAbs > 0.34 && tel.kmh > 36);
  if (isLeaningHard) {
    state.leanHoldDur += dt;
    if (state.leanHoldDur >= 0.32 && (now - state.lastLeanBannerAt) > 2.6) {
      state.lastLeanBannerAt = now;
      triggerBanner('极限压弯!', 'stunt', 2, 'EXTREME LEAN');
    }
  } else {
    state.leanHoldDur = 0;
  }

  state.prevNitroTime = tel.nitroTime;
  state.prevMiniTime = tel.miniBoostTime;
  state.prevCards = tel.n2oCards;
  state.prevCharge = tel.charge;
  state.prevDrifting = tel.isDrifting;
}

function syncDom(tel) {
  const cache = state.dom;
  const isNitro = tel.nitroTime > 0;
  const isMini = tel.miniBoostTime > 0;
  const isMiniReady = tel.miniReady > 0;
  const isFull = tel.charge >= 0.992;
  const boostMode = isNitro ? 2 : isMini ? 1 : 0;

  // 1. N2O 双卡槽
  if (cache.n2oCards !== tel.n2oCards || cache.nitroActive !== isNitro) {
    const prevCards = cache.n2oCards;
    cache.n2oCards = tel.n2oCards;
    cache.nitroActive = isNitro;

    for (let i = 0; i < state.n2oSlots.length; i++) {
      const slot = state.n2oSlots[i];
      const filled = i < tel.n2oCards;
      slot.setAttribute('data-filled', filled ? '1' : '0');
      slot.setAttribute('data-active', isNitro && i === 0 ? '1' : '0');

      // 新增氮气卡瞬间弹亮反馈
      if (filled && prevCards >= 0 && i >= prevCards) {
        slot.classList.remove('is-just-charged');
        void slot.offsetWidth;
        slot.classList.add('is-just-charged');
      }
    }
  }

  // 2. 小喷就绪金橙脉冲胶囊
  if (cache.miniReady !== isMiniReady) {
    cache.miniReady = isMiniReady;
    if (state.miniBtn) {
      state.miniBtn.setAttribute('data-ready', isMiniReady ? '1' : '0');
    }
    if (isMiniReady) {
      state.miniReadyPeak = Math.max(0.4, tel.miniReady);
    }
  }

  if (isMiniReady && state.miniTimerEl) {
    if (tel.miniReady > state.miniReadyPeak) {
      state.miniReadyPeak = tel.miniReady;
    }
    const ratio = state.miniReadyPeak > 0 ? clamp(tel.miniReady / state.miniReadyPeak, 0, 1) : 1;
    const step = Math.round(ratio * 40);
    if (step !== cache.miniBarStep) {
      cache.miniBarStep = step;
      state.miniTimerEl.style.transform = `scaleX(${(step / 40).toFixed(3)})`;
    }
  } else if (cache.miniBarStep !== 0 && state.miniTimerEl) {
    cache.miniBarStep = 0;
    state.miniTimerEl.style.transform = 'scaleX(0)';
  }

  // 3. 底部横向斜切流光集气条
  const smoothCharge = clamp(state.displayCharge, 0, 1);
  const pctInt = Math.round(clamp(tel.charge * 100, 0, 100));
  if (pctInt !== cache.chargePctInt && state.chargePctEl) {
    cache.chargePctInt = pctInt;
    state.chargePctEl.textContent = `${pctInt}%`;
  }

  const barStep = Math.round(smoothCharge * 400);
  if (barStep !== cache.chargeBarStep && state.chargeFill) {
    cache.chargeBarStep = barStep;
    state.chargeFill.style.transform = `scaleX(${(barStep / 400).toFixed(4)})`;
  }

  if (
    cache.drifting !== tel.isDrifting
    || cache.chargeFull !== isFull
    || cache.boostMode !== boostMode
  ) {
    cache.drifting = tel.isDrifting;
    cache.chargeFull = isFull;
    cache.boostMode = boostMode;
    if (state.chargeWrap) {
      state.chargeWrap.setAttribute('data-drifting', tel.isDrifting ? '1' : '0');
      state.chargeWrap.setAttribute('data-full', isFull ? '1' : '0');
      state.chargeWrap.setAttribute('data-boost', String(boostMode));
    }
  }
}

function setVisible(show) {
  if (state.visible === show) return;
  state.visible = show;
  if (state.panelEl) {
    state.panelEl.classList.toggle('is-hidden', !show);
  }
  if (state.speedCanvas) {
    state.speedCanvas.classList.toggle('is-hidden', !show);
  }
  if (!show && state.bannerEl) {
    state.bannerEl.classList.remove('is-pop');
    state.bannerEl.classList.add('is-hidden');
  }
}

export function initSpeedHud(opts = {}) {
  state.onNitro = typeof opts.onNitro === 'function' ? opts.onNitro : state.onNitro;
  state.onMiniBoost = typeof opts.onMiniBoost === 'function' ? opts.onMiniBoost : state.onMiniBoost;

  if (state.initialized) {
    return;
  }

  const hudRoot = (opts && opts.hudEl) || document.getElementById('hud') || document.body;
  if (!hudRoot) return;

  state.hudRoot = hudRoot;
  mountDom(hudRoot);
  state.initialized = true;
  state.visible = false;
}

export function hideSpeedHud() {
  if (!state.initialized) return;

  setVisible(false);
  clearSpeedLines();

  if (state.bannerHideTimer) {
    clearTimeout(state.bannerHideTimer);
    state.bannerHideTimer = 0;
  }

  state.prevMode = -1;
  state.prevNitroTime = 0;
  state.prevMiniTime = 0;
  state.prevDrifting = false;
  state.driftingDur = 0;
  state.driftGainAccum = 0;
  state.leanHoldDur = 0;
  state.miniStreak = 0;
  state.lastMiniTriggerAt = -99;
  state.lastNitroTriggerAt = -99;
  state.lastWheelieBannerAt = -99;
  state.lastLeanBannerAt = -99;
  state.lastExtBanner = '';
  state.bannerPriority = 0;
  state.bannerUntil = 0;
  state.lastDialKey = '';
}

export function updateSpeedHud(drive, dt, _time) {
  if (!state.initialized) return;

  if (!drive || !ALLOWED_MODES.has(drive.mode)) {
    hideSpeedHud();
    return;
  }

  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0.016;
  state.animTime += safeDt;

  const tel = readTelemetry(drive);

  // 刚切换进入竞速模式时直接对齐显示值，防止指针从上次残留位置大跳变
  if (!state.visible || state.prevMode !== tel.mode) {
    state.displayKmh = tel.kmh;
    state.displayCharge = tel.charge;
  } else {
    const kmhAlpha = 1 - Math.exp(-15 * safeDt);
    const chargeAlpha = 1 - Math.exp(-18 * safeDt);
    state.displayKmh += (tel.kmh - state.displayKmh) * kmhAlpha;
    if (Math.abs(tel.charge - state.displayCharge) > 0.55) {
      // 满气回绕或瞬间消耗时不拖尾，直接贴合
      state.displayCharge = tel.charge;
    } else {
      state.displayCharge += (tel.charge - state.displayCharge) * chargeAlpha;
    }
  }

  setVisible(true);
  detectTricks(tel, safeDt);
  syncDom(tel);
  renderDial(tel);
  renderSpeedLines(tel.nitroTime, tel.miniBoostTime, state.displayKmh);
}
