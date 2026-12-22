// src/qqSpeedHud.js
// 大丰漫游 — Apple 级浅色毛玻璃竞速仪表盘与 N2O / 推进能量 HUD（纯离线、零外部资源）

const ALLOWED_MODES = new Set([1, 2, 4, 5]);

const MODE_META = {
  1: { label: '自行车', maxKmh: 70, majorStep: 10, minorDiv: 2, labelStep: 10, redStart: 50 },
  2: { label: '汽车', maxKmh: 180, majorStep: 20, minorDiv: 2, labelStep: 20, redStart: 140 },
  4: { label: '摩托', maxKmh: 140, majorStep: 10, minorDiv: 2, labelStep: 20, redStart: 110 },
  5: { label: 'JET', maxKmh: 140, majorStep: 20, minorDiv: 2, labelStep: 20, redStart: 105 },
};

const DIAL_SIZE = 168;
const DIAL_DPR = 2;
const DIAL_CX = DIAL_SIZE * 0.5;
const DIAL_CY = DIAL_SIZE * 0.5;
const START_ANG = (150 * Math.PI) / 180;
const END_ANG = (390 * Math.PI) / 180;
const SPAN_ANG = END_ANG - START_ANG; // 240 deg

function ensureAppleSpeedStyles() {
  if (typeof document === 'undefined' || document.getElementById('apple-speed-hud-styles')) return;
  const style = document.createElement('style');
  style.id = 'apple-speed-hud-styles';
  style.textContent = `
    #qqSpeedPanel.qq-speed-panel {
      right: 20px !important;
      bottom: calc(var(--pad, 18px) + 58px) !important;
      gap: 9px !important;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif !important;
    }
    #qqSpeedPanel .qq-panel-top {
      gap: 10px !important;
      align-items: flex-end !important;
    }
    #qqSpeedPanel .qq-side-col {
      gap: 8px !important;
      padding-bottom: 4px !important;
    }
    #qqSpeedPanel .qq-dial-wrap {
      width: ${DIAL_SIZE}px !important;
      height: ${DIAL_SIZE}px !important;
      flex: 0 0 ${DIAL_SIZE}px !important;
      border-radius: 50% !important;
      background: rgba(255, 255, 255, 0.86) !important;
      backdrop-filter: saturate(180%) blur(20px) !important;
      -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.09) !important;
      filter: none !important;
      overflow: hidden !important;
      transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
    }
    #qqSpeedPanel[data-boosting="1"] .qq-dial-wrap {
      border-color: rgba(217, 119, 6, 0.44) !important;
      box-shadow: 0 10px 32px rgba(217, 119, 6, 0.18), 0 0 0 2px rgba(245, 158, 11, 0.14) !important;
    }
    #qqSpeedPanel .qq-dial-canvas {
      width: ${DIAL_SIZE}px !important;
      height: ${DIAL_SIZE}px !important;
    }
    #qqSpeedPanel .qq-n2o-rack {
      transform: none !important;
      padding: 6px !important;
      gap: 6px !important;
      border-radius: 14px !important;
      background: rgba(255, 255, 255, 0.86) !important;
      backdrop-filter: saturate(180%) blur(20px) !important;
      -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
    }
    #qqSpeedPanel .qq-n2o-slot {
      width: 42px !important;
      height: 54px !important;
      border-radius: 10px !important;
      background: #f5f5f7 !important;
      border: 1px solid rgba(0, 0, 0, 0.06) !important;
      box-shadow: none !important;
    }
    #qqSpeedPanel .qq-n2o-slot[data-filled="1"] {
      background: rgba(0, 102, 204, 0.08) !important;
      border-color: rgba(0, 102, 204, 0.34) !important;
      box-shadow: 0 2px 8px rgba(0, 102, 204, 0.12) !important;
    }
    #qqSpeedPanel .qq-n2o-slot[data-active="1"] {
      background: rgba(245, 158, 11, 0.14) !important;
      border-color: rgba(217, 119, 6, 0.55) !important;
      box-shadow: 0 4px 14px rgba(217, 119, 6, 0.22) !important;
    }
    #qqSpeedPanel .qq-n2o-slot[data-filled="1"] .qq-n2o-glow {
      display: none !important;
    }
    #qqSpeedPanel .qq-n2o-svg {
      width: 30px !important;
      height: 44px !important;
      transform: none !important;
      filter: none !important;
    }
    #qqSpeedPanel .qq-n2o-slot[data-filled="0"] .qq-n2o-svg {
      opacity: 0.28 !important;
      filter: grayscale(1) !important;
    }
    #qqSpeedPanel .qq-n2o-valve,
    #qqSpeedPanel .qq-n2o-neck {
      fill: #86868b !important;
    }
    #qqSpeedPanel .qq-n2o-band {
      fill: rgba(255, 255, 255, 0.24) !important;
    }
    #qqSpeedPanel .qq-n2o-label {
      fill: #ffffff !important;
      font-style: normal !important;
      font-weight: 700 !important;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif !important;
    }
    #qqSpeedPanel .qq-key-badge {
      transform: none !important;
      top: 3px !important;
      right: 3px !important;
      background: rgba(255, 255, 255, 0.92) !important;
      color: #6e6e73 !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      box-shadow: none !important;
      font-weight: 600 !important;
    }
    #qqSpeedPanel .qq-mini-btn {
      padding: 6px 12px !important;
      border-radius: 999px !important;
      border: 1px solid rgba(217, 119, 6, 0.36) !important;
      background: rgba(255, 255, 255, 0.90) !important;
      backdrop-filter: saturate(180%) blur(20px) !important;
      -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
      color: #1d1d1f !important;
      box-shadow: 0 6px 20px rgba(217, 119, 6, 0.16) !important;
      animation: none !important;
    }
    #qqSpeedPanel .qq-mini-btn[data-ready="1"] {
      animation: none !important;
    }
    #qqSpeedPanel .qq-mini-bolt {
      fill: #d97706 !important;
      filter: none !important;
    }
    #qqSpeedPanel .qq-mini-label {
      font-style: normal !important;
      font-weight: 600 !important;
      color: #1d1d1f !important;
      text-shadow: none !important;
    }
    #qqSpeedPanel .qq-mini-key {
      background: #f5f5f7 !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      color: #6e6e73 !important;
      font-weight: 600 !important;
    }
    #qqSpeedPanel .qq-mini-timer {
      background: #d97706 !important;
      height: 2px !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap {
      width: 274px !important;
      padding: 8px 12px 10px !important;
      border-radius: 14px !important;
      transform: none !important;
      background: rgba(255, 255, 255, 0.86) !important;
      backdrop-filter: saturate(180%) blur(20px) !important;
      -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-drifting="1"] {
      border-color: rgba(0, 102, 204, 0.34) !important;
      box-shadow: 0 8px 24px rgba(0, 102, 204, 0.10) !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-full="1"] {
      border-color: rgba(0, 102, 204, 0.42) !important;
      box-shadow: 0 8px 24px rgba(0, 102, 204, 0.14) !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="1"],
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="2"] {
      border-color: rgba(217, 119, 6, 0.48) !important;
      box-shadow: 0 8px 26px rgba(217, 119, 6, 0.18) !important;
    }
    #qqSpeedPanel .qq-charge-header {
      transform: none !important;
      margin-bottom: 6px !important;
    }
    #qqSpeedPanel .qq-charge-tag {
      font-style: normal !important;
      font-weight: 600 !important;
      font-size: 11px !important;
      letter-spacing: 0.02em !important;
      color: #6e6e73 !important;
      text-shadow: none !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="1"] .qq-charge-tag,
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="2"] .qq-charge-tag {
      color: #b45309 !important;
    }
    #qqSpeedPanel .qq-charge-pct {
      font-style: normal !important;
      font-weight: 700 !important;
      font-size: 12.5px !important;
      font-variant-numeric: tabular-nums !important;
      color: #1d1d1f !important;
      text-shadow: none !important;
    }
    #qqSpeedPanel .qq-charge-track {
      height: 7px !important;
      border-radius: 999px !important;
      background: rgba(0, 0, 0, 0.07) !important;
      box-shadow: none !important;
    }
    #qqSpeedPanel .qq-charge-fill {
      background: #0066cc !important;
      box-shadow: none !important;
      border-radius: 999px !important;
      animation: none !important;
    }
    #qqSpeedPanel .qq-charge-fill::after {
      display: none !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-drifting="1"] .qq-charge-fill {
      background: linear-gradient(90deg, #0066cc 0%, #2563eb 100%) !important;
      box-shadow: none !important;
    }
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="1"] .qq-charge-fill,
    #qqSpeedPanel .qq-charge-bar-wrap[data-boost="2"] .qq-charge-fill {
      background: linear-gradient(90deg, #d97706 0%, #f59e0b 100%) !important;
      box-shadow: 0 0 10px rgba(245, 158, 11, 0.38) !important;
      animation: none !important;
    }
    #qqSpeedPanel .qq-charge-ticks span {
      width: 1px !important;
      background: rgba(255, 255, 255, 0.72) !important;
    }

    /* Apple Light Frosted Combo / Stunt Notification Pill */
    #qqComboBanner.qq-combo-banner {
      bottom: 148px !important;
      padding: 8px 18px !important;
      border-radius: 999px !important;
      background: rgba(255, 255, 255, 0.88) !important;
      backdrop-filter: saturate(180%) blur(20px) !important;
      -webkit-backdrop-filter: saturate(180%) blur(20px) !important;
      border: 1px solid rgba(0, 0, 0, 0.08) !important;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.10) !important;
    }
    #qqComboBanner[data-theme="cww"],
    #qqComboBanner[data-theme="double"],
    #qqComboBanner[data-theme="mini"] {
      border-color: rgba(217, 119, 6, 0.34) !important;
      box-shadow: 0 10px 30px rgba(217, 119, 6, 0.15) !important;
    }
    #qqComboBanner .qq-combo-streak,
    #qqComboBanner .qq-combo-wing {
      display: none !important;
    }
    #qqComboBanner .qq-combo-text {
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif !important;
      font-size: 16px !important;
      font-weight: 700 !important;
      font-style: normal !important;
      letter-spacing: 0.01em !important;
      color: #1d1d1f !important;
      background-image: none !important;
      -webkit-background-clip: initial !important;
      background-clip: initial !important;
      -webkit-text-fill-color: #1d1d1f !important;
      -webkit-text-stroke: 0 !important;
      filter: none !important;
      padding: 0 !important;
    }
    #qqComboBanner[data-theme="cww"] .qq-combo-text,
    #qqComboBanner[data-theme="double"] .qq-combo-text,
    #qqComboBanner[data-theme="mini"] .qq-combo-text {
      -webkit-text-fill-color: #b45309 !important;
      color: #b45309 !important;
    }
    #qqComboBanner .qq-combo-sub {
      margin-top: 2px !important;
      font-size: 10px !important;
      font-weight: 600 !important;
      font-style: normal !important;
      letter-spacing: 0.12em !important;
      color: #0066cc !important;
      text-shadow: none !important;
    }
    #qqComboBanner[data-theme="cww"] .qq-combo-sub,
    #qqComboBanner[data-theme="double"] .qq-combo-sub,
    #qqComboBanner[data-theme="mini"] .qq-combo-sub {
      color: #d97706 !important;
    }
    @media (max-width: 720px) {
      #qqSpeedPanel.qq-speed-panel {
        right: 12px !important;
        bottom: 72px !important;
        transform: scale(0.84) !important;
        transform-origin: right bottom !important;
      }
      #qqComboBanner.qq-combo-banner {
        bottom: 122px !important;
      }
    }
  `;
  document.head.appendChild(style);
}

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
  sideColEl: null,
  n2oSlots: [],
  miniBtn: null,
  miniTimerEl: null,
  chargeWrap: null,
  chargeTagEl: null,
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
    isJetpack: null,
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
          <stop offset="0%" stop-color="#3b82f6"/>
          <stop offset="55%" stop-color="#0066cc"/>
          <stop offset="100%" stop-color="#004c99"/>
        </linearGradient>
        <linearGradient id="${hid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.62)"/>
          <stop offset="55%" stop-color="rgba(255,255,255,0.12)"/>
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

  if (mode === 5) {
    const jp = (drive && typeof drive.jetpack === 'object' && drive.jetpack) ? drive.jetpack : {};
    const kmh = clamp(Math.abs(safeNum(drive.speed, safeNum(jp.speed, 0)) * 3.6), 0, 420);
    const charge = clamp(safeNum(jp.fuel, 100) / 100, 0, 1);
    const altitude = Math.max(0, Math.round(safeNum(jp.altitude, 0)));
    const jetBoostBlend = clamp(safeNum(jp.boostBlend, 0), 0, 1);
    const jetBoostOn = jetBoostBlend > 0.18 || Boolean(jp.boosting) || safeNum(jp.surgeTime, 0) > 0;
    const nitroTime = jetBoostOn ? Math.max(0.55, jetBoostBlend * 2.4) : 0;
    return {
      mode,
      kmh,
      charge,
      altitude,
      jetBoostBlend,
      jetClimbing: safeNum(jp.climb, 0) > 0.25,
      jetLanding: Boolean(jp.landing),
      nitroTime,
      miniBoostTime: 0,
      miniReady: 0,
      n2oCards: 0,
      isDrifting: false,
      isWheelie: false,
      leanAbs: Math.abs(safeNum(jp.bank, 0)),
      isExtremeLeanFlag: false,
      isCwwFlag: false,
      isDoubleMiniFlag: false,
      extBanner: '',
      realGear: 0,
    };
  }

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
  ensureAppleSpeedStyles();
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
  state.sideColEl = panelEl.querySelector('.qq-side-col');
  state.n2oSlots = Array.from(panelEl.querySelectorAll('.qq-n2o-slot'));
  state.miniBtn = panelEl.querySelector('.qq-mini-btn');
  state.miniTimerEl = panelEl.querySelector('.qq-mini-timer');
  state.chargeWrap = panelEl.querySelector('.qq-charge-bar-wrap');
  state.chargeTagEl = panelEl.querySelector('.qq-charge-tag');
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

  // 1. 轻柔边缘速度晕影（仅在主动加速喷射时出现，保持画面通透）
  const vignette = ctx.createRadialGradient(cx, cy, diagR * 0.54, cx, cy, diagR * 1.04);
  if (isNitro) {
    vignette.addColorStop(0, 'rgba(245, 158, 11, 0)');
    vignette.addColorStop(0.75, `rgba(245, 158, 11, ${(0.04 * fadeAlpha).toFixed(3)})`);
    vignette.addColorStop(1, `rgba(217, 119, 6, ${(0.14 * fadeAlpha).toFixed(3)})`);
  } else {
    vignette.addColorStop(0, 'rgba(245, 158, 11, 0)');
    vignette.addColorStop(0.78, `rgba(245, 158, 11, ${(0.03 * fadeAlpha).toFixed(3)})`);
    vignette.addColorStop(1, `rgba(217, 119, 6, ${(0.10 * fadeAlpha).toFixed(3)})`);
  }
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  // 2. 极简纤细边缘速度线
  const rayCount = isNitro ? 32 : 20;
  const rateScale = (isNitro ? 3.0 : 3.8) * speedFactor;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  for (let i = 0; i < rayCount; i++) {
    const ray = SPEED_RAYS[i];
    const cycle = (ray.phase + t * ray.speed * rateScale) % 1;
    const pulse = Math.sin(cycle * Math.PI);
    if (pulse <= 0.06) continue;

    const baseInner = isNitro ? (0.56 + (ray.innerFrac - 0.44) * 0.85) : (0.64 + (ray.innerFrac - 0.44) * 0.8);
    const r0 = diagR * (baseInner + cycle * 0.16);
    const rayLen = diagR * (isNitro ? ray.lenFrac * 0.72 : ray.lenFrac * 0.48) * (0.72 + pulse * 0.4);
    const r1 = r0 + rayLen;

    const jitter = Math.sin(t * 18 + i * 3.1) * 0.003;
    const ang = ray.angle + jitter;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const px = -sin;
    const py = cos;

    const x0 = cx + cos * r0;
    const y0 = cy + sin * r0;
    const x1 = cx + cos * r1;
    const y1 = cy + sin * r1;

    const halfW = ray.width * 0.56 * (0.6 + pulse * 0.4);
    const lineAlpha = pulse * fadeAlpha * (ray.tier === 0 ? 0.36 : 0.22);

    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    const useAmber = isNitro || isMini || isCww;
    if (useAmber && ray.tier !== 1) {
      grad.addColorStop(0, 'rgba(255, 251, 235, 0)');
      grad.addColorStop(0.42, `rgba(245, 158, 11, ${(lineAlpha * 0.75).toFixed(3)})`);
      grad.addColorStop(0.85, `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(217, 119, 6, 0)');
    } else {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.42, `rgba(0, 102, 204, ${(lineAlpha * 0.55).toFixed(3)})`);
      grad.addColorStop(0.85, `rgba(255, 255, 255, ${lineAlpha.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(0, 102, 204, 0)');
    }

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
  const isBoosting = isNitro || isMini;
  const isFull = charge >= 0.992 || (tel.n2oCards >= 2 && charge >= 0.95);
  const gear = Number.isFinite(tel.realGear) && tel.realGear !== 0 ? tel.realGear : computeGear(tel.mode, kmh, tel.nitroTime);

  const isJet = tel.mode === 5;
  const needsAnim = isBoosting || tel.isDrifting || Math.abs(tel.kmh - kmh) > 0.15;
  const staticKey = `${tel.mode}|${Math.round(kmh * 4)}|${Math.round(charge * 200)}|${isJet ? (tel.altitude || 0) : gear}|${tel.n2oCards}|${isJet ? (tel.jetClimbing ? 1 : 0) : 0}|${isBoosting ? 1 : 0}`;
  if (!needsAnim && staticKey === state.lastDialKey) {
    return;
  }
  state.lastDialKey = needsAnim ? '' : staticKey;

  const cx = DIAL_CX;
  const cy = DIAL_CY;
  const speedRatio = clamp(kmh / meta.maxKmh, 0, 1);
  const speedAng = START_ANG + speedRatio * SPAN_ANG;

  ctx.setTransform(DIAL_DPR, 0, 0, DIAL_DPR, 0, 0);
  ctx.clearRect(0, 0, DIAL_SIZE, DIAL_SIZE);

  // 1. 珠光白半透表盘微光底
  const baseGrad = ctx.createRadialGradient(cx, cy - 16, 6, cx, cy, 82);
  baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
  baseGrad.addColorStop(0.75, 'rgba(245, 245, 247, 0.24)');
  baseGrad.addColorStop(1, 'rgba(235, 235, 240, 0.10)');

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 83, 0, Math.PI * 2);
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // 2. 外圈 240° 清晰车速弧（默认 Apple Blue #0066cc；主动加速时切换柔和琥珀金）
  const R_ARC = 71;
  ctx.lineCap = 'round';

  // 极浅灰底轨
  ctx.beginPath();
  ctx.arc(cx, cy, R_ARC, START_ANG, END_ANG);
  ctx.lineWidth = 6.2;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.07)';
  ctx.stroke();

  if (speedRatio > 0.004) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R_ARC, START_ANG, speedAng);
    ctx.lineWidth = 6.2;
    if (isBoosting) {
      const boostGrad = ctx.createLinearGradient(cx - 72, cy + 40, cx + 72, cy - 40);
      boostGrad.addColorStop(0, '#d97706');
      boostGrad.addColorStop(1, '#f59e0b');
      ctx.strokeStyle = boostGrad;
      ctx.shadowColor = 'rgba(245, 158, 11, 0.35)';
      ctx.shadowBlur = 7;
    } else {
      ctx.strokeStyle = '#0066cc';
      ctx.shadowBlur = 0;
    }
    ctx.stroke();
    ctx.restore();
  }

  // 3. 精细极简刻度与数字（直立无斜体，无霓虹）
  const totalSteps = Math.round((meta.maxKmh / meta.majorStep) * meta.minorDiv);
  ctx.font = '600 8.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif';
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

    const rOut = 63.0;
    const rIn = isMajor ? 56.8 : 59.8;

    ctx.beginPath();
    ctx.moveTo(cx + cos * rIn, cy + sin * rIn);
    ctx.lineTo(cx + cos * rOut, cy + sin * rOut);
    ctx.lineWidth = isMajor ? 1.45 : 0.9;
    if (isRed) {
      ctx.strokeStyle = isLit ? '#dc2626' : 'rgba(220, 38, 38, 0.32)';
    } else if (isLit) {
      ctx.strokeStyle = isBoosting ? '#d97706' : '#0066cc';
    } else {
      ctx.strokeStyle = isMajor ? 'rgba(29, 29, 31, 0.22)' : 'rgba(29, 29, 31, 0.10)';
    }
    ctx.stroke();

    if (isMajor && Math.round(val) % meta.labelStep === 0 && val <= meta.maxKmh) {
      const rNum = 48.2;
      const nx = cx + cos * rNum;
      const ny = cy + sin * rNum;
      ctx.fillStyle = isRed
        ? (isLit ? '#dc2626' : 'rgba(220, 38, 38, 0.55)')
        : (isLit ? '#1d1d1f' : '#86868b');
      ctx.fillText(String(Math.round(val)), nx, ny);
    }
  }

  // 4. 外缘精密速度指示圆点（不遮挡中央数字）
  const tipX = cx + Math.cos(speedAng) * R_ARC;
  const tipY = cy + Math.sin(speedAng) * R_ARC;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = isBoosting ? '#d97706' : '#0066cc';
  ctx.stroke();

  // 5. 居中直立清晰时速数字（#1d1d1f，主动加速时为柔和琥珀 #b45309）
  const kmhInt = Math.round(kmh);
  const kmhStr = String(kmhInt);
  const fontSize = kmhInt >= 100 ? 33 : 38;

  ctx.save();
  ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isBoosting ? '#b45309' : '#1d1d1f';
  ctx.fillText(kmhStr, cx, cy - 3);

  ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#6e6e73';
  ctx.fillText('KM/H', cx, cy + 19);
  ctx.restore();

  // 6. 底部模式与档位 / 高度胶囊
  const altStr = `ALT ${tel.altitude || 0}m`;
  const gearText = isJet ? altStr : (gear < 0 ? 'R' : `D${gear}`);
  const badgeW = isJet ? (altStr.length >= 8 ? 108 : 100) : 96;
  const badgeH = 21;
  const badgeX = cx - badgeW * 0.5;
  const badgeY = 121;

  ctx.save();
  drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 10.5);
  ctx.fillStyle = 'rgba(245, 245, 247, 0.92)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = isBoosting ? 'rgba(217, 119, 6, 0.35)' : 'rgba(0, 0, 0, 0.08)';
  ctx.stroke();

  const textY = badgeY + badgeH * 0.5 + 0.4;
  ctx.textBaseline = 'middle';

  const labelFont = '600 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  const gearFont = '700 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", system-ui, sans-serif';
  ctx.font = labelFont;
  const modeW = ctx.measureText(meta.label).width;
  const dotW = 10;
  ctx.font = gearFont;
  const gearW = ctx.measureText(gearText).width;
  const startX = cx - (modeW + dotW + gearW) * 0.5;

  ctx.textAlign = 'left';
  ctx.font = labelFont;
  ctx.fillStyle = '#1d1d1f';
  ctx.fillText(meta.label, startX, textY);

  ctx.beginPath();
  ctx.arc(startX + modeW + dotW * 0.5, textY - 0.5, 1.4, 0, Math.PI * 2);
  ctx.fillStyle = '#86868b';
  ctx.fill();

  ctx.font = gearFont;
  ctx.fillStyle = isBoosting ? '#b45309' : '#0066cc';
  ctx.fillText(gearText, startX + modeW + dotW, textY);

  // 7. 底部三颗极简状态圆点
  const ledY = 151;
  const leds = isJet
    ? [
        { x: cx - 11, on: Boolean(tel.jetClimbing), col: '#0066cc' },
        { x: cx, on: charge > 0.2, col: '#0066cc' },
        { x: cx + 11, on: isBoosting, col: '#d97706' },
      ]
    : [
        { x: cx - 11, on: tel.isDrifting, col: '#0066cc' },
        { x: cx, on: isFull || tel.n2oCards > 0, col: '#0066cc' },
        { x: cx + 11, on: isBoosting, col: '#d97706' },
      ];
  for (const led of leds) {
    ctx.beginPath();
    ctx.arc(led.x, ledY, led.on ? 2.3 : 1.7, 0, Math.PI * 2);
    ctx.fillStyle = led.on ? led.col : 'rgba(0, 0, 0, 0.12)';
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

  // 火箭背包模式：仅在加力点火边沿弹出航天加速提示，跳过地面漂移/翘头逻辑
  if (tel.mode === 5) {
    const jetBoostStarted = tel.nitroTime > 0.05 && state.prevNitroTime <= 0.02;
    if (jetBoostStarted && (now - state.lastNitroTriggerAt) > 3.2) {
      state.lastNitroTriggerAt = now;
      triggerBanner('加力推进!', 'cww', 3, 'AFTERBURNER BOOST');
    }
    state.prevNitroTime = tel.nitroTime;
    state.prevMiniTime = 0;
    state.prevCards = 0;
    state.prevCharge = tel.charge;
    state.prevDrifting = false;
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
  const isJet = tel.mode === 5;
  const isNitro = tel.nitroTime > 0;
  const isMini = tel.miniBoostTime > 0;
  const isMiniReady = tel.miniReady > 0;
  const isFull = tel.charge >= 0.992;
  const boostMode = isNitro ? 2 : isMini ? 1 : 0;

  if (cache.isJetpack !== isJet) {
    cache.isJetpack = isJet;
    if (state.sideColEl) state.sideColEl.hidden = isJet;
    if (state.chargeTagEl) state.chargeTagEl.textContent = isJet ? '推进能量' : 'N2O 集气';
    if (state.panelEl) state.panelEl.setAttribute('data-jetpack', isJet ? '1' : '0');
  }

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
    if (state.panelEl) {
      state.panelEl.setAttribute('data-boosting', boostMode > 0 ? '1' : '0');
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
