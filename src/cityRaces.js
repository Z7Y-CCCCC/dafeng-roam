// Dafeng Roam — 「大丰极速赛场」 5 Full 3D Checkpoint Race & Stunt Courses Across Dafeng.
// Strictly Apple Light-First museum-gallery UI (#ffffff cards, #f5f5f7 parchment,
// frosted translucent overlays rgba(255,255,255,0.88), #1d1d1f ink, #0066cc Action Blue,
// zero dark panels, zero decorative gradients, zero Unicode emojis).

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { PI, TAU, clamp, groundHeight, pools, inPoly } from './layout.js';
import { terrainY } from './terrain.js';
import { wet, onRoad, collisionCity, railAt, townBounds, norm } from './town.js';

const SAVE_KEY = 'df.races.v1';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const fmtTime = sec => {
  const s = Math.max(0, Number(sec) || 0);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const tenths = Math.floor((rem - whole) * 100);
  const mm = mins > 0 ? `${String(mins).padStart(2, '0')}:` : '';
  return `${mm}${String(whole).padStart(2, '0')}.${String(tenths).padStart(2, '0')}s`;
};

const fmtDelta = delta => {
  if (!Number.isFinite(delta)) return '';
  const sign = delta <= 0 ? '-' : '+';
  return `${sign}${Math.abs(delta).toFixed(2)}s`;
};

const MODE_LABELS = {
  0: '步行跑酷',
  1: '单车巡游',
  2: '极速小车',
  4: '电瓶车 / 摩托',
  5: '火箭背包'
};

const MEDAL_META = {
  gold: { id: 'gold', label: '金牌', coins: 400, color: '#b45309', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(180, 83, 9, 0.28)' },
  silver: { id: 'silver', label: '银牌', coins: 260, color: '#475569', bg: 'rgba(100, 116, 139, 0.12)', border: 'rgba(71, 85, 105, 0.24)' },
  bronze: { id: 'bronze', label: '铜牌', coins: 150, color: '#9a3412', bg: 'rgba(194, 65, 12, 0.10)', border: 'rgba(154, 52, 18, 0.24)' }
};

// ---------- 5 Programmatically Validated 3D Courses Across Dafeng ----------
// Every ground start & checkpoint has been verified against town.js (wet, railAt, collisionCity,
// townBounds, onRoad) and layout.js (campus pools & groundHeight).
// Every aerial ring has been verified with >= 8m vertical/radial clearance above nearby rooftops.
export const RACE_COURSES = [
  {
    id: 'xingfu_drift',
    name: '幸福大道 · 电瓶车漂移赛',
    subtitle: '幸福西大街 → 人民路十字大漂移 → 幸福东大街大润发终点',
    district: '大丰城央主干道',
    mode: 4,
    aerial: false,
    campus: false,
    gold: 45,
    silver: 62,
    gateWidth: 11.4,
    gateHeight: 6.4,
    start: { x: 1935.0, z: 35.3, yaw: PI / 2, pitch: 0.04 },
    checkpoints: [
      { label: '金丰路口起速门', x: 2110.0, z: 37.0, r: 10.5 },
      { label: '幸福小区门前道', x: 2305.0, z: 39.6, r: 10.5 },
      { label: '人民路西口入弯', x: 2530.0, z: 44.8, r: 11.0 },
      { label: '人民路漂移发卡', x: 2642.0, z: 108.0, r: 11.5 },
      { label: '幸福东出弯加速', x: 2690.0, z: 49.0, r: 11.5 },
      { label: '大润发前直道', x: 2828.0, z: 61.0, r: 11.0 },
      { label: '幸福东终点拱门', x: 2978.0, z: 62.1, r: 12.0 }
    ]
  },
  {
    id: 'ermy_cycling',
    name: '二卯酉河 · 滨河单车巡游赛',
    subtitle: '人民桥北口 → 大华路人行桥 → 二卯酉河北岸绿荫长廊',
    district: '二卯酉河滨水段',
    mode: 1,
    aerial: false,
    campus: false,
    gold: 55,
    silver: 75,
    gateWidth: 9.2,
    gateHeight: 5.6,
    start: { x: 2641.0, z: 762.0, yaw: PI, pitch: 0.04 },
    checkpoints: [
      { label: '人民桥北口', x: 2640.0, z: 817.0, r: 9.0 },
      { label: '大华路人行桥口', x: 2718.0, z: 817.6, r: 9.0 },
      { label: '大华商业街中段', x: 2822.0, z: 818.8, r: 9.0 },
      { label: '滨河东段绿道', x: 2928.0, z: 819.8, r: 9.0 },
      { label: '二卯酉河柳岸', x: 3036.0, z: 820.9, r: 9.0 },
      { label: '水岸清风冲刺', x: 3144.0, z: 822.0, r: 9.0 },
      { label: '二卯酉河终点', x: 3252.0, z: 823.2, r: 10.0 }
    ]
  },
  {
    id: 'skyline_jetpack',
    name: '大丰天际 · 火箭背包 8 环特技赛',
    subtitle: '丰中明德楼云端 → 西区高楼天际攀升 → 二卯酉河超低空掠水',
    district: '大丰高空天际线',
    mode: 5,
    aerial: true,
    campus: false,
    gold: 48,
    silver: 68,
    ringRadius: 8.6,
    start: { x: 12.1, z: 16.7, yaw: 0.0, pitch: 0.14 },
    checkpoints: [
      { label: '丰中明德楼云端', x: 0.0, z: -136.0, y: 24.0, r: 13.0 },
      { label: '迎宾天际跃升环', x: 148.0, z: -56.0, y: 38.0, r: 13.0 },
      { label: '西区云廊攀高环', x: 310.0, z: 22.0, y: 52.0, r: 13.0 },
      { label: '摩天塔尖穿行环', x: 465.0, z: 138.0, y: 60.0, r: 13.0 },
      { label: '高楼霓虹回旋环', x: 595.0, z: 280.0, y: 50.0, r: 13.0 },
      { label: '85米地标俯冲环', x: 695.0, z: 465.0, y: 40.0, r: 13.0 },
      { label: '二卯酉河掠水环', x: 805.0, z: 660.0, y: 34.0, r: 13.5 },
      { label: '滨河天际凯旋环', x: 910.0, z: 822.0, y: 20.0, r: 14.5 }
    ]
  },
  {
    id: 'campus_parkour',
    name: '丰中校园 · 疾跑与翻越挑战赛',
    subtitle: '南门迎宾大道 → 明德广场 → 湖畔步道 → 体艺馆 → 田径场冲线',
    district: '江苏省大丰高级中学',
    mode: 0,
    aerial: false,
    campus: true,
    gold: 38,
    silver: 54,
    gateWidth: 7.4,
    gateHeight: 4.8,
    start: { x: 4.0, z: 4.0, yaw: -0.1, pitch: 0.04 },
    checkpoints: [
      { label: '南门迎宾大道', x: 0.0, z: -26.0, r: 6.8 },
      { label: '明德广场中轴', x: -9.0, z: -56.0, r: 6.8 },
      { label: '广场西侧林荫', x: -42.0, z: -78.0, r: 6.8 },
      { label: '湖畔步道北岸', x: -96.0, z: -78.0, r: 6.8 },
      { label: '西林荫道转角', x: -168.0, z: -78.0, r: 6.8 },
      { label: '体艺馆前直道', x: -170.0, z: -45.0, r: 6.8 },
      { label: '田径场终点线', x: -206.0, z: -45.0, r: 7.8 }
    ]
  },
  {
    id: 'east_grand_prix',
    name: '城东大道 · 城市极速绕圈赛',
    subtitle: '幸福东大街 → 大丰图书馆 → 大丰博物馆 → 环湖南路极速环线',
    district: '城东文体湖岸区',
    mode: 2,
    aerial: false,
    campus: false,
    gold: 52,
    silver: 72,
    gateWidth: 12.6,
    gateHeight: 6.8,
    start: { x: 5290.0, z: 90.6, yaw: PI / 2, pitch: 0.04 },
    checkpoints: [
      { label: '幸福东极速直道', x: 5525.0, z: 93.8, r: 11.5 },
      { label: '城东环湖东入口', x: 5734.9, z: 120.8, r: 12.0 },
      { label: '大丰图书馆弯道', x: 5734.3, z: 272.3, r: 11.5 },
      { label: '大丰博物馆门前', x: 5638.8, z: 397.9, r: 12.0 },
      { label: '环湖南路大弧弯', x: 5415.9, z: 446.5, r: 12.0 },
      { label: '湖岸西南漂移角', x: 5174.7, z: 347.7, r: 12.0 },
      { label: '环湖西段冲刺道', x: 5024.2, z: 176.1, r: 11.5 },
      { label: '城东大道终点门', x: 5110.0, z: 88.2, r: 12.5 }
    ]
  }
];

const COURSE_BY_ID = Object.fromEntries(RACE_COURSES.map(c => [c.id, c]));

// Precompute total course distances and checkpoint headings once
for (const c of RACE_COURSES) {
  let distSum = 0;
  let prev = c.start;
  for (let i = 0; i < c.checkpoints.length; i++) {
    const g = c.checkpoints[i];
    distSum += Math.hypot(g.x - prev.x, g.z - prev.z);
    const next = c.checkpoints[i + 1];
    const refA = i === 0 ? c.start : c.checkpoints[i - 1];
    const refB = next || g;
    const dx = next ? (next.x - refA.x) : (g.x - refA.x);
    const dz = next ? (next.z - refA.z) : (g.z - refA.z);
    g.heading = Math.atan2(dx, -dz);
    prev = g;
  }
  c.totalMeters = Math.round(distSum);
}

// ---------- Persistent Records (localStorage['df.races.v1']) ----------
function defaultSave() {
  return {
    records: {},
    totalFinishes: 0,
    totalCoinsEarned: 0
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    return {
      records: d.records && typeof d.records === 'object' ? d.records : {},
      totalFinishes: Number.isFinite(d.totalFinishes) ? Math.max(0, Math.round(d.totalFinishes)) : 0,
      totalCoinsEarned: Number.isFinite(d.totalCoinsEarned) ? Math.max(0, Math.round(d.totalCoinsEarned)) : 0
    };
  } catch {
    return base;
  }
}

let save = loadSave();
function persistSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

function medalForTime(course, timeSec) {
  if (timeSec <= course.gold) return 'gold';
  if (timeSec <= course.silver) return 'silver';
  return 'bronze';
}

const MEDAL_RANK = { none: 0, bronze: 1, silver: 2, gold: 3 };

// ---------- Minimal 1.5px Monochrome Inline SVGs ----------
const SVG_ICONS = {
  flag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
  timer: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9 2h6"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
  retry: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  speed: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
  jet: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c3 4 4 8 4 12l-4 3-4-3c0-4 1-8 4-12Z"/><path d="M8 14l-3 3"/><path d="M16 14l3 3"/><path d="M10 19l2 3 2-3"/></svg>',
  bike: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h3l1.5 11.5M5.5 17.5 10 9h5l-3.5 8.5"/></svg>',
  car: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5v5Z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
  run: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4.5" r="2"/><path d="M7 20l3-6 3 2 2 4"/><path d="M10 10l4-1 3 3"/><path d="M7 11l3-1"/></svg>',
  moto: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17" r="3"/><circle cx="18.5" cy="17" r="3"/><path d="M8.5 17h5l3-6h-5l-2 3"/><path d="M14.5 7h3l1 4"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'
};

function modeSvg(mode) {
  if (mode === 5) return SVG_ICONS.jet;
  if (mode === 2) return SVG_ICONS.car;
  if (mode === 4) return SVG_ICONS.moto;
  if (mode === 1) return SVG_ICONS.bike;
  return SVG_ICONS.run;
}

// ---------- WebAudio Synthesizer (Countdown, Gate Chime, Finish Fanfare) ----------
let raceAudioCtx = null;

function ensureAudio() {
  if (typeof window === 'undefined' || typeof document === 'undefined' || document.hidden) return null;
  if (deps.soundEnabled && !deps.soundEnabled()) return null;
  try {
    if (!raceAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      raceAudioCtx = new AC();
    }
    if (raceAudioCtx.state === 'suspended') raceAudioCtx.resume().catch(() => {});
    return raceAudioCtx;
  } catch {
    return null;
  }
}

function playTone(freq, dur, delay = 0, vol = 0.08, type = 'triangle', endFreq = freq) {
  const ac = ensureAudio();
  if (!ac) return;
  try {
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freq), t);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {}
}

