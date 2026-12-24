// Dafeng Roam — 「午夜街头车社 · 车辆改装涂装与 3D 警匪追逐脱身」
// Strictly adheres to Apple Light-First DESIGN.md:
// Pure White #ffffff, Parchment #f5f5f7, Frosted Light Glass rgba(255,255,255,0.88),
// #1d1d1f ink, #6e6e73 muted text, 1px solid #e0e0e0 hairlines, single #0066cc Action Blue
// primary CTA (crimson #d92d20 ONLY for active pursuit alert badge), zero dark panels,
// zero decorative gradients, zero Unicode emojis.

import { T, scene as defaultScene, sim as defaultSim, canvas } from './gfx.js';
import { PI, TAU, clamp } from './layout.js';
import { terrainY as defaultTerrainY } from './terrain.js';
import { closestRoad, onRoad, wet, collisionCity, norm, angle } from './town.js';
import { bridgeLift as defaultBridgeLift, roadPitch, roadRoll } from './defengGrade.js';
import { carRoadY } from './fleetContact.js';
import STREET_CARS_EXTRA from './streetCarsExtra.asset.js';
import { gtaHeatState } from './gtaTraffic.js';
import { soundEnabled as defaultSoundEnabled } from './audio.js';
import {
  fishingState as defaultFishingState,
  grantFishingReward as defaultGrantFishingReward,
  spendFishingCoins as defaultSpendFishingCoins,
} from './fishing.js';

const SAVE_KEY = 'df.midnight.v1';
const ESCAPE_DISTANCE = 130;
const CLEAN_GETAWAY_DISTANCE = 220;
const EVADE_TARGET_SEC = 10;
const HEAT_RETRIGGER_COOLDOWN = 26;
const MAX_PATROL_UNITS = 2;

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Emojis) ----------
const ICONS = {
  siren: '<path d="M7 18h10l-1.2-7.2A4 4 0 0 0 11.85 7.5h-.3a4 4 0 0 0-3.95 3.3L7 18z"/><path d="M5 18h14M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6L17 7"/>',
  car: '<path d="M4 14l1.6-4.5A2.2 2.2 0 0 1 7.7 8h8.6a2.2 2.2 0 0 1 2.1 1.5L20 14v4h-2v-1.5H6V18H4v-4z"/><circle cx="7.5" cy="14" r="1.2"/><circle cx="16.5" cy="14" r="1.2"/>',
  spark: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5.1 5.1a1.5 1.5 0 0 0 2.1 2.1l5.1-5.1a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.1-2.1 2.2-2.2z"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5L9.5 21.5 19.5 11H13z"/>',
  shield: '<path d="M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6l7-3z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  flag: '<path d="M5 20V5m0 0h11l-2.2 4.5L16 14H5"/>',
  gauge: '<path d="M4.5 16.5a8 8 0 1 1 15 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.4"/>',
};

function svg(name, size = 16) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
}

// =========================================================================
// 1. Club Catalog: 6 Paint Wraps, 5 Underglows, 3 Tuning Kits, 8 Local Rivals
// =========================================================================

export const CLUB_PAINTS = [
  {
    id: 'pearl_white',
    name: '原厂珍珠白',
    finish: '经典珍珠清漆',
    hex: '#f3f5f8',
    swatchBorder: '#d2d5db',
    coins: 0,
    repUnlock: 0,
  },
  {
    id: 'midnight_obsidian',
    name: '午夜曜石黑',
    finish: '深邃高光曜石',
    hex: '#1e242d',
    swatchBorder: '#1e242d',
    coins: 0,
    repUnlock: 0,
  },
  {
    id: 'yancheng_blue',
    name: '盐城海岸蓝',
    finish: '黄海金属漆面',
    hex: '#1d63c4',
    swatchBorder: '#164d9c',
    coins: 120,
    repUnlock: 160,
  },
  {
    id: 'ferrari_red',
    name: '极速法拉利红',
    finish: '赛道竞速红漆',
    hex: '#c9232c',
    swatchBorder: '#9c1a21',
    coins: 180,
    repUnlock: 320,
  },
  {
    id: 'cyber_mint',
    name: '赛博薄荷青',
    finish: '清透电光薄荷',
    hex: '#20a79a',
    swatchBorder: '#177d73',
    coins: 240,
    repUnlock: 500,
  },
  {
    id: 'gilded_champagne',
    name: '鎏金香槟',
    finish: '车社高定鎏金',
    hex: '#c6a25a',
    swatchBorder: '#9e7d3c',
    coins: 320,
    repUnlock: 720,
  },
];

export const CLUB_UNDERGLOWS = [
  {
    id: 'off',
    name: '关闭',
    note: '原厂素净底盘',
    hex: null,
    dot: '#d2d2d7',
    coins: 0,
    repUnlock: 0,
  },
  {
    id: 'ice_cyan',
    name: '冰海青',
    note: '黄昏与午夜清冽光晕',
    hex: '#28d8eb',
    dot: '#28d8eb',
    coins: 0,
    repUnlock: 0,
  },
  {
    id: 'aurora_violet',
    name: '极光紫',
    note: '高饱和霓虹紫底盘灯',
    hex: '#8b5cf6',
    dot: '#8b5cf6',
    coins: 120,
    repUnlock: 200,
  },
  {
    id: 'sunset_orange',
    name: '落日橙',
    note: '霞光暖橘地面漫反射',
    hex: '#f97316',
    dot: '#f97316',
    coins: 160,
    repUnlock: 380,
  },
  {
    id: 'starlight_blue',
    name: '星河蓝',
    note: '深邃海湾电光蓝晕',
    hex: '#2563eb',
    dot: '#2563eb',
    coins: 220,
    repUnlock: 560,
  },
];

export const CLUB_TUNINGS = [
  {
    id: 'street_tune',
    name: '街头调校',
    tag: '均衡提速',
    desc: '优化节气门与中段扭矩，街头直道起步轻快顺滑，适合日常高速巡游与快速甩尾。',
    coins: 180,
    repUnlock: 180,
    topBonus: 3.4,
    accelBonus: 1.55,
    nitroRate: 0.14,
    stats: { speed: 74, accel: 76, drift: 65 },
  },
  {
    id: 'drift_kit',
    name: '漂移套件',
    tag: '弯道集气',
    desc: '强化后轮滑动稳定性与氮气回收效率，大丰十字路口急弯漂移集气速度大幅提升。',
    coins: 320,
    repUnlock: 420,
    topBonus: 2.6,
    accelBonus: 1.35,
    nitroRate: 0.36,
    stats: { speed: 70, accel: 78, drift: 96 },
  },
  {
    id: 'midnight_turbo',
    name: '午夜涡轮',
    tag: '巅峰动力',
    desc: '双涡管增压与高频换挡逻辑，直道极速与再加速全面释放，轻松突破 130m 追逐包围圈。',
    coins: 520,
    repUnlock: 780,
    topBonus: 6.2,
    accelBonus: 2.65,
    nitroRate: 0.24,
    stats: { speed: 96, accel: 94, drift: 84 },
  },
];

export const CLUB_RIVALS = [
  {
    id: 'rival_aze',
    name: '阿泽 · 丰中校门口',
    car: '珍珠白代步小钢炮',
    turf: '迎宾大道南段',
    rep: 120,
    bountyRep: 180,
    bountyCoins: 220,
    units: 1,
    accent: '#0066cc',
    quote: '刚拿到驾照半年，晚上总喜欢绕着校门口跑两圈练手感。',
  },
  {
    id: 'rival_linxiao',
    name: '林骁 · 幸福街夜归人',
    car: '曜石黑高配轿车',
    turf: '幸福西大街',
    rep: 260,
    bountyRep: 200,
    bountyCoins: 240,
    units: 1,
    accent: '#3b495e',
    quote: '幸福大街每个红绿灯的节奏我都背熟了，来试试看能不能甩开巡逻队。',
  },
  {
    id: 'rival_xiaohe',
    name: '小禾 · 人民桥弯道手',
    car: '赛博薄荷青电轿',
    turf: '人民南路与二卯酉河',
    rep: 420,
    bountyRep: 220,
    bountyCoins: 260,
    units: 1,
    accent: '#178a7f',
    quote: '过人民桥后立刻切大华路拐角，这才是老城脱身的黄金路线。',
  },
  {
    id: 'rival_luchen',
    name: '陆沉 · 吾悦地库车长',
    car: '午夜曜石黑 SUV',
    turf: '吾悦广场环路',
    rep: 620,
    bountyRep: 240,
    bountyCoins: 290,
    units: 2,
    accent: '#4f46e5',
    quote: '城北新区的宽大道最适合两辆巡逻车包夹，稳住方向别慌。',
  },
  {
    id: 'rival_zhouran',
    name: '周燃 · 通港直道王',
    car: '极速法拉利红跑车',
    turf: '通港大道东段',
    rep: 860,
    bountyRep: 260,
    bountyCoins: 320,
    units: 2,
    accent: '#c9232c',
    quote: '只要把尾速拉起来，一百三十米不过是几秒钟的事。',
  },
  {
    id: 'rival_qinglan',
    name: '许青岚 · 花海追风者',
    car: '盐城海岸蓝轿跑',
    turf: '盐丰快速路沿线',
    rep: 1140,
    bountyRep: 280,
    bountyCoins: 350,
    units: 2,
    accent: '#1d63c4',
    quote: '沿着风车与河道一路向北，吹着黄海晚风甩开所有灯光。',
  },
  {
    id: 'rival_boyuan',
    name: '陈泊远 · 滨河夜影',
    car: '鎏金香槟高定 GT',
    turf: '二卯酉河北岸长廊',
    rep: 1480,
    bountyRep: 310,
    bountyCoins: 380,
    units: 2,
    accent: '#a67c2e',
    quote: '懂得善用跳台与小巷急转的车手，才配得上大丰车社前二席位。',
  },
  {
    id: 'rival_xinghe',
    name: '顾星河 · 大丰午夜车神',
    car: '暗夜涡轮满改超跑',
    turf: '全城主干道环线',
    rep: 1850,
    bountyRep: 360,
    bountyCoins: 440,
    units: 2,
    accent: '#0f172a',
    quote: '能在双巡逻车围堵下从容脱身十秒的人，才有资格接过车神徽章。',
  },
];

// =========================================================================
// 2. Persistent State (`localStorage['df.midnight.v1']`)
// =========================================================================

function defaultSave() {
  return {
    rep: 0,
    escapedCount: 0,
    bestEscapeSec: null,
    paint: 'pearl_white',
    unlockedPaints: ['pearl_white', 'midnight_obsidian'],
    underglow: 'off',
    unlockedUnderglows: ['off', 'ice_cyan'],
    tuning: null,
    unlockedTunings: [],
    overtakenRivals: [],
  };
}

let save = defaultSave();

function loadSave() {
  const base = defaultSave();
  try {
    if (typeof localStorage === 'undefined') {
      save = base;
      return;
    }
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      save = base;
      return;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      save = base;
      return;
    }
    base.rep = Number.isFinite(parsed.rep) && parsed.rep >= 0 ? Math.round(parsed.rep) : 0;
    base.escapedCount =
      Number.isFinite(parsed.escapedCount) && parsed.escapedCount >= 0
        ? Math.round(parsed.escapedCount)
        : 0;
    base.bestEscapeSec =
      Number.isFinite(parsed.bestEscapeSec) && parsed.bestEscapeSec > 0
        ? Math.round(parsed.bestEscapeSec * 10) / 10
        : null;
    const validPaints = new Set(CLUB_PAINTS.map((w) => w.id));
    const validGlows = new Set(CLUB_UNDERGLOWS.map((u) => u.id));
    const validTunings = new Set(CLUB_TUNINGS.map((t) => t.id));
    const validRivals = new Set(CLUB_RIVALS.map((r) => r.id));

    const up = Array.isArray(parsed.unlockedPaints)
      ? parsed.unlockedPaints.filter((id) => validPaints.has(id))
      : [];
    base.unlockedPaints = Array.from(new Set(['pearl_white', 'midnight_obsidian', ...up]));
    base.paint =
      validPaints.has(parsed.paint) && base.unlockedPaints.includes(parsed.paint)
        ? parsed.paint
        : 'pearl_white';

    const ug = Array.isArray(parsed.unlockedUnderglows)
      ? parsed.unlockedUnderglows.filter((id) => validGlows.has(id))
      : [];
    base.unlockedUnderglows = Array.from(new Set(['off', 'ice_cyan', ...ug]));
    base.underglow =
      validGlows.has(parsed.underglow) && base.unlockedUnderglows.includes(parsed.underglow)
        ? parsed.underglow
        : 'off';

    const ut = Array.isArray(parsed.unlockedTunings)
      ? parsed.unlockedTunings.filter((id) => validTunings.has(id))
      : [];
    base.unlockedTunings = Array.from(new Set(ut));
    base.tuning =
      parsed.tuning && validTunings.has(parsed.tuning) && base.unlockedTunings.includes(parsed.tuning)
        ? parsed.tuning
        : null;

    base.overtakenRivals = Array.isArray(parsed.overtakenRivals)
      ? Array.from(new Set(parsed.overtakenRivals.filter((id) => validRivals.has(id))))
      : [];
    save = base;
  } catch {
    save = base;
  }
}

