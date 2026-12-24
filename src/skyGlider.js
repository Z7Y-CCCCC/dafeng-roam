// Dafeng Roam — 「300m 高空跳伞 + 塞尔达风海风滑翔翼 + 城市上升热气流」
// Features:
// 1. 3D Sculpted Coastal Sail Paraglider (海风滑翔翼) with double-ribbed arched wing,
//    twin grip bars, suspension lines, trailing wind ribbons, banking/pitch/flutter physics,
//    and 4 selectable sail liveries (海盐蔚蓝, 樱粉晴空, 大丰晚霞金, 纯白极简).
// 2. Dual aerial launch modes:
//    (A) Instant Mid-Air / Rooftop Deploy via Space whenever airborne (h - floor > 2.2m).
//    (B) 260m High-Altitude Skydive over 5 iconic Dafeng drop zones with freefall speed-line
//        wind streaks, procedural rushing wind WebAudio, WASD steering, and 28m safety auto-deploy.
// 3. 10 Glowing 3D City Thermal Updraft Columns (上升热气流) across Dafeng landmarks that lift
//    gliders smoothly at +11 m/s with whistling wind-chime SFX for indefinite city soaring.
// 4. Strict Apple Light-First UI (#ffffff, rgba(255,255,255,0.88), #f5f5f7, #1d1d1f, #6e6e73,
//    #0066cc Action Blue, zero dark panels, zero Unicode emojis).

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { PI, TAU, clamp, groundHeight, collisions } from './layout.js';
import { terrainY } from './terrain.js';
import { bin, withinSchool, norm } from './town.js';
import { roofSupportAt } from './climb.js';
import { ensureSites } from './landmarks.js';

const SAVE_KEY = 'df.skyglider.v1';
const SKYDIVE_ALTITUDE = 260;
const AUTO_DEPLOY_ALT = 28;
const MIN_DEPLOY_ALT = 2.2;
const THERMAL_LIFT_VY = 11.0;
const MAX_SOAR_ALT = 310;
const STREAK_COUNT = 48;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ── 4 Selectable Coastal Sail Liveries ────────────────────────────────────
export const GLIDER_LIVERIES = [
  {
    id: 'sea-salt-blue',
    name: '海盐蔚蓝',
    tag: '黄海晴空限定',
    primary: '#1e88e5',
    secondary: '#f4f9ff',
    stripe: '#0066cc',
    trim: '#0b4f8c',
    ribbon: '#7dd3fc',
    swatch: '#1e88e5'
  },
  {
    id: 'sakura-sky',
    name: '樱粉晴空',
    tag: '春日花海限定',
    primary: '#ec82a4',
    secondary: '#fff7f9',
    stripe: '#d4547e',
    trim: '#a83c61',
    ribbon: '#fbcfe8',
    swatch: '#ec82a4'
  },
  {
    id: 'dafeng-sunset-gold',
    name: '大丰晚霞金',
    tag: '滩涂落日限定',
    primary: '#ea9b38',
    secondary: '#fffaf0',
    stripe: '#cf7417',
    trim: '#9a520c',
    ribbon: '#fde68a',
    swatch: '#ea9b38'
  },
  {
    id: 'pure-white',
    name: '纯白极简',
    tag: '海风原色涂装',
    primary: '#ffffff',
    secondary: '#f2f2f7',
    stripe: '#0066cc',
    trim: '#86868b',
    ribbon: '#e0f2fe',
    swatch: '#ffffff'
  }
];

const LIVERY_BY_ID = Object.fromEntries(GLIDER_LIVERIES.map(l => [l.id, l]));

// ── 5 Iconic Dafeng 260m Skydive Drop Zones ───────────────────────────────
export const SKYDIVE_ZONES = [
  {
    id: 'campus',
    name: '丰中校园上空',
    district: '江苏省大丰高级中学',
    desc: '俯瞰明德广场中轴、校园碧湖与红色田径场全景，下方即有明德广场上升热气流。',
    x: -9.0,
    z: -54.0,
    yaw: 0.14,
    altitude: SKYDIVE_ALTITUDE,
    thermalHint: '明德广场热气流'
  },
  {
    id: 'renmin_bridge',
    name: '人民桥与二卯酉河上空',
    district: '大丰老城滨水核心',
    desc: '从云端跃下直瞰人民桥斜拱、大华路商业街与鸿基汇金广场，两柱热气流接力翱翔。',
    x: 2642.0,
    z: 850.0,
    yaw: -0.42,
    altitude: SKYDIVE_ALTITUDE,
    thermalHint: '人民桥 / 鸿基汇金双气流'
  },
  {
    id: 'wuyue',
    name: '吾悦广场天际线上空',
    district: '城北现代商圈',
    desc: '高空盘旋俯瞰吾悦广场灯幕屋顶与连心庭，沿热气流顺风滑翔直达梅花湾与老城。',
    x: 1854.0,
    z: -910.0,
    yaw: 0.08,
    altitude: SKYDIVE_ALTITUDE,
    thermalHint: '吾悦天际热气流'
  },
  {
    id: 'holland_flower',
    name: '荷兰花海上空',
    district: '新丰郁金香风车花田',
    desc: '260m 绝美航拍视角掠过荷兰大风车与成片花田，适合展开海风滑翔翼悠闲巡航。',
    x: 528.0,
    z: -6746.0,
    yaw: 0.0,
    altitude: SKYDIVE_ALTITUDE,
    thermalHint: '荷兰花海风车气流'
  },
  {
    id: 'dafeng_port',
    name: '大丰港灯塔上空',
    district: '黄海深水港区',
    desc: '迎着黄海开阔海风从 260m 高空俯冲大丰港深水码头与灯塔海岸线，尽揽海天一色。',
    x: 33158.0,
    z: -4905.0,
    yaw: 0.35,
    altitude: SKYDIVE_ALTITUDE,
    thermalHint: '黄海海风强气流'
  }
];

const ZONE_BY_ID = Object.fromEntries(SKYDIVE_ZONES.map(z => [z.id, z]));

// ── 10 Glowing 3D City Thermal Updraft Columns ────────────────────────────
export const CITY_THERMALS = [
  { id: 'thermal_mingde',  name: '明德广场',       x: -9.0,    z: -54.0,   radius: 19, height: 150 },
  { id: 'thermal_renmin',  name: '人民桥 · 二卯酉河', x: 2642.0,  z: 852.0,   radius: 21, height: 160 },
  { id: 'thermal_hongji',  name: '鸿基汇金广场',   x: 2793.2,  z: 709.0,   radius: 19, height: 155 },
  { id: 'thermal_wuyue',   name: '吾悦广场',       x: 1854.0,  z: -910.0,  radius: 22, height: 170 },
  { id: 'thermal_library', name: '大丰图书馆',     x: 5751.0,  z: 387.5,   radius: 21, height: 160 },
  { id: 'thermal_ginkgo',  name: '银杏湖公园',     x: 1472.4,  z: 1622.5,  radius: 22, height: 160 },
  { id: 'thermal_tulip',   name: '荷兰花海',       x: 528.0,   z: -6746.0, radius: 26, height: 180 },
  { id: 'thermal_plum',    name: '梅花湾景区',     x: -579.0,  z: -1798.0, radius: 21, height: 155 },
  { id: 'thermal_wetland', name: '东方湿地公园',   x: 4228.0,  z: -812.7,  radius: 23, height: 165 },
  { id: 'thermal_port',    name: '大丰港灯塔码头', x: 33158.0, z: -4905.0, radius: 26, height: 190 }
];

// ── Monochrome 1.5px Inline SVG Icons (Zero Emojis) ───────────────────────
const SVG = {
  glider: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 11.5C6.5 6.8 17.5 6.8 21.5 11.5"/><path d="M2.5 11.5C6.5 9.8 17.5 9.8 21.5 11.5"/><path d="M7.5 10.6L11 17.5M16.5 10.6L13 17.5M9.2 17.5h5.6"/></svg>',
  wind: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h11.5a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 13.5h15a2.5 2.5 0 1 1-2.5 2.5"/><path d="M6 18h6.5a2 2 0 1 1-2 2"/></svg>',
  up: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 1 0 5.5 10c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.2"/></svg>',
  close: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  launch: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4.5 19.5h15"/></svg>'
};

// ── Persistent State ──────────────────────────────────────────────────────
function loadSave() {
  const def = {
    livery: 'sea-salt-blue',
    zone: 'campus',
    skydives: 0,
    totalGlideMeters: 0,
    thermalsRidden: 0,
    maxAltitude: 0
  };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return def;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return def;
    return {
      livery: LIVERY_BY_ID[d.livery] ? d.livery : def.livery,
      zone: ZONE_BY_ID[d.zone] ? d.zone : def.zone,
      skydives: Math.max(0, Math.round(Number(d.skydives) || 0)),
      totalGlideMeters: Math.max(0, Math.round(Number(d.totalGlideMeters) || 0)),
      thermalsRidden: Math.max(0, Math.round(Number(d.thermalsRidden) || 0)),
      maxAltitude: Math.max(0, Math.round(Number(d.maxAltitude) || 0))
    };
  } catch {
    return def;
  }
}

let save = loadSave();
function persistSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

// ── Runtime State & Dependencies ──────────────────────────────────────────
let deps = {};
let initialized = false;
let lastPlayer = null;
let lastDrive = null;
let lastCam = null;

const heldKeys = new Set();

const st = {
  phase: 'idle', // 'idle' | 'freefall' | 'gliding'
  zoneId: save.zone,
  liveryId: save.livery,
  vx: 0,
  vy: 0,
  vz: 0,
  h: 0,
  floor: 0,
  altitude: 0,
  speed: 0,
  hSpeed: 0,
  bank: 0,
  pitch: 0,
  deployBlend: 0,
  deployVel: 0,
  flareTimer: 0,
  landingFast: false,
  inThermal: null,
  thermalToastAt: -99,
  thermalChimeAt: -99,
  autoDeployTriggered: false,
  flightTime: 0,
  flightDist: 0,
  fovOffset: 0,
  baseFov: 66,
  flutterTime: 0,
  enclaveCenter: null,
  modalOpen: false
};

function getScene() {
  return deps.scene || defaultScene;
}

function getPlayer(p) {
  return p || deps.p || lastPlayer;
}

function notify(msg, ms = 1850) {
  if (typeof deps.toast === 'function') deps.toast(msg, ms);
}

function markDirty() {
  if (typeof deps.dirty === 'function') deps.dirty();
}