function playCountdownBeep(isGo = false) {
  if (isGo) {
    playTone(880, 0.24, 0, 0.11, 'triangle', 1174.66);
    playTone(1318.5, 0.34, 0.05, 0.09, 'sine', 1567.98);
  } else {
    playTone(523.25, 0.14, 0, 0.09, 'triangle', 493.88);
  }
}

function playGateChime(index, total) {
  const step = clamp(index / Math.max(1, total - 1), 0, 1);
  const base = 523.25 * Math.pow(2, step * 0.65);
  playTone(base, 0.13, 0, 0.09, 'triangle');
  playTone(base * 1.25, 0.18, 0.06, 0.085, 'sine');
  playTone(base * 1.5, 0.22, 0.12, 0.07, 'sine');
}

function playFinishFanfare(medal) {
  const notes = medal === 'gold'
    ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
    : medal === 'silver'
      ? [523.25, 659.25, 783.99, 1046.5]
      : [440, 554.37, 659.25, 880];
  notes.forEach((f, i) => {
    playTone(f, i === notes.length - 1 ? 0.55 : 0.16, i * 0.085, 0.095, 'triangle');
    playTone(f * 1.5, 0.22, i * 0.085 + 0.02, 0.04, 'sine');
  });
}

// ---------- Module State ----------
let deps = {
  scene: null,
  p: null,
  drive: null,
  sim: null,
  snap: null,
  requestJump: null,
  changeRide: null,
  boardRide: null,
  resetRide: null,
  halt: null,
  toast: () => {},
  grantFishingReward: null,
  soundEnabled: null,
  dirty: () => {},
  onOpen: null,
  onClose: null
};

const state = {
  phase: 'idle', // 'idle' | 'countdown' | 'racing' | 'finished'
  course: null,
  countdown: 0,
  lastCountdownInt: 4,
  elapsed: 0,
  gateIndex: 0,
  splits: [],
  lastSplitText: '',
  lastSplitGood: true,
  lastSplitTimer: 0,
  lastResult: null,
  hubOpen: false,
  podiumOpen: false,
  pendingVehicleRetries: 0,
  lastHudPaint: 0,
  ringBoostTimer: 0
};

// ---------- 3D Scene Objects (Gates, Aerial Rings, Beacon, Directional Chevron, Particles) ----------
let raceRoot = null;
let gateMeshes = [];
let chevronGroup = null;
let particleSystem = null;
let sharedMats = null;
let sharedGeos = null;

function ensure3DAssets() {
  if (sharedMats) return;
  sharedMats = {
    archActive: new T.MeshStandardMaterial({
      color: 0x0066cc,
      emissive: 0x0066cc,
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.92
    }),
    archFinish: new T.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.78,
      roughness: 0.22,
      metalness: 0.35,
      transparent: true,
      opacity: 0.95
    }),
    archNext: new T.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.32,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42
    }),
    archCurtainActive: new T.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.19,
      side: T.DoubleSide,
      depthWrite: false
    }),
    archCurtainFinish: new T.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.24,
      side: T.DoubleSide,
      depthWrite: false
    }),
    archCurtainNext: new T.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.09,
      side: T.DoubleSide,
      depthWrite: false
    }),
    ringActive: new T.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.45,
      transparent: true,
      opacity: 0.94
    }),
    ringNext: new T.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x0066cc,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.25,
      transparent: true,
      opacity: 0.46
    }),
    beaconActive: new T.MeshBasicMaterial({
      color: 0x0066cc,
      transparent: true,
      opacity: 0.16,
      side: T.DoubleSide,
      depthWrite: false
    }),
    beaconGold: new T.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.19,
      side: T.DoubleSide,
      depthWrite: false
    }),
    chevronMain: new T.MeshStandardMaterial({
      color: 0x0066cc,
      emissive: 0x0066cc,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.2
    }),
    chevronGold: new T.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      metalness: 0.3
    }),
    chevronTrim: new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92
    })
  };
  sharedGeos = {
    beacon: new T.CylinderGeometry(0.55, 1.35, 72, 16, 1, true),
    pillar: new T.CylinderGeometry(0.28, 0.34, 1, 12),
    topBar: new T.BoxGeometry(1, 0.48, 0.48),
    basePad: new T.CylinderGeometry(0.85, 0.95, 0.26, 14),
    chevronBody: new T.ConeGeometry(0.56, 1.55, 4),
    chevronTail: new T.BoxGeometry(0.42, 0.18, 0.72)
  };
  sharedGeos.chevronBody.rotateX(PI / 2);
}