function persistSave() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

// =========================================================================
// 3. Runtime Dependencies & Live Pursuit / Garage State
// =========================================================================

const deps = {
  scene: defaultScene,
  p: null,
  drive: null,
  sim: defaultSim,
  toast: null,
  changeRide: null,
  boardRide: null,
  grantFishingReward: null,
  spendFishingCoins: null,
  fishingState: null,
  soundEnabled: null,
  terrainY: defaultTerrainY,
  bridgeLift: defaultBridgeLift,
  dirty: null,
  onOpen: null,
  onClose: null,
};

let initialized = false;
let modalOpen = false;
let activeTab = 'pursuit';
let selectedUnitCount = 1;
let lastSimTime = -1;
let lastWallMs = 0;

// Pursuit runtime state
const pursuit = {
  active: false,
  reason: 'challenge', // 'challenge' | 'heat' | 'rival'
  rivalId: null,
  unitCount: 1,
  rewardRep: 180,
  rewardCoins: 220,
  elapsed: 0,
  evadeTimer: 0,
  evadeReason: '',
  nearestDist: 0,
  heatGraceTimer: 0,
  lastPlayerHeading: 0,
  sharpTurnBoost: 0,
  units: [],
};

// 3D shared asset cache
let policeAssetPack = null;
const patrolPool = [];
let underglowRig = null;
let lastSyncedCarColor = null;

// UI DOM handles
let styleEl = null;
let bannerEl = null;
let modalOverlayEl = null;
let lastBannerKey = '';
let keyListenerBound = false;

// Polite Web Audio siren state (dedicated to live pursuing patrol cars)
let sirenCtx = null;
let sirenOscA = null;
let sirenOscB = null;
let sirenFilter = null;
let sirenGain = null;
let sirenPhase = 0;
let sirenPlaying = false;

function isSoundOn() {
  if (typeof deps.soundEnabled === 'function') return Boolean(deps.soundEnabled());
  if (typeof defaultSoundEnabled === 'function') return Boolean(defaultSoundEnabled());
  return true;
}

function getCoinsBalance() {
  try {
    const fn = typeof deps.fishingState === 'function' ? deps.fishingState : defaultFishingState;
    const st = fn?.();
    if (st && Number.isFinite(st.coins)) return Math.max(0, Math.round(st.coins));
  } catch {}
  return 0;
}

function awardCoins(amount) {
  const coins = Math.max(0, Math.round(amount || 0));
  if (!coins) return null;
  try {
    const fn =
      typeof deps.grantFishingReward === 'function'
        ? deps.grantFishingReward
        : defaultGrantFishingReward;
    return fn?.({ coins }) || null;
  } catch {
    return null;
  }
}

function spendCoins(amount, reason = '') {
  const cost = Math.max(0, Math.round(amount || 0));
  if (!cost) return { ok: true, spent: 0, remaining: getCoinsBalance() };
  try {
    const fn =
      typeof deps.spendFishingCoins === 'function'
        ? deps.spendFishingCoins
        : defaultSpendFishingCoins;
    return fn?.(cost, reason) || { ok: false, remaining: getCoinsBalance() };
  } catch {
    return { ok: false, remaining: getCoinsBalance() };
  }
}

function notifyToast(msg, ms = 2600) {
  if (typeof deps.toast === 'function') {
    deps.toast(msg, ms);
  }
}

function getPaintById(id) {
  return CLUB_PAINTS.find((w) => w.id === id) || CLUB_PAINTS[0];
}

function getUnderglowById(id) {
  return CLUB_UNDERGLOWS.find((u) => u.id === id) || CLUB_UNDERGLOWS[0];
}

function getTuningById(id) {
  return CLUB_TUNINGS.find((t) => t.id === id) || null;
}

function getPlayerRank() {
  let rank = 1;
  for (const r of CLUB_RIVALS) {
    if (r.rep > save.rep) rank++;
  }
  return rank;
}

function getNextRival() {
  const sorted = [...CLUB_RIVALS].sort((a, b) => a.rep - b.rep);
  return sorted.find((r) => save.rep < r.rep) || null;
}

function groundAt(x, z) {
  const ty = typeof deps.terrainY === 'function' ? Number(deps.terrainY(x, z)) || 0 : 0;
  const bl = typeof deps.bridgeLift === 'function' ? Number(deps.bridgeLift(x, z)) || 0 : 0;
  return ty + bl;
}

// =========================================================================
// 4. Web Audio: Distance-Attenuated Pursuit Siren & Victory Chime
// =========================================================================

function updatePursuitSiren(active, nearestDist, dt) {
  const shouldPlay = Boolean(active && isSoundOn() && !modalOpen);
  if (!shouldPlay) {
    if (sirenPlaying && sirenGain && sirenCtx) {
      try {
        sirenGain.gain.setTargetAtTime(0.0001, sirenCtx.currentTime, 0.06);
      } catch {}
    }
    sirenPlaying = false;
    return;
  }

  try {
    if (!sirenCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      sirenCtx = new AC();
      sirenOscA = sirenCtx.createOscillator();
      sirenOscB = sirenCtx.createOscillator();
      sirenFilter = sirenCtx.createBiquadFilter();
      sirenFilter.type = 'bandpass';
      sirenFilter.frequency.value = 1140;
      sirenFilter.Q.value = 1.5;
      sirenGain = sirenCtx.createGain();
      sirenGain.gain.value = 0.0001;
      sirenOscA.type = 'sawtooth';
      sirenOscB.type = 'triangle';
      sirenOscA.frequency.value = 700;
      sirenOscB.frequency.value = 704;
      sirenOscA.connect(sirenFilter);
      sirenOscB.connect(sirenFilter);
      sirenFilter.connect(sirenGain);
      sirenGain.connect(sirenCtx.destination);
      sirenOscA.start();
      sirenOscB.start();
    }
    if (sirenCtx.state === 'suspended') {
      sirenCtx.resume().catch(() => {});
    }
    const urgency = clamp(1 - (nearestDist - 12) / 135, 0.12, 1);
    const rate = 1.25 + urgency * 0.65;
    sirenPhase = (sirenPhase + clamp(dt, 0.001, 0.1) * rate) % 1;
    const sweep = 0.5 - 0.5 * Math.cos(sirenPhase * TAU);
    const freq = 670 + sweep * 560;
    const now = sirenCtx.currentTime;
    const targetVol = 0.012 + urgency * 0.044;
    sirenOscA.frequency.setTargetAtTime(freq, now, 0.025);
    sirenOscB.frequency.setTargetAtTime(freq * 1.006, now, 0.025);
    sirenGain.gain.setTargetAtTime(targetVol, now, 0.05);
    sirenPlaying = true;
  } catch {
    sirenPlaying = false;
  }
}

function playClubTone(kind = 'escape') {
  if (!isSoundOn()) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = sirenCtx || new AC();
    if (!sirenCtx) sirenCtx = ctx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t0 = ctx.currentTime + 0.01;
    const notes =
      kind === 'escape'
        ? [523.25, 659.25, 783.99, 1046.5]
        : kind === 'start'
          ? [440, 587.33]
          : [783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = kind === 'start' ? 'sawtooth' : 'triangle';
      const at = t0 + idx * 0.075;
      const dur = idx === notes.length - 1 ? 0.28 : 0.11;
      osc.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(0.065, at + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + dur + 0.02);
    });
  } catch {}
}

// =========================================================================
// 5. 3D Assets: Real CC0 Police Patrol Car Rig + 3D Ground Underglow Plane
// =========================================================================

function decodeB64(b64, TypedArr) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TypedArr(bytes.buffer);
}