function isAudioAllowed() {
  if (typeof deps.soundEnabled === 'function') {
    try {
      return !!deps.soundEnabled();
    } catch {
      return true;
    }
  }
  return true;
}

function sampleSurface(x, z, h) {
  const g = groundHeight(x, z, h);
  const r = roofSupportAt(x, z, h);
  return r > g ? r : g;
}

// Altitude-aware horizontal collision so gliding clears rooftops cleanly
function aerialBlocked(x, z, h, floor) {
  const r = 0.42;
  if (h <= floor + 0.45) {
    return typeof deps.collides === 'function' ? deps.collides(x, z, h, r) : false;
  }
  if (withinSchool(x, z)) {
    for (let i = 0; i < collisions.length; i++) {
      const a = collisions[i];
      if (h > a.top - 0.08 || h + 1.65 < a.base) continue;
      const dx = Math.abs(x - a.x);
      const dz = Math.abs(z - a.z);
      if (a.r) {
        if (dx * dx + dz * dz < (a.r + r) * (a.r + r)) return true;
      } else if (dx < a.a + r && dz < a.b + r) {
        return true;
      }
    }
    return false;
  }
  const cell = bin(x, z);
  const bldgs = cell?.buildings;
  if (bldgs) {
    for (let i = 0; i < bldgs.length; i++) {
      const b = bldgs[i];
      const roof = Number.isFinite(b.h) ? b.h : 12;
      if (h >= roof - 0.15) continue;
      if (Math.abs(x - b.x) < b.w * 0.5 + r && Math.abs(z - b.z) < b.d * 0.5 + r) {
        return true;
      }
    }
  }
  return false;
}

// ── Procedural WebAudio Engine (Snap, Rushing Wind, Thermal Wind Chimes) ──
let audioCtx = null;
let noiseBuf = null;
let windNode = null;
let windFilter = null;
let windGain = null;
let thermalOsc = null;
let thermalGain = null;

function ensureAudio() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    if (!noiseBuf && audioCtx) {
      const len = audioCtx.sampleRate * 2;
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        ch[i] = clamp((b0 + b1 + b2 + white * 0.14) * 0.72, -1, 1);
      }
    }
    if (!windNode && audioCtx && noiseBuf) {
      windNode = audioCtx.createBufferSource();
      windNode.buffer = noiseBuf;
      windNode.loop = true;

      windFilter = audioCtx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 420;
      windFilter.Q.value = 0.9;

      windGain = audioCtx.createGain();
      windGain.gain.value = 0.0001;

      windNode.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(audioCtx.destination);
      windNode.start();

      thermalOsc = audioCtx.createOscillator();
      thermalOsc.type = 'sine';
      thermalOsc.frequency.value = 659.25;
      thermalGain = audioCtx.createGain();
      thermalGain.gain.value = 0.0001;
      thermalOsc.connect(thermalGain);
      thermalGain.connect(audioCtx.destination);
      thermalOsc.start();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function updateWindAudio(dt) {
  if (!windGain || !audioCtx) return;
  const now = audioCtx.currentTime;
  const active = st.phase !== 'idle' && isAudioAllowed() && !document.hidden;
  if (!active) {
    windGain.gain.setTargetAtTime(0.0001, now, 0.08);
    if (thermalGain) thermalGain.gain.setTargetAtTime(0.0001, now, 0.08);
    return;
  }
  const isFF = st.phase === 'freefall';
  const spdRatio = clamp(st.speed / 42, 0.12, 1.0);
  const targetFreq = isFF ? 520 + spdRatio * 980 : 280 + spdRatio * 420 + (st.inThermal ? 260 : 0);
  const targetQ = isFF ? 0.65 : st.inThermal ? 1.85 : 1.05;
  const targetVol = isFF ? 0.075 + spdRatio * 0.095 : 0.025 + spdRatio * 0.042 + (st.inThermal ? 0.024 : 0);

  windFilter.frequency.setTargetAtTime(targetFreq, now, 0.09);
  windFilter.Q.setTargetAtTime(targetQ, now, 0.12);
  windGain.gain.setTargetAtTime(targetVol, now, 0.08);

  if (thermalGain && thermalOsc) {
    const tVol = st.inThermal && st.phase === 'gliding' ? 0.022 : 0.0001;
    const tFreq = 659.25 + Math.sin(st.flutterTime * 2.2) * 38 + clamp(st.altitude / 220, 0, 1) * 140;
    thermalOsc.frequency.setTargetAtTime(tFreq, now, 0.15);
    thermalGain.gain.setTargetAtTime(tVol, now, 0.18);
  }
}

function playCanopySnap(strong = false) {
  if (!isAudioAllowed()) return;
  const ctx = ensureAudio();
  if (!ctx || !noiseBuf) return;
  try {
    const now = ctx.currentTime;
    // 1. Crisp taut canvas snap noise burst
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + 0.34);
    bp.Q.value = 1.25;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(strong ? 0.24 : 0.17, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (strong ? 0.48 : 0.32));
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.52);

    // 2. Pressurized sail billow thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(strong ? 168 : 196, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.001, now);
    og.gain.linearRampToValueAtTime(strong ? 0.16 : 0.11, now + 0.012);
    og.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {}
}

function playCanopyFold() {
  if (!isAudioAllowed()) return;
  const ctx = ensureAudio();
  if (!ctx || !noiseBuf) return;
  try {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
    src.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.21);
  } catch {}
}

function playThermalChime() {
  if (!isAudioAllowed()) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = [659.25, 880.0, 1174.66, 1318.51]; // E5 A5 D6 E6 coastal wind chime
    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.068;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.015, t0 + 0.55);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, t0);
      g.gain.linearRampToValueAtTime(0.048 - idx * 0.006, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.65);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.7);
    });
  } catch {}
}

function playSoftTouchdown() {
  if (!isAudioAllowed()) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {}
}

// ── 3D Assets: Sculpted Coastal Sail Paraglider, 10 Thermals, Wind Streaks ─
let rootGroup = null;
let gliderGroup = null;
let canopyPivot = null;
let canopyMesh = null;
let canopyBasePos = null;
let canopyTex = null;
let canopyCanvas = null;
let trimMat = null;
let ribbonMat = null;
let leftRibbon = null;
let rightRibbon = null;
let ribbonBaseL = null;
let ribbonBaseR = null;

let thermalRoot = null;
const thermalEntries = [];
let thermalCoreTex = null;

let streakGroup = null;
const streaks = [];