function getScene() {
  return deps.scene || defaultScene;
}

function clearRace3D() {
  const sc = getScene();
  if (raceRoot) {
    if (sc && raceRoot.parent === sc) sc.remove(raceRoot);
    raceRoot.traverse(o => {
      if (o.userData?.disposeGeo && o.geometry) o.geometry.dispose();
    });
    raceRoot = null;
  }
  gateMeshes = [];
  chevronGroup = null;
  particleSystem = null;
}

function buildGateObject(course, cp, index) {
  const isFinal = index === course.checkpoints.length - 1;
  const group = new T.Group();
  const baseY = terrainY(cp.x, cp.z) + groundHeight(cp.x, cp.z, 0);

  if (course.aerial) {
    const r = course.ringRadius || 8.6;
    const worldY = terrainY(cp.x, cp.z) + cp.y;
    group.position.set(cp.x, worldY, cp.z);
    group.rotation.y = -(cp.heading || 0);

    const torusGeo = new T.TorusGeometry(r, 0.52, 14, 40);
    const torus = new T.Mesh(torusGeo, sharedMats.ringActive);
    torus.userData.disposeGeo = true;
    group.add(torus);

    const innerGeo = new T.TorusGeometry(r - 0.9, 0.14, 10, 36);
    const inner = new T.Mesh(innerGeo, sharedMats.chevronTrim);
    inner.userData.disposeGeo = true;
    group.add(inner);

    const discGeo = new T.CircleGeometry(r - 0.65, 32);
    const disc = new T.Mesh(discGeo, isFinal ? sharedMats.archCurtainFinish : sharedMats.archCurtainActive);
    disc.userData.disposeGeo = true;
    group.add(disc);

    const beacon = new T.Mesh(sharedGeos.beacon, sharedMats.beaconGold);
    beacon.position.y = 0;
    beacon.scale.set(1.2, 0.9, 1.2);
    group.add(beacon);

    group.userData = {
      kind: 'aerial',
      isFinal,
      baseY: worldY,
      primaryMesh: torus,
      curtainMesh: disc,
      innerMesh: inner,
      beaconMesh: beacon
    };
  } else {
    const w = course.gateWidth || 10.6;
    const h = course.gateHeight || 6.0;
    group.position.set(cp.x, baseY, cp.z);
    group.rotation.y = -(cp.heading || 0);

    const mat = isFinal ? sharedMats.archFinish : sharedMats.archActive;

    const leftPillar = new T.Mesh(sharedGeos.pillar, mat);
    leftPillar.scale.set(1, h, 1);
    leftPillar.position.set(-w * 0.5, h * 0.5, 0);
    group.add(leftPillar);

    const rightPillar = new T.Mesh(sharedGeos.pillar, mat);
    rightPillar.scale.set(1, h, 1);
    rightPillar.position.set(w * 0.5, h * 0.5, 0);
    group.add(rightPillar);

    const leftBase = new T.Mesh(sharedGeos.basePad, sharedMats.chevronTrim);
    leftBase.position.set(-w * 0.5, 0.14, 0);
    group.add(leftBase);

    const rightBase = new T.Mesh(sharedGeos.basePad, sharedMats.chevronTrim);
    rightBase.position.set(w * 0.5, 0.14, 0);
    group.add(rightBase);

    const topBar = new T.Mesh(sharedGeos.topBar, mat);
    topBar.scale.set(w + 0.85, 1, 1);
    topBar.position.set(0, h, 0);
    group.add(topBar);

    const curtainGeo = new T.PlaneGeometry(w - 0.5, h - 0.35);
    const curtain = new T.Mesh(curtainGeo, isFinal ? sharedMats.archCurtainFinish : sharedMats.archCurtainActive);
    curtain.position.set(0, h * 0.5, 0);
    curtain.userData.disposeGeo = true;
    group.add(curtain);

    const beacon = new T.Mesh(sharedGeos.beacon, isFinal ? sharedMats.beaconGold : sharedMats.beaconActive);
    beacon.position.set(0, 36, 0);
    group.add(beacon);

    group.userData = {
      kind: 'ground',
      isFinal,
      baseY,
      pillars: [leftPillar, rightPillar, topBar],
      curtainMesh: curtain,
      beaconMesh: beacon
    };
  }

  group.visible = false;
  return group;
}

function buildDirectionalChevron() {
  const g = new T.Group();
  const body = new T.Mesh(sharedGeos.chevronBody, sharedMats.chevronMain);
  const tail = new T.Mesh(sharedGeos.chevronTail, sharedMats.chevronTrim);
  tail.position.set(0, 0, -0.75);
  g.add(body, tail);
  g.userData = { body, tail };
  g.visible = false;
  return g;
}

// Lightweight pooled 3D burst particles when crossing a gate
function buildParticleBurstPool() {
  const count = 48;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const ages = new Float32Array(count);
  const maxAges = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3 + 1] = -9999;
    ages[i] = 99;
    maxAges[i] = 1;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.BufferAttribute(colors, 3));
  const mat = new T.PointsMaterial({
    size: 0.72,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });
  const pts = new T.Points(geo, mat);
  pts.frustumCulled = false;
  pts.userData.disposeGeo = true;
  return { mesh: pts, positions, colors, velocities, ages, maxAges, count, active: false };
}

function spawnGateBurst(x, y, z, gold = false) {
  if (!particleSystem) return;
  const ps = particleSystem;
  ps.active = true;
  for (let i = 0; i < ps.count; i++) {
    const a = (i / ps.count) * TAU + Math.random() * 0.35;
    const spd = 4.5 + Math.random() * 11.5;
    const up = 3.5 + Math.random() * 9.5;
    ps.positions[i * 3] = x + Math.cos(a) * 1.1;
    ps.positions[i * 3 + 1] = y + 1.2 + Math.random() * 2.2;
    ps.positions[i * 3 + 2] = z + Math.sin(a) * 1.1;
    ps.velocities[i * 3] = Math.cos(a) * spd;
    ps.velocities[i * 3 + 1] = up;
    ps.velocities[i * 3 + 2] = Math.sin(a) * spd;
    ps.ages[i] = 0;
    ps.maxAges[i] = 0.58 + Math.random() * 0.42;
    if (gold || i % 3 === 0) {
      ps.colors[i * 3] = 0.98;
      ps.colors[i * 3 + 1] = 0.72;
      ps.colors[i * 3 + 2] = 0.12;
    } else if (i % 3 === 1) {
      ps.colors[i * 3] = 0.04;
      ps.colors[i * 3 + 1] = 0.45;
      ps.colors[i * 3 + 2] = 0.88;
    } else {
      ps.colors[i * 3] = 0.96;
      ps.colors[i * 3 + 1] = 0.98;
      ps.colors[i * 3 + 2] = 1.0;
    }
  }
  ps.mesh.geometry.attributes.position.needsUpdate = true;
  ps.mesh.geometry.attributes.color.needsUpdate = true;
}

function updateParticles(dt) {
  if (!particleSystem || !particleSystem.active) return;
  const ps = particleSystem;
  let alive = 0;
  for (let i = 0; i < ps.count; i++) {
    if (ps.ages[i] >= ps.maxAges[i]) {
      ps.positions[i * 3 + 1] = -9999;
      continue;
    }
    ps.ages[i] += dt;
    if (ps.ages[i] >= ps.maxAges[i]) {
      ps.positions[i * 3 + 1] = -9999;
      continue;
    }
    alive++;
    ps.velocities[i * 3 + 1] -= 13.5 * dt;
    ps.positions[i * 3] += ps.velocities[i * 3] * dt;
    ps.positions[i * 3 + 1] += ps.velocities[i * 3 + 1] * dt;
    ps.positions[i * 3 + 2] += ps.velocities[i * 3 + 2] * dt;
  }
  ps.mesh.geometry.attributes.position.needsUpdate = true;
  if (alive === 0) ps.active = false;
}