function ensurePoliceAssets() {
  if (policeAssetPack) return policeAssetPack;
  const a = STREET_CARS_EXTRA?.police;
  if (!a) return null;

  const scale = a.scale || 6000;
  const geo = new T.BufferGeometry();
  const posRaw = decodeB64(a.p, Int16Array);
  const posF32 = new Float32Array(posRaw.length);
  for (let i = 0; i < posRaw.length; i++) posF32[i] = posRaw[i] / scale;
  geo.setAttribute('position', new T.BufferAttribute(posF32, 3));
  geo.setAttribute('normal', new T.BufferAttribute(decodeB64(a.n, Int8Array), 3, true));
  geo.setAttribute('uv', new T.BufferAttribute(decodeB64(a.u, Uint16Array), 2, true));
  geo.setIndex(new T.BufferAttribute(decodeB64(a.i, Uint16Array), 1, false));
  geo.computeBoundingSphere();

  const albedo = new T.TextureLoader().load('data:image/jpeg;base64,' + a.albedo);
  albedo.flipY = false;
  albedo.anisotropy = 4;
  if ('colorSpace' in albedo && T.SRGBColorSpace) albedo.colorSpace = T.SRGBColorSpace;
  const bodyMat = new T.MeshStandardMaterial({
    map: albedo,
    roughness: 0.34,
    metalness: 0.16,
  });

  // Soft radial glow texture for roof lightbar strobes & headlight flares
  const glowCanvas = canvas(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * 0.5, h * 0.5, 2, w * 0.5, h * 0.5, w * 0.48);
    gr.addColorStop(0, 'rgba(255,255,255,0.96)');
    gr.addColorStop(0.42, 'rgba(255,255,255,0.44)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const glowTex = new T.CanvasTexture(glowCanvas);
  if ('colorSpace' in glowTex && T.SRGBColorSpace) glowTex.colorSpace = T.SRGBColorSpace;

  // Ground contact shadow texture
  const shadowCanvas = canvas(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, h * 0.48);
    gr.addColorStop(0, 'rgba(10,16,26,0.58)');
    gr.addColorStop(0.55, 'rgba(10,16,26,0.34)');
    gr.addColorStop(0.84, 'rgba(10,16,26,0.10)');
    gr.addColorStop(1, 'rgba(10,16,26,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const shadowTex = new T.CanvasTexture(shadowCanvas);

  // Dual headlight cone ground projection texture
  const beamCanvas = canvas(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * 0.5, h * 0.92, 4, w * 0.5, h * 0.52, h * 0.62);
    gr.addColorStop(0, 'rgba(255,248,218,0.88)');
    gr.addColorStop(0.48, 'rgba(255,240,192,0.36)');
    gr.addColorStop(1, 'rgba(255,230,165,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(w * 0.36, h * 0.98);
    g.lineTo(w * 0.04, h * 0.04);
    g.lineTo(w * 0.96, h * 0.04);
    g.lineTo(w * 0.64, h * 0.98);
    g.closePath();
    g.fill();
  });
  const beamTex = new T.CanvasTexture(beamCanvas);
  if ('colorSpace' in beamTex && T.SRGBColorSpace) beamTex.colorSpace = T.SRGBColorSpace;

  const size = a.size || [1.88, 1.62, 4.72];
  const shadowGeo = new T.PlaneGeometry(size[0] * 1.35, size[2] * 1.24);
  shadowGeo.rotateX(-PI / 2);
  const beamGeo = new T.PlaneGeometry(2.35, 7.6);
  beamGeo.rotateX(-PI / 2);
  const spillGeo = new T.PlaneGeometry(5.6, 5.6);
  spillGeo.rotateX(-PI / 2);

  policeAssetPack = {
    a,
    size,
    geo,
    bodyMat,
    glowTex,
    shadowTex,
    shadowGeo,
    beamTex,
    beamGeo,
    spillGeo,
  };
  return policeAssetPack;
}

function createPatrolCarRig(slotIdx) {
  const pack = ensurePoliceAssets();
  const root = new T.Group();
  root.name = `midnight patrol unit ${slotIdx + 1}`;
  root.visible = false;

  const size = pack?.size || [1.88, 1.62, 4.72];
  const [w, h, len] = size;

  if (pack) {
    const shell = new T.Mesh(pack.geo, pack.bodyMat);
    shell.position.y = -0.015;
    shell.receiveShadow = true;
    shell.castShadow = false;
    root.add(shell);

    const shadow = new T.Mesh(
      pack.shadowGeo,
      new T.MeshBasicMaterial({
        map: pack.shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.86,
      })
    );
    shadow.position.y = 0.024;
    shadow.renderOrder = 2;
    root.add(shadow);
  } else {
    // Fallback geometric body only if asset unavailable
    const fallback = new T.Mesh(
      new T.BoxGeometry(w, h * 0.72, len),
      new T.MeshStandardMaterial({ color: 0x1e2a3a, roughness: 0.35 })
    );
    fallback.position.y = h * 0.42;
    root.add(fallback);
  }

  // Roof lightbar (alternating crimson/blue strobe)
  const bar = new T.Group();
  bar.position.set(0, h + 0.014, -0.14);
  const baseMat = new T.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.34, metalness: 0.6 });
  const base = new T.Mesh(new T.BoxGeometry(1.14, 0.056, 0.22), baseMat);
  base.position.y = 0.028;
  bar.add(base);

  const center = new T.Mesh(
    new T.BoxGeometry(0.22, 0.072, 0.19),
    new T.MeshStandardMaterial({ color: 0xf4f8ff, emissive: 0xdbeeff, emissiveIntensity: 0.45 })
  );
  center.position.y = 0.066;
  bar.add(center);

  const redLensMat = new T.MeshStandardMaterial({
    color: 0xff2233,
    emissive: 0xff192a,
    emissiveIntensity: 0.4,
    roughness: 0.15,
  });
  const blueLensMat = new T.MeshStandardMaterial({
    color: 0x1c75ff,
    emissive: 0x1a74ff,
    emissiveIntensity: 0.4,
    roughness: 0.15,
  });
  const redLens = new T.Mesh(new T.BoxGeometry(0.42, 0.084, 0.2), redLensMat);
  redLens.position.set(-0.34, 0.074, 0);
  const blueLens = new T.Mesh(new T.BoxGeometry(0.42, 0.084, 0.2), blueLensMat);
  blueLens.position.set(0.34, 0.074, 0);
  bar.add(redLens, blueLens);

  const glowGeo = new T.PlaneGeometry(1.06, 1.06);
  const redGlowMat = new T.MeshBasicMaterial({
    color: 0xff293a,
    map: pack?.glowTex || null,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  });
  const blueGlowMat = new T.MeshBasicMaterial({
    color: 0x2a88ff,
    map: pack?.glowTex || null,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  });
  const rGlow1 = new T.Mesh(glowGeo, redGlowMat);
  rGlow1.position.set(-0.35, 0.12, 0);
  const rGlow2 = new T.Mesh(glowGeo, redGlowMat);
  rGlow2.position.set(-0.35, 0.12, 0);
  rGlow2.rotation.y = PI * 0.5;
  const bGlow1 = new T.Mesh(glowGeo, blueGlowMat);
  bGlow1.position.set(0.35, 0.12, 0);
  const bGlow2 = new T.Mesh(glowGeo, blueGlowMat);
  bGlow2.position.set(0.35, 0.12, 0);
  bGlow2.rotation.y = PI * 0.5;
  bar.add(rGlow1, rGlow2, bGlow1, bGlow2);
  root.add(bar);

  // Subtle red/blue ground beacon spill at dusk/night
  const spillMat = new T.MeshBasicMaterial({
    color: 0xff2838,
    map: pack?.glowTex || null,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const spill = new T.Mesh(pack ? pack.spillGeo : new T.PlaneGeometry(5, 5), spillMat);
  if (!pack) spill.rotation.x = -PI / 2;
  spill.position.set(0, 0.048, -0.1);
  spill.renderOrder = 3;
  root.add(spill);

  // Dual headlight cones & front lamp flares
  const beamMat = new T.MeshBasicMaterial({
    color: 0xfff4d0,
    map: pack?.beamTex || null,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const beams = new T.Group();
  for (const side of [-1, 1]) {
    const cone = new T.Mesh(pack ? pack.beamGeo : new T.PlaneGeometry(2.2, 7.2), beamMat);
    if (!pack) cone.rotation.x = -PI / 2;
    cone.position.set(side * 0.58, 0.056, -(len * 0.5 + 3.65));
    cone.rotation.y = side * 0.06;
    cone.renderOrder = 3;
    beams.add(cone);

    const flare = new T.Mesh(
      new T.PlaneGeometry(0.72, 0.52),
      new T.MeshBasicMaterial({
        color: 0xfff8de,
        map: pack?.glowTex || null,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      })
    );
    flare.position.set(side * (w * 0.34), h * 0.47, -(len * 0.5 + 0.04));
    beams.add(flare);
  }
  root.add(beams);

  // Rear brake lamps
  const brakeGroup = new T.Group();
  brakeGroup.visible = false;
  const brakeMat = new T.MeshBasicMaterial({ color: 0xff2020 });
  for (const side of [-1, 1]) {
    const lamp = new T.Mesh(new T.BoxGeometry(0.36, 0.12, 0.04), brakeMat);
    lamp.position.set(side * (w * 0.33), h * 0.55, len * 0.5 + 0.02);
    brakeGroup.add(lamp);
  }
  root.add(brakeGroup);

  const sc = deps.scene || defaultScene;
  sc?.add(root);

  return {
    root,
    redLensMat,
    blueLensMat,
    redGlowMat,
    blueGlowMat,
    spillMat,
    beamMat,
    brakeGroup,
  };
}

function getPatrolRig(index) {
  while (patrolPool.length <= index) {
    patrolPool.push(createPatrolCarRig(patrolPool.length));
  }
  return patrolPool[index];
}

function updatePatrolRigVisuals(rig, unit, simObj, time) {
  // Double-strobe alternating red & blue roof lightbar
  const phase = (time * 7.6 + unit.strobeOffset) % 2;
  const redOn = phase < 0.32 || (phase > 0.44 && phase < 0.78);
  const blueOn = (phase > 1.0 && phase < 1.32) || (phase > 1.44 && phase < 1.78);
  const dusk = Boolean(simObj?.night || simObj?.sunset);

  rig.redLensMat.emissiveIntensity = redOn ? 4.8 : 0.25;
  rig.blueLensMat.emissiveIntensity = blueOn ? 4.8 : 0.25;
  rig.redGlowMat.opacity = redOn ? (dusk ? 0.95 : 0.78) : 0;
  rig.blueGlowMat.opacity = blueOn ? (dusk ? 0.95 : 0.78) : 0;

  // Ground red/blue light spill under/around patrol car
  if (redOn || blueOn) {
    rig.spillMat.color.setHex(redOn ? 0xff293a : 0x2682ff);
    rig.spillMat.opacity = dusk ? 0.42 : 0.14;
  } else {
    rig.spillMat.opacity = 0;
  }

  // Headlight cones stronger at dusk/night, clean daytime visibility
  rig.beamMat.opacity = simObj?.night ? 0.76 : simObj?.sunset ? 0.54 : 0.22;
  rig.brakeGroup.visible = Boolean(unit.braking);
}

// ---------- 3D Ground Underglow Light Plane Under Player Car ----------

function ensureUnderglowRig() {
  if (underglowRig) return underglowRig;

  // Crisp soft-edged chassis neon projection texture (outer soft halo + inner underbody rim)
  const texCanvas = canvas(256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);

    // Soft outer elliptical aura
    g.save();
    g.translate(w * 0.5, h * 0.5);
    g.scale(1, h / w);
    const outer = g.createRadialGradient(0, 0, w * 0.14, 0, 0, w * 0.48);
    outer.addColorStop(0, 'rgba(255,255,255,0.68)');
    outer.addColorStop(0.55, 'rgba(255,255,255,0.34)');
    outer.addColorStop(0.84, 'rgba(255,255,255,0.09)');
    outer.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = outer;
    g.fillRect(-w * 0.5, -w * 0.5, w, w);
    g.restore();

    // Bright under-chassis rim rectangle (soft blur ring around rocker panels)
    const rx = w * 0.21;
    const ry = h * 0.16;
    const rw = w * 0.58;
    const rh = h * 0.68;
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.lineWidth = 18;
    g.lineJoin = 'round';
    g.strokeRect(rx, ry, rw, rh);
    g.restore();

    // Slightly softer center under the floorpan so light radiates cleanly outward from skirts
    g.save();
    g.globalCompositeOperation = 'destination-out';
    const mask = g.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.25);
    mask.addColorStop(0, 'rgba(0,0,0,0.42)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = mask;
    g.fillRect(w * 0.22, h * 0.22, w * 0.56, h * 0.56);
    g.restore();
  });

  const tex = new T.CanvasTexture(texCanvas);
  if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;

  const geo = new T.PlaneGeometry(3.55, 6.25);
  geo.rotateX(-PI / 2);

  const mat = new T.MeshBasicMaterial({
    color: 0x28d8eb,
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mesh = new T.Mesh(geo, mat);
  mesh.name = 'midnight car underglow';
  mesh.visible = false;
  mesh.renderOrder = 4;

  const sc = deps.scene || defaultScene;
  sc?.add(mesh);

  underglowRig = { mesh, mat };
  return underglowRig;
}

function updateUnderglow3D(p, drive, simObj, hidden, time) {
  const glow = getUnderglowById(save.underglow);
  const show = Boolean(!hidden && p && drive?.mode === 2 && glow?.hex);

  if (!show) {
    if (underglowRig) underglowRig.mesh.visible = false;
    return;
  }

  const rig = ensureUnderglowRig();
  rig.mesh.visible = true;
  rig.mat.color.set(glow.hex);

  const isNight = Boolean(simObj?.night);
  const isSunset = Boolean(simObj?.sunset);
  const pulse = 0.92 + 0.08 * Math.sin(time * 3.1);
  // Crisp glowing projection at dusk/night, subtle preview visibility during bright daylight
  rig.mat.opacity = (isNight ? 0.88 : isSunset ? 0.64 : 0.26) * pulse;

  const ty = typeof deps.terrainY === 'function' ? Number(deps.terrainY(p.x, p.z)) || 0 : 0;
  const slip = (drive.sport?.slipAngle || 0) * 0.72;
  const heading = drive.heading || 0;
  rig.mesh.position.set(p.x, (p.h || 0) + ty + carRoadY + 0.036, p.z);
  rig.mesh.rotation.set(
    roadPitch(p.x, p.z, heading),
    -heading - slip,
    roadRoll(p.x, p.z, heading),
    'YXZ'
  );
}

// =========================================================================
// 6. Personal Car Paint Wrap Sync & Club Tuning Physics Assist
// =========================================================================

const CUSTOMIZABLE_STYLES = new Set(['suv', 'saloon', 'ev']);

function syncCarPaint(drive, forceSwitchPersonal = false) {
  if (!drive) return;
  const paint = getPaintById(save.paint);
  if (!paint) return;

  if (forceSwitchPersonal) {
    if (!CUSTOMIZABLE_STYLES.has(drive.carStyle)) {
      drive.carStyle = 'saloon';
    }
    drive.carColor = paint.hex;
    drive.carLabel = `车社改装 · ${paint.name}`;
    lastSyncedCarColor = paint.hex;
    return;
  }

  // Continuously keep player's personal car painted without overriding hijacked special vehicles
  if (drive.mode === 2 && CUSTOMIZABLE_STYLES.has(drive.carStyle || 'suv')) {
    if (drive.carColor !== paint.hex || lastSyncedCarColor !== paint.hex) {
      drive.carColor = paint.hex;
      if (!drive.carLabel || drive.carLabel.startsWith('车社改装') || drive.carLabel === '城市SUV' || drive.carLabel === '家用轿车') {
        drive.carLabel = `车社改装 · ${paint.name}`;
      }
      lastSyncedCarColor = paint.hex;
    }
  }
}

function applyTuningAssist(drive, dt) {
  if (!drive || drive.mode !== 2 || !save.tuning) return;
  const kit = getTuningById(save.tuning);
  if (!kit) return;

  const gas = drive.car?.gas || 0;
  const braking = Boolean(drive.brake || drive.stopLights || (drive.car?.brake || 0) > 0.15);
  const speed = drive.speed || 0;

  // Forward acceleration & top speed assist (cleanly bounded so kerbs/collisions stay 100% solid)
  if (!braking && gas > 0.15 && speed > 1.2) {
    const nitroOn = (drive.sport?.nitroTime || 0) > 0 || (drive.sport?.miniBoostTime || 0) > 0;
    const baseCap = nitroOn ? 44.5 : 27.5;
    const tunedCap = baseCap + kit.topBonus;
    if (speed < tunedCap) {
      const fade = clamp(1 - (speed / tunedCap) * 0.65, 0.22, 1);
      drive.speed = Math.min(tunedCap, speed + kit.accelBonus * gas * fade * dt);
    }
  }

  // Drift nitro gain bonus
  if (drive.sport && (drive.sport.drift || 0) > 0.18 && kit.nitroRate > 0) {
    const gain = kit.nitroRate * (drive.sport.drift || 0) * dt * 0.55;
    drive.sport.nitro = clamp((drive.sport.nitro || 0) + gain, 0, 1);
  }
}

// =========================================================================
// 7. Smart Road-Aware Patrol Pursuit AI & Escape Mechanics
// =========================================================================

function isPointClearForCar(x, z, pad = 1.28) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (wet(x, z, pad)) return false;
  if (collisionCity(x, z, pad, 0)) return false;
  return true;
}

function findPatrolSpawnPose(p, drive, unitIndex, totalUnits) {
  const px = p?.x || 0;
  const pz = p?.z || 0;
  const playerYaw = drive?.mode ? drive.heading || 0 : p?.yaw || 0;
  const nearest = closestRoad(px, pz, true);

  // Try spawning cleanly on the nearest motor road 42–68m behind/flanking the player
  const candidateDists = unitIndex === 0 ? [-46, -58, 52, -36] : [56, -64, 44, -40];
  if (nearest?.e) {
    const e = nearest.e;
    const roadYaw = angle(e.a, e.b);
    const alignSign = Math.cos(norm(roadYaw - playerYaw)) >= 0 ? 1 : -1;
    for (const signedD of candidateDists) {
      const tTry = clamp(nearest.t + signedD * alignSign, 3, Math.max(3, e.L - 3));
      const pt = e.point(tTry);
      const laneOff = (unitIndex === 0 ? 1 : -1) * Math.min(2.2, (e.w || 8) * 0.22);
      const cx = pt.x - e.v * laneOff;
      const cz = pt.z + e.u * laneOff;
      const distP = Math.hypot(cx - px, cz - pz);
      if (distP >= 26 && isPointClearForCar(cx, cz, 1.35)) {
        return {
          x: cx,
          z: cz,
          heading: Math.atan2(px - cx, -(pz - cz)),
        };
      }
    }
  }

  // Secondary ring search around player for clear road/open spots
  const baseAngles =
    totalUnits > 1
      ? [playerYaw + PI + (unitIndex === 0 ? -0.35 : 0.35), playerYaw + (unitIndex === 0 ? 0.55 : -0.55)]
      : [playerYaw + PI, playerYaw + PI * 0.7, playerYaw - PI * 0.7, playerYaw];

  for (const ang of baseAngles) {
    for (const r of [46, 58, 36, 70]) {
      const tx = px + Math.sin(ang) * r;
      const tz = pz - Math.cos(ang) * r;
      const rd = closestRoad(tx, tz, false);
      const sx = rd && rd.d < 18 ? rd.x : tx;
      const sz = rd && rd.d < 18 ? rd.z : tz;
      if (Math.hypot(sx - px, sz - pz) >= 24 && isPointClearForCar(sx, sz, 1.35)) {
        return {
          x: sx,
          z: sz,
          heading: Math.atan2(px - sx, -(pz - sz)),
        };
      }
    }
  }

  // Safe fallback offset
  const ang = playerYaw + PI + (unitIndex === 0 ? -0.2 : 0.2);
  const fx = px + Math.sin(ang) * 42;
  const fz = pz - Math.cos(ang) * 42;
  return {
    x: fx,
    z: fz,
    heading: Math.atan2(px - fx, -(pz - fz)),
  };
}

function stepPatrolUnit(unit, otherUnits, dt, p, drive, simObj, time) {
  const px = p.x;
  const pz = p.z;
  const dxP = px - unit.x;
  const dzP = pz - unit.z;
  const distToPlayer = Math.hypot(dxP, dzP);

  // Compute smart pursuit target: blend road-corridor following with direct intercept
  const playerSpeed = drive?.mode ? Math.abs(drive.speed || 0) : Math.hypot(p.vx || 0, p.vz || 0);
  const leadSec = clamp(distToPlayer / 32, 0.25, 1.35);
  const pHead = drive?.mode ? drive.heading || 0 : p.yaw || 0;
  let aimX = px + Math.sin(pHead) * playerSpeed * leadSec * 0.42;
  let aimZ = pz - Math.cos(pHead) * playerSpeed * leadSec * 0.42;

  // Gentle flank offset when 2 patrol units are active so they form a dynamic pincer
  if (pursuit.units.length > 1 && distToPlayer > 14 && distToPlayer < 85) {
    const perpX = Math.cos(pHead) * unit.flankSide * 3.1;
    const perpZ = Math.sin(pHead) * unit.flankSide * 3.1;
    aimX += perpX;
    aimZ += perpZ;
  }

  // Blend toward nearest road centerline when chasing along avenues > 18m away
  const unitRoad = closestRoad(unit.x, unit.z, false);
  const playerRoad = closestRoad(px, pz, false);
  let desiredHeading = Math.atan2(aimX - unit.x, -(aimZ - unit.z));

  if (unitRoad?.e && distToPlayer > 18) {
    const e = unitRoad.e;
    const dotAlong = (aimX - unit.x) * e.u + (aimZ - unit.z) * e.v;
    const dir = dotAlong >= 0 ? 1 : -1;
    // Project 16m ahead along road axis + slight lane pull toward road center
    const lookT = clamp(unitRoad.t + dir * 16, 0, e.L);
    const roadPt = e.point(lookT);
    const roadHeading = Math.atan2(roadPt.x - unit.x, -(roadPt.z - unit.z));
    // Follow road strongly when on same corridor or off-center, loosen near intersections
    const roadWeight = playerRoad?.e === e ? 0.68 : unitRoad.d < 10 ? 0.48 : 0.22;
    desiredHeading = norm(desiredHeading + norm(roadHeading - desiredHeading) * roadWeight);
  }

  // Gentle inter-patrol separation steering
  for (const other of otherUnits) {
    if (other === unit) continue;
    const ox = unit.x - other.x;
    const oz = unit.z - other.z;
    const od = Math.hypot(ox, oz);
    if (od > 0.01 && od < 8.5) {
      const pushHead = Math.atan2(ox, -oz);
      desiredHeading = norm(desiredHeading + norm(pushHead - desiredHeading) * clamp((8.5 - od) / 8.5, 0, 0.55));
    }
  }

  // 5-ray obstacle & water feeler avoidance
  const feelerAngles = [0, -0.42, 0.42, -0.88, 0.88];
  const scoreRay = (relAng) => {
    const h = unit.heading + relAng;
    const fx = Math.sin(h);
    const fz = -Math.cos(h);
    const clearNear = isPointClearForCar(unit.x + fx * 4.8, unit.z + fz * 4.8, 1.32);
    const clearMid = isPointClearForCar(unit.x + fx * 9.8, unit.z + fz * 9.8, 1.28);
    if (!clearNear) return -100;
    const goalAlign = Math.cos(norm(desiredHeading - h));
    const roadBonus = onRoad(unit.x + fx * 6.5, unit.z + fz * 6.5, 1.4, true) ? 0.35 : 0;
    return (clearMid ? 1.0 : 0.25) + goalAlign * 1.15 + roadBonus - Math.abs(relAng) * 0.22;
  };

  let bestRel = 0;
  let bestScore = -999;
  const centerBlocked = scoreRay(0) < 0;
  for (const rel of feelerAngles) {
    const sc = scoreRay(rel);
    if (sc > bestScore) {
      bestScore = sc;
      bestRel = rel;
    }
  }

  // Recovery maneuver if boxed against a wall/water corner (never freezes or teleports!)
  if (unit.recoverTimer > 0) {
    unit.recoverTimer = Math.max(0, unit.recoverTimer - dt);
    unit.braking = true;
    const revSpeed = -6.2;
    unit.speed += (revSpeed - unit.speed) * Math.min(1, dt * 6);
    unit.heading = norm(unit.heading + unit.recoverDir * 1.65 * dt);
    const nx = unit.x + Math.sin(unit.heading) * unit.speed * dt;
    const nz = unit.z - Math.cos(unit.heading) * unit.speed * dt;
    if (isPointClearForCar(nx, nz, 1.18)) {
      unit.x = nx;
      unit.z = nz;
    }
  } else {
    const targetHeading = centerBlocked && bestScore > -50 ? norm(unit.heading + bestRel) : desiredHeading;
    const err = norm(targetHeading - unit.heading);
    const maxTurnRate = 2.35 + (unit.speed < 8 ? 0.65 : 0);
    unit.heading = norm(unit.heading + clamp(err, -maxTurnRate * dt, maxTurnRate * dt));

    // Dynamic pursuit speed: rubber-band politely so chase feels tense yet genuinely escapable!
    let wantSpeed = 23.8 + (unit.slot === 1 ? 1.4 : 0);
    if (distToPlayer > 72) {
      // Slightly faster catch-up up to 27.5 m/s (~99 km/h), still slower than player turbo/nitro/jetpack!
      wantSpeed = Math.min(27.5, wantSpeed + (distToPlayer - 72) * 0.06);
    } else if (distToPlayer < 16) {
      wantSpeed = Math.max(playerSpeed * 0.92, 11.5);
    }
    if (distToPlayer < 7.2) {
      // Polite bumper clearance — flank and pressure rather than clipping through player
      wantSpeed = Math.min(wantSpeed, Math.max(0, playerSpeed * 0.72));
    }
    // Corner braking & obstacle caution
    const turnPenalty = Math.min(0.52, Math.abs(err) * 0.46);
    wantSpeed *= 1 - turnPenalty;
    if (centerBlocked) wantSpeed = Math.min(wantSpeed, bestScore > -50 ? 9.5 : 1.5);

    const accelRate = wantSpeed > unit.speed ? 7.4 : 11.5;
    unit.braking = wantSpeed < unit.speed - 2.4 || centerBlocked || distToPlayer < 8.5;
    unit.speed += (wantSpeed - unit.speed) * Math.min(1, dt * (accelRate / Math.max(6, Math.abs(wantSpeed - unit.speed) + 4)));
    unit.speed = clamp(unit.speed, 0, 28.2);

    const stepDist = unit.speed * dt;
    const fx = Math.sin(unit.heading);
    const fz = -Math.cos(unit.heading);
    const nx = unit.x + fx * stepDist;
    const nz = unit.z + fz * stepDist;

    let moved = false;
    const minPlayerDistAfter = Math.hypot(nx - px, nz - pz);
    if (isPointClearForCar(nx, nz, 1.24) && (minPlayerDistAfter >= 5.2 || minPlayerDistAfter > distToPlayer)) {
      unit.x = nx;
      unit.z = nz;
      moved = true;
    } else {
      // Gentle tangential slide along nearest road axis so patrol car glides smoothly past kerbs
      if (unitRoad?.e) {
        const vTan = fx * unit.speed * unitRoad.e.u + fz * unit.speed * unitRoad.e.v;
        const sx = unit.x + unitRoad.e.u * vTan * dt * 0.72;
        const sz = unit.z + unitRoad.e.v * vTan * dt * 0.72;
        if (Math.abs(vTan) > 0.6 && isPointClearForCar(sx, sz, 1.2)) {
          unit.x = sx;
          unit.z = sz;
          unit.speed *= Math.pow(0.55, dt);
          moved = true;
        }
      }
      if (!moved) {
        unit.speed *= Math.pow(0.18, dt);
        unit.braking = true;
      }
    }

    if (!moved || unit.speed < 1.35) {
      unit.stuckTimer += dt;
      if (unit.stuckTimer > 1.05 && distToPlayer > 8.5) {
        unit.stuckTimer = 0;
        unit.recoverTimer = 0.85;
        unit.recoverDir = bestRel >= 0 ? -1 : 1;
      }
    } else {
      unit.stuckTimer = Math.max(0, unit.stuckTimer - dt * 1.6);
    }
  }

  // Sync 3D patrol car transform smoothly to terrain/bridge surface
  const rig = getPatrolRig(unit.slot);
  rig.root.visible = true;
  const gy = groundAt(unit.x, unit.z) + carRoadY;
  rig.root.position.set(unit.x, gy, unit.z);
  rig.root.rotation.set(
    roadPitch(unit.x, unit.z, unit.heading),
    -unit.heading,
    roadRoll(unit.x, unit.z, unit.heading),
    'YXZ'
  );
  updatePatrolRigVisuals(rig, unit, simObj, time);

  return Math.hypot(px - unit.x, pz - unit.z);
}

function hideAllPatrolRigs() {
  for (const rig of patrolPool) {
    if (rig?.root) rig.root.visible = false;
  }
}

function completePursuitEscape() {
  const repGain = pursuit.rewardRep || 180;
  const coinsGain = pursuit.rewardCoins || 220;
  const escapeSec = Math.round(pursuit.elapsed * 10) / 10;

  const prevRank = getPlayerRank();
  save.rep += repGain;
  save.escapedCount += 1;
  if (save.bestEscapeSec === null || escapeSec < save.bestEscapeSec) {
    save.bestEscapeSec = escapeSec;
  }

  // Check newly overtaken rivals
  const newlyOvertaken = [];
  for (const r of CLUB_RIVALS) {
    if (save.rep >= r.rep && !save.overtakenRivals.includes(r.id)) {
      save.overtakenRivals.push(r.id);
      newlyOvertaken.push(r.name);
    }
  }
  persistSave();
  awardCoins(coinsGain);

  pursuit.active = false;
  pursuit.units = [];
  pursuit.evadeTimer = 0;
  pursuit.evadeReason = '';
  pursuit.rivalId = null;
  pursuit.heatGraceTimer = HEAT_RETRIGGER_COOLDOWN;

  hideAllPatrolRigs();
  updatePursuitSiren(false, 999, 0.016);
  updatePursuitBanner(true);
  playClubTone('escape');

  const newRank = getPlayerRank();
  const rankNote =
    newlyOvertaken.length > 0
      ? ` · 超越 ${newlyOvertaken[newlyOvertaken.length - 1]}（升至第 ${newRank} 名）`
      : newRank < prevRank
        ? ` · 车神榜升至第 ${newRank} 名`
        : '';

  notifyToast(`成功甩脱！声望 +${repGain} · 渔币 +${coinsGain}${rankNote}`, 3600);
  if (modalOpen) renderModal();
  deps.dirty?.();
}

// =========================================================================
// 8. Apple-Light UI Styles, Top Pursuit Banner & 3-Tab Midnight Club Hub
// =========================================================================

function ensureUiDom() {
  if (typeof document === 'undefined') return;

  if (!document.getElementById('midnight-club-apple-styles')) {
    styleEl = document.createElement('style');
    styleEl.id = 'midnight-club-apple-styles';
    styleEl.textContent = `
      #mcPursuitBanner{
        position:fixed;top:64px;left:50%;transform:translateX(-50%);
        z-index:16;display:flex;align-items:center;gap:14px;
        max-width:min(94vw,610px);padding:9px 12px 9px 16px;
        background:rgba(255,255,255,0.90);color:#1d1d1f;
        border:1px solid #e0e0e0;border-radius:999px;
        box-shadow:0 8px 28px rgba(0,0,0,0.10);
        backdrop-filter:saturate(180%) blur(20px);
        -webkit-backdrop-filter:saturate(180%) blur(20px);
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
        user-select:none;-webkit-user-select:none;
      }
      #mcPursuitBanner[hidden]{display:none!important}
      #hud.photoHidden ~ #mcPursuitBanner,
      body.photoMode #mcPursuitBanner{display:none!important}
      .mc-alert-badge{
        display:inline-flex;align-items:center;gap:6px;flex-shrink:0;
        padding:4px 10px;border-radius:999px;
        background:rgba(217,45,32,0.10);color:#d92d20;
        border:1px solid rgba(217,45,32,0.22);
        font-size:11.5px;font-weight:700;letter-spacing:0.01em;
      }
      .mc-alert-dot{
        width:7px;height:7px;border-radius:50%;background:#d92d20;
        animation:mcPulse 0.9s ease-in-out infinite alternate;
      }
      @keyframes mcPulse{from{opacity:.35;transform:scale(.85)}to{opacity:1;transform:scale(1.15)}}
      .mc-banner-mid{display:flex;flex-direction:column;gap:4px;min-width:190px;flex:1}
      .mc-banner-text{
        font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em;
        white-space:nowrap;font-variant-numeric:tabular-nums;
      }
      .mc-banner-sub{
        font-size:11px;font-weight:500;color:#6e6e73;white-space:nowrap;
        font-variant-numeric:tabular-nums;
      }
      .mc-banner-bar{
        width:100%;height:4px;border-radius:999px;background:#ececef;overflow:hidden;
      }
      .mc-banner-fill{
        height:100%;width:0%;border-radius:999px;background:#0066cc;
        transition:width 0.16s linear,background-color 0.2s ease;
      }
      .mc-banner-fill.alert{background:#d92d20}
      .mc-safe-stop{
        flex-shrink:0;height:30px;padding:0 13px;border-radius:999px;
        background:#f5f5f7;color:#1d1d1f;border:1px solid #d8d8dc;
        font-size:12px;font-weight:600;cursor:pointer;
        transition:background-color .15s ease,border-color .15s ease;
      }
      .mc-safe-stop:hover{background:#ebebf0;border-color:#c6c6cc}

      #mcHubOverlay{
        position:fixed;inset:0;z-index:42;
        display:flex;align-items:center;justify-content:center;padding:18px;
        background:rgba(245,245,247,0.74);
        backdrop-filter:saturate(180%) blur(18px);
        -webkit-backdrop-filter:saturate(180%) blur(18px);
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
        color:#1d1d1f;
      }
      #mcHubOverlay[hidden]{display:none!important}
      .mc-sheet{
        width:min(940px,100%);max-height:min(86vh,760px);
        display:flex;flex-direction:column;overflow:hidden;
        background:#ffffff;border:1px solid #e0e0e0;border-radius:20px;
        box-shadow:0 22px 60px rgba(0,0,0,0.12);
      }
      .mc-head{
        display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
        padding:20px 24px 16px;border-bottom:1px solid #e0e0e0;background:#ffffff;
      }
      .mc-eyebrow{
        display:inline-flex;align-items:center;gap:6px;
        font-size:11px;font-weight:700;letter-spacing:0.06em;color:#0066cc;
        text-transform:uppercase;
      }
      .mc-title{margin:4px 0 3px;font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#1d1d1f}
      .mc-sub{margin:0;font-size:13px;color:#6e6e73;line-height:1.45}
      .mc-head-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
      .mc-stat-pill{
        display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;
        border-radius:999px;background:#f5f5f7;border:1px solid #e0e0e0;
        font-size:12.5px;font-weight:600;color:#1d1d1f;font-variant-numeric:tabular-nums;
      }
      .mc-stat-pill strong{color:#0066cc;font-weight:700}
      .mc-icon-btn{
        width:34px;height:34px;border-radius:999px;display:inline-flex;
        align-items:center;justify-content:center;cursor:pointer;
        background:#f5f5f7;color:#1d1d1f;border:1px solid #e0e0e0;
      }
      .mc-icon-btn:hover{background:#ececef}

      .mc-tabs{
        display:flex;align-items:center;gap:8px;padding:12px 24px;
        background:#f5f5f7;border-bottom:1px solid #e0e0e0;
      }
      .mc-tab{
        display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 16px;
        border-radius:999px;border:1px solid transparent;background:transparent;
        color:#6e6e73;font-size:13px;font-weight:600;cursor:pointer;
        transition:background-color .15s ease,color .15s ease,border-color .15s ease;
      }
      .mc-tab:hover{color:#1d1d1f;background:#ffffff}
      .mc-tab.active{
        background:#ffffff;color:#0066cc;border-color:#d8d8dc;
        box-shadow:0 1px 4px rgba(0,0,0,0.05);
      }

      .mc-body{
        flex:1;overflow-y:auto;padding:20px 24px 24px;background:#f5f5f7;
      }
      .mc-section{margin-bottom:20px}
      .mc-section:last-child{margin-bottom:0}
      .mc-section-head{
        display:flex;align-items:baseline;justify-content:space-between;gap:12px;
        margin:0 0 11px;
      }
      .mc-section-title{margin:0;font-size:15px;font-weight:700;color:#1d1d1f}
      .mc-section-note{font-size:12px;color:#6e6e73}

      .mc-hero{
        display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;
        padding:18px 20px;border-radius:16px;background:#ffffff;border:1px solid #e0e0e0;
      }
      .mc-hero-info{flex:1;min-width:240px}
      .mc-hero-title{margin:6px 0 4px;font-size:18px;font-weight:700;color:#1d1d1f}
      .mc-hero-desc{margin:0;font-size:13px;color:#6e6e73;line-height:1.5}
      .mc-hero-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}

      .mc-cta{
        display:inline-flex;align-items:center;justify-content:center;gap:7px;
        height:38px;padding:0 18px;border-radius:999px;border:none;
        background:#0066cc;color:#ffffff;font-size:13.5px;font-weight:600;cursor:pointer;
        transition:opacity .15s ease;
      }
      .mc-cta:hover{opacity:0.9}
      .mc-cta-sm{height:31px;padding:0 13px;font-size:12px}
      .mc-btn-sec{
        display:inline-flex;align-items:center;justify-content:center;gap:6px;
        height:38px;padding:0 16px;border-radius:999px;
        background:#f5f5f7;color:#1d1d1f;border:1px solid #d8d8dc;
        font-size:13px;font-weight:600;cursor:pointer;
      }
      .mc-btn-sec:hover{background:#ebebf0}
      .mc-btn-sec.sm{height:31px;padding:0 12px;font-size:12px}
      .mc-btn-sec.active{border-color:#0066cc;color:#0066cc;background:#ffffff}
      .mc-btn-danger{
        display:inline-flex;align-items:center;justify-content:center;gap:6px;
        height:38px;padding:0 16px;border-radius:999px;
        background:#ffffff;color:#d92d20;border:1px solid rgba(217,45,32,0.34);
        font-size:13px;font-weight:600;cursor:pointer;
      }
      .mc-btn-danger:hover{background:rgba(217,45,32,0.06)}

      .mc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
      .mc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
      .mc-grid-5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
      .mc-card{
        display:flex;flex-direction:column;gap:10px;padding:14px 15px;
        border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;
      }
      .mc-card.equipped{border-color:#0066cc;box-shadow:0 0 0 1px #0066cc}
      .mc-paint-top{display:flex;align-items:center;gap:11px}
      .mc-swatch{
        width:32px;height:32px;border-radius:50%;flex-shrink:0;
        border:1.5px solid #d2d5db;box-shadow:inset 0 0 0 2px rgba(255,255,255,0.45);
      }
      .mc-card-name{font-size:14px;font-weight:700;color:#1d1d1f;line-height:1.25}
      .mc-card-sub{font-size:12px;color:#6e6e73;line-height:1.4}
      .mc-card-foot{
        margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;
        padding-top:6px;border-top:1px solid #f0f0f2;
      }
      .mc-tag{
        display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;
        background:#f5f5f7;border:1px solid #e0e0e0;font-size:11px;font-weight:600;color:#6e6e73;
      }
      .mc-tag.blue{background:rgba(0,102,204,0.08);border-color:rgba(0,102,204,0.22);color:#0066cc}

      .mc-glow-card{
        display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:12px;
        border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;
      }
      .mc-glow-card.equipped{border-color:#0066cc;box-shadow:0 0 0 1px #0066cc}
      .mc-glow-dot{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,0.12)}

      .mc-spec-list{display:flex;flex-direction:column;gap:6px}
      .mc-spec-row{display:flex;align-items:center;gap:8px;font-size:11.5px;color:#6e6e73}
      .mc-spec-row span:first-child{width:54px;flex-shrink:0}
      .mc-spec-track{flex:1;height:5px;border-radius:999px;background:#ececef;overflow:hidden}
      .mc-spec-fill{height:100%;border-radius:999px;background:#0066cc}

      .mc-rival-list{display:flex;flex-direction:column;gap:8px}
      .mc-rival-row{
        display:flex;align-items:center;justify-content:space-between;gap:14px;
        padding:12px 15px;border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;
      }
      .mc-rival-row.me{border-color:#0066cc;background:#ffffff;box-shadow:0 0 0 1px #0066cc}
      .mc-rival-left{display:flex;align-items:center;gap:12px;min-width:0;flex:1}
      .mc-rank-num{
        width:30px;height:30px;border-radius:999px;flex-shrink:0;
        display:inline-flex;align-items:center;justify-content:center;
        background:#f5f5f7;border:1px solid #e0e0e0;font-size:12.5px;font-weight:700;
        color:#1d1d1f;font-variant-numeric:tabular-nums;
      }
      .mc-rank-num.top{background:rgba(0,102,204,0.10);border-color:rgba(0,102,204,0.28);color:#0066cc}
      .mc-rival-meta{min-width:0;flex:1}
      .mc-rival-title{
        display:flex;align-items:center;gap:7px;flex-wrap:wrap;
        font-size:14px;font-weight:700;color:#1d1d1f;
      }
      .mc-rival-sub{font-size:12px;color:#6e6e73;margin-top:2px;line-height:1.4}
      .mc-rival-right{display:flex;align-items:center;gap:10px;flex-shrink:0}
      .mc-rep-val{font-size:13.5px;font-weight:700;color:#1d1d1f;font-variant-numeric:tabular-nums}

      @media(max-width:760px){
        #mcPursuitBanner{top:56px;padding:8px 10px 8px 12px;gap:9px;border-radius:16px;flex-wrap:wrap}
        .mc-banner-mid{min-width:140px}
        .mc-head{padding:16px 16px 14px;flex-direction:column}
        .mc-tabs{padding:10px 16px;overflow-x:auto}
        .mc-body{padding:16px}
        .mc-grid-3,.mc-grid-2{grid-template-columns:1fr}
        .mc-grid-5{grid-template-columns:repeat(2,minmax(0,1fr))}
        .mc-rival-row{flex-direction:column;align-items:flex-start}
        .mc-rival-right{width:100%;justify-content:space-between}
      }
    `;
    document.head.appendChild(styleEl);
  }

  if (!document.getElementById('mcPursuitBanner')) {
    bannerEl = document.createElement('div');
    bannerEl.id = 'mcPursuitBanner';
    bannerEl.hidden = true;
    bannerEl.setAttribute('role', 'status');
    bannerEl.setAttribute('aria-live', 'polite');
    bannerEl.innerHTML = `
      <span class="mc-alert-badge"><span class="mc-alert-dot"></span><span data-mc="badge">巡逻追逐</span></span>
      <div class="mc-banner-mid">
        <div class="mc-banner-text" data-mc="line">巡逻追逐中 · 甩开距离 0m / 130m</div>
        <div class="mc-banner-bar"><div class="mc-banner-fill" data-mc="fill"></div></div>
        <div class="mc-banner-sub" data-mc="sub">甩开 130m 或利用跳台 / 火箭背包 / 急转入巷坚持 10 秒即可脱身</div>
      </div>
      <button type="button" class="mc-safe-stop" data-mc="stop">结束追逐</button>
    `;
    bannerEl.querySelector('[data-mc="stop"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stopMidnightPursuit(false);
    });
    document.body.appendChild(bannerEl);
  } else {
    bannerEl = document.getElementById('mcPursuitBanner');
  }

  if (!document.getElementById('mcHubOverlay')) {
    modalOverlayEl = document.createElement('div');
    modalOverlayEl.id = 'mcHubOverlay';
    modalOverlayEl.hidden = true;
    modalOverlayEl.addEventListener('click', (e) => {
      if (e.target === modalOverlayEl) closeMidnightClubHub();
    });
    document.body.appendChild(modalOverlayEl);
  } else {
    modalOverlayEl = document.getElementById('mcHubOverlay');
  }

  if (!keyListenerBound && typeof window !== 'undefined') {
    keyListenerBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOpen) {
        e.preventDefault();
        closeMidnightClubHub();
      }
    });
  }
}