function paintSailCanvas(livery) {
  if (!canopyCanvas) {
    canopyCanvas = document.createElement('canvas');
    canopyCanvas.width = 1024;
    canopyCanvas.height = 512;
  }
  const c = canopyCanvas;
  const g = c.getContext('2d');
  const W = c.width;
  const H = c.height;

  // Base coastal sailcloth fill
  g.fillStyle = livery.secondary;
  g.fillRect(0, 0, W, H);

  // Sculpted double-wing color panels (symmetrical coastal sail pattern)
  g.fillStyle = livery.primary;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(W, 0);
  g.lineTo(W, H * 0.44);
  g.quadraticCurveTo(W * 0.75, H * 0.68, W * 0.5, H * 0.34);
  g.quadraticCurveTo(W * 0.25, H * 0.68, 0, H * 0.44);
  g.closePath();
  g.fill();

  // Crisp architectural chevron accent band
  g.fillStyle = livery.stripe;
  g.beginPath();
  g.moveTo(W * 0.06, H * 0.46);
  g.quadraticCurveTo(W * 0.26, H * 0.64, W * 0.5, H * 0.36);
  g.quadraticCurveTo(W * 0.74, H * 0.64, W * 0.94, H * 0.46);
  g.lineTo(W * 0.94, H * 0.55);
  g.quadraticCurveTo(W * 0.74, H * 0.73, W * 0.5, H * 0.46);
  g.quadraticCurveTo(W * 0.26, H * 0.73, W * 0.06, H * 0.55);
  g.closePath();
  g.fill();

  // Subtle wingtip tabs
  g.fillStyle = livery.trim;
  g.fillRect(0, 0, W * 0.055, H);
  g.fillRect(W * 0.945, 0, W * 0.055, H);

  // Leading & trailing reinforcement hems
  g.fillStyle = livery.trim;
  g.fillRect(0, 0, W, 14);
  g.fillStyle = 'rgba(29, 29, 31, 0.14)';
  g.fillRect(0, H - 10, W, 10);

  // 9 spanwise cell rib stitch lines + fine ripstop grid
  g.strokeStyle = 'rgba(29, 29, 31, 0.16)';
  g.lineWidth = 2.5;
  const cells = 10;
  for (let i = 1; i < cells; i++) {
    const x = (W / cells) * i;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  g.lineWidth = 1;
  for (let y = 32; y < H; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }

  // Minimal coastal diamond crest at center leading cell
  g.save();
  g.translate(W * 0.5, H * 0.2);
  g.fillStyle = livery.id === 'pure-white' ? '#0066cc' : '#ffffff';
  g.beginPath();
  g.moveTo(0, -34);
  g.lineTo(44, 0);
  g.lineTo(0, 34);
  g.lineTo(-44, 0);
  g.closePath();
  g.fill();
  g.strokeStyle = livery.stripe;
  g.lineWidth = 4;
  g.stroke();
  g.restore();

  if (!canopyTex) {
    canopyTex = new T.CanvasTexture(c);
    canopyTex.colorSpace = T.SRGBColorSpace;
  }
  canopyTex.needsUpdate = true;
  return canopyTex;
}

function applyLiveryToModel(liveryId) {
  const liv = LIVERY_BY_ID[liveryId] || GLIDER_LIVERIES[0];
  st.liveryId = liv.id;
  save.livery = liv.id;
  persistSave();
  paintSailCanvas(liv);
  if (trimMat) trimMat.color.set(liv.trim);
  if (ribbonMat) ribbonMat.color.set(liv.ribbon);
  markDirty();
}

function buildArchedCanopyGeometry() {
  const segX = 32; // spanwise
  const segZ = 10; // chordwise
  const span = 4.15;
  const chord = 1.48;
  const geo = new T.BufferGeometry();
  const verts = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= segZ; iz++) {
    const v = iz / segZ; // 0 = leading edge (-z), 1 = trailing edge (+z)
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX; // 0..1 left to right
      const s = u * 2 - 1; // -1..+1
      const absS = Math.abs(s);

      // Swept elliptical wing planform (tapers gracefully toward tips)
      const chordScale = 1.0 - 0.34 * Math.pow(absS, 1.85);
      const sweepZ = 0.32 * Math.pow(absS, 1.75);
      const x = s * (span * 0.5);
      const z = -0.58 + sweepZ + (v - 0.15) * chord * chordScale;

      // Cathedral parabolic arch + airfoil camber + subtle cell pillowing
      const archY = 0.62 * (1.0 - Math.pow(absS, 1.78));
      const camberY = Math.sin(v * PI) * (0.145 * chordScale);
      const cellWave = Math.abs(Math.sin(u * 10 * PI)) * 0.022 * Math.sin(v * PI);
      const y = archY + camberY + cellWave;

      verts.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function evalCanopyPoint(s, v) {
  const span = 4.15;
  const chord = 1.48;
  const absS = Math.abs(s);
  const chordScale = 1.0 - 0.34 * Math.pow(absS, 1.85);
  const sweepZ = 0.32 * Math.pow(absS, 1.75);
  const x = s * (span * 0.5);
  const z = -0.58 + sweepZ + (v - 0.15) * chord * chordScale;
  const archY = 0.62 * (1.0 - Math.pow(absS, 1.78));
  const camberY = Math.sin(v * PI) * (0.145 * chordScale);
  return new T.Vector3(x, archY + camberY, z);
}

function buildRibbonMesh(side, mat) {
  const segs = 10;
  const len = 1.05;
  const halfW = 0.036;
  const verts = [];
  const indices = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const w = halfW * (1 - t * 0.72);
    verts.push(-w, 0, t * len);
    verts.push(w, 0, t * len);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new T.Mesh(geo, mat);
  const tip = evalCanopyPoint(side * 0.985, 0.92);
  mesh.position.copy(tip);
  return { mesh, base: new Float32Array(verts) };
}

function buildGliderRig() {
  const liv = LIVERY_BY_ID[st.liveryId] || GLIDER_LIVERIES[0];
  gliderGroup = new T.Group();
  gliderGroup.name = 'skyGliderRig';
  gliderGroup.visible = false;

  canopyPivot = new T.Group();
  gliderGroup.add(canopyPivot);

  const frameMat = new T.MeshStandardMaterial({
    color: 0xe5e7eb,
    metalness: 0.62,
    roughness: 0.28
  });
  const gripMat = new T.MeshStandardMaterial({
    color: 0x2c2c2e,
    metalness: 0.18,
    roughness: 0.52
  });
  trimMat = new T.MeshStandardMaterial({
    color: new T.Color(liv.trim),
    metalness: 0.35,
    roughness: 0.32
  });
  const lineMat = new T.MeshBasicMaterial({
    color: 0xd1d5db,
    transparent: true,
    opacity: 0.78
  });
  ribbonMat = new T.MeshBasicMaterial({
    color: new T.Color(liv.ribbon),
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.88
  });

  // 1. Twin Grip Bar Assembly (origin = player hands level at local Y = 0)
  const barGeo = new T.CylinderGeometry(0.017, 0.017, 0.82, 12);
  barGeo.rotateZ(PI / 2);
  const crossBar = new T.Mesh(barGeo, frameMat);
  canopyPivot.add(crossBar);

  for (const s of [-1, 1]) {
    // Ergonomic left & right twin hand grips
    const grip = new T.Mesh(new T.CylinderGeometry(0.023, 0.023, 0.19, 12), gripMat);
    grip.rotation.z = PI / 2;
    grip.position.set(s * 0.27, 0, 0);
    canopyPivot.add(grip);

    // Anodized accent end-caps & riser carabiners
    const cap = new T.Mesh(new T.CylinderGeometry(0.021, 0.021, 0.032, 12), trimMat);
    cap.rotation.z = PI / 2;
    cap.position.set(s * 0.41, 0, 0);
    canopyPivot.add(cap);

    // Short vertical riser stem above grip bar
    const riser = new T.Mesh(new T.CylinderGeometry(0.012, 0.014, 0.24, 8), trimMat);
    riser.position.set(s * 0.34, 0.12, -0.02);
    canopyPivot.add(riser);
  }

  // 2. Sculpted Double-Ribbed Arched Canopy (sits ~1.18m above grip bar)
  const canopyHolder = new T.Group();
  canopyHolder.position.set(0, 1.18, 0.06);
  canopyPivot.add(canopyHolder);

  const canopyGeo = buildArchedCanopyGeometry();
  canopyBasePos = new Float32Array(canopyGeo.attributes.position.array);
  const sailMat = new T.MeshStandardMaterial({
    map: paintSailCanvas(liv),
    side: T.DoubleSide,
    roughness: 0.44,
    metalness: 0.04,
    transparent: true,
    opacity: 0.96
  });
  canopyMesh = new T.Mesh(canopyGeo, sailMat);
  canopyMesh.castShadow = false;
  canopyHolder.add(canopyMesh);

  // Double-ribbed carbon/aluminum arched spars (leading rib + mid camber rib)
  for (const vPos of [0.05, 0.48]) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const s = (i / 20) * 2 - 1;
      const pt = evalCanopyPoint(s, vPos);
      pt.y -= 0.014;
      pts.push(pt);
    }
    const curve = new T.CatmullRomCurve3(pts);
    const tube = new T.TubeGeometry(curve, 24, vPos < 0.2 ? 0.017 : 0.013, 8, false);
    const ribMesh = new T.Mesh(tube, vPos < 0.2 ? frameMat : trimMat);
    canopyHolder.add(ribMesh);
  }

  // 7 slender chordwise battens underneath canopy
  for (const sPos of [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78]) {
    const pts = [];
    for (let j = 0; j <= 6; j++) {
      const pt = evalCanopyPoint(sPos, j / 6);
      pt.y -= 0.012;
      pts.push(pt);
    }
    const batten = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, 0.0085, 6, false), frameMat);
    canopyHolder.add(batten);
  }

  // 3. Taut Tension Suspension Lines (risers -> arched wing ribs)
  const attachPoints = [
    [-0.86, 0.14], [-0.56, 0.12], [-0.28, 0.12], [-0.62, 0.62], [-0.26, 0.65],
    [0.86, 0.14],  [0.56, 0.12],  [0.28, 0.12],  [0.62, 0.62],  [0.26, 0.65]
  ];
  const upVec = new T.Vector3(0, 1, 0);
  for (const [sPos, vPos] of attachPoints) {
    const side = sPos < 0 ? -1 : 1;
    const start = new T.Vector3(side * 0.34, 0.23, -0.02);
    const end = evalCanopyPoint(sPos, vPos).add(canopyHolder.position);
    const dir = end.clone().sub(start);
    const len = dir.length();
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const lineGeo = new T.CylinderGeometry(0.0036, 0.0036, len, 5);
    const lineMesh = new T.Mesh(lineGeo, lineMat);
    lineMesh.position.copy(mid);
    lineMesh.quaternion.setFromUnitVectors(upVec, dir.normalize());
    canopyPivot.add(lineMesh);
  }

  // 4. Wingtip Trailing Wind Ribbons
  const rL = buildRibbonMesh(-1, ribbonMat);
  const rR = buildRibbonMesh(1, ribbonMat);
  leftRibbon = rL.mesh;
  ribbonBaseL = rL.base;
  rightRibbon = rR.mesh;
  ribbonBaseR = rR.base;
  canopyHolder.add(leftRibbon, rightRibbon);

  return gliderGroup;
}

function makeThermalCoreTexture() {
  if (thermalCoreTex) return thermalCoreTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);

  // Soft vertical rising wind streaks fading smoothly at top and bottom
  const vGrad = g.createLinearGradient(0, 0, 0, 512);
  vGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
  vGrad.addColorStop(0.14, 'rgba(224, 244, 255, 0.36)');
  vGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.46)');
  vGrad.addColorStop(0.88, 'rgba(186, 230, 253, 0.34)');
  vGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  g.fillStyle = vGrad;
  g.fillRect(0, 0, 256, 512);

  // Vertical airy wind striations
  for (let i = 0; i < 18; i++) {
    const x = (i / 18) * 256 + ((i * 37) % 13);
    const w = 3 + (i % 4) * 2.2;
    const sGrad = g.createLinearGradient(0, 0, 0, 512);
    sGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sGrad.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    sGrad.addColorStop(0.75, 'rgba(125,211,252,0.42)');
    sGrad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sGrad;
    g.fillRect(x, 0, w, 512);
  }

  thermalCoreTex = new T.CanvasTexture(c);
  thermalCoreTex.wrapS = T.RepeatWrapping;
  thermalCoreTex.wrapT = T.RepeatWrapping;
  thermalCoreTex.colorSpace = T.SRGBColorSpace;
  return thermalCoreTex;
}

function buildHelixRibbonGeometry(radius, height, turns, phaseOffset) {
  const pts = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = phaseOffset + t * turns * TAU;
    const rad = radius * (0.68 + 0.32 * Math.sin(t * PI) + 0.08 * Math.sin(t * TAU * 2));
    pts.push(new T.Vector3(Math.cos(ang) * rad, t * height, Math.sin(ang) * rad));
  }
  const curve = new T.CatmullRomCurve3(pts);
  return new T.TubeGeometry(curve, 64, 0.42, 6, false);
}