function setupCourse3D(course) {
  clearRace3D();
  const sc = getScene();
  if (!sc) return;
  ensure3DAssets();
  raceRoot = new T.Group();
  raceRoot.name = 'cityRacesRoot';

  gateMeshes = course.checkpoints.map((cp, idx) => {
    const obj = buildGateObject(course, cp, idx);
    raceRoot.add(obj);
    return obj;
  });

  chevronGroup = buildDirectionalChevron();
  raceRoot.add(chevronGroup);

  particleSystem = buildParticleBurstPool();
  raceRoot.add(particleSystem.mesh);

  sc.add(raceRoot);
  refreshGateHighlights();
}

function refreshGateHighlights() {
  if (!state.course || !gateMeshes.length) return;
  const cur = state.gateIndex;
  for (let i = 0; i < gateMeshes.length; i++) {
    const g = gateMeshes[i];
    const ud = g.userData;
    const isCur = i === cur;
    const isNext = i === cur + 1;
    g.visible = isCur || isNext;
    if (!g.visible) continue;

    if (ud.kind === 'aerial') {
      ud.primaryMesh.material = isCur ? sharedMats.ringActive : sharedMats.ringNext;
      ud.curtainMesh.material = isCur
        ? (ud.isFinal ? sharedMats.archCurtainFinish : sharedMats.archCurtainActive)
        : sharedMats.archCurtainNext;
      ud.innerMesh.visible = isCur;
      ud.beaconMesh.visible = isCur;
    } else {
      const mat = isCur
        ? (ud.isFinal ? sharedMats.archFinish : sharedMats.archActive)
        : sharedMats.archNext;
      for (const m of ud.pillars) m.material = mat;
      ud.curtainMesh.material = isCur
        ? (ud.isFinal ? sharedMats.archCurtainFinish : sharedMats.archCurtainActive)
        : sharedMats.archCurtainNext;
      ud.beaconMesh.visible = isCur;
    }
  }
}

// ---------- Apple Light-First UI Layer (Hub Modal, Live HUD, Countdown, Podium Card) ----------
let stylesInjected = false;
let hubOverlayEl = null;
let liveHudEl = null;
let countdownEl = null;
let podiumOverlayEl = null;

function ensureStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'city-races-apple-styles';
  style.textContent = `
    .cr-backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(245, 245, 247, 0.68);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .cr-backdrop[hidden] { display: none !important; }

    .cr-sheet {
      width: min(940px, 100%);
      max-height: min(88vh, 780px);
      display: flex;
      flex-direction: column;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      border-radius: 24px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.12);
      overflow: hidden;
    }

    .cr-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 24px 16px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
    }
    .cr-header-left {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .cr-eyebrow {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #0066cc;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .cr-title {
      margin: 0;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #1d1d1f;
    }
    .cr-sub {
      margin: 0;
      font-size: 13px;
      color: #6e6e73;
    }

    .cr-header-stats {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .cr-stat-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 12.5px;
      font-weight: 600;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }

    .cr-icon-btn {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #1d1d1f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .cr-icon-btn:hover {
      background: #f5f5f7;
      border-color: #c7c7cc;
    }

    .cr-grid {
      padding: 18px 22px 22px;
      overflow-y: auto;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    @media (max-width: 740px) {
      .cr-grid { grid-template-columns: 1fr; }
    }

    .cr-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 18px 18px 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: border-color 0.16s ease, box-shadow 0.16s ease, transform 0.16s ease;
    }
    .cr-card:hover {
      border-color: #0066cc;
      box-shadow: 0 10px 28px rgba(0, 102, 204, 0.08);
      transform: translateY(-1px);
    }
    .cr-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .cr-card-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .cr-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 11.5px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .cr-tag-muted {
      color: #6e6e73;
      font-weight: 500;
    }
    .cr-medal-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      border: 1px solid transparent;
    }
    .cr-card-name {
      margin: 0;
      font-size: 16.5px;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #1d1d1f;
    }
    .cr-card-sub {
      margin: -4px 0 0;
      font-size: 12.5px;
      line-height: 1.45;
      color: #6e6e73;
    }

    .cr-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #ececef;
    }
    .cr-metric {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .cr-metric-label {
      font-size: 11px;
      color: #6e6e73;
    }
    .cr-metric-val {
      font-size: 13.5px;
      font-weight: 700;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }

    .cr-card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: auto;
      padding-top: 4px;
    }
    .cr-best-text {
      font-size: 12px;
      color: #6e6e73;
      font-variant-numeric: tabular-nums;
    }
    .cr-best-text strong {
      color: #1d1d1f;
      font-weight: 700;
    }

    .cr-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 16px;
      border-radius: 999px;
      border: none;
      background: #0066cc;
      color: #ffffff;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, transform 0.12s ease;
    }
    .cr-cta:hover { background: #0052a3; }
    .cr-cta:active { transform: scale(0.97); }

    .cr-btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 15px;
      border-radius: 999px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .cr-btn-secondary:hover {
      background: #f5f5f7;
      border-color: #b8b8bf;
    }

    /* Live Race Top-Center Apple Frosted HUD */
    #cityRaceHud {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 42;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
    }
    #cityRaceHud[hidden] { display: none !important; }

    .cr-hud-bar {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 9px 12px 9px 18px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid #e0e0e0;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.10);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      color: #1d1d1f;
      max-width: calc(100vw - 24px);
    }
    .cr-hud-course {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }
    .cr-hud-name {
      font-size: 12px;
      font-weight: 700;
      color: #1d1d1f;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 170px;
    }
    .cr-hud-next {
      font-size: 11px;
      color: #6e6e73;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 170px;
    }
    .cr-hud-divider {
      width: 1px;
      height: 24px;
      background: #e0e0e0;
      flex: none;
    }
    .cr-hud-timer {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: #1d1d1f;
      min-width: 82px;
      text-align: center;
    }
    .cr-hud-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 54px;
    }
    .cr-hud-stat-val {
      font-size: 14px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #1d1d1f;
    }
    .cr-hud-stat-lbl {
      font-size: 10px;
      color: #6e6e73;
    }
    .cr-hud-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .cr-hud-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 30px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid #d8d8dd;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .cr-hud-btn:hover {
      background: #f5f5f7;
      border-color: #0066cc;
      color: #0066cc;
    }

    .cr-split-pill {
      padding: 5px 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid #e0e0e0;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
      backdrop-filter: saturate(180%) blur(18px);
      -webkit-backdrop-filter: saturate(180%) blur(18px);
      font-size: 12.5px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #0066cc;
      opacity: 0;
      transform: translateY(-4px);
      transition: opacity 0.2s ease, transform 0.2s ease;
    }
    .cr-split-pill.show {
      opacity: 1;
      transform: translateY(0);
    }
    .cr-split-pill.slow {
      color: #6e6e73;
    }

    /* Countdown Pill Overlay */
    #cityRaceCountdown {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 48;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 24px 44px;
      border-radius: 28px;
      background: rgba(255, 255, 255, 0.90);
      border: 1px solid #e0e0e0;
      box-shadow: 0 20px 56px rgba(0, 0, 0, 0.14);
      backdrop-filter: saturate(180%) blur(22px);
      -webkit-backdrop-filter: saturate(180%) blur(22px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", system-ui, sans-serif;
    }
    #cityRaceCountdown[hidden] { display: none !important; }
    .cr-cd-num {
      font-size: 62px;
      line-height: 1;
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #0066cc;
      font-variant-numeric: tabular-nums;
    }
    .cr-cd-label {
      font-size: 14px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .cr-cd-hint {
      font-size: 12px;
      color: #6e6e73;
    }

    /* Podium Finish Card */
    .cr-podium {
      width: min(460px, 100%);
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 24px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.14);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .cr-podium-head {
      padding: 24px 24px 18px;
      border-bottom: 1px solid #ececef;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
    }
    .cr-podium-badge-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .cr-pb-pill {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(0, 102, 204, 0.10);
      color: #0066cc;
      font-size: 11.5px;
      font-weight: 700;
    }
    .cr-podium-time {
      font-size: 42px;
      line-height: 1.05;
      font-weight: 800;
      letter-spacing: -0.03em;
      font-variant-numeric: tabular-nums;
      color: #1d1d1f;
      margin: 4px 0 0;
    }
    .cr-podium-body {
      padding: 18px 24px;
      background: #f5f5f7;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .cr-podium-tile {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .cr-podium-tile-lbl {
      font-size: 11.5px;
      color: #6e6e73;
    }
    .cr-podium-tile-val {
      font-size: 16px;
      font-weight: 700;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }
    .cr-podium-foot {
      padding: 16px 24px 20px;
      background: #ffffff;
      border-top: 1px solid #ececef;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 10px;
    }

    @media (max-width: 680px) {
      .cr-hud-bar { gap: 8px; padding: 7px 10px 7px 12px; }
      .cr-hud-course { display: none; }
      .cr-hud-timer { font-size: 17px; min-width: 68px; }
    }
  `;
  document.head.appendChild(style);
}