function updatePursuitBanner(hidden = false) {
  if (!bannerEl) return;
  const show = Boolean(pursuit.active && !hidden);
  bannerEl.hidden = !show;
  if (!show) {
    lastBannerKey = '';
    return;
  }

  const distM = Math.max(0, Math.round(pursuit.nearestDist));
  const evading = pursuit.evadeTimer > 0.15;
  const remainSec = Math.max(0, Math.ceil(EVADE_TARGET_SEC - pursuit.evadeTimer));
  const pct = evading
    ? clamp((pursuit.evadeTimer / EVADE_TARGET_SEC) * 100, 0, 100)
    : clamp((distM / ESCAPE_DISTANCE) * 100, 4, 100);

  const badgeText = evading ? `脱身倒计时 ${remainSec}s` : `${pursuit.units.length} 辆巡逻追击`;
  const lineText = `巡逻追逐中 · 甩开距离 ${distM}m / ${ESCAPE_DISTANCE}m`;
  const subText = evading
    ? `${pursuit.evadeReason || '已甩开视线'} · 保持 ${remainSec} 秒即可成功脱身（声望 +${pursuit.rewardRep} · 渔币 +${pursuit.rewardCoins}）`
    : `突破 ${ESCAPE_DISTANCE}m 或使用跳台 / 火箭背包 / 急转入巷坚持 10 秒即可甩脱`;

  const key = `${badgeText}|${distM}|${Math.round(pct)}|${evading ? 1 : 0}|${remainSec}`;
  if (key === lastBannerKey) return;
  lastBannerKey = key;

  const badgeNode = bannerEl.querySelector('[data-mc="badge"]');
  const lineNode = bannerEl.querySelector('[data-mc="line"]');
  const subNode = bannerEl.querySelector('[data-mc="sub"]');
  const fillNode = bannerEl.querySelector('[data-mc="fill"]');

  if (badgeNode) badgeNode.textContent = badgeText;
  if (lineNode) lineNode.textContent = lineText;
  if (subNode) subNode.textContent = subText;
  if (fillNode) {
    fillNode.style.width = `${pct.toFixed(1)}%`;
    fillNode.classList.toggle('alert', !evading && distM < 45);
  }
}