function buildThermalColumns() {
  thermalRoot = new T.Group();
  thermalRoot.name = 'cityThermalColumns';
  thermalEntries.length = 0;

  const coreTex = makeThermalCoreTexture();
  const coreGeo = new T.CylinderGeometry(0.62, 0.85, 1, 20, 1, true);
  coreGeo.translate(0, 0.5, 0);

  const ringGeo = new T.TorusGeometry(0.76, 0.022, 6, 28);
  ringGeo.rotateX(PI / 2);

  const groundRingGeo = new T.RingGeometry(0.55, 0.96, 32);
  groundRingGeo.rotateX(-PI / 2);

  // Shared 3 spiraling ribbon geometries (normalized to radius=1, height=1)
  const helixGeos = [
    buildHelixRibbonGeometry(0.84, 1.0, 2.6, 0),
    buildHelixRibbonGeometry(0.68, 1.0, 3.0, TAU / 3),
    buildHelixRibbonGeometry(0.95, 1.0, 2.2, (TAU * 2) / 3)
  ];

  const coreMat = new T.MeshBasicMaterial({
    map: coreTex,
    color: 0xbfefff,
    transparent: true,
    opacity: 0.11,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const ribbonMatA = new T.MeshBasicMaterial({
    color: 0xe6f8ff,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const ribbonMatB = new T.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const ringMat = new T.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const groundHaloMat = new T.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.26,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending
  });

  CITY_THERMALS.forEach((th, idx) => {
    const g = new T.Group();
    const baseSurface = terrainY(th.x, th.z) + groundHeight(th.x, th.z, 0);
    g.position.set(th.x, baseSurface, th.z);

    // Shimmering updraft core
    const core = new T.Mesh(coreGeo, coreMat);
    core.scale.set(th.radius * 0.72, th.height, th.radius * 0.72);
    g.add(core);

    // 3 helical rising wind-ribbons
    const spirals = new T.Group();
    spirals.scale.set(th.radius * 0.86, th.height, th.radius * 0.86);
    helixGeos.forEach((hGeo, hIdx) => {
      const m = new T.Mesh(hGeo, hIdx === 1 ? ribbonMatB : ribbonMatA);
      spirals.add(m);
    });
    g.add(spirals);

    // 4 rising wind-mist rings traveling upward continuously
    const rings = [];
    for (let r = 0; r < 4; r++) {
      const rm = new T.Mesh(ringGeo, ringMat);
      rm.scale.set(th.radius, th.radius, th.radius);
      g.add(rm);
      rings.push({ mesh: rm, offset: r / 4 });
    }

    // Subtle ground wind-swirl halo
    const halo = new T.Mesh(groundRingGeo, groundHaloMat);
    halo.position.y = 0.28;
    halo.scale.set(th.radius * 0.88, th.radius * 0.88, 1);
    g.add(halo);

    thermalRoot.add(g);
    thermalEntries.push({
      data: th,
      group: g,
      core,
      spirals,
      rings,
      halo,
      phase: idx * 1.13
    });
  });

  return thermalRoot;
}

function buildWindStreakPool() {
  streakGroup = new T.Group();
  streakGroup.name = 'skyGliderWindStreaks';
  streakGroup.visible = false;
  streaks.length = 0;

  const geo = new T.CylinderGeometry(0.008, 0.032, 3.6, 5, 1, true);
  const mat = new T.MeshBasicMaterial({
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: T.AdditiveBlending
  });

  for (let i = 0; i < STREAK_COUNT; i++) {
    const mesh = new T.Mesh(geo, mat);
    const angle = (i / STREAK_COUNT) * TAU + (i % 5) * 0.37;
    const rad = 2.4 + (i % 7) * 1.45;
    const y = -16 + (i / STREAK_COUNT) * 32;
    streakGroup.add(mesh);
    streaks.push({
      mesh,
      angle,
      rad,
      y,
      speedMult: 0.8 + (i % 5) * 0.18
    });
  }
  return streakGroup;
}

function ensure3DScene() {
  const sc = getScene();
  if (!sc) return;
  if (!rootGroup) {
    rootGroup = new T.Group();
    rootGroup.name = 'skyGliderSystemRoot';
    rootGroup.add(buildGliderRig());
    rootGroup.add(buildThermalColumns());
    rootGroup.add(buildWindStreakPool());
  }
  if (rootGroup.parent !== sc) {
    sc.add(rootGroup);
  }
}

// ── Apple Light-First UI: Live Altimeter HUD + Air Prompt + 「高空跳伞台」 Modal ─
let stylesInjected = false;
let hubEl = null;
let hudEl = null;
let airPromptEl = null;
let rushOverlayEl = null;

function ensureUIStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'sky-glider-apple-styles';
  style.textContent = `
    .sg-rush-overlay {
      position: fixed;
      inset: 0;
      z-index: 18;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.25s ease;
      background:
        radial-gradient(circle at 50% 50%, rgba(255,255,255,0) 56%, rgba(224,242,254,0.34) 100%);
    }
    .sg-rush-overlay[hidden] { display: none !important; }

    #skyGliderHud {
      position: fixed;
      left: 50%;
      top: 72px;
      transform: translateX(-50%);
      z-index: 32;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    }
    #skyGliderHud[hidden] { display: none !important; }

    .sg-pill {
      pointer-events: auto;
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 8px 10px 8px 16px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid #e0e0e0;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.10);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      color: #1d1d1f;
      max-width: calc(100vw - 24px);
      white-space: nowrap;
    }
    .sg-pill.is-thermal {
      border-color: #0066cc;
      box-shadow: 0 10px 32px rgba(0, 102, 204, 0.18);
    }
    .sg-pill-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      color: #0066cc;
      flex: none;
    }
    .sg-pill.is-thermal .sg-pill-icon {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }
    .sg-pill-main {
      display: inline-flex;
      align-items: baseline;
      gap: 8px;
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      font-variant-numeric: tabular-nums;
      color: #1d1d1f;
    }
    .sg-pill-alt {
      font-size: 14.5px;
      font-weight: 700;
      color: #1d1d1f;
    }
    .sg-pill-sep { color: #c7c7cc; font-weight: 400; }
    .sg-pill-mode { color: #0066cc; font-weight: 600; }
    .sg-pill-hint { color: #6e6e73; font-size: 12.5px; font-weight: 500; }
    .sg-pill-speed {
      font-size: 12px;
      font-weight: 600;
      color: #6e6e73;
      padding: 3px 8px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e5e5ea;
      font-variant-numeric: tabular-nums;
    }
    .sg-pill-actions {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .sg-pill-btn {
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font: 600 12px/1 inherit;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .sg-pill-btn:hover { background: #f5f5f7; border-color: #86868b; }
    .sg-pill-btn.primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }
    .sg-pill-btn.primary:hover { background: #0055b3; border-color: #0055b3; }

    #skyGliderAirPrompt {
      position: fixed;
      left: 50%;
      bottom: 92px;
      transform: translateX(-50%);
      z-index: 26;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 18px;
      border-radius: 999px;
      border: 1px solid rgba(0, 102, 204, 0.25);
      background: rgba(255, 255, 255, 0.90);
      color: #1d1d1f;
      font: 600 13.5px/1.2 -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", system-ui, sans-serif;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      cursor: pointer;
    }
    #skyGliderAirPrompt[hidden] { display: none !important; }
    #skyGliderAirPrompt .sg-key {
      padding: 2px 7px;
      border-radius: 6px;
      background: #0066cc;
      color: #ffffff;
      font-size: 11.5px;
      font-weight: 700;
    }

    /* ── 「高空跳伞台」 Apple-Light Sheet Modal ── */
    .sg-backdrop {
      position: fixed;
      inset: 0;
      z-index: 62;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: rgba(245, 245, 247, 0.72);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .sg-backdrop[hidden] { display: none !important; }
    .sg-backdrop * { box-sizing: border-box; }
    .sg-backdrop button { font-family: inherit; }
    .sg-backdrop button:focus-visible { outline: 2px solid #0066cc; outline-offset: 2px; }

    .sg-sheet {
      width: min(860px, 100%);
      max-height: min(90vh, 780px);
      display: flex;
      flex-direction: column;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.12);
      overflow: hidden;
    }
    .sg-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 18px 22px 15px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
    }
    .sg-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0066cc;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .sg-title {
      margin: 3px 0 0;
      font-size: 21px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #1d1d1f;
    }
    .sg-sub {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: #6e6e73;
    }
    .sg-head-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .sg-stat-chip {
      padding: 6px 12px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 12px;
      font-weight: 600;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }
    .sg-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #6e6e73;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .sg-close:hover { background: #f5f5f7; color: #1d1d1f; }

    .sg-body {
      padding: 18px 22px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .sg-sec-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .sg-sec-label h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      color: #1d1d1f;
      letter-spacing: -0.01em;
    }
    .sg-sec-label span {
      font-size: 12px;
      color: #6e6e73;
    }

    .sg-zone-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(242px, 1fr));
      gap: 10px;
    }
    .sg-zone-card {
      text-align: left;
      padding: 13px 14px;
      border-radius: 15px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #1d1d1f;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
    }
    .sg-zone-card:hover { border-color: #86868b; background: #fafafc; }
    .sg-zone-card[aria-pressed="true"] {
      border-color: #0066cc;
      background: #ffffff;
      box-shadow: inset 0 0 0 1px #0066cc, 0 6px 18px rgba(0, 102, 204, 0.10);
    }
    .sg-zone-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .sg-zone-name {
      font-size: 14.5px;
      font-weight: 700;
      color: #1d1d1f;
    }
    .sg-zone-alt {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      color: #6e6e73;
      flex: none;
    }
    .sg-zone-card[aria-pressed="true"] .sg-zone-alt {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }
    .sg-zone-dist {
      font-size: 12px;
      font-weight: 600;
      color: #0066cc;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .sg-zone-desc {
      margin: 0;
      font-size: 12px;
      line-height: 1.45;
      color: #6e6e73;
    }
    .sg-zone-thermal {
      font-size: 11.5px;
      color: #48484a;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding-top: 2px;
    }

    .sg-livery-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;
    }
    .sg-livery-card {
      text-align: left;
      padding: 11px 12px;
      border-radius: 14px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #1d1d1f;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .sg-livery-card:hover { border-color: #86868b; }
    .sg-livery-card[aria-pressed="true"] {
      border-color: #0066cc;
      box-shadow: inset 0 0 0 1px #0066cc;
    }
    .sg-livery-preview {
      height: 36px;
      border-radius: 9px;
      border: 1px solid rgba(0, 0, 0, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f5f5f7;
      overflow: hidden;
    }
    .sg-livery-meta strong {
      display: block;
      font-size: 13.5px;
      font-weight: 700;
      color: #1d1d1f;
    }
    .sg-livery-meta span {
      display: block;
      font-size: 11.5px;
      color: #6e6e73;
      margin-top: 1px;
    }

    .sg-tips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      padding: 11px 14px;
      border-radius: 13px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      font-size: 12px;
      color: #6e6e73;
    }
    .sg-tips b { color: #1d1d1f; font-weight: 600; }

    .sg-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 22px;
      background: #ffffff;
      border-top: 1px solid #e0e0e0;
    }
    .sg-foot-actions {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .sg-btn-sec {
      height: 40px;
      padding: 0 16px;
      border-radius: 999px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .sg-btn-sec:hover { background: #f5f5f7; border-color: #86868b; }
    .sg-btn-pri {
      height: 40px;
      padding: 0 22px;
      border-radius: 999px;
      border: 1px solid #0066cc;
      background: #0066cc;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 7px;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .sg-btn-pri:hover { background: #0055b3; border-color: #0055b3; }

    @media (max-width: 680px) {
      .sg-livery-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .sg-head-right .sg-stat-chip { display: none; }
      .sg-pill-hint, .sg-pill-speed { display: none; }
      .sg-foot { flex-direction: column; align-items: stretch; }
      .sg-foot-actions { justify-content: space-between; }
    }
  `;
  document.head.appendChild(style);
}

function buildLiveryMiniSVG(livery) {
  return `<svg viewBox="0 0 120 38" width="110" height="32" aria-hidden="true">
    <path d="M8 28 C30 5, 90 5, 112 28 C90 20, 30 20, 8 28 Z" fill="${livery.primary}" stroke="${livery.trim}" stroke-width="1.6"/>
    <path d="M24 23 C45 14, 75 14, 96 23" fill="none" stroke="${livery.stripe}" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M40 22 L54 34 M80 22 L66 34 M50 34 L70 34" stroke="#6e6e73" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;
}

function ensureHUDElements() {
  if (typeof document === 'undefined') return;
  ensureUIStyles();

  if (!rushOverlayEl) {
    rushOverlayEl = document.createElement('div');
    rushOverlayEl.className = 'sg-rush-overlay';
    rushOverlayEl.hidden = true;
    document.body.appendChild(rushOverlayEl);
  }

  if (!hudEl) {
    hudEl = document.createElement('div');
    hudEl.id = 'skyGliderHud';
    hudEl.hidden = true;
    hudEl.innerHTML = `
      <div class="sg-pill" data-sg="pill">
        <span class="sg-pill-icon" data-sg="icon">${SVG.glider}</span>
        <span class="sg-pill-main">
          <span class="sg-pill-alt" data-sg="alt">海拔 260m</span>
          <span class="sg-pill-sep">·</span>
          <span class="sg-pill-mode" data-sg="mode">高空跳伞</span>
          <span class="sg-pill-sep sg-pill-hint">·</span>
          <span class="sg-pill-hint" data-sg="hint">空格开伞</span>
        </span>
        <span class="sg-pill-speed" data-sg="speed">0 m/s</span>
        <span class="sg-pill-actions">
          <button type="button" class="sg-pill-btn primary" data-sg-act="toggle">开伞</button>
          <button type="button" class="sg-pill-btn" data-sg-act="land">着陆</button>
        </span>
      </div>
    `;
    hudEl.addEventListener('pointerdown', e => e.stopPropagation());
    hudEl.querySelector('[data-sg-act="toggle"]').addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      toggleChuteAction();
    });
    hudEl.querySelector('[data-sg-act="land"]').addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      triggerFastLanding();
    });
    document.body.appendChild(hudEl);
  }

  if (!airPromptEl) {
    airPromptEl = document.createElement('button');
    airPromptEl.id = 'skyGliderAirPrompt';
    airPromptEl.type = 'button';
    airPromptEl.hidden = true;
    airPromptEl.innerHTML = `${SVG.glider}<span class="sg-key">Space</span><span>展开海风滑翔翼</span>`;
    airPromptEl.addEventListener('pointerdown', e => e.stopPropagation());
    airPromptEl.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      tryDeployGlider(getPlayer());
    });
    document.body.appendChild(airPromptEl);
  }
}

function updateLiveHUD(hideOverlay = false) {
  ensureHUDElements();
  if (!hudEl) return;

  const isActive = st.phase !== 'idle';
  if (!isActive || hideOverlay) {
    hudEl.hidden = true;
    if (rushOverlayEl) {
      rushOverlayEl.hidden = true;
      rushOverlayEl.style.opacity = '0';
    }
    return;
  }

  hudEl.hidden = false;
  const pill = hudEl.querySelector('[data-sg="pill"]');
  const iconEl = hudEl.querySelector('[data-sg="icon"]');
  const altEl = hudEl.querySelector('[data-sg="alt"]');
  const modeEl = hudEl.querySelector('[data-sg="mode"]');
  const hintEl = hudEl.querySelector('[data-sg="hint"]');
  const speedEl = hudEl.querySelector('[data-sg="speed"]');
  const toggleBtn = hudEl.querySelector('[data-sg-act="toggle"]');

  const altM = Math.max(0, Math.round(st.altitude));
  const spdKmh = Math.round(st.speed * 3.6);
  altEl.textContent = `海拔 ${altM}m`;
  speedEl.textContent = `${spdKmh} km/h`;

  if (st.phase === 'freefall') {
    pill.classList.remove('is-thermal');
    iconEl.innerHTML = SVG.wind;
    modeEl.textContent = '高空自由落体';
    hintEl.textContent = altM <= 55 ? '即将 28m 自动开伞 · 空格开伞' : '空格开伞';
    toggleBtn.textContent = '开伞';
    toggleBtn.classList.add('primary');
  } else if (st.landingFast) {
    pill.classList.remove('is-thermal');
    iconEl.innerHTML = SVG.glider;
    modeEl.textContent = '缓冲着陆中';
    hintEl.textContent = '再按 Z 立即落地 / 空格取消';
    toggleBtn.textContent = '继续滑翔';
    toggleBtn.classList.remove('primary');
  } else if (st.inThermal) {
    pill.classList.add('is-thermal');
    iconEl.innerHTML = SVG.up;
    modeEl.textContent = `热气流爬升 +${Math.max(1, Math.round(st.vy))}m/s`;
    hintEl.textContent = `${st.inThermal.name} · 空格收伞 / Z 着陆`;
    toggleBtn.textContent = '收伞';
    toggleBtn.classList.remove('primary');
  } else {
    pill.classList.remove('is-thermal');
    iconEl.innerHTML = SVG.glider;
    modeEl.textContent = '滑翔中';
    hintEl.textContent = '空格收伞 / Z 着陆';
    toggleBtn.textContent = '收伞';
    toggleBtn.classList.remove('primary');
  }

  if (rushOverlayEl) {
    const rush = st.phase === 'freefall'
      ? clamp((st.speed - 14) / 28, 0.25, 0.92)
      : st.inThermal ? 0.35 : clamp((st.hSpeed - 19) / 14, 0, 0.32);
    rushOverlayEl.hidden = rush < 0.02;
    rushOverlayEl.style.opacity = rush.toFixed(3);
  }
}

function updateAirDeployPrompt(p, drive, hideOverlay) {
  if (!airPromptEl) return;
  const canShow =
    !hideOverlay &&
    st.phase === 'idle' &&
    !st.modalOpen &&
    !!p &&
    !drive?.mode &&
    !p.climbing &&
    !!p.air &&
    (p.h - sampleSurface(p.x, p.z, p.h)) > MIN_DEPLOY_ALT;
  airPromptEl.hidden = !canShow;
}

function renderHubModal() {
  if (!hubEl) return;
  const selZone = ZONE_BY_ID[st.zoneId] || SKYDIVE_ZONES[0];
  const selLivery = LIVERY_BY_ID[st.liveryId] || GLIDER_LIVERIES[0];

  const zoneCards = SKYDIVE_ZONES.map(z => `
    <button type="button" class="sg-zone-card" data-sg-zone="${esc(z.id)}" aria-pressed="${z.id === selZone.id ? 'true' : 'false'}">
      <div class="sg-zone-top">
        <span class="sg-zone-name">${esc(z.name)}</span>
        <span class="sg-zone-alt">${z.altitude}m</span>
      </div>
      <div class="sg-zone-dist">${SVG.pin}<span>${esc(z.district)}</span></div>
      <p class="sg-zone-desc">${esc(z.desc)}</p>
      <div class="sg-zone-thermal">${SVG.wind}<span>附近气流：${esc(z.thermalHint)}</span></div>
    </button>
  `).join('');

  const liveryCards = GLIDER_LIVERIES.map(l => `
    <button type="button" class="sg-livery-card" data-sg-livery="${esc(l.id)}" aria-pressed="${l.id === selLivery.id ? 'true' : 'false'}">
      <div class="sg-livery-preview">${buildLiveryMiniSVG(l)}</div>
      <div class="sg-livery-meta">
        <strong>${esc(l.name)}</strong>
        <span>${esc(l.tag)}</span>
      </div>
    </button>
  `).join('');

  const glideKm = save.totalGlideMeters >= 1000
    ? `${(save.totalGlideMeters / 1000).toFixed(1)} km`
    : `${save.totalGlideMeters} m`;

  hubEl.innerHTML = `
    <div class="sg-sheet" role="dialog" aria-modal="true" aria-labelledby="sgModalTitle">
      <div class="sg-head">
        <div>
          <div class="sg-eyebrow">${SVG.glider}<span>DAFENG SKYGLIDER · 260M</span></div>
          <h2 class="sg-title" id="sgModalTitle">高空跳伞台 · 海风滑翔翼</h2>
          <p class="sg-sub">260m 高空自由落体空降大丰，随时展开海风滑翔翼乘风穿梭全城 10 处上升热气流</p>
        </div>
        <div class="sg-head-right">
          <span class="sg-stat-chip">跳伞 ${save.skydives} 次 · 累计滑翔 ${glideKm}</span>
          <button type="button" class="sg-close" data-sg-close aria-label="关闭高空跳伞台">${SVG.close}</button>
        </div>
      </div>

      <div class="sg-body">
        <section>
          <div class="sg-sec-label">
            <h3>选择 260m 空降区域</h3>
            <span>已选：${esc(selZone.name)}</span>
          </div>
          <div class="sg-zone-grid">${zoneCards}</div>
        </section>

        <section>
          <div class="sg-sec-label">
            <h3>选择海风滑翔翼涂装</h3>
            <span>当前涂装：${esc(selLivery.name)}</span>
          </div>
          <div class="sg-livery-grid">${liveryCards}</div>
        </section>

        <div class="sg-tips">
          <span><b>W / A / S / D</b> 空中转向与俯仰</span>
          <span><b>Space</b> 开伞 / 收伞（爬楼跳起后按空格亦可秒开）</span>
          <span><b>Z</b> 缓冲快速着陆</span>
          <span><b>上升热气流</b> 滑过青白旋风柱自动爬升 +11 m/s</span>
        </div>
      </div>

      <div class="sg-foot">
        <span class="sg-sub">安全保障：下降至 28m 高度自动展开滑翔翼，安心俯瞰大丰全城</span>
        <div class="sg-foot-actions">
          <button type="button" class="sg-btn-sec" data-sg-here>当前位置 260m 起跳</button>
          <button type="button" class="sg-btn-pri" data-sg-launch>${SVG.launch}<span>立即 260m 高空跳伞</span></button>
        </div>
      </div>
    </div>
  `;

  hubEl.querySelector('[data-sg-close]').addEventListener('click', () => closeSkyGliderHub());
  hubEl.querySelectorAll('[data-sg-zone]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sgZone;
      if (ZONE_BY_ID[id]) {
        st.zoneId = id;
        save.zone = id;
        persistSave();
        renderHubModal();
      }
    });
  });
  hubEl.querySelectorAll('[data-sg-livery]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sgLivery;
      if (LIVERY_BY_ID[id]) {
        applyLiveryToModel(id);
        renderHubModal();
      }
    });
  });
  hubEl.querySelector('[data-sg-here]').addEventListener('click', () => {
    closeSkyGliderHub(true);
    startSkydive('current');
  });
  hubEl.querySelector('[data-sg-launch]').addEventListener('click', () => {
    const zId = st.zoneId;
    closeSkyGliderHub(true);
    startSkydive(zId);
  });
}

function ensureHubModal() {
  if (hubEl || typeof document === 'undefined') return;
  ensureUIStyles();
  hubEl = document.createElement('div');
  hubEl.id = 'skyGliderHubBackdrop';
  hubEl.className = 'sg-backdrop';
  hubEl.hidden = true;
  hubEl.addEventListener('pointerdown', e => e.stopPropagation());
  hubEl.addEventListener('click', e => {
    if (e.target === hubEl) closeSkyGliderHub();
  });
  document.body.appendChild(hubEl);
}

// ── Flight Control Actions ────────────────────────────────────────────────
function detachVehiclesAndModes() {
  if (lastDrive?.mode) {
    if (typeof deps.resetRide === 'function') deps.resetRide();
    else if (typeof deps.changeRide === 'function') deps.changeRide(0);
    else lastDrive.mode = 0;
  }
  deps.stand?.(false);
  deps.endGuide?.();
  deps.resetControls?.();
}

function toggleChuteAction() {
  const p = getPlayer();
  if (!p) return false;
  if (st.phase === 'freefall') {
    return enterGliding(p, true);
  }
  if (st.phase === 'gliding') {
    if (st.landingFast) {
      st.landingFast = false;
      notify('已取消快速着陆 · 继续滑翔', 1200);
      return true;
    }
    if (st.altitude <= 8.5) {
      stopSkyGlider();
      return true;
    }
    st.phase = 'freefall';
    st.deployBlend = 0;
    st.inThermal = null;
    playCanopyFold();
    notify('已收起滑翔翼 · 再次按空格展开', 1400);
    markDirty();
    return true;
  }
  return false;
}

function triggerFastLanding() {
  const p = getPlayer();
  if (st.phase === 'idle' || !p) return;
  if (st.landingFast || st.altitude <= 12) {
    // Immediate gentle touchdown on surface below
    const floor = sampleSurface(p.x, p.z, p.h);
    p.h = floor;
    st.h = floor;
    stopSkyGlider({ landed: true });
    return;
  }
  if (st.phase === 'freefall') {
    enterGliding(p, false);
  }
  st.landingFast = true;
  notify('正在快速缓冲着陆 · 再按 Z 立即落地', 1500);
  markDirty();
}

function enterGliding(p, fromFreefall = false) {
  if (!p) return false;
  ensure3DScene();
  ensureHUDElements();
  ensureAudio();

  const floor = sampleSurface(p.x, p.z, p.h);
  st.phase = 'gliding';
  st.landingFast = false;
  st.h = p.h;
  st.floor = floor;
  st.altitude = Math.max(0, p.h - floor);
  st.deployBlend = 0.05;
  st.deployVel = 4.2;
  st.flareTimer = fromFreefall ? 0.65 : 0.35;

  const sinY = Math.sin(p.yaw || 0);
  const cosY = Math.cos(p.yaw || 0);
  const curH = Math.hypot(st.vx, st.vz);
  const launchSpd = Math.max(15.2, Math.min(20.5, curH > 4 ? curH : 16.5));
  st.vx = sinY * launchSpd;
  st.vz = -cosY * launchSpd;
  st.vy = fromFreefall ? Math.max(st.vy * 0.16, -3.2) : 1.15;

  p.vx = st.vx;
  p.vz = st.vz;
  p.vy = st.vy;
  p.air = true;
  p.walking = false;
  p.run = false;

  playCanopySnap(fromFreefall);
  if (gliderGroup) gliderGroup.visible = true;
  markDirty();
  return true;
}

export function startSkydive(zoneId) {
  const p = getPlayer();
  if (!p) return false;
  ensure3DScene();
  ensureHUDElements();
  ensureAudio();
  detachVehiclesAndModes();

  let targetX = p.x;
  let targetZ = p.z;
  let targetYaw = p.yaw || 0;
  let zoneName = '当前位置上空';
  let alt = SKYDIVE_ALTITUDE;

  if (zoneId !== 'current') {
    const z = ZONE_BY_ID[zoneId] || ZONE_BY_ID[st.zoneId] || SKYDIVE_ZONES[0];
    st.zoneId = z.id;
    save.zone = z.id;
    targetX = z.x;
    targetZ = z.z;
    targetYaw = z.yaw;
    zoneName = z.name;
    alt = z.altitude || SKYDIVE_ALTITUDE;
  }

  // Ensure nearby 3D landmarks load right away so the drop view below is crisp
  try {
    ensureSites(targetX, targetZ, 960);
  } catch {}
  deps.ensureSites?.(targetX, targetZ, 960);

  const floor = sampleSurface(targetX, targetZ, 0);
  p.x = targetX;
  p.z = targetZ;
  p.h = floor + alt;
  p.yaw = targetYaw;
  p.pitch = -0.34;
  p.vx = Math.sin(targetYaw) * 9.5;
  p.vz = -Math.cos(targetYaw) * 9.5;
  p.vy = -18.5;
  p.air = true;
  p.walking = false;
  p.run = false;

  st.phase = 'freefall';
  st.h = p.h;
  st.floor = floor;
  st.altitude = alt;
  st.vx = p.vx;
  st.vz = p.vz;
  st.vy = p.vy;
  st.bank = 0;
  st.pitch = -0.35;
  st.deployBlend = 0;
  st.deployVel = 0;
  st.flareTimer = 0;
  st.landingFast = false;
  st.inThermal = null;
  st.autoDeployTriggered = false;
  st.flightTime = 0;
  st.flightDist = 0;
  st.enclaveCenter = Math.abs(targetX) > 7500 || Math.abs(targetZ) > 8500
    ? { x: targetX, z: targetZ }
    : null;

  save.skydives += 1;
  save.maxAltitude = Math.max(save.maxAltitude, Math.round(alt));
  persistSave();

  playCanopyFold();
  notify(`260m 高空跳伞 · ${zoneName} · 空格展开海风滑翔翼`, 2800);
  updateLiveHUD(false);
  markDirty();
  return true;
}

export function tryDeployGlider(pArg) {
  const p = getPlayer(pArg);
  if (!p || st.modalOpen) return false;
  if (lastDrive?.mode || p.climbing) return false;

  if (st.phase === 'freefall') {
    enterGliding(p, true);
    notify('海风滑翔翼已展开 · 寻找青白热气流即可持续爬升', 2100);
    return true;
  }
  if (st.phase === 'gliding') return false;

  const floor = sampleSurface(p.x, p.z, p.h);
  const alt = p.h - floor;
  if (!p.air || alt <= MIN_DEPLOY_ALT) return false;

  st.vx = p.vx || 0;
  st.vz = p.vz || 0;
  st.vy = p.vy || 0;
  st.autoDeployTriggered = false;
  st.flightTime = 0;
  st.flightDist = 0;
  st.enclaveCenter = Math.abs(p.x) > 7500 || Math.abs(p.z) > 8500
    ? { x: p.x, z: p.z }
    : null;

  enterGliding(p, false);
  notify('海风滑翔翼已展开 · 空格收伞 / Z 着陆', 1850);
  return true;
}

export function stopSkyGlider(opts = {}) {
  if (st.phase === 'idle') return;
  const p = getPlayer();
  const wasActive = st.phase !== 'idle';

  if (st.flightDist > 4) {
    save.totalGlideMeters += Math.round(st.flightDist);
    persistSave();
  }

  st.phase = 'idle';
  st.landingFast = false;
  st.inThermal = null;
  st.deployBlend = 0;
  st.bank = 0;
  st.pitch = 0;
  st.speed = 0;
  st.hSpeed = 0;
  st.enclaveCenter = null;

  if (gliderGroup) gliderGroup.visible = false;
  if (streakGroup) streakGroup.visible = false;
  if (p) {
    p.vx = 0;
    p.vz = 0;
    p.vy = 0;
    const floor = sampleSurface(p.x, p.z, p.h);
    if (opts.landed || p.h - floor <= 0.35) {
      p.h = floor;
      p.air = false;
      playSoftTouchdown();
    }
    delete p.skyGlider;
  }

  if (lastCam && Math.abs(st.fovOffset) > 0.01) {
    lastCam.fov = clamp(lastCam.fov - st.fovOffset, 45, 92);
    lastCam.updateProjectionMatrix();
    st.fovOffset = 0;
  }

  updateWindAudio(0.016);
  updateLiveHUD(true);
  if (wasActive && !opts.silent) {
    notify(opts.landed ? '已安全着陆' : '已收起海风滑翔翼', 1200);
  }
  markDirty();
}

// ── Per-Frame Update (Physics, Thermals, 3D Rig, Wind Streaks, HUD) ───────
function readFlightInputs(keys) {
  let ax = 0;
  let az = 0;
  let boost = false;

  if (heldKeys.has('KeyD') || heldKeys.has('ArrowRight')) ax += 1;
  if (heldKeys.has('KeyA') || heldKeys.has('ArrowLeft')) ax -= 1;
  if (heldKeys.has('KeyW') || heldKeys.has('ArrowUp')) az += 1;
  if (heldKeys.has('KeyS') || heldKeys.has('ArrowDown')) az -= 1;
  if (heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight')) boost = true;

  if (keys) {
    if (keys instanceof Set) {
      if (keys.has('KeyD')) ax += 1;
      if (keys.has('KeyA')) ax -= 1;
      if (keys.has('KeyW')) az += 1;
      if (keys.has('KeyS')) az -= 1;
      if (keys.has('ShiftLeft') || keys.has('ShiftRight')) boost = true;
    } else if (typeof keys === 'object') {
      if (Number.isFinite(keys.x)) ax += keys.x;
      if (Number.isFinite(keys.z)) az -= keys.z;
      if (keys.shift) boost = true;
    }
  }

  return {
    ax: clamp(ax, -1, 1),
    az: clamp(az, -1, 1),
    boost
  };
}

function findActiveThermal(x, z, alt) {
  for (let i = 0; i < CITY_THERMALS.length; i++) {
    const th = CITY_THERMALS[i];
    const dx = x - th.x;
    const dz = z - th.z;
    if (dx * dx + dz * dz <= th.radius * th.radius && alt <= th.height + 16) {
      return th;
    }
  }
  return null;
}

function animateThermals(p, time) {
  if (!thermalEntries.length) return;
  const aerial = st.phase !== 'idle' || (p && p.h > 10);
  if (!aerial) {
    for (let i = 0; i < thermalEntries.length; i++) thermalEntries[i].group.visible = false;
    return;
  }
  const px = p ? p.x : 0;
  const pz = p ? p.z : 0;
  const maxDist = 2400;
  const maxD2 = maxDist * maxDist;

  if (thermalCoreTex) {
    thermalCoreTex.offset.y = -(time * 0.42) % 1;
  }

  for (let i = 0; i < thermalEntries.length; i++) {
    const e = thermalEntries[i];
    const dx = e.data.x - px;
    const dz = e.data.z - pz;
    const d2 = dx * dx + dz * dz;
    e.group.visible = d2 <= maxD2;
    if (!e.group.visible) continue;

    // Swirling helical wind ribbons rising smoothly
    e.spirals.rotation.y = time * 1.15 + e.phase;
    e.core.rotation.y = -time * 0.48 + e.phase;
    e.halo.rotation.z = time * 0.9 + e.phase;

    for (let r = 0; r < e.rings.length; r++) {
      const ring = e.rings[r];
      const u = (time * 0.24 + ring.offset + e.phase * 0.1) % 1;
      ring.mesh.position.y = u * e.data.height;
      const sc = e.data.radius * (0.68 + 0.34 * Math.sin(u * PI));
      ring.mesh.scale.set(sc, sc, sc);
      ring.mesh.rotation.z = time * 1.4 + r;
    }
  }
}

function animateGliderRig(p, cam, dt, time) {
  if (!gliderGroup) return;
  const show = st.phase === 'gliding' && !!p;
  gliderGroup.visible = show;
  if (!show) return;

  // Elastic deploy pop-open spring (0 -> 1)
  if (st.deployBlend < 0.999) {
    const stiffness = 68;
    const damping = 11.5;
    const acc = (1 - st.deployBlend) * stiffness - st.deployVel * damping;
    st.deployVel += acc * dt;
    st.deployBlend = clamp(st.deployBlend + st.deployVel * dt, 0.05, 1.12);
    if (Math.abs(1 - st.deployBlend) < 0.004 && Math.abs(st.deployVel) < 0.03) {
      st.deployBlend = 1;
      st.deployVel = 0;
    }
  }

  const worldY = terrainY(p.x, p.z) + p.h;
  const isThird = cam
    ? Math.hypot(cam.position.x - p.x, cam.position.z - p.z) > 0.72
    : true;

  // Mount cleanly above player hands (raised slightly in 1st-person so forward view stays panoramic)
  const mountY = isThird ? 1.96 : 2.18;
  const fwdOffset = isThird ? 0.04 : -0.18;
  const sinY = Math.sin(p.yaw || 0);
  const cosY = Math.cos(p.yaw || 0);

  gliderGroup.position.set(
    p.x + sinY * fwdOffset,
    worldY + mountY,
    p.z - cosY * fwdOffset
  );
  gliderGroup.rotation.order = 'YXZ';
  gliderGroup.rotation.y = -(p.yaw || 0);

  // Smooth aerodynamic banking & pitch + deploy unfurl scale
  const s = clamp(st.deployBlend, 0.08, 1.12);
  canopyPivot.scale.set(s, 0.45 + 0.55 * s, 0.35 + 0.65 * s);
  canopyPivot.rotation.set(st.pitch, 0, st.bank);

  // Real-time coastal wind fabric flutter on trailing edge vertices
  if (canopyMesh && canopyBasePos) {
    const pos = canopyMesh.geometry.attributes.position;
    const arr = pos.array;
    const uv = canopyMesh.geometry.attributes.uv.array;
    const windAmp = (0.014 + clamp(st.speed / 28, 0, 1) * 0.026 + (st.inThermal ? 0.018 : 0));
    const freq = 9.5 + st.speed * 0.42;

    for (let i = 0; i < pos.count; i++) {
      const u = uv[i * 2];
      const v = uv[i * 2 + 1];
      const flutterMask = v * v;
      const wave =
        Math.sin(time * freq + u * 14.0 - v * 5.0) * windAmp * flutterMask +
        Math.cos(time * freq * 1.45 - u * 9.0) * (windAmp * 0.42) * flutterMask;
      arr[i * 3 + 1] = canopyBasePos[i * 3 + 1] + wave;
    }
    pos.needsUpdate = true;
  }

  // Fluttering wingtip wind ribbons
  const animateRibbon = (mesh, base, phase) => {
    if (!mesh || !base) return;
    const pos = mesh.geometry.attributes.position;
    const arr = pos.array;
    const amp = 0.045 + clamp(st.speed / 30, 0, 1) * 0.06;
    for (let i = 0; i < pos.count; i++) {
      const z = base[i * 3 + 2];
      const t = z / 1.05;
      arr[i * 3] = base[i * 3] + Math.sin(time * 16.0 - t * 6.5 + phase) * amp * t;
      arr[i * 3 + 1] = base[i * 3 + 1] + Math.cos(time * 13.5 - t * 5.2 + phase) * (amp * 0.72) * t;
    }
    pos.needsUpdate = true;
  };
  animateRibbon(leftRibbon, ribbonBaseL, 0);
  animateRibbon(rightRibbon, ribbonBaseR, 1.9);
}

function animateWindStreaks(p, dt) {
  if (!streakGroup) return;
  const active = (st.phase === 'freefall' || (st.phase === 'gliding' && (!!st.inThermal || st.speed > 19.5))) && !!p;
  streakGroup.visible = active;
  if (!active) return;

  const worldY = terrainY(p.x, p.z) + p.h + 1.4;
  streakGroup.position.set(p.x, worldY, p.z);

  const isFF = st.phase === 'freefall';
  const flowRate = isFF ? Math.max(24, -st.vy * 1.35) : st.inThermal ? 18 : 14;
  const lenScale = isFF ? 1.45 : 0.78;

  for (let i = 0; i < streaks.length; i++) {
    const sk = streaks[i];
    // In freefall streaks rush upward; in thermal updraft they also surge skyward
    sk.y += flowRate * sk.speedMult * dt;
    if (sk.y > 16) sk.y -= 32;
    sk.mesh.position.set(
      Math.cos(sk.angle) * sk.rad,
      sk.y,
      Math.sin(sk.angle) * sk.rad
    );
    sk.mesh.scale.set(1, lenScale, 1);
  }
}

export function skyGliderFrame(dt, p, cam, drive, sim, keys) {
  if (p) lastPlayer = p;
  if (drive) lastDrive = drive;
  if (cam) lastCam = cam;

  const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.08);
  const time = sim?.time ?? defaultSim.time ?? (st.flutterTime + safeDt);
  st.flutterTime += safeDt;

  ensure3DScene();
  animateThermals(p, time);

  // If player boarded a vehicle while gliding, cleanly stow glider
  if (st.phase !== 'idle' && drive?.mode) {
    stopSkyGlider({ silent: true });
    return;
  }

  const hideOverlay = st.modalOpen || document.hidden;
  updateAirDeployPrompt(p, drive, hideOverlay);

  if (st.phase === 'idle' || !p) {
    if (gliderGroup) gliderGroup.visible = false;
    if (streakGroup) streakGroup.visible = false;
    updateWindAudio(safeDt);
    updateLiveHUD(true);
    return;
  }

  const { ax, az, boost } = readFlightInputs(keys);
  const oldX = p.x;
  const oldZ = p.z;
  st.flightTime += safeDt;

  // Authoritative flight state protects against external ground gravity tugging p.h
  const curH = st.h;
  const floorBefore = sampleSurface(p.x, p.z, curH);

  if (st.phase === 'freefall') {
    // ── Phase 1: 260m High-Altitude Skydiving Freefall ──
    if (Math.abs(ax) > 0.02) {
      p.yaw = norm((p.yaw || 0) + ax * 1.45 * safeDt);
    }
    const sinY = Math.sin(p.yaw || 0);
    const cosY = Math.cos(p.yaw || 0);

    const targetFwd = 10.5 + az * 7.5 + (boost ? 4.5 : 0);
    const targetStrafe = ax * 6.0;
    const tvx = sinY * targetFwd + cosY * targetStrafe;
    const tvz = -cosY * targetFwd + sinY * targetStrafe;
    const hAlpha = 1 - Math.exp(-safeDt * 3.8);
    st.vx += (tvx - st.vx) * hAlpha;
    st.vz += (tvz - st.vz) * hAlpha;

    // Terminal velocity: steep dive (-42 m/s) / neutral (-33 m/s) / spread-eagle flare (-24 m/s)
    const targetVy = az > 0.15 ? -42.0 : az < -0.15 ? -24.0 : -33.0;
    st.vy += (targetVy - st.vy) * (1 - Math.exp(-safeDt * 2.4));

    st.bank += (-ax * 0.42 - st.bank) * (1 - Math.exp(-safeDt * 7.0));
    st.pitch += ((-0.38 - az * 0.24) - st.pitch) * (1 - Math.exp(-safeDt * 6.0));
  } else {
    // ── Phase 2: Zelda-Style Coastal Sail Paragliding ──
    // Responsive yaw turn with A/D + aerodynamic banking
    if (Math.abs(ax) > 0.02) {
      p.yaw = norm((p.yaw || 0) + ax * 1.55 * safeDt);
    }
    const sinY = Math.sin(p.yaw || 0);
    const cosY = Math.cos(p.yaw || 0);

    // Smooth coastal cruise 14-22 m/s (boost tuck up to 24.5 m/s, flare brake ~11.5 m/s)
    const baseCruise = st.landingFast
      ? 7.5
      : az > 0.1
        ? (boost ? 24.0 : 21.8)
        : az < -0.1
          ? 12.2
          : (boost ? 20.5 : 16.8);

    const tvx = sinY * baseCruise + cosY * (ax * 3.8);
    const tvz = -cosY * baseCruise + sinY * (ax * 3.8);
    const hAlpha = 1 - Math.exp(-safeDt * 4.4);
    st.vx += (tvx - st.vx) * hAlpha;
    st.vz += (tvz - st.vz) * hAlpha;

    // Thermal updraft check
    const altNow = Math.max(0, curH - floorBefore);
    const thermal = st.landingFast ? null : findActiveThermal(p.x, p.z, altNow);
    const enteredThermal = thermal && (!st.inThermal || st.inThermal.id !== thermal.id);
    st.inThermal = thermal;

    let targetVy = -1.6; // Gentle serene -1.6 m/s sink rate
    let vRate = 5.0;

    if (st.landingFast) {
      // Smooth fast cushioned landing descent
      const cushion = altNow < 3.0 ? 2.2 : altNow < 10.0 ? 2.2 + ((altNow - 3.0) / 7.0) * 14.5 : 17.5;
      targetVy = -cushion;
      vRate = 6.8;
    } else if (thermal) {
      // Lift smoothly at +11 m/s upward (tapered softly near column top)
      const topRatio = clamp((thermal.height + 12 - altNow) / 28, 0.12, 1.0);
      targetVy = THERMAL_LIFT_VY * topRatio;
      vRate = 4.6;

      if (enteredThermal) {
        save.thermalsRidden += 1;
        persistSave();
        if (time - st.thermalChimeAt > 1.8) {
          st.thermalChimeAt = time;
          playThermalChime();
        }
        if (time - st.thermalToastAt > 3.2) {
          st.thermalToastAt = time;
          notify('乘上上升热气流 · 正在爬升', 2000);
        }
      }
    } else {
      if (az > 0.1) targetVy = boost ? -2.6 : -2.25;
      else if (az < -0.1) targetVy = -1.05;

      // Brief joyful upward canopy flare right after opening chute
      if (st.flareTimer > 0) {
        st.flareTimer = Math.max(0, st.flareTimer - safeDt);
        targetVy = Math.max(targetVy, 0.9 * (st.flareTimer / 0.65));
      }
    }

    st.vy += (targetVy - st.vy) * (1 - Math.exp(-safeDt * vRate));

    // Wing banking & nose pitch animation targets
    const targetBank = clamp(-ax * 0.44, -0.48, 0.48);
    const targetPitch = thermal
      ? 0.24
      : st.landingFast
        ? -0.22
        : -az * 0.20 + (st.flareTimer > 0 ? 0.18 : 0);
    st.bank += (targetBank - st.bank) * (1 - Math.exp(-safeDt * 6.8));
    st.pitch += (targetPitch - st.pitch) * (1 - Math.exp(-safeDt * 6.2));
  }

  // Integrate XZ with generous world bounds (supports remote enclaves like Dafeng Port!)
  const minX = st.enclaveCenter ? st.enclaveCenter.x - 4200 : -4200;
  const maxX = st.enclaveCenter ? st.enclaveCenter.x + 4200 : 7200;
  const minZ = st.enclaveCenter ? st.enclaveCenter.z - 4200 : -7600;
  const maxZ = st.enclaveCenter ? st.enclaveCenter.z + 4200 : 4800;

  const nextX = clamp(p.x + st.vx * safeDt, minX, maxX);
  const nextZ = clamp(p.z + st.vz * safeDt, minZ, maxZ);

  if (nextX !== p.x && !aerialBlocked(nextX, p.z, curH, floorBefore)) {
    p.x = nextX;
  } else if (nextX !== p.x) {
    st.vx *= 0.25;
  }

  if (nextZ !== p.z && !aerialBlocked(p.x, nextZ, curH, floorBefore)) {
    p.z = nextZ;
  } else if (nextZ !== p.z) {
    st.vz *= 0.25;
  }

  // Integrate vertical altitude + safety ceiling + 28m auto-deploy + graceful touchdown
  const newFloor = sampleSurface(p.x, p.z, curH);
  let nextH = curH + st.vy * safeDt;
  const maxAllowedH = newFloor + MAX_SOAR_ALT;
  if (nextH > maxAllowedH) {
    nextH = maxAllowedH;
    if (st.vy > 0) st.vy = 0;
  }

  st.h = nextH;
  st.floor = newFloor;
  st.altitude = Math.max(0, nextH - newFloor);

  // Automatic 28m safety canopy deployment during freefall so players never splat
  if (st.phase === 'freefall' && st.altitude <= AUTO_DEPLOY_ALT && !st.autoDeployTriggered) {
    st.autoDeployTriggered = true;
    p.h = nextH;
    enterGliding(p, true);
    notify('已触发 28m 安全高度自动开伞 · 平稳滑翔着陆', 2200);
  }

  // Telemetry & distance accumulation
  const stepDist = Math.hypot(p.x - oldX, p.z - oldZ);
  st.flightDist += stepDist;
  st.hSpeed = Math.hypot(st.vx, st.vz);
  st.speed = Math.hypot(st.hSpeed, st.vy);

  if (st.altitude > save.maxAltitude) {
    save.maxAltitude = Math.round(st.altitude);
  }

  // Graceful touchdown onto ground, bridge deck, or climbed rooftop
  if (nextH <= newFloor + 0.06 && st.vy <= 0.1) {
    p.h = newFloor;
    stopSkyGlider({ landed: true });
    return;
  }

  // Sync authoritative flight kinematics back to player object
  p.h = st.h;
  p.vx = st.vx;
  p.vz = st.vz;
  p.vy = st.vy;
  p.air = true;
  p.walking = false;
  p.run = false;
  p.skyGlider = {
    phase: st.phase,
    bank: st.bank,
    pitch: st.pitch,
    altitude: st.altitude,
    inThermal: !!st.inThermal
  };

  // Subtle dynamic aerial FOV sensation (restored automatically on stop)
  if (cam && Number.isFinite(cam.fov)) {
    const targetOffset = st.phase === 'freefall'
      ? 9.5
      : st.inThermal ? 5.2 : clamp((st.hSpeed - 14) * 0.45, 1.5, 4.8);
    const nextOffset = st.fovOffset + (targetOffset - st.fovOffset) * (1 - Math.exp(-safeDt * 4.5));
    const delta = nextOffset - st.fovOffset;
    if (Math.abs(delta) > 0.01) {
      cam.fov = clamp(cam.fov + delta, 50, 92);
      cam.updateProjectionMatrix();
      st.fovOffset = nextOffset;
    }
  }

  // Ensure nearby city landmarks keep streaming smoothly during high-speed cross-city gliding
  try {
    ensureSites(p.x, p.z, 900);
  } catch {}

  animateGliderRig(p, cam, safeDt, time);
  animateWindStreaks(p, safeDt);
  updateWindAudio(safeDt);
  updateLiveHUD(hideOverlay);
  markDirty();
}

// ── Public Modal & Input API ──────────────────────────────────────────────
export function openSkyGliderHub() {
  ensureHubModal();
  if (!hubEl) return;
  deps.onOpen?.();
  st.modalOpen = true;
  renderHubModal();
  hubEl.hidden = false;
  hubEl.querySelector('[data-sg-launch]')?.focus({ preventScroll: true });
  markDirty();
}

export function closeSkyGliderHub(silent = false) {
  if (!st.modalOpen) return;
  st.modalOpen = false;
  if (hubEl) hubEl.hidden = true;
  if (!silent) deps.onClose?.();
  markDirty();
}

export function skyGliderActive() {
  return st.phase !== 'idle';
}

export function skyGliderModalOpen() {
  return st.modalOpen;
}

export function handleSkyGliderKey(e, down = true) {
  if (!e) return false;
  const code = e.code;

  if (!down) {
    heldKeys.delete(code);
    return false;
  }

  // Modal Escape handling
  if (st.modalOpen) {
    if (code === 'Escape') {
      e.preventDefault();
      closeSkyGliderHub();
      return true;
    }
    return false;
  }

  // Track steering & boost keys cleanly when active
  if (st.phase !== 'idle' && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(code)) {
    heldKeys.add(code);
  }

  // Space: deploy from mid-air/rooftop OR open/stow canopy while flying
  if (code === 'Space' && !e.repeat) {
    if (st.phase === 'freefall' || st.phase === 'gliding') {
      e.preventDefault();
      toggleChuteAction();
      return true;
    }
    const p = getPlayer();
    if (p && !lastDrive?.mode && !p.climbing && p.air) {
      const floor = sampleSurface(p.x, p.z, p.h);
      if (p.h - floor > MIN_DEPLOY_ALT) {
        e.preventDefault();
        return tryDeployGlider(p);
      }
    }
    return false;
  }

  // Z: smooth fast landing / touchdown while skydiving or gliding
  if (code === 'KeyZ' && !e.repeat && st.phase !== 'idle') {
    e.preventDefault();
    triggerFastLanding();
    return true;
  }

  // Escape while flying keeps pointer release natural (don't swallow Escape unless modal open)
  return false;
}

export function skyGliderState() {
  const liv = LIVERY_BY_ID[st.liveryId] || GLIDER_LIVERIES[0];
  const zone = ZONE_BY_ID[st.zoneId] || SKYDIVE_ZONES[0];
  return {
    active: st.phase !== 'idle',
    phase: st.phase,
    modalOpen: st.modalOpen,
    altitude: Math.round(st.altitude * 10) / 10,
    speed: Math.round(st.speed * 10) / 10,
    hSpeed: Math.round(st.hSpeed * 10) / 10,
    vy: Math.round(st.vy * 10) / 10,
    bank: Math.round(st.bank * 100) / 100,
    pitch: Math.round(st.pitch * 100) / 100,
    livery: liv.id,
    liveryName: liv.name,
    zone: zone.id,
    zoneName: zone.name,
    inThermal: st.inThermal ? st.inThermal.name : null,
    landingFast: st.landingFast,
    thermalsCount: CITY_THERMALS.length,
    stats: {
      skydives: save.skydives,
      totalGlideMeters: save.totalGlideMeters,
      thermalsRidden: save.thermalsRidden,
      maxAltitude: save.maxAltitude
    }
  };
}

export function initSkyGlider(options = {}) {
  deps = { ...deps, ...options };
  if (options.p) lastPlayer = options.p;
  if (options.drive) lastDrive = options.drive;
  if (options.cam) lastCam = options.cam;

  ensure3DScene();
  ensureHUDElements();
  ensureHubModal();

  if (!initialized && typeof window !== 'undefined') {
    initialized = true;
    window.addEventListener('blur', () => heldKeys.clear());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        heldKeys.clear();
        updateWindAudio(0.016);
      }
    });
  }
}