function ensureDom() {
  if (typeof document === 'undefined') return;
  ensureStyles();

  if (!hubOverlayEl) {
    hubOverlayEl = document.createElement('div');
    hubOverlayEl.id = 'cityRaceHubOverlay';
    hubOverlayEl.className = 'cr-backdrop';
    hubOverlayEl.hidden = true;
    hubOverlayEl.addEventListener('click', e => {
      if (e.target === hubOverlayEl) closeRaceHub();
    });
    document.body.appendChild(hubOverlayEl);
  }

  if (!liveHudEl) {
    liveHudEl = document.createElement('div');
    liveHudEl.id = 'cityRaceHud';
    liveHudEl.hidden = true;
    liveHudEl.innerHTML = `
      <div class="cr-hud-bar">
        <div class="cr-hud-course">
          <span class="cr-hud-name" data-cr="courseName"></span>
          <span class="cr-hud-next" data-cr="nextGate"></span>
        </div>
        <div class="cr-hud-divider"></div>
        <div class="cr-hud-timer" data-cr="timer">00.00s</div>
        <div class="cr-hud-divider"></div>
        <div class="cr-hud-stat">
          <span class="cr-hud-stat-val" data-cr="gates">0 / 7</span>
          <span class="cr-hud-stat-lbl">检查点</span>
        </div>
        <div class="cr-hud-stat">
          <span class="cr-hud-stat-val" data-cr="speed">0</span>
          <span class="cr-hud-stat-lbl">km/h</span>
        </div>
        <div class="cr-hud-stat">
          <span class="cr-hud-stat-val" data-cr="dist">0 m</span>
          <span class="cr-hud-stat-lbl">距下门</span>
        </div>
        <div class="cr-hud-actions">
          <button type="button" class="cr-hud-btn" data-cr-action="restart">${SVG_ICONS.retry}<span>重赛</span></button>
          <button type="button" class="cr-hud-btn" data-cr-action="abort">${SVG_ICONS.close}<span>退出</span></button>
        </div>
      </div>
      <div class="cr-split-pill" data-cr="split"></div>
    `;
    liveHudEl.addEventListener('pointerdown', e => e.stopPropagation());
    liveHudEl.querySelector('[data-cr-action="restart"]').addEventListener('click', e => {
      e.stopPropagation();
      if (state.course) startRace(state.course.id);
    });
    liveHudEl.querySelector('[data-cr-action="abort"]').addEventListener('click', e => {
      e.stopPropagation();
      abortRace();
    });
    document.body.appendChild(liveHudEl);
  }

  if (!countdownEl) {
    countdownEl = document.createElement('div');
    countdownEl.id = 'cityRaceCountdown';
    countdownEl.hidden = true;
    countdownEl.innerHTML = `
      <div class="cr-cd-num" data-cr="cdNum">3</div>
      <div class="cr-cd-label" data-cr="cdLabel">准备发车</div>
      <div class="cr-cd-hint" data-cr="cdHint"></div>
    `;
    document.body.appendChild(countdownEl);
  }

  if (!podiumOverlayEl) {
    podiumOverlayEl = document.createElement('div');
    podiumOverlayEl.id = 'cityRacePodiumOverlay';
    podiumOverlayEl.className = 'cr-backdrop';
    podiumOverlayEl.hidden = true;
    podiumOverlayEl.addEventListener('click', e => {
      if (e.target === podiumOverlayEl) closePodium();
    });
    document.body.appendChild(podiumOverlayEl);
  }
}

function renderRaceHub() {
  ensureDom();
  if (!hubOverlayEl) return;

  const goldCount = RACE_COURSES.filter(c => save.records[c.id]?.bestMedal === 'gold').length;
  const completedCount = RACE_COURSES.filter(c => !!save.records[c.id]?.bestTime).length;

  const cardsHtml = RACE_COURSES.map(c => {
    const rec = save.records[c.id];
    const medal = rec?.bestMedal ? MEDAL_META[rec.bestMedal] : null;
    const medalBadge = medal
      ? `<span class="cr-medal-pill" style="color:${medal.color};background:${medal.bg};border-color:${medal.border}">${SVG_ICONS.trophy}<span>${esc(medal.label)}</span></span>`
      : `<span class="cr-tag cr-tag-muted">未挑战</span>`;

    const bestLine = rec?.bestTime
      ? `个人纪录 <strong>${esc(fmtTime(rec.bestTime))}</strong>`
      : `全长 <strong>${c.totalMeters} m</strong> · ${c.checkpoints.length} 个检查点`;

    return `
      <article class="cr-card">
        <div class="cr-card-top">
          <div class="cr-card-badges">
            <span class="cr-tag">${modeSvg(c.mode)}<span>${esc(MODE_LABELS[c.mode] || '竞速')}</span></span>
            <span class="cr-tag cr-tag-muted">${esc(c.district)}</span>
          </div>
          ${medalBadge}
        </div>
        <h3 class="cr-card-name">${esc(c.name)}</h3>
        <p class="cr-card-sub">${esc(c.subtitle)}</p>
        <div class="cr-metrics">
          <div class="cr-metric">
            <span class="cr-metric-label">金牌目标</span>
            <span class="cr-metric-val">&le; ${c.gold}s</span>
          </div>
          <div class="cr-metric">
            <span class="cr-metric-label">银牌目标</span>
            <span class="cr-metric-val">&le; ${c.silver}s</span>
          </div>
          <div class="cr-metric">
            <span class="cr-metric-label">检查点 / 距离</span>
            <span class="cr-metric-val">${c.checkpoints.length} 门 · ${c.totalMeters}m</span>
          </div>
        </div>
        <div class="cr-card-foot">
          <span class="cr-best-text">${bestLine}</span>
          <button type="button" class="cr-cta" data-cr-start="${esc(c.id)}">
            <span>立即发车</span>${SVG_ICONS.arrow}
          </button>
        </div>
      </article>
    `;
  }).join('');

  hubOverlayEl.innerHTML = `
    <div class="cr-sheet" role="dialog" aria-modal="true" aria-label="大丰极速赛场">
      <div class="cr-header">
        <div class="cr-header-left">
          <span class="cr-eyebrow">${SVG_ICONS.flag}<span>DAFENG CIRCUIT · 5 FULL 3D COURSES</span></span>
          <h2 class="cr-title">大丰极速赛场</h2>
          <p class="cr-sub">实景道路与天际线 3D 检查点计时赛，自动匹配载具，冲线赢取金牌与渔币奖励</p>
        </div>
        <div class="cr-header-stats">
          <span class="cr-stat-pill">${SVG_ICONS.trophy}<span>金牌 ${goldCount} / ${RACE_COURSES.length}</span></span>
          <span class="cr-stat-pill">${SVG_ICONS.flag}<span>已完赛 ${completedCount} / ${RACE_COURSES.length}</span></span>
          <button type="button" class="cr-icon-btn" data-cr-close="hub" aria-label="关闭赛场">${SVG_ICONS.close}</button>
        </div>
      </div>
      <div class="cr-grid">${cardsHtml}</div>
    </div>
  `;

  hubOverlayEl.querySelector('[data-cr-close="hub"]')?.addEventListener('click', () => closeRaceHub());
  hubOverlayEl.querySelectorAll('[data-cr-start]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cr-start');
      closeRaceHub(true);
      startRace(id);
    });
  });
}