function unlockAndEquipPaint(paintId, method = 'coins') {
  const item = CLUB_PAINTS.find((w) => w.id === paintId);
  if (!item) return;

  const owned = save.unlockedPaints.includes(item.id);
  if (!owned) {
    if (method === 'rep' && save.rep >= item.repUnlock) {
      save.unlockedPaints.push(item.id);
      notifyToast(`声望达标，已免费解锁涂装 · ${item.name}`, 2400);
    } else {
      const res = spendCoins(item.coins, `车社涂装:${item.name}`);
      if (!res.ok) {
        notifyToast(`渔币不足（需要 ${item.coins} 渔币，或累计 ${item.repUnlock} 声望免费解锁）`, 2400);
        return;
      }
      save.unlockedPaints.push(item.id);
      notifyToast(`已购入涂装 · ${item.name}`, 2200);
    }
    playClubTone('buy');
  }

  save.paint = item.id;
  persistSave();
  syncCarPaint(deps.drive, true);
  if (owned) notifyToast(`已切换车身涂装 · ${item.name}`, 1800);
  renderModal();
  deps.dirty?.();
}

function unlockAndEquipUnderglow(glowId, method = 'coins') {
  const item = CLUB_UNDERGLOWS.find((u) => u.id === glowId);
  if (!item) return;

  const owned = save.unlockedUnderglows.includes(item.id);
  if (!owned) {
    if (method === 'rep' && save.rep >= item.repUnlock) {
      save.unlockedUnderglows.push(item.id);
      notifyToast(`声望达标，已解锁底盘灯 · ${item.name}`, 2400);
    } else {
      const res = spendCoins(item.coins, `底盘灯:${item.name}`);
      if (!res.ok) {
        notifyToast(`渔币不足（需要 ${item.coins} 渔币，或累计 ${item.repUnlock} 声望免费解锁）`, 2400);
        return;
      }
      save.unlockedUnderglows.push(item.id);
      notifyToast(`已购入底盘氛围灯 · ${item.name}`, 2200);
    }
    playClubTone('buy');
  }

  save.underglow = item.id;
  persistSave();
  if (owned) {
    notifyToast(
      item.hex ? `已点亮 3D 底盘氛围灯 · ${item.name}（黄昏与午夜效果最佳）` : '已关闭 3D 底盘氛围灯',
      2100
    );
  }
  renderModal();
  deps.dirty?.();
}