function renderPodiumCard(result) {
  ensureDom();
  if (!podiumOverlayEl || !result) return;
  const { course, time, medal, isNewBest, prevBest, coinsEarned } = result;
  const m = MEDAL_META[medal] || MEDAL_META.bronze;

  const deltaNote = isNewBest
    ? (Number.isFinite(prevBest) ? `刷新纪录 ${fmtDelta(time - prevBest)}` : '首次完赛建档')
    : (Number.isFinite(prevBest) ? `个人最佳 ${fmtTime(prevBest)}` : '完赛成绩已记录');

  podiumOverlayEl.innerHTML = `
    <div class="cr-podium" role="dialog" aria-modal="true" aria-label="完赛领奖台">
      <div class="cr-podium-head">
        <div class="cr-podium-badge-row">
          <span class="cr-medal-pill" style="color:${m.color};background:${m.bg};border-color:${m.border}">${SVG_ICONS.trophy}<span>${esc(m.label)}达成</span></span>
          ${isNewBest ? '<span class="cr-pb-pill">新个人纪录</span>' : ''}
        </div>
        <h3 class="cr-card-name" style="font-size:18px;margin-top:4px">${esc(course.name)}</h3>
        <div class="cr-podium-time">${esc(fmtTime(time))}</div>
        <p class="cr-sub">${esc(deltaNote)}</p>
      </div>
      <div class="cr-podium-body">
        <div class="cr-podium-tile">
          <span class="cr-podium-tile-lbl">奖金发放</span>
          <span class="cr-podium-tile-val" style="color:#0066cc">+${coinsEarned} 渔币</span>
        </div>
        <div class="cr-podium-tile">
          <span class="cr-podium-tile-lbl">金牌 / 银牌标准</span>
          <span class="cr-podium-tile-val">${course.gold}s / ${course.silver}s</span>
        </div>
        <div class="cr-podium-tile">
          <span class="cr-podium-tile-lbl">使用载具</span>
          <span class="cr-podium-tile-val">${esc(MODE_LABELS[course.mode] || '竞速')}</span>
        </div>
        <div class="cr-podium-tile">
          <span class="cr-podium-tile-lbl">赛道里程</span>
          <span class="cr-podium-tile-val">${course.totalMeters} m</span>
        </div>
      </div>
      <div class="cr-podium-foot">
        <button type="button" class="cr-btn-secondary" data-cr-podium="close">关闭</button>
        <button type="button" class="cr-btn-secondary" data-cr-podium="hub">换一条赛道</button>
        <button type="button" class="cr-cta" data-cr-podium="retry">${SVG_ICONS.retry}<span>再来一局</span></button>
      </div>
    </div>
  `;

  podiumOverlayEl.querySelector('[data-cr-podium="close"]')?.addEventListener('click', () => closePodium());
  podiumOverlayEl.querySelector('[data-cr-podium="hub"]')?.addEventListener('click', () => {
    closePodium(true);
    openRaceHub();
  });
  podiumOverlayEl.querySelector('[data-cr-podium="retry"]')?.addEventListener('click', () => {
    const id = course.id;
    closePodium(true);
    startRace(id);
  });
}

function closePodium(silent = false) {
  if (!state.podiumOpen) return;
  state.podiumOpen = false;
  state.phase = 'idle';
  if (podiumOverlayEl) podiumOverlayEl.hidden = true;
  if (!silent) deps.onClose?.();
  deps.dirty?.();
}

function updateLiveHud(p, drive) {
  if (!liveHudEl || !state.course) return;
  const active = state.phase === 'countdown' || state.phase === 'racing';
  liveHudEl.hidden = !active;
  if (!active) return;

  const cp = state.course.checkpoints[state.gateIndex];
  const total = state.course.checkpoints.length;
  const speedMs = drive?.mode === 5
    ? (drive.jetpack?.speed || Math.hypot(drive.jetpack?.vx || 0, drive.jetpack?.vz || 0))
    : drive?.mode
      ? Math.abs(drive.speed || 0)
      : Math.hypot(p?.vx || 0, p?.vz || 0);
  const kmh = Math.round(speedMs * 3.6);

  let distM = 0;
  if (cp && p) {
    const dx = cp.x - p.x;
    const dz = cp.z - p.z;
    if (state.course.aerial) {
      const dy = cp.y - (p.h || 0);
      distM = Math.round(Math.hypot(dx, dy, dz));
    } else {
      distM = Math.round(Math.hypot(dx, dz));
    }
  }

  liveHudEl.querySelector('[data-cr="courseName"]').textContent = state.course.name;
  liveHudEl.querySelector('[data-cr="nextGate"]').textContent = cp ? `下一门 · ${cp.label}` : '终点冲线';
  liveHudEl.querySelector('[data-cr="timer"]').textContent = fmtTime(state.elapsed);
  liveHudEl.querySelector('[data-cr="gates"]').textContent = `${state.gateIndex} / ${total}`;
  liveHudEl.querySelector('[data-cr="speed"]').textContent = String(kmh);
  liveHudEl.querySelector('[data-cr="dist"]').textContent = `${distM} m`;

  const splitEl = liveHudEl.querySelector('[data-cr="split"]');
  if (splitEl) {
    const showSplit = state.lastSplitTimer > 0 && !!state.lastSplitText;
    splitEl.classList.toggle('show', showSplit);
    splitEl.classList.toggle('slow', !state.lastSplitGood);
    if (showSplit && splitEl.textContent !== state.lastSplitText) {
      splitEl.textContent = state.lastSplitText;
    }
  }
}

// ---------- Vehicle & Grid Placement Helper ----------
function equipCourseVehicle(course) {
  const p = deps.p;
  const drive = deps.drive;
  if (!p || !drive) return;

  const mode = course.mode;
  const yaw = course.start.yaw;

  if (mode === 0) {
    if (drive.mode) {
      deps.resetRide?.();
      deps.changeRide?.(0, true);
    }
    p.yaw = yaw;
    p.pitch = course.start.pitch ?? 0.04;
    return;
  }

  if (mode === 5) {
    if (drive.mode !== 5) {
      deps.resetRide?.();
      deps.changeRide?.(5, true);
    }
    if (drive.jetpack) {
      drive.jetpack.fuel = 100;
      drive.jetpack.vx = drive.jetpack.vy = drive.jetpack.vz = 0;
      drive.jetpack.boostLockedOut = false;
      drive.jetpack.landing = false;
    }
    const floor = groundHeight(course.start.x, course.start.z, 0);
    p.x = course.start.x;
    p.z = course.start.z;
    p.h = floor + 2.2;
    p.air = true;
    p.yaw = yaw;
    p.pitch = course.start.pitch ?? 0.14;
    drive.heading = yaw;
    return;
  }

  // Ground vehicles (1: bike, 2: car, 4: moto)
  // First invoke changeRide(mode, true) cleanly; if transit.js summoned to curb instead of
  // mounting directly, also immediately seat the player on the starting grid so the race
  // begins mounted and facing down the course!
  if (drive.mode !== mode) {
    deps.resetRide?.();
    deps.changeRide?.(mode, true);
    if (drive.mode !== mode && drive.parked?.[mode]) {
      const slot = drive.parked[mode];
      slot.x = course.start.x;
      slot.z = course.start.z;
      slot.h = groundHeight(course.start.x, course.start.z, 0);
      slot.heading = yaw;
      p.x = slot.x;
      p.z = slot.z;
      p.h = slot.h;
      deps.boardRide?.();
    }
    // Ultimate clean grid mount fallback if curb slot was unavailable
    if (drive.mode !== mode) {
      drive.mode = mode;
      drive.auto = false;
      drive.beacon = 0;
      drive.pickup = null;
      drive.look = 0;
      drive.speed = 0;
      drive.steer = 0;
    }
  }

  // Lock onto the exact dry starting grid facing the first checkpoint
  p.x = course.start.x;
  p.z = course.start.z;
  p.h = groundHeight(course.start.x, course.start.z, 0);
  p.vx = p.vz = p.vy = 0;
  p.air = false;
  p.yaw = yaw;
  p.pitch = course.start.pitch ?? 0.04;
  drive.heading = yaw;
  drive.speed = 0;
  drive.steer = 0;
  drive.wheelAngle = 0;
  if (drive.sport) {
    drive.sport.nitro = 0.5;
    drive.sport.n2oCards = 1;
    drive.sport.nitroTime = 0;
    drive.sport.miniBoostTime = 0;
  }
}

// ---------- Public API ----------
export function initCityRaces(options = {}) {
  deps = { ...deps, ...options };
  if (typeof window !== 'undefined') {
    ensureDom();
  }
}

export function openRaceHub() {
  ensureDom();
  if (state.podiumOpen) closePodium(true);
  state.hubOpen = true;
  deps.onOpen?.();
  renderRaceHub();
  if (hubOverlayEl) hubOverlayEl.hidden = false;
  deps.dirty?.();
}

export function closeRaceHub(silent = false) {
  if (!state.hubOpen) return;
  state.hubOpen = false;
  if (hubOverlayEl) hubOverlayEl.hidden = true;
  if (!silent) deps.onClose?.();
  deps.dirty?.();
}

export function startRace(courseId) {
  const course = COURSE_BY_ID[courseId] || RACE_COURSES[0];
  if (!course) return false;
  ensureDom();
  if (state.hubOpen) closeRaceHub(true);
  if (state.podiumOpen) closePodium(true);

  const p = deps.p;
  const startPose = {
    x: course.start.x,
    z: course.start.z,
    yaw: course.start.yaw,
    pitch: course.start.pitch ?? 0.04
  };

  if (deps.snap) {
    deps.snap(startPose, true, false);
  } else if (deps.requestJump) {
    deps.requestJump(startPose);
  } else if (p) {
    p.x = startPose.x;
    p.z = startPose.z;
    p.h = groundHeight(startPose.x, startPose.z, 0);
    p.yaw = startPose.yaw;
    p.pitch = startPose.pitch;
  }

  equipCourseVehicle(course);

  state.course = course;
  state.phase = 'countdown';
  state.countdown = 3.2;
  state.lastCountdownInt = 4;
  state.elapsed = 0;
  state.gateIndex = 0;
  state.splits = [];
  state.lastSplitText = '';
  state.lastSplitTimer = 0;
  state.lastResult = null;
  state.ringBoostTimer = 0;
  state.pendingVehicleRetries = 3;

  setupCourse3D(course);

  if (countdownEl) {
    countdownEl.hidden = false;
    countdownEl.querySelector('[data-cr="cdNum"]').textContent = '3';
    countdownEl.querySelector('[data-cr="cdLabel"]').textContent = course.name;
    countdownEl.querySelector('[data-cr="cdHint"]').textContent =
      course.aerial
        ? 'Space 爬升 · C 下降 · Shift 加力 · 穿环自动补满燃料'
        : course.mode === 0
          ? 'Shift 疾跑冲刺 · Space 跳跃翻越'
          : 'W 加速 · Shift 漂移积氮气 · Ctrl/N 喷射氮气';
  }
  updateLiveHud(deps.p, deps.drive);
  deps.onClose?.();
  deps.dirty?.();
  return true;
}

export function abortRace(silent = false) {
  const wasActive = state.phase === 'countdown' || state.phase === 'racing';
  state.phase = 'idle';
  state.course = null;
  state.countdown = 0;
  state.elapsed = 0;
  state.gateIndex = 0;
  state.splits = [];
  state.lastSplitText = '';
  state.lastSplitTimer = 0;
  state.ringBoostTimer = 0;

  clearRace3D();
  if (liveHudEl) liveHudEl.hidden = true;
  if (countdownEl) countdownEl.hidden = true;
  if (!silent && wasActive) {
    deps.toast?.('已退出当前赛事', 1500);
  }
  deps.dirty?.();
}

export function raceModalOpen() {
  return !!(state.hubOpen || state.podiumOpen);
}

export function raceActive() {
  return state.phase === 'countdown' || state.phase === 'racing';
}

export function cityRacesState() {
  const golds = RACE_COURSES.filter(c => save.records[c.id]?.bestMedal === 'gold').length;
  return {
    phase: state.phase,
    active: raceActive(),
    modalOpen: raceModalOpen(),
    courseId: state.course?.id || null,
    courseName: state.course?.name || null,
    elapsed: Number(state.elapsed.toFixed(2)),
    gateIndex: state.gateIndex,
    totalGates: state.course?.checkpoints.length || 0,
    goldCount: golds,
    courseCount: RACE_COURSES.length,
    totalFinishes: save.totalFinishes,
    records: save.records
  };
}

// ---------- Gate Crossing & Finish Logic ----------
function onCrossGate(p, drive) {
  const course = state.course;
  const idx = state.gateIndex;
  const cp = course.checkpoints[idx];
  const total = course.checkpoints.length;

  const splitTime = state.elapsed;
  state.splits.push(splitTime);

  // Compare against saved best split (or Gold pace target if no record yet)
  const rec = save.records[course.id];
  const refSplit = Array.isArray(rec?.bestSplits) && Number.isFinite(rec.bestSplits[idx])
    ? rec.bestSplits[idx]
    : course.gold * ((idx + 1) / total);
  const delta = splitTime - refSplit;

  state.lastSplitGood = delta <= 0;
  state.lastSplitText = delta <= 0
    ? `${fmtDelta(delta)} 快于${rec?.bestSplits ? '纪录' : '金牌配速'} · ${cp.label}`
    : `${fmtDelta(delta)} ${rec?.bestSplits ? '落后纪录' : '距金牌配速'} · ${cp.label}`;
  state.lastSplitTimer = 2.4;

  // 3D particle burst at the gate
  const burstY = course.aerial
    ? terrainY(cp.x, cp.z) + cp.y
    : terrainY(cp.x, cp.z) + groundHeight(cp.x, cp.z, 0) + 1.4;
  spawnGateBurst(cp.x, burstY, cp.z, idx === total - 1 || course.aerial);

  // Arcade momentum perks on crossing a gate
  if (course.aerial && drive?.mode === 5 && drive.jetpack) {
    drive.jetpack.fuel = 100;
    drive.jetpack.boostLockedOut = false;
    drive.jetpack.surgeTime = Math.max(drive.jetpack.surgeTime || 0, 1.35);
    state.ringBoostTimer = 1.1;
  } else if (drive?.mode && [1, 2, 4].includes(drive.mode) && drive.sport) {
    drive.sport.nitro = clamp((drive.sport.nitro || 0) + 0.32, 0, 1);
    if (drive.sport.nitro >= 1 && (drive.sport.n2oCards || 0) < 2) {
      drive.sport.n2oCards = (drive.sport.n2oCards || 0) + 1;
      drive.sport.nitro = 0;
    }
  }

  state.gateIndex++;

  if (state.gateIndex >= total) {
    finishRace();
  } else {
    playGateChime(idx, total);
    refreshGateHighlights();
  }
}

function finishRace() {
  const course = state.course;
  const finalTime = Number(state.elapsed.toFixed(2));
  const medal = medalForTime(course, finalTime);
  const medalInfo = MEDAL_META[medal];

  const prevRec = save.records[course.id];
  const prevBest = prevRec?.bestTime;
  const isNewBest = !Number.isFinite(prevBest) || finalTime < prevBest;

  const bestMedal = !prevRec?.bestMedal || MEDAL_RANK[medal] > MEDAL_RANK[prevRec.bestMedal]
    ? medal
    : prevRec.bestMedal;

  save.records[course.id] = {
    bestTime: isNewBest ? finalTime : prevBest,
    bestMedal,
    bestSplits: isNewBest ? state.splits.map(v => Number(v.toFixed(2))) : (prevRec?.bestSplits || state.splits),
    runs: (prevRec?.runs || 0) + 1,
    lastPlayedAt: Date.now()
  };
  save.totalFinishes = (save.totalFinishes || 0) + 1;
  save.totalCoinsEarned = (save.totalCoinsEarned || 0) + medalInfo.coins;
  persistSave();

  // Grant coin prize via fishing economy bridge if wired
  try {
    deps.grantFishingReward?.({ coins: medalInfo.coins, xp: medal === 'gold' ? 45 : medal === 'silver' ? 25 : 12 });
  } catch {}

  playFinishFanfare(medal);

  state.phase = 'finished';
  state.lastResult = {
    course,
    time: finalTime,
    medal,
    isNewBest,
    prevBest,
    coinsEarned: medalInfo.coins
  };

  if (liveHudEl) liveHudEl.hidden = true;
  if (countdownEl) countdownEl.hidden = true;
  if (chevronGroup) chevronGroup.visible = false;
  for (const g of gateMeshes) g.visible = false;

  state.podiumOpen = true;
  deps.onOpen?.();
  renderPodiumCard(state.lastResult);
  if (podiumOverlayEl) podiumOverlayEl.hidden = false;
  deps.dirty?.();
}