function unlockAndEquipTuning(tuningId, method = 'coins') {
  const item = CLUB_TUNINGS.find((t) => t.id === tuningId);
  if (!item) return;

  const owned = save.unlockedTunings.includes(item.id);
  if (!owned) {
    if (method === 'rep' && save.rep >= item.repUnlock) {
      save.unlockedTunings.push(item.id);
      notifyToast(`声望达标，已免费解锁套件 · ${item.name}`, 2400);
    } else {
      const res = spendCoins(item.coins, `车社套件:${item.name}`);
      if (!res.ok) {
        notifyToast(`渔币不足（需要 ${item.coins} 渔币，或累计 ${item.repUnlock} 声望免费解锁）`, 2400);
        return;
      }
      save.unlockedTunings.push(item.id);
      notifyToast(`已购入性能套件 · ${item.name}`, 2200);
    }
    playClubTone('buy');
  }

  save.tuning = save.tuning === item.id && owned ? null : item.id;
  persistSave();
  if (owned) {
    notifyToast(save.tuning ? `已装配性能套件 · ${item.name}` : '已恢复原厂动力调校', 2000);
  }
  renderModal();
  deps.dirty?.();
}

function renderPursuitTab() {
  const heat = gtaHeatState?.() || { level: 0, maxLevel: 3 };
  const distM = Math.round(pursuit.nearestDist || 0);
  const bestStr = save.bestEscapeSec !== null ? `${save.bestEscapeSec.toFixed(1)}s` : '暂无纪录';

  const heroActions = pursuit.active
    ? `<button type="button" class="mc-btn-danger" data-mc-act="stop-pursuit">${svg('shield', 15)}<span>结束当前追逐</span></button>`
    : `<button type="button" class="mc-cta" data-mc-act="start-pursuit">${svg('siren', 15)}<span>发起午夜脱身挑战</span></button>`;

  return `
    <section class="mc-section">
      <div class="mc-hero">
        <div class="mc-hero-info">
          ${
            pursuit.active
              ? `<span class="mc-alert-badge"><span class="mc-alert-dot"></span><span>实时巡逻追逐进行中 · 距最近警车 ${distM}m</span></span>`
              : `<span class="mc-tag blue">${svg('siren', 13)}<span>实景 3D 巡逻车追逐与脱身系统</span></span>`
          }
          <h3 class="mc-hero-title">${pursuit.active ? '甩开巡逻警车，突破 130m 脱身线' : '午夜脱身挑战 · 全城实景追逐'}</h3>
          <p class="mc-hero-desc">
            调用大丰实景道路巡逻警车（红蓝爆闪警灯 + 动态警笛），触发 2 星以上街头关注或主动发起挑战即刻开追。随时可一键「结束追逐」安全撤离。
          </p>
        </div>
        <div class="mc-hero-actions">${heroActions}</div>
      </div>
    </section>

    <section class="mc-section">
      <div class="mc-section-head">
        <h4 class="mc-section-title">选择追逐强度</h4>
        <span class="mc-section-note">当前街头关注 ${heat.level} / ${heat.maxLevel || 3} 星 · 满 2 星驾车自动出警</span>
      </div>
      <div class="mc-grid-2">
        <div class="mc-card ${selectedUnitCount === 1 ? 'equipped' : ''}">
          <div class="mc-paint-top">
            <span class="mc-rank-num ${selectedUnitCount === 1 ? 'top' : ''}">1x</span>
            <div>
              <div class="mc-card-name">标准巡逻追逐</div>
              <div class="mc-card-sub">1 辆实景巡逻警车紧追 · 适合熟悉大丰干道与巷道甩尾</div>
            </div>
          </div>
          <div class="mc-card-foot">
            <span class="mc-tag blue">甩脱奖励：声望 +180 · 渔币 +220</span>
            <button type="button" class="mc-btn-sec sm ${selectedUnitCount === 1 ? 'active' : ''}" data-mc-units="1">${selectedUnitCount === 1 ? '已选定' : '选择'}</button>
          </div>
        </div>
        <div class="mc-card ${selectedUnitCount === 2 ? 'equipped' : ''}">
          <div class="mc-paint-top">
            <span class="mc-rank-num ${selectedUnitCount === 2 ? 'top' : ''}">2x</span>
            <div>
              <div class="mc-card-name">午夜双车包夹</div>
              <div class="mc-card-sub">2 辆巡逻警车左右协同夹击 · 高压节奏与更高声望回报</div>
            </div>
          </div>
          <div class="mc-card-foot">
            <span class="mc-tag blue">甩脱奖励：声望 +280 · 渔币 +340</span>
            <button type="button" class="mc-btn-sec sm ${selectedUnitCount === 2 ? 'active' : ''}" data-mc-units="2">${selectedUnitCount === 2 ? '已选定' : '选择'}</button>
          </div>
        </div>
      </div>
    </section>

    <section class="mc-section">
      <div class="mc-section-head">
        <h4 class="mc-section-title">脱身战术与战绩</h4>
        <span class="mc-section-note">累计成功甩脱 ${save.escapedCount} 次 · 最快脱身 ${bestStr}</span>
      </div>
      <div class="mc-grid-3">
        <div class="mc-card">
          <div class="mc-card-name">1. 突破 130m 直线甩开</div>
          <div class="mc-card-sub">装配车社涡轮套件或漂移释放 N2O 氮气，将最近巡逻车拉远至 130m 以上并保持脱身倒计时。</div>
        </div>
        <div class="mc-card">
          <div class="mc-card-name">2. 跳台跃升 / 火箭背包</div>
          <div class="mc-card-sub">借助跳台飞跃高空或切换火箭背包升空，巡逻车无法立体追踪，坚持 10 秒立即判定甩脱。</div>
        </div>
        <div class="mc-card">
          <div class="mc-card-name">3. 急转入巷遮断路线</div>
          <div class="mc-card-sub">在人民路或大华路急转驶离主干道钻入支巷或庭院，保持 10 秒安全间距即可拿满声望与渔币。</div>
        </div>
      </div>
    </section>
  `;
}