// ---------- Per-Frame 3D Animation, Countdown, Guide Chevron & Gate Detection ----------
export function cityRacesFrame(dt, p, drive, sim) {
  if (!state.course && !particleSystem?.active) return;
  const stepDt = clamp(Number(dt) || 0, 0, 0.1);
  const t = (sim || defaultSim)?.time || (performance.now() * 0.001);

  updateParticles(stepDt);

  if (state.phase !== 'countdown' && state.phase !== 'racing') return;
  if (!state.course || !p) return;

  const course = state.course;

  // Hold player cleanly on the starting grid during 3-2-1 countdown
  if (state.phase === 'countdown') {
    if (state.pendingVehicleRetries > 0 && drive && drive.mode !== course.mode) {
      state.pendingVehicleRetries--;
      equipCourseVehicle(course);
    }
    p.x = course.start.x;
    p.z = course.start.z;
    p.vx = 0;
    p.vz = 0;
    if (course.aerial) {
      const floor = groundHeight(course.start.x, course.start.z, 0);
      p.h = floor + 2.2;
      if (drive?.jetpack) {
        drive.jetpack.vx = drive.jetpack.vy = drive.jetpack.vz = 0;
        drive.jetpack.fuel = 100;
      }
    } else if (drive?.mode) {
      drive.speed = 0;
      drive.heading = course.start.yaw;
    }

    state.countdown -= stepDt;
    const shown = Math.ceil(state.countdown);
    if (shown !== state.lastCountdownInt && shown >= 1 && shown <= 3) {
      state.lastCountdownInt = shown;
      playCountdownBeep(false);
      if (countdownEl) {
        countdownEl.querySelector('[data-cr="cdNum"]').textContent = String(shown);
      }
    }

    if (state.countdown <= 0) {
      state.phase = 'racing';
      state.elapsed = 0;
      playCountdownBeep(true);
      if (countdownEl) {
        countdownEl.querySelector('[data-cr="cdNum"]').textContent = '出发';
        countdownEl.querySelector('[data-cr="cdLabel"]').textContent = '全速前进!';
        setTimeout(() => {
          if (countdownEl && state.phase === 'racing') countdownEl.hidden = true;
        }, 620);
      }
    }
  } else if (state.phase === 'racing') {
    state.elapsed += stepDt;
    if (state.lastSplitTimer > 0) state.lastSplitTimer = Math.max(0, state.lastSplitTimer - stepDt);

    // Subtle aerial ring slipstream speed boost (makes jetpack 8-ring course feel electric)
    if (state.ringBoostTimer > 0 && course.aerial && drive?.mode === 5 && drive.jetpack) {
      state.ringBoostTimer = Math.max(0, state.ringBoostTimer - stepDt);
      const cp = course.checkpoints[state.gateIndex];
      if (cp) {
        const dx = cp.x - p.x;
        const dz = cp.z - p.z;
        const distXZ = Math.hypot(dx, dz) || 1;
        drive.jetpack.vx += (dx / distXZ) * 18.0 * stepDt;
        drive.jetpack.vz += (dz / distXZ) * 18.0 * stepDt;
      }
    }

    // Check gate crossing
    const cp = course.checkpoints[state.gateIndex];
    if (cp) {
      const dx = p.x - cp.x;
      const dz = p.z - cp.z;
      const horizDist = Math.hypot(dx, dz);
      let crossed = false;
      if (course.aerial) {
        const dy = (p.h || 0) - cp.y;
        crossed = Math.hypot(dx, dy, dz) <= (cp.r || 13.0);
      } else {
        crossed = horizDist <= (cp.r || 10.0);
      }
      if (crossed) {
        onCrossGate(p, drive);
      }
    }
  }

  // Animate visible 3D gates & pulsing beacon
  const curIdx = state.gateIndex;
  for (let i = curIdx; i <= Math.min(curIdx + 1, gateMeshes.length - 1); i++) {
    const g = gateMeshes[i];
    if (!g || !g.visible) continue;
    const ud = g.userData;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.4 + i);
    if (ud.kind === 'aerial') {
      g.position.y = ud.baseY + Math.sin(t * 2.4 + i) * 0.65;
      ud.innerMesh.rotation.z = t * 1.4;
      if (ud.beaconMesh.visible) {
        ud.beaconMesh.material.opacity = 0.12 + pulse * 0.11;
      }
    } else {
      if (ud.beaconMesh.visible) {
        ud.beaconMesh.material.opacity = 0.10 + pulse * 0.11;
      }
    }
  }

  // Update floating 3D directional guide chevron above the player pointing cleanly to next gate
  if (chevronGroup && state.course && state.gateIndex < state.course.checkpoints.length) {
    const cp = state.course.checkpoints[state.gateIndex];
    const py = terrainY(p.x, p.z) + (p.h || 0);
    const lift = course.aerial ? 3.4 : (drive?.mode === 2 ? 3.2 : 3.0);
    chevronGroup.visible = true;
    chevronGroup.position.set(p.x, py + lift + Math.sin(t * 5.2) * 0.14, p.z);

    const targetWorldY = course.aerial
      ? terrainY(cp.x, cp.z) + cp.y
      : terrainY(cp.x, cp.z) + groundHeight(cp.x, cp.z, 0) + 2.8;
    const dx = cp.x - p.x;
    const dy = targetWorldY - chevronGroup.position.y;
    const dz = cp.z - p.z;
    const yawToGate = Math.atan2(dx, dz);
    const horiz = Math.max(0.01, Math.hypot(dx, dz));
    const pitchToGate = course.aerial ? -Math.atan2(dy, horiz) : 0;

    chevronGroup.rotation.order = 'YXZ';
    chevronGroup.rotation.set(pitchToGate, yawToGate, 0);
    chevronGroup.userData.body.material = (state.gateIndex === course.checkpoints.length - 1 || course.aerial)
      ? sharedMats.chevronGold
      : sharedMats.chevronMain;
  } else if (chevronGroup) {
    chevronGroup.visible = false;
  }

  // Throttle DOM HUD updates to ~20fps for crisp smoothness with minimal layout cost
  const now = performance.now();
  if (now - state.lastHudPaint >= 45) {
    state.lastHudPaint = now;
    updateLiveHud(p, drive);
  }
}

// ---------- Programmatic Validation Utility (callable in Node/QA) ----------
export function validateAllCourses() {
  const report = [];
  for (const c of RACE_COURSES) {
    const issues = [];
    const sWet = wet(c.start.x, c.start.z, 1.0);
    const sCol = c.campus ? false : collisionCity(c.start.x, c.start.z, 1.1, 0);
    const sRail = c.campus ? false : railAt(c.start.x, c.start.z, 1.1, 0);
    const sBounds = townBounds(c.start.x, c.start.z, 1.0);
    if (sWet) issues.push('start is wet');
    if (sCol) issues.push('start collides with city obstacle');
    if (sRail) issues.push('start hits median rail');
    if (!sBounds) issues.push('start out of townBounds');

    c.checkpoints.forEach((g, i) => {
      if (!townBounds(g.x, g.z, 1.0)) issues.push(`gate ${i + 1} (${g.label}) out of bounds`);
      if (c.aerial) {
        if (!Number.isFinite(g.y) || g.y < 18 || g.y > 65) {
          issues.push(`gate ${i + 1} (${g.label}) altitude ${g.y}m out of 18-65m`);
        }
      } else if (c.campus) {
        if (pools.some(poly => inPoly(g.x, g.z, poly))) {
          issues.push(`gate ${i + 1} (${g.label}) inside campus pool`);
        }
        if (wet(g.x, g.z, 0.5)) {
          issues.push(`gate ${i + 1} (${g.label}) is wet`);
        }
      } else {
        if (wet(g.x, g.z, 1.2)) issues.push(`gate ${i + 1} (${g.label}) is wet`);
        if (railAt(g.x, g.z, 1.2, 0)) issues.push(`gate ${i + 1} (${g.label}) hits rail`);
        if (collisionCity(g.x, g.z, 1.2, 0)) issues.push(`gate ${i + 1} (${g.label}) blocked by city collision`);
        if (!onRoad(g.x, g.z, 0.5)) issues.push(`gate ${i + 1} (${g.label}) not on road`);
      }
    });

    report.push({
      id: c.id,
      name: c.name,
      mode: c.mode,
      gates: c.checkpoints.length,
      totalMeters: c.totalMeters,
      ok: issues.length === 0,
      issues
    });
  }
  return report;
}