function renderGarageTab() {
  const curPaint = getPaintById(save.paint);
  const curGlow = getUnderglowById(save.underglow);
  const curTuning = getTuningById(save.tuning);

  const paintsHtml = CLUB_PAINTS.map((w) => {
    const owned = save.unlockedPaints.includes(w.id);
    const equipped = save.paint === w.id;
    const canRepFree = !owned && save.rep >= w.repUnlock && w.repUnlock > 0;
    let btnHtml = '';
    if (equipped) {
      btnHtml = `<span class="mc-tag blue">${svg('check', 12)}<span>已涂装</span></span>`;
    } else if (owned) {
      btnHtml = `<button type="button" class="mc-btn-sec sm" data-mc-paint="${esc(w.id)}" data-mc-method="equip">立即涂装</button>`;
    } else if (canRepFree) {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-paint="${esc(w.id)}" data-mc-method="rep">声望免费领</button>`;
    } else {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-paint="${esc(w.id)}" data-mc-method="coins">${w.coins} 渔币解锁</button>`;
    }

    return `
      <article class="mc-card ${equipped ? 'equipped' : ''}">
        <div class="mc-paint-top">
          <span class="mc-swatch" style="background:${esc(w.hex)};border-color:${esc(w.swatchBorder)}"></span>
          <div>
            <div class="mc-card-name">${esc(w.name)}</div>
            <div class="mc-card-sub">${esc(w.finish)}</div>
          </div>
        </div>
        <div class="mc-card-foot">
          <span class="mc-card-sub">${owned ? '已收入车库' : `或 ${w.repUnlock} 声望解锁`}</span>
          ${btnHtml}
        </div>
      </article>
    `;
  }).join('');

  const glowsHtml = CLUB_UNDERGLOWS.map((u) => {
    const owned = save.unlockedUnderglows.includes(u.id);
    const equipped = save.underglow === u.id;
    const canRepFree = !owned && save.rep >= u.repUnlock && u.repUnlock > 0;
    let btnHtml = '';
    if (equipped) {
      btnHtml = `<span class="mc-tag blue">${svg('check', 12)}<span>生效中</span></span>`;
    } else if (owned) {
      btnHtml = `<button type="button" class="mc-btn-sec sm" data-mc-glow="${esc(u.id)}" data-mc-method="equip">启用</button>`;
    } else if (canRepFree) {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-glow="${esc(u.id)}" data-mc-method="rep">声望领取</button>`;
    } else {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-glow="${esc(u.id)}" data-mc-method="coins">${u.coins} 渔币</button>`;
    }

    return `
      <article class="mc-glow-card ${equipped ? 'equipped' : ''}">
        <span class="mc-glow-dot" style="background:${esc(u.dot)}"></span>
        <div class="mc-card-name">${esc(u.name)}</div>
        <div class="mc-card-sub">${esc(u.note)}</div>
        <div style="margin-top:auto;padding-top:6px;width:100%;display:flex;justify-content:flex-start">${btnHtml}</div>
      </article>
    `;
  }).join('');

  const tuningsHtml = CLUB_TUNINGS.map((t) => {
    const owned = save.unlockedTunings.includes(t.id);
    const equipped = save.tuning === t.id;
    const canRepFree = !owned && save.rep >= t.repUnlock;
    let btnHtml = '';
    if (equipped) {
      btnHtml = `<button type="button" class="mc-btn-sec sm active" data-mc-tune="${esc(t.id)}" data-mc-method="equip">已安装（点此卸下）</button>`;
    } else if (owned) {
      btnHtml = `<button type="button" class="mc-btn-sec sm" data-mc-tune="${esc(t.id)}" data-mc-method="equip">装配套件</button>`;
    } else if (canRepFree) {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-tune="${esc(t.id)}" data-mc-method="rep">声望 ${t.repUnlock} 免费解锁</button>`;
    } else {
      btnHtml = `<button type="button" class="mc-cta mc-cta-sm" data-mc-tune="${esc(t.id)}" data-mc-method="coins">${t.coins} 渔币购入</button>`;
    }

    return `
      <article class="mc-card ${equipped ? 'equipped' : ''}">
        <div class="mc-section-head" style="margin:0">
          <div class="mc-card-name">${esc(t.name)}</div>
          <span class="mc-tag ${equipped ? 'blue' : ''}">${esc(t.tag)}</span>
        </div>
        <div class="mc-card-sub">${esc(t.desc)}</div>
        <div class="mc-spec-list">
          <div class="mc-spec-row"><span>极速潜力</span><div class="mc-spec-track"><div class="mc-spec-fill" style="width:${t.stats.speed}%"></div></div></div>
          <div class="mc-spec-row"><span>加速响应</span><div class="mc-spec-track"><div class="mc-spec-fill" style="width:${t.stats.accel}%"></div></div></div>
          <div class="mc-spec-row"><span>漂移集气</span><div class="mc-spec-track"><div class="mc-spec-fill" style="width:${t.stats.drift}%"></div></div></div>
        </div>
        <div class="mc-card-foot">
          <span class="mc-card-sub">${owned ? '已拥有' : `或 ${t.repUnlock} 声望解锁`}</span>
          ${btnHtml}
        </div>
      </article>
    `;
  }).join('');

  return `
    <section class="mc-section">
      <div class="mc-section-head">
        <h4 class="mc-section-title">车身涂装（6 款街头车社限定漆面）</h4>
        <span class="mc-section-note">当前涂装：${esc(curPaint.name)} · 自动同步至个人汽车</span>
      </div>
      <div class="mc-grid-3">${paintsHtml}</div>
    </section>

    <section class="mc-section">
      <div class="mc-section-head">
        <h4 class="mc-section-title">3D 底盘氛围灯（5 款地面投影光效）</h4>
        <span class="mc-section-note">当前光效：${esc(curGlow.name)} · 黄昏与午夜驾驶车底柔和映射</span>
      </div>
      <div class="mc-grid-5">${glowsHtml}</div>
    </section>

    <section class="mc-section">
      <div class="mc-section-head">
        <h4 class="mc-section-title">车社性能套件（3 款实装动力调校）</h4>
        <span class="mc-section-note">当前套件：${curTuning ? esc(curTuning.name) : '原厂调校'}</span>
      </div>
      <div class="mc-grid-3">${tuningsHtml}</div>
    </section>
  `;
}

function renderLeaderboardTab() {
  const nextRival = getNextRival();
  const entries = [
    ...CLUB_RIVALS.map((r) => ({ ...r, isPlayer: false })),
    {
      id: '__player__',
      name: '你 · 大丰街头新星',
      car: `${getPaintById(save.paint).name}${save.tuning ? ' · ' + getTuningById(save.tuning).name : ''}`,
      turf: `已成功甩脱 ${save.escapedCount} 次巡逻追逐`,
      rep: save.rep,
      isPlayer: true,
    },
  ].sort((a, b) => (b.rep !== a.rep ? b.rep - a.rep : a.isPlayer ? -1 : 1));

  const nextCardHtml = nextRival
    ? `
      <div class="mc-hero" style="margin-bottom:14px">
        <div class="mc-hero-info">
          <span class="mc-tag blue">${svg('flag', 13)}<span>下一位待超越车手</span></span>
          <h3 class="mc-hero-title">${esc(nextRival.name)}（${nextRival.rep} REP）</h3>
          <p class="mc-hero-desc">「${esc(nextRival.quote)}」 还差 ${Math.max(0, nextRival.rep - save.rep)} 声望即可反超 · 接受街头挑衅并甩脱巡逻可获 声望 +${nextRival.bountyRep} / 渔币 +${nextRival.bountyCoins}</p>
        </div>
        <div class="mc-hero-actions">
          <button type="button" class="mc-cta" data-mc-rival="${esc(nextRival.id)}">${svg('bolt', 15)}<span>发起街头挑衅</span></button>
        </div>
      </div>
    `
    : `
      <div class="mc-hero" style="margin-bottom:14px">
        <div class="mc-hero-info">
          <span class="mc-tag blue">${svg('trophy', 13)}<span>大丰午夜车神登顶</span></span>
          <h3 class="mc-hero-title">你已登顶大丰车神榜第 1 名</h3>
          <p class="mc-hero-desc">全城 8 位街头车手均已被你甩在身后，仍可随时发起双警车午夜通缉刷新最快脱身纪录。</p>
        </div>
        <div class="mc-hero-actions">
          <button type="button" class="mc-cta" data-mc-act="start-pursuit">${svg('siren', 15)}<span>卫冕午夜脱身</span></button>
        </div>
      </div>
    `;

  const rowsHtml = entries
    .map((entry, idx) => {
      const rank = idx + 1;
      const overtaken = !entry.isPlayer && save.rep >= entry.rep;
      const rightHtml = entry.isPlayer
        ? `<span class="mc-tag blue">当前席位</span><span class="mc-rep-val">${entry.rep} REP</span>`
        : overtaken
          ? `<span class="mc-tag">${svg('check', 12)}<span>已超越</span></span><span class="mc-rep-val">${entry.rep} REP</span>`
          : `<button type="button" class="mc-btn-sec sm" data-mc-rival="${esc(entry.id)}">街头挑衅</button><span class="mc-rep-val">${entry.rep} REP</span>`;

      return `
        <div class="mc-rival-row ${entry.isPlayer ? 'me' : ''}">
          <div class="mc-rival-left">
            <span class="mc-rank-num ${rank <= 3 || entry.isPlayer ? 'top' : ''}">#${rank}</span>
            <div class="mc-rival-meta">
              <div class="mc-rival-title">
                <span>${esc(entry.name)}</span>
                <span class="mc-tag">${esc(entry.car)}</span>
              </div>
              <div class="mc-rival-sub">${esc(entry.turf)}${entry.quote ? ' · ' + esc(entry.quote) : ''}</div>
            </div>
          </div>
          <div class="mc-rival-right">${rightHtml}</div>
        </div>
      `;
    })
    .join('');

  return `
    <section class="mc-section">
      ${nextCardHtml}
      <div class="mc-section-head">
        <h4 class="mc-section-title">大丰车神榜（8 位本地车手 · 实时排名）</h4>
        <span class="mc-section-note">当前第 ${getPlayerRank()} / ${CLUB_RIVALS.length + 1} 名</span>
      </div>
      <div class="mc-rival-list">${rowsHtml}</div>
    </section>
  `;
}

function renderModal() {
  ensureUiDom();
  if (!modalOverlayEl || !modalOpen) return;

  const coins = getCoinsBalance();
  const rank = getPlayerRank();
  const bodyHtml =
    activeTab === 'garage'
      ? renderGarageTab()
      : activeTab === 'leaderboard'
        ? renderLeaderboardTab()
        : renderPursuitTab();

  modalOverlayEl.innerHTML = `
    <div class="mc-sheet" role="dialog" aria-modal="true" aria-label="午夜街头车社">
      <div class="mc-head">
        <div>
          <span class="mc-eyebrow">${svg('car', 14)}<span>DAFENG MIDNIGHT CLUB</span></span>
          <h2 class="mc-title">午夜街头车社</h2>
          <p class="mc-sub">实景 3D 巡逻警车追逐脱身 · 6 款车身涂装与 3D 底盘氛围灯 · 大丰街头车神榜</p>
        </div>
        <div class="mc-head-right">
          <span class="mc-stat-pill">声望 <strong>${save.rep}</strong></span>
          <span class="mc-stat-pill">渔币 <strong>${coins}</strong></span>
          <span class="mc-stat-pill">排名 <strong>#${rank}</strong></span>
          <button type="button" class="mc-icon-btn" data-mc-act="close" aria-label="关闭午夜车社">${svg('close', 16)}</button>
        </div>
      </div>
      <div class="mc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected="${activeTab === 'pursuit'}" class="mc-tab ${activeTab === 'pursuit' ? 'active' : ''}" data-mc-tab="pursuit">${svg('siren', 15)}<span>午夜追逐</span></button>
        <button type="button" role="tab" aria-selected="${activeTab === 'garage'}" class="mc-tab ${activeTab === 'garage' ? 'active' : ''}" data-mc-tab="garage">${svg('wrench', 15)}<span>改装与底盘灯</span></button>
        <button type="button" role="tab" aria-selected="${activeTab === 'leaderboard'}" class="mc-tab ${activeTab === 'leaderboard' ? 'active' : ''}" data-mc-tab="leaderboard">${svg('trophy', 15)}<span>大丰车神榜</span></button>
      </div>
      <div class="mc-body">${bodyHtml}</div>
    </div>
  `;

  modalOverlayEl.querySelector('[data-mc-act="close"]')?.addEventListener('click', () => {
    closeMidnightClubHub();
  });

  modalOverlayEl.querySelectorAll('[data-mc-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-mc-tab') || 'pursuit';
      renderModal();
    });
  });

  modalOverlayEl.querySelectorAll('[data-mc-units]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedUnitCount = Number(btn.getAttribute('data-mc-units')) === 2 ? 2 : 1;
      renderModal();
    });
  });

  modalOverlayEl.querySelector('[data-mc-act="start-pursuit"]')?.addEventListener('click', () => {
    closeMidnightClubHub();
    startMidnightPursuit({ units: selectedUnitCount, reason: 'challenge' });
  });

  modalOverlayEl.querySelector('[data-mc-act="stop-pursuit"]')?.addEventListener('click', () => {
    stopMidnightPursuit(false);
    renderModal();
  });

  modalOverlayEl.querySelectorAll('[data-mc-paint]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAndEquipPaint(btn.getAttribute('data-mc-paint'), btn.getAttribute('data-mc-method') || 'coins');
    });
  });

  modalOverlayEl.querySelectorAll('[data-mc-glow]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAndEquipUnderglow(btn.getAttribute('data-mc-glow'), btn.getAttribute('data-mc-method') || 'coins');
    });
  });

  modalOverlayEl.querySelectorAll('[data-mc-tune]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAndEquipTuning(btn.getAttribute('data-mc-tune'), btn.getAttribute('data-mc-method') || 'coins');
    });
  });

  modalOverlayEl.querySelectorAll('[data-mc-rival]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rid = btn.getAttribute('data-mc-rival');
      const rival = CLUB_RIVALS.find((r) => r.id === rid);
      if (!rival) return;
      closeMidnightClubHub();
      startMidnightPursuit({
        units: rival.units,
        reason: 'rival',
        rivalId: rival.id,
        rewardRep: rival.bountyRep,
        rewardCoins: rival.bountyCoins,
        label: `街头挑衅 · ${rival.name}`,
      });
    });
  });
}

// =========================================================================
// 9. Public Exports
// =========================================================================

export function initMidnightClub(customDeps = {}) {
  Object.assign(deps, customDeps);
  if (!initialized) {
    loadSave();
    ensureUiDom();
    initialized = true;
  }
  if (deps.drive) syncCarPaint(deps.drive, false);
  return midnightClubState();
}

export function openMidnightClubHub(tab) {
  if (!initialized) initMidnightClub();
  ensureUiDom();
  if (tab === 'pursuit' || tab === 'garage' || tab === 'leaderboard') {
    activeTab = tab;
  }
  modalOpen = true;
  if (modalOverlayEl) modalOverlayEl.hidden = false;
  updatePursuitSiren(false, 999, 0.016);
  renderModal();
  deps.onOpen?.();
  deps.dirty?.();
}

export function closeMidnightClubHub() {
  if (!modalOpen) return;
  modalOpen = false;
  if (modalOverlayEl) modalOverlayEl.hidden = true;
  deps.onClose?.();
  deps.dirty?.();
}

export function midnightModalOpen() {
  return modalOpen;
}

export function startMidnightPursuit(options = {}) {
  if (!initialized) initMidnightClub();
  ensureUiDom();

  const p = options.p || deps.p;
  const drive = options.drive || deps.drive;
  if (!p) {
    notifyToast('场景尚未就绪，稍后再试', 1600);
    return false;
  }

  const unitCount = clamp(Number(options.units) || selectedUnitCount || 1, 1, MAX_PATROL_UNITS);
  const reason = options.reason || 'challenge';
  const rewardRep = Number.isFinite(options.rewardRep)
    ? options.rewardRep
    : unitCount >= 2
      ? 280
      : 180;
  const rewardCoins = Number.isFinite(options.rewardCoins)
    ? options.rewardCoins
    : unitCount >= 2
      ? 340
      : 220;

  pursuit.active = true;
  pursuit.reason = reason;
  pursuit.rivalId = options.rivalId || null;
  pursuit.unitCount = unitCount;
  pursuit.rewardRep = rewardRep;
  pursuit.rewardCoins = rewardCoins;
  pursuit.elapsed = 0;
  pursuit.evadeTimer = 0;
  pursuit.evadeReason = '';
  pursuit.sharpTurnBoost = 0;
  pursuit.lastPlayerHeading = drive?.mode ? drive.heading || 0 : p.yaw || 0;
  pursuit.units = [];

  hideAllPatrolRigs();

  let nearest = Infinity;
  for (let i = 0; i < unitCount; i++) {
    const pose = findPatrolSpawnPose(p, drive, i, unitCount);
    const unit = {
      slot: i,
      x: pose.x,
      z: pose.z,
      heading: pose.heading,
      speed: 14.5,
      braking: false,
      stuckTimer: 0,
      recoverTimer: 0,
      recoverDir: i === 0 ? 1 : -1,
      flankSide: i === 0 ? -1 : 1,
      strobeOffset: i * 0.52,
    };
    pursuit.units.push(unit);
    const rig = getPatrolRig(i);
    rig.root.visible = true;
    rig.root.position.set(unit.x, groundAt(unit.x, unit.z) + carRoadY, unit.z);
    rig.root.rotation.set(0, -unit.heading, 0, 'YXZ');
    nearest = Math.min(nearest, Math.hypot(p.x - unit.x, p.z - unit.z));
  }
  pursuit.nearestDist = Number.isFinite(nearest) ? nearest : 45;

  updatePursuitBanner(false);
  playClubTone('start');

  const headline = options.label
    ? `${options.label} 已开始！甩开巡逻车 130m 或保持脱身 10 秒`
    : reason === 'heat'
      ? `街头关注升级！${unitCount} 辆巡逻警车已出动追截，甩开 130m 即可脱身`
      : `午夜脱身挑战开始！${unitCount} 辆巡逻警车已锁定，甩开 130m 赢取声望与渔币`;
  notifyToast(headline, 3200);
  deps.dirty?.();
  return true;
}

export function stopMidnightPursuit(silent = false) {
  const wasActive = pursuit.active;
  pursuit.active = false;
  pursuit.units = [];
  pursuit.evadeTimer = 0;
  pursuit.evadeReason = '';
  pursuit.rivalId = null;
  pursuit.nearestDist = 0;
  pursuit.heatGraceTimer = HEAT_RETRIGGER_COOLDOWN;

  hideAllPatrolRigs();
  updatePursuitSiren(false, 999, 0.016);
  updatePursuitBanner(true);

  if (wasActive && !silent) {
    notifyToast('已安全结束巡逻追逐，继续自由漫游大丰', 2100);
  }
  deps.dirty?.();
  return wasActive;
}

export function midnightClubFrame(dt, p, drive, sim, hidden = false) {
  if (!initialized) initMidnightClub({ p, drive, sim });
  if (p) deps.p = p;
  if (drive) deps.drive = drive;
  const simObj = sim || deps.sim || defaultSim;
  if (sim) deps.sim = sim;

  const simTime = Number.isFinite(simObj?.time) ? simObj.time : performance.now() * 0.001;
  const nowMs = performance.now();
  if (simTime === lastSimTime && nowMs - lastWallMs < 6) return;
  lastSimTime = simTime;
  lastWallMs = nowMs;

  const stepDt = clamp(Number.isFinite(dt) && dt > 0 ? dt : 0.016, 0.001, 0.1);

  // 1. Personal car paint sync, 3D underglow & tuning physics assist
  if (drive) {
    syncCarPaint(drive, false);
    applyTuningAssist(drive, stepDt);
  }
  updateUnderglow3D(p, drive, simObj, hidden, simTime);

  // 2. Auto-trigger live patrol pursuit at >= 2 stars of Street Heat while driving
  if (pursuit.heatGraceTimer > 0) {
    pursuit.heatGraceTimer = Math.max(0, pursuit.heatGraceTimer - stepDt);
  }
  if (!pursuit.active && pursuit.heatGraceTimer <= 0 && p && drive) {
    const drivingNow = drive.mode === 2 || drive.mode === 4 || drive.mode === 1;
    const heat = gtaHeatState?.();
    if (drivingNow && heat && heat.level >= 2) {
      startMidnightPursuit({
        p,
        drive,
        units: heat.level >= 3 ? 2 : 1,
        reason: 'heat',
        rewardRep: heat.level >= 3 ? 260 : 180,
        rewardCoins: heat.level >= 3 ? 320 : 220,
      });
    }
  }

  // 3. Active patrol pursuit step & escape evaluation
  if (!pursuit.active || !p) {
    updatePursuitSiren(false, 999, stepDt);
    updatePursuitBanner(true);
    return;
  }

  pursuit.elapsed += stepDt;

  let minDist = Infinity;
  for (const unit of pursuit.units) {
    const d = stepPatrolUnit(unit, pursuit.units, stepDt, p, drive, simObj, simTime);
    if (d < minDist) minDist = d;
  }
  pursuit.nearestDist = Number.isFinite(minDist) ? minDist : 0;

  // Detect sharp alley turn (rapid heading change > 70 deg while moving off main motor lanes)
  const curHead = drive?.mode ? drive.heading || 0 : p.yaw || 0;
  const yawDelta = Math.abs(norm(curHead - pursuit.lastPlayerHeading));
  pursuit.lastPlayerHeading = curHead;
  if (yawDelta > 1.05 * stepDt * 3.5 && minDist > 34) {
    pursuit.sharpTurnBoost = Math.min(5.0, pursuit.sharpTurnBoost + stepDt * 3.2);
  } else {
    pursuit.sharpTurnBoost = Math.max(0, pursuit.sharpTurnBoost - stepDt * 0.75);
  }

  // Evaluate breakaway & evasion triggers:
  // - Distance >= 130m
  // - Jetpack mode (mode === 5) or Jump Pad aerial launch (p.h >= 4.0m)
  // - Sharp alley turn / off-motor-road duck with separation >= 48m
  const onJetpack = drive?.mode === 5;
  const airborneLaunch = (p.h || 0) >= 4.0;
  const offMainRoad = !onRoad(p.x, p.z, 2.2, true);
  const alleyEvade = (offMainRoad && minDist >= 48) || (pursuit.sharpTurnBoost > 1.2 && minDist >= 62);
  const brokenDistance = minDist >= ESCAPE_DISTANCE;

  let evading = false;
  let evadeRate = 1.0;
  if (brokenDistance) {
    evading = true;
    evadeRate = minDist >= 165 ? 1.55 : 1.22;
    pursuit.evadeReason = '已突破 130m 甩开线';
  } else if (onJetpack) {
    evading = true;
    evadeRate = 1.25;
    pursuit.evadeReason = '火箭背包高空脱身中';
  } else if (airborneLaunch) {
    evading = true;
    evadeRate = 1.3;
    pursuit.evadeReason = '跳台腾空甩开追踪';
  } else if (alleyEvade) {
    evading = true;
    evadeRate = 1.0;
    pursuit.evadeReason = '急转入巷遮断视线';
  }

  if (evading) {
    pursuit.evadeTimer += stepDt * evadeRate;
  } else {
    pursuit.evadeTimer = Math.max(0, pursuit.evadeTimer - stepDt * 0.55);
    if (pursuit.evadeTimer <= 0.05) pursuit.evadeReason = '';
  }

  // Victory on 10s sustained evasion OR clean 220m getaway
  if (pursuit.evadeTimer >= EVADE_TARGET_SEC || minDist >= CLEAN_GETAWAY_DISTANCE) {
    completePursuitEscape();
    return;
  }

  updatePursuitSiren(true, minDist, stepDt);
  updatePursuitBanner(hidden);
}

export function midnightClubState() {
  return {
    rep: save.rep,
    rank: getPlayerRank(),
    totalDrivers: CLUB_RIVALS.length + 1,
    escapedCount: save.escapedCount,
    bestEscapeSec: save.bestEscapeSec,
    paint: save.paint,
    paintName: getPaintById(save.paint).name,
    underglow: save.underglow,
    underglowName: getUnderglowById(save.underglow).name,
    tuning: save.tuning,
    tuningName: save.tuning ? getTuningById(save.tuning).name : null,
    unlockedPaints: [...save.unlockedPaints],
    unlockedUnderglows: [...save.unlockedUnderglows],
    unlockedTunings: [...save.unlockedTunings],
    modalOpen,
    activeTab,
    pursuit: {
      active: pursuit.active,
      reason: pursuit.reason,
      units: pursuit.units.length,
      nearestDist: Math.round(pursuit.nearestDist || 0),
      escapeDistance: ESCAPE_DISTANCE,
      evadeTimer: Math.round((pursuit.evadeTimer || 0) * 10) / 10,
      evadeTargetSec: EVADE_TARGET_SEC,
      evadeReason: pursuit.evadeReason,
      elapsed: Math.round((pursuit.elapsed || 0) * 10) / 10,
    },
  };
}
