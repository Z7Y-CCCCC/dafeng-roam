// Dafeng Roam — 「大丰狂欢中心」 3 Arcade Minigames & Living World Activities:
// 1. 「大丰疯狂外卖 · 60秒极限送达」 (Crazy Taxi x Uber Eats across verified Dafeng shops & landmarks)
// 2. 「3D 巨型载人热气球高空观光」 (Rideable 110m rising 3D coastal-pastel Hot Air Balloons)
// 3. 「大丰街头音乐节拍打 Call 派对」 (60fps 4-Lane D/F/J/K Rhythm Game + 3D Stage Rings & WebAudio Synth)
// 4. Apple Light-First 「大丰狂欢中心」 3-Tab Hub Modal (Pure White #ffffff, Parchment #f5f5f7,
//    Frosted Light Glass rgba(255,255,255,0.88), #1d1d1f ink, #6e6e73 subtext, 1px solid #e0e0e0,
//    single #0066cc Action Blue accent, zero dark obsidian panels, zero Unicode emojis).

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { PI, TAU, clamp, points, groundHeight, pools, inPoly } from './layout.js';
import { terrainY } from './terrain.js';
import { places, sites, wet, collisionCity, townBounds } from './town.js';
import { grantFishingReward as defaultGrantFishingReward } from './fishing.js';

const SAVE_KEY = 'df.gigs.v1';
const DELIVERY_INIT_TIME = 65;
const DELIVERY_BONUS_TIME = 45;
const DELIVERY_MAX_TIME = 120;
const DELIVERY_ARRIVAL_RADIUS = 15.5;
const BALLOON_MAX_ALT = 110;
const BALLOON_DEFAULT_CRUISE = 46;
const BALLOON_BOARD_DIST = 6.8;
const BALLOON_TETHER_RADIUS = 88;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Emojis) ----------
const ICONS = {
  scooter: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M9 17.5h4.5l2.2-6.5h-4l-1.2 3.5H7.5M14 6.5h2.8l1.2 4.5M4.5 13h4.2"/>',
  balloon: '<path d="M12 3c-4.2 0-7 3-7 6.8 0 3.3 2.7 5.7 4.4 7.2h5.2c1.7-1.5 4.4-3.9 4.4-7.2C19 6 16.2 3 12 3z"/><path d="M12 3v14M8.8 3.8C7.6 6.2 7.6 11.4 9.7 17M15.2 3.8c1.2 2.4 1.2 7.6-.9 13.2"/><rect x="9.8" y="18.8" width="4.4" height="2.7" rx=".7"/><path d="M10.4 17v1.8M13.6 17v1.8"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5L9.5 21.5 19.5 11H13z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 1.8"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 1 0 5.5 10c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
  flame: '<path d="M12 3.5c2.2 2.8 4.8 5.2 4.8 9a4.8 4.8 0 1 1-9.6 0c0-2.1 1-4.1 2.2-5.5.4 1.3 1.4 2 2.6 2-.8-1.8-.8-3.7 0-5.5z"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-2h4.6l1.2 2h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3"/>',
  down: '<path d="M12 5v14M6.5 13.5L12 19l5.5-5.5"/>',
  up: '<path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/>',
  play: '<polygon points="7 5.5 19 12 7 18.5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 10c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.8-2.5 2-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2"/>',
  volumeOn: '<polygon points="5 9.5 9.5 9.5 14 5.5 14 18.5 9.5 14.5 5 14.5"/><path d="M17.2 8.8a4.8 4.8 0 0 1 0 6.4M19.6 6.4a8.2 8.2 0 0 1 0 11.2"/>',
  volumeOff: '<polygon points="5 9.5 9.5 9.5 14 5.5 14 18.5 9.5 14.5 5 14.5"/><path d="M17 9l5 6M22 9l-5 6"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5"/><path d="M20 4.5v4h-4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};

function svg(name, size = 16) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.bolt}</svg>`;
}

// ---------- Runtime Safe Spot Verification Helper ----------
function verifyDrySpot(x, z) {
  const isFree = (px, pz) => {
    if (!townBounds(px, pz, 1.5)) return false;
    if (pools.some(poly => inPoly(px, pz, poly))) return false;
    if (wet(px, pz, 1.1)) return false;
    if (collisionCity(px, pz, 0.9, 0)) return false;
    return true;
  };
  if (isFree(x, z)) return { x, z };
  for (let r = 2; r <= 18; r += 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      const nx = x + Math.cos(a) * r;
      const nz = z + Math.sin(a) * r;
      if (isFree(nx, nz)) return { x: nx, z: nz };
    }
  }
  return { x, z };
}

function spotWorldY(x, z) {
  return terrainY(x, z) + groundHeight(x, z, 0);
}

// =========================================================================
// DATA 1: Verified Dafeng Crazy Delivery Orders
// =========================================================================
export const DELIVERY_ORDERS = [
  {
    id: 'suiyuan_fz',
    dish: '随缘早餐店 · 现熬鱼汤面',
    shop: '随缘早餐店',
    destName: '丰中南门',
    destNote: '江苏省大丰高级中学南门保安亭旁',
    tag: '晨间热单',
    baseTip: 120,
    pickup: { x: 2301.81, z: 282.65 },
    drop: { x: points[0]?.x ?? 12.1, z: points[0]?.z ?? 16.7 }
  },
  {
    id: 'haijun_lib',
    dish: '海俊糖炒栗子 · 刚出锅板栗',
    shop: '海俊板栗铺',
    destName: '大丰图书馆',
    destNote: '环湖南路 6 号图书馆入口广场',
    tag: '跨城急单',
    baseTip: 145,
    pickup: { x: 2120.68, z: 537.81 },
    drop: { x: 5745.0, z: 387.5 }
  },
  {
    id: 'dahua_wuyue',
    dish: '大华路烤冷面 · 加蛋加肠特制',
    shop: '大华路步行街摊',
    destName: '吾悦广场',
    destNote: '大丰吾悦广场南入口连心庭',
    tag: '人气爆单',
    baseTip: 118,
    pickup: { x: 2783.31, z: 812.97 },
    drop: { x: 1854.0, z: -922.5 }
  },
  {
    id: 'crab_renmin',
    dish: '老城大闸蟹 · 满黄清蒸肥蟹',
    shop: '恒生老城水产铺',
    destName: '人民桥',
    destNote: '人民桥南岸亲水观景口',
    tag: '河畔鲜单',
    baseTip: 108,
    pickup: { x: 2008.18, z: 603.0 },
    drop: { x: 2626.34, z: 865.5 }
  },
  {
    id: 'pear_yinxing',
    dish: '恒北早酥梨 · 冰糖现摘脆梨',
    shop: '幸福东恒北鲜果站',
    destName: '银杏湖公园',
    destNote: '银杏湖公园北入口亲水广场',
    tag: '鲜果闪送',
    baseTip: 116,
    pickup: { x: 2828.0, z: 61.0 },
    drop: { x: 1472.4, z: 1622.5 }
  },
  {
    id: 'pancake_renmin',
    dish: '随缘早餐店 · 葱香鸡蛋灌饼',
    shop: '随缘早餐店',
    destName: '人民桥',
    destNote: '人民桥南侧河畔步道',
    tag: '顺路快单',
    baseTip: 96,
    pickup: { x: 2301.81, z: 282.65 },
    drop: { x: 2626.34, z: 865.5 }
  },
  {
    id: 'latte_hengda',
    dish: '鸿基汇金 · 海盐芝士拿铁',
    shop: '鸿基汇金购物公园',
    destName: '恒达世纪新城',
    destNote: '恒达世纪新城北门临水广场',
    tag: '极速短单',
    baseTip: 92,
    pickup: { x: 2793.2, z: 716.0 },
    drop: { x: 3040.0, z: 921.3 }
  },
  {
    id: 'squid_shinaian',
    dish: '大华路夜市 · 炭烤大鱿鱼',
    shop: '大华路步行街',
    destName: '施耐庵公园',
    destNote: '幸福东大街施耐庵公园入口',
    tag: '夜宵必点',
    baseTip: 104,
    pickup: { x: 2783.31, z: 812.97 },
    drop: { x: 3221.0, z: 46.4 }
  },
  {
    id: 'mango_meihua',
    dish: '吾悦广场 · 手打杨枝甘露',
    shop: '吾悦广场饮品店',
    destName: '梅花湾南门',
    destNote: '梅花湾景区南门牌楼东侧',
    tag: '冰爽直送',
    baseTip: 132,
    pickup: { x: 1854.0, z: -922.5 },
    drop: { x: -573.0, z: -1798.0 }
  }
];

// =========================================================================
// DATA 2: 3 Giant Rideable 3D Hot Air Balloon Launch Pads (All Verified Dry)
// =========================================================================
export const BALLOON_SPOTS = [
  {
    id: 'mingde',
    name: '丰中明德广场热气球',
    shortName: '丰中明德广场',
    subtitle: '俯瞰明德广场、校园绿湖、田径场与大丰西城天际线',
    landmark: '江苏省大丰高级中学 · 明德广场',
    x: -14.0,
    z: -62.0,
    yaw: 0.25,
    maxAlt: 108,
    palette: ['#5ba4e6', '#faf7f0', '#f29572', '#f7d58b'],
    bandColor: '#0066cc'
  },
  {
    id: 'ermy',
    name: '人民桥 · 二卯酉河畔热气球',
    shortName: '人民桥二卯酉河畔',
    subtitle: '百米云端纵览人民桥蓝灰斜拱、二卯酉河与老城灯火',
    landmark: '人民桥南岸 · 二卯酉河风光带',
    x: 2628.0,
    z: 875.0,
    yaw: -0.35,
    maxAlt: 110,
    palette: ['#4db8a8', '#fdf9f2', '#e87d6b', '#f2c76e'],
    bandColor: '#1d6f8a'
  },
  {
    id: 'huahai',
    name: '荷兰花海 · 郁金香风车热气球',
    shortName: '荷兰花海风车广场',
    subtitle: '升空 110 米尽收郁金香花海、风车群与新丰水乡全景',
    landmark: '新丰 · 荷兰花海风车广场',
    x: 528.0,
    z: -6739.0,
    yaw: 0.15,
    maxAlt: 110,
    palette: ['#e57996', '#fbf8f4', '#8e9be6', '#f4d078'],
    bandColor: '#9b4a7a'
  }
];

// =========================================================================
// DATA 3: 3 Dafeng Nostalgic Rhythm Party Beat Charts (Procedural Synth)
// =========================================================================
function midiFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function buildChartNotes(track) {
  const spb = 60 / track.bpm;
  const notes = [];
  const leadIn = 2.0; // 2 seconds runway before first hit
  const totalBeats = track.bars * 4;
  let seq = 0;

  for (let bar = 0; bar < track.bars; bar++) {
    const barStart = leadIn + bar * 4 * spb;
    const pat = track.patterns[bar % track.patterns.length];
    for (const item of pat) {
      const [beatOff, lane, chordLane = -1] = item;
      const t = barStart + beatOff * spb;
      notes.push({ id: seq++, time: t, lane, judged: false, result: null });
      if (chordLane >= 0) {
        notes.push({ id: seq++, time: t, lane: chordLane, judged: false, result: null });
      }
    }
  }
  const duration = leadIn + totalBeats * spb + 2.2;
  return { notes, duration, leadIn, spb };
}

export const RHYTHM_TRACKS = [
  {
    id: 'jiangnan_rain',
    name: '江南烟雨',
    subtitle: '二卯酉河晚风 · 古风五声慢拍',
    difficulty: '轻松入门',
    bpm: 88,
    bars: 12,
    baseReward: 120,
    maxReward: 240,
    synthVoice: 'pluck',
    chords: [
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
      [60, 64, 67, 72]  // C
    ],
    melody: [
      72, 74, 76, 79, 76, 74, 72, 69,
      67, 69, 72, 74, 72, 69, 67, 64
    ],
    patterns: [
      [[0, 0], [1, 1], [2, 2], [3, 3]],
      [[0, 3], [1, 2], [2, 1], [2.5, 2], [3, 0]],
      [[0, 1], [0.5, 2], [1.5, 3], [2, 2], [3, 1]],
      [[0, 0, 3], [1, 1], [2, 2], [2.5, 1], [3, 3]]
    ]
  },
  {
    id: 'sweet_afterschool',
    name: '放学有点甜',
    subtitle: '丰中梧桐大道 · 晴日流行节拍',
    difficulty: '节奏进阶',
    bpm: 96,
    bars: 14,
    baseReward: 155,
    maxReward: 310,
    synthVoice: 'bell',
    chords: [
      [60, 64, 67, 71], // Cmaj7
      [55, 59, 62, 67], // G
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 65]  // F
    ],
    melody: [
      76, 79, 81, 79, 76, 74, 72, 74,
      76, 76, 74, 72, 69, 72, 74, 76
    ],
    patterns: [
      [[0, 0], [0.5, 1], [1, 2], [2, 3], [2.5, 2], [3, 1]],
      [[0, 1, 2], [1, 0], [1.5, 3], [2, 2], [3, 1], [3.5, 2]],
      [[0, 3], [0.5, 2], [1, 1], [1.5, 0], [2, 1], [2.5, 2], [3, 3]],
      [[0, 0, 2], [1, 1, 3], [2, 2], [2.5, 1], [3, 0], [3.5, 3]]
    ]
  },
  {
    id: 'golden_boulevard',
    name: '黄金大道',
    subtitle: '幸福大街霓虹 · 滨海极速电音',
    difficulty: '狂欢大师',
    bpm: 124,
    bars: 18,
    baseReward: 190,
    maxReward: 380,
    synthVoice: 'lead',
    chords: [
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [60, 64, 67, 72], // C
      [55, 59, 62, 67]  // G
    ],
    melody: [
      81, 79, 76, 79, 81, 84, 81, 79,
      76, 79, 76, 72, 74, 76, 79, 81
    ],
    patterns: [
      [[0, 0], [0.5, 1], [1, 2], [1.5, 3], [2, 2], [2.5, 1], [3, 0], [3.5, 2]],
      [[0, 0, 3], [0.5, 1], [1, 2], [1.5, 1], [2, 3], [2.5, 2], [3, 1, 2]],
      [[0, 3], [0.5, 2], [1, 3], [1.5, 1], [2, 0], [2.5, 1], [3, 2], [3.5, 3]],
      [[0, 0, 2], [0.5, 3], [1, 1, 3], [1.5, 0], [2, 2], [2.5, 1], [3, 0, 3]]
    ]
  }
];

// =========================================================================
// PERSISTENCE (localStorage['df.gigs.v1'])
// =========================================================================
function defaultSave() {
  return {
    delivery: {
      bestCombo: 0,
      bestDeliveries: 0,
      totalDeliveries: 0,
      totalCoins: 0,
      bestRunCoins: 0
    },
    balloon: {
      flights: 0,
      maxAltitude: 0,
      visited: []
    },
    rhythm: {
      totalPlays: 0,
      totalCoins: 0,
      tracks: {}
    }
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (d && typeof d === 'object') {
      if (d.delivery) Object.assign(base.delivery, d.delivery);
      if (d.balloon) {
        Object.assign(base.balloon, d.balloon);
        if (!Array.isArray(base.balloon.visited)) base.balloon.visited = [];
      }
      if (d.rhythm) {
        Object.assign(base.rhythm, d.rhythm);
        if (!base.rhythm.tracks || typeof base.rhythm.tracks !== 'object') base.rhythm.tracks = {};
      }
    }
  } catch {}
  return base;
}

let saveData = loadSave();

function persistSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch {}
}

// =========================================================================
// MODULE STATE & DEPS
// =========================================================================
const deps = {
  p: null,
  scene: null,
  cam: null,
  drive: null,
  sim: null,
  snap: null,
  requestJump: null,
  teleportTo: null,
  changeRide: null,
  boardRide: null,
  resetRide: null,
  halt: null,
  toast: null,
  grantFishingReward: null,
  openPhotoMode: null,
  photo: null,
  soundEnabled: null,
  dirty: null,
  onOpen: null,
  onClose: null
};

const state = {
  initialized: false,
  hubOpen: false,
  hubTab: 'delivery',
  heldKeys: new Set(),

  delivery: {
    active: false,
    summaryOpen: false,
    order: null,
    orderIndex: 0,
    dropPos: null,
    timeLeft: 0,
    combo: 0,
    deliveredCount: 0,
    runCoins: 0,
    lastDist: 0,
    lastTickSec: 99,
    bannerTimer: 0,
    bannerText: '',
    bannerSub: '',
    historyIds: []
  },

  balloon: {
    riding: false,
    landing: false,
    spot: null,
    altitude: 0,
    targetAlt: 0,
    velY: 0,
    driftX: 0,
    driftZ: 0,
    burnerPower: 0,
    nearSpot: null,
    selfieCooldown: 0,
    sessionMaxAlt: 0
  },

  rhythm: {
    open: false,
    playing: false,
    finished: false,
    muted: false,
    track: RHYTHM_TRACKS[0],
    notes: [],
    duration: 0,
    leadIn: 2.0,
    spb: 0.68,
    songTime: 0,
    audioStartTime: 0,
    perfStartTime: 0,
    nextStepIdx: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    fever: 0,
    feverActive: false,
    counts: { perfect: 0, great: 0, good: 0, miss: 0 },
    lanePressed: [false, false, false, false],
    laneFlash: [0, 0, 0, 0],
    judgeText: '',
    judgeKind: '',
    judgeTimer: 0,
    hitBursts: [],
    lastResult: null,
    rafId: 0
  }
};

function getScene() {
  return deps.scene || defaultScene;
}

function getSim() {
  return deps.sim || defaultSim;
}

function notifyToast(msg, ms = 2600) {
  if (typeof deps.toast === 'function') deps.toast(msg, ms);
}

function grantCoins(coins, xp = 25) {
  const amt = Math.max(0, Math.round(coins));
  if (!amt) return;
  const fn = deps.grantFishingReward || defaultGrantFishingReward;
  try {
    fn({ coins: amt, xp });
  } catch {}
}

function teleportPlayer(q) {
  const p = deps.p;
  if (!q) return;
  const safe = verifyDrySpot(q.x, q.z);
  const target = { ...q, x: safe.x, z: safe.z };
  if (typeof deps.snap === 'function') {
    deps.snap(target, true);
  } else if (typeof deps.requestJump === 'function') {
    deps.requestJump(target);
  } else if (typeof deps.teleportTo === 'function') {
    deps.teleportTo(target);
  } else if (p) {
    p.x = target.x;
    p.z = target.z;
    p.h = groundHeight(target.x, target.z, 0);
    if (Number.isFinite(target.yaw)) p.yaw = target.yaw;
    if (Number.isFinite(target.pitch)) p.pitch = target.pitch;
  }
  deps.dirty?.();
}

// =========================================================================
// PROCEDURAL WEBAUDIO ENGINE (Cash Register, Burner Roar, Rhythm Synth)
// =========================================================================
let audioCtx = null;
let noiseBuffer = null;
let burnerNodes = null;

function ensureAudio(forceForRhythm = false) {
  if (!forceForRhythm && deps.soundEnabled && !deps.soundEnabled()) return null;
  if (forceForRhythm && state.rhythm.muted) return null;
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      audioCtx = new AC();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  if (!noiseBuffer && audioCtx) {
    const len = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      last = (last + 0.05 * w) / 1.05;
      data[i] = last * 3.1;
    }
    noiseBuffer = buf;
  }
  return audioCtx;
}

function playCashRegisterChime(combo = 1) {
  const ctx = ensureAudio(false);
  if (!ctx) return;
  const now = ctx.currentTime;
  const boost = Math.min(4, Math.max(0, combo - 1));
  const freqs = [1046.5, 1318.5, 1568.0, 2093.0].map(f => f * Math.pow(1.045, boost));
  // Mechanical drawer click
  if (noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 2600;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    src.connect(flt); flt.connect(g); g.connect(ctx.destination);
    src.start(now); src.stop(now + 0.05);
  }
  // Sparkling bell arpeggio
  freqs.forEach((f, i) => {
    const t = now + 0.03 + i * 0.055;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = i === freqs.length - 1 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.36);
  });
}

function playUrgentTick(finalSec = false) {
  const ctx = ensureAudio(false);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(finalSec ? 980 : 740, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.06, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(g); g.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.1);
}

function playShiftEndBell() {
  const ctx = ensureAudio(false);
  if (!ctx) return;
  const now = ctx.currentTime;
  [659.25, 587.33, 523.25].forEach((f, i) => {
    const t = now + i * 0.14;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.44);
  });
}

function updateBurnerAudio(power) {
  const active = power > 0.05 && state.balloon.riding;
  if (!active) {
    if (burnerNodes && audioCtx) {
      try {
        burnerNodes.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      } catch {}
    }
    return;
  }
  const ctx = ensureAudio(false);
  if (!ctx || !noiseBuffer) return;
  if (!burnerNodes) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 340;
    bp.Q.value = 0.75;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1050;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;
    src.connect(bp); bp.connect(lp); lp.connect(gain); gain.connect(ctx.destination);
    src.start();
    burnerNodes = { src, bp, lp, gain };
  }
  const now = ctx.currentTime;
  burnerNodes.bp.frequency.setTargetAtTime(280 + power * 260, now, 0.06);
  burnerNodes.gain.gain.setTargetAtTime(0.16 * power, now, 0.06);
}

function stopBurnerAudio() {
  if (burnerNodes) {
    try {
      burnerNodes.src.stop();
      burnerNodes.src.disconnect();
      burnerNodes.gain.disconnect();
    } catch {}
    burnerNodes = null;
  }
}

function playRhythmStep(track, stepIdx, when) {
  const ctx = ensureAudio(true);
  if (!ctx) return;
  const t = Math.max(ctx.currentTime + 0.005, when);
  const beatInBar = (stepIdx % 8) / 2;
  const barIdx = Math.floor(stepIdx / 8);
  const chord = track.chords[barIdx % track.chords.length];
  const melMidi = track.melody[stepIdx % track.melody.length];

  // Kick drum on beats 0 and 2 (plus 3.5 on energetic track)
  if (beatInBar === 0 || beatInBar === 2 || (track.bpm >= 120 && beatInBar === 3.5)) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.17);
  }

  // Crisp clap / snare on beats 1 and 3
  if ((beatInBar === 1 || beatInBar === 3) && noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.085, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    src.connect(hp); hp.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + 0.12);
  }

  // Subtle hi-hat on offbeats
  if (stepIdx % 2 === 1 && noiseBuffer) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.032, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    src.connect(hp); hp.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + 0.045);
  }

  // Warm chord pad on bar downbeat
  if (beatInBar === 0) {
    const dur = (60 / track.bpm) * 3.8;
    for (const m of chord) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = track.synthVoice === 'lead' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(midiFreq(m), t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.032, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.02);
    }
  }

  // Melody note
  if (stepIdx % 2 === 0 || track.bpm >= 96) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = track.synthVoice === 'lead' ? 'sawtooth' : track.synthVoice === 'bell' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(midiFreq(melMidi), t);
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = track.synthVoice === 'lead' ? 2100 : 3200;
    const dur = (60 / track.bpm) * 0.72;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(flt); flt.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
}

function playRhythmHitSfx(kind, lane) {
  const ctx = ensureAudio(true);
  if (!ctx) return;
  const now = ctx.currentTime;
  const laneNotes = [523.25, 659.25, 783.99, 1046.5];
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  if (kind === 'miss') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  } else {
    osc.type = 'triangle';
    const mult = kind === 'perfect' ? 1.0 : kind === 'great' ? 0.94 : 0.85;
    osc.frequency.setValueAtTime(laneNotes[lane % 4] * mult, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(kind === 'perfect' ? 0.095 : 0.07, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  }
  osc.connect(g); g.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.16);
}

// =========================================================================
// 3D WORLD ASSETS: Delivery Beacon + Arrow, 3 Hot Air Balloons, Stage Rings
// =========================================================================
let gigsRoot = null;
let deliveryBeacon = null;
let deliveryArrow = null;
let deliveryBurst = null;
let balloonEntities = [];
let stageGroup = null;
let stageRings = [];
let stageOrbs = [];

function createBalloonEnvelopeTexture(palette, bandColor) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  const stripes = 16;
  const sw = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = palette[i % palette.length];
    g.fillRect(i * sw, 0, sw + 0.6, c.height);
    // Subtle vertical panel seam
    g.fillStyle = 'rgba(29, 29, 31, 0.10)';
    g.fillRect(i * sw, 0, 1.5, c.height);
  }
  // Crisp equatorial ribbon band & diamond motif
  g.fillStyle = bandColor;
  g.fillRect(0, 108, c.width, 28);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 104, c.width, 4);
  g.fillRect(0, 136, c.width, 4);
  for (let i = 0; i < stripes; i++) {
    const cx = i * sw + sw * 0.5;
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.moveTo(cx, 113);
    g.lineTo(cx + 7, 122);
    g.lineTo(cx, 131);
    g.lineTo(cx - 7, 122);
    g.closePath();
    g.fill();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.ClampToEdgeWrapping;
  return tex;
}

function createWickerTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#b98955';
  g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    g.fillStyle = y % 16 === 0 ? '#a67642' : '#c89864';
    g.fillRect(0, y, 128, 4);
    for (let x = (y % 16 === 0 ? 0 : 8); x < 128; x += 16) {
      g.fillStyle = '#8b5e32';
      g.fillRect(x, y, 6, 8);
    }
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function buildHotAirBalloon3D(spot, wickerTex) {
  const safe = verifyDrySpot(spot.x, spot.z);
  const baseY = spotWorldY(safe.x, safe.z);

  const root = new T.Group();
  root.name = `hotAirBalloon:${spot.id}`;
  root.position.set(safe.x, baseY, safe.z);

  // Subtle ground mooring ring pad
  const padMat = new T.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.85, metalness: 0.05 });
  const padRing = new T.Mesh(new T.RingGeometry(2.6, 3.3, 32), new T.MeshBasicMaterial({
    color: 0x0066cc, transparent: true, opacity: 0.35, side: T.DoubleSide
  }));
  padRing.rotation.x = -PI / 2;
  padRing.position.y = 0.06;
  root.add(padRing);

  const padDisk = new T.Mesh(new T.CylinderGeometry(2.55, 2.75, 0.1, 24), padMat);
  padDisk.position.y = 0.05;
  root.add(padDisk);

  // Moving craft assembly (basket + cables + burner + envelope)
  const craft = new T.Group();
  root.add(craft);

  // Wicker basket (2.5m x 1.3m x 2.5m hollow-feel rimmed basket)
  const wickerMat = new T.MeshStandardMaterial({ map: wickerTex, roughness: 0.86, metalness: 0.04 });
  const trimMat = new T.MeshStandardMaterial({ color: 0x6b4524, roughness: 0.72, metalness: 0.08 });
  const metalMat = new T.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.42, metalness: 0.65 });

  // Basket floor
  const floor = new T.Mesh(new T.BoxGeometry(2.5, 0.16, 2.5), trimMat);
  floor.position.y = 0.12;
  craft.add(floor);

  // 4 basket walls (open top so passenger sees out cleanly)
  const wallH = 0.84;
  const wallT = 0.14;
  const wallDefs = [
    [0, 0.16 + wallH / 2, 1.25 - wallT / 2, 2.5, wallH, wallT],
    [0, 0.16 + wallH / 2, -1.25 + wallT / 2, 2.5, wallH, wallT],
    [1.25 - wallT / 2, 0.16 + wallH / 2, 0, wallT, wallH, 2.5 - wallT * 2],
    [-1.25 + wallT / 2, 0.16 + wallH / 2, 0, wallT, wallH, 2.5 - wallT * 2]
  ];
  for (const [wx, wy, wz, ww, wh, wd] of wallDefs) {
    const wall = new T.Mesh(new T.BoxGeometry(ww, wh, wd), wickerMat);
    wall.position.set(wx, wy, wz);
    craft.add(wall);
  }

  // Leather bolster top rim
  const rimDefs = [
    [0, 1.34, 1.22, 2.6, 0.14, 0.2],
    [0, 1.34, -1.22, 2.6, 0.14, 0.2],
    [1.22, 1.34, 0, 0.2, 0.14, 2.28],
    [-1.22, 1.34, 0, 0.2, 0.14, 2.28]
  ];
  for (const [rx, ry, rz, rw, rh, rd] of rimDefs) {
    const rim = new T.Mesh(new T.BoxGeometry(rw, rh, rd), trimMat);
    rim.position.set(rx, ry, rz);
    craft.add(rim);
  }

  // 4 Corner uprights + overhead burner frame + 8 suspension cables
  const cornerCoords = [[-1.12, -1.12], [1.12, -1.12], [1.12, 1.12], [-1.12, 1.12]];
  for (const [cx, cz] of cornerCoords) {
    const post = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 2.25, 8), metalMat);
    post.position.set(cx, 2.38, cz);
    craft.add(post);

    // Cable rising to envelope throat ring
    const cable = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 3.0, 6), metalMat);
    cable.position.set(cx * 1.18, 4.75, cz * 1.18);
    cable.rotation.z = -cx * 0.14;
    cable.rotation.x = cz * 0.14;
    craft.add(cable);
  }

  // Overhead burner rig
  const burnerFrame = new T.Mesh(new T.TorusGeometry(0.72, 0.055, 8, 20), metalMat);
  burnerFrame.rotation.x = PI / 2;
  burnerFrame.position.y = 3.45;
  craft.add(burnerFrame);

  const nozzleMat = new T.MeshStandardMaterial({ color: 0xb78b42, roughness: 0.35, metalness: 0.78 });
  const nozzle1 = new T.Mesh(new T.CylinderGeometry(0.16, 0.22, 0.36, 12), nozzleMat);
  nozzle1.position.set(-0.22, 3.55, 0);
  const nozzle2 = nozzle1.clone();
  nozzle2.position.x = 0.22;
  craft.add(nozzle1, nozzle2);

  // Flickering multi-layer 3D burner flame + warm light
  const flameGroup = new T.Group();
  flameGroup.position.set(0, 3.82, 0);
  const outerFlameMat = new T.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.85 });
  const innerFlameMat = new T.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.95 });
  const outerFlame = new T.Mesh(new T.ConeGeometry(0.46, 1.85, 12), outerFlameMat);
  outerFlame.position.y = 0.85;
  const innerFlame = new T.Mesh(new T.ConeGeometry(0.24, 1.15, 10), innerFlameMat);
  innerFlame.position.y = 0.55;
  flameGroup.add(outerFlame, innerFlame);

  const burnerLight = new T.PointLight(0xffa43b, 0.6, 22);
  burnerLight.position.set(0, 4.8, 0);
  craft.add(flameGroup, burnerLight);

  // Giant Teardrop Striped Envelope (13m diameter, 16m tall!) via LatheGeometry
  const profile = [
    new T.Vector2(1.45, 5.6),
    new T.Vector2(2.05, 6.8),
    new T.Vector2(3.35, 8.6),
    new T.Vector2(5.15, 11.2),
    new T.Vector2(6.45, 14.0),
    new T.Vector2(6.85, 16.5),
    new T.Vector2(6.55, 18.8),
    new T.Vector2(5.50, 20.6),
    new T.Vector2(3.65, 21.8),
    new T.Vector2(1.45, 22.35),
    new T.Vector2(0.01, 22.45)
  ];
  const envGeo = new T.LatheGeometry(profile, 32);
  const envTex = createBalloonEnvelopeTexture(spot.palette, spot.bandColor);
  const envMat = new T.MeshStandardMaterial({
    map: envTex,
    roughness: 0.52,
    metalness: 0.04,
    side: T.DoubleSide
  });
  const envelope = new T.Mesh(envGeo, envMat);
  craft.add(envelope);

  // Throat dark skirt collar
  const skirt = new T.Mesh(
    new T.CylinderGeometry(1.52, 1.38, 0.65, 24, 1, true),
    new T.MeshStandardMaterial({ color: 0x3b3d42, roughness: 0.78, side: T.DoubleSide })
  );
  skirt.position.y = 5.45;
  craft.add(skirt);

  // Crown cap
  const crown = new T.Mesh(
    new T.SphereGeometry(0.95, 16, 8, 0, TAU, 0, PI / 2),
    new T.MeshStandardMaterial({ color: spot.bandColor, roughness: 0.48 })
  );
  crown.position.y = 22.1;
  craft.add(crown);

  return {
    spot,
    safe,
    baseY,
    root,
    craft,
    flameGroup,
    burnerLight,
    padRing,
    idlePhase: Math.random() * TAU
  };
}

function buildDelivery3D() {
  // Tall pulsing golden beacon pillar
  const beacon = new T.Group();
  beacon.name = 'crazyDeliveryBeacon';
  beacon.visible = false;

  const colGeo = new T.CylinderGeometry(1.35, 2.2, 105, 20, 1, true);
  const colMat = new T.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.24,
    side: T.DoubleSide,
    depthWrite: false
  });
  const colMesh = new T.Mesh(colGeo, colMat);
  colMesh.position.y = 52.5;
  beacon.add(colMesh);

  const coreGeo = new T.CylinderGeometry(0.45, 0.68, 105, 14, 1, true);
  const coreMat = new T.MeshBasicMaterial({
    color: 0xfff3c4,
    transparent: true,
    opacity: 0.56,
    side: T.DoubleSide,
    depthWrite: false
  });
  const coreMesh = new T.Mesh(coreGeo, coreMat);
  coreMesh.position.y = 52.5;
  beacon.add(coreMesh);

  const ringOuter = new T.Mesh(
    new T.RingGeometry(4.2, 5.4, 36),
    new T.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false })
  );
  ringOuter.rotation.x = -PI / 2;
  ringOuter.position.y = 0.16;
  beacon.add(ringOuter);

  const ringInner = new T.Mesh(
    new T.RingGeometry(2.2, 3.0, 32),
    new T.MeshBasicMaterial({ color: 0x0066cc, transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })
  );
  ringInner.rotation.x = -PI / 2;
  ringInner.position.y = 0.22;
  beacon.add(ringInner);

  const diamond = new T.Mesh(
    new T.OctahedronGeometry(1.45, 0),
    new T.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.55 })
  );
  diamond.position.y = 6.2;
  beacon.add(diamond);

  beacon.userData = { colMesh, coreMesh, ringOuter, ringInner, diamond };

  // Floating 3D Crazy-Taxi directional arrow hovering above/ahead of player
  const arrow = new T.Group();
  arrow.name = 'crazyDeliveryArrow';
  arrow.visible = false;
  const arrowMat = new T.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.35
  });
  const shaft = new T.Mesh(new T.BoxGeometry(0.42, 0.22, 1.35), arrowMat);
  shaft.position.z = 0.45;
  const head = new T.Mesh(new T.ConeGeometry(0.66, 1.25, 4), arrowMat);
  head.rotation.x = -PI / 2;
  head.rotation.y = PI / 4;
  head.position.z = -0.62;
  arrow.add(shaft, head);

  // Celebration gold burst particle pool
  const count = 90;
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
  const bGeo = new T.BufferGeometry();
  bGeo.setAttribute('position', new T.BufferAttribute(positions, 3));
  bGeo.setAttribute('color', new T.BufferAttribute(colors, 3));
  const bMat = new T.PointsMaterial({ size: 0.85, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false });
  const bMesh = new T.Points(bGeo, bMat);
  bMesh.frustumCulled = false;

  deliveryBeacon = beacon;
  deliveryArrow = arrow;
  deliveryBurst = { mesh: bMesh, positions, colors, velocities, ages, maxAges, count, active: false };
  gigsRoot.add(beacon, arrow, bMesh);
}

function triggerDeliveryBurst(x, y, z) {
  if (!deliveryBurst) return;
  const ps = deliveryBurst;
  ps.active = true;
  for (let i = 0; i < ps.count; i++) {
    const a = (i / ps.count) * TAU + Math.random() * 0.3;
    const spd = 4.2 + Math.random() * 11.5;
    ps.positions[i * 3] = x + Math.cos(a) * 1.2;
    ps.positions[i * 3 + 1] = y + 1.5 + Math.random() * 2.5;
    ps.positions[i * 3 + 2] = z + Math.sin(a) * 1.2;
    ps.velocities[i * 3] = Math.cos(a) * spd;
    ps.velocities[i * 3 + 1] = 4.5 + Math.random() * 10.5;
    ps.velocities[i * 3 + 2] = Math.sin(a) * spd;
    ps.ages[i] = 0;
    ps.maxAges[i] = 0.65 + Math.random() * 0.45;
    if (i % 3 === 0) {
      ps.colors[i * 3] = 0.98; ps.colors[i * 3 + 1] = 0.72; ps.colors[i * 3 + 2] = 0.08;
    } else if (i % 3 === 1) {
      ps.colors[i * 3] = 0.0; ps.colors[i * 3 + 1] = 0.44; ps.colors[i * 3 + 2] = 0.86;
    } else {
      ps.colors[i * 3] = 1.0; ps.colors[i * 3 + 1] = 0.96; ps.colors[i * 3 + 2] = 0.84;
    }
  }
  ps.mesh.geometry.attributes.position.needsUpdate = true;
  ps.mesh.geometry.attributes.color.needsUpdate = true;
}

function buildRhythmStage3D() {
  stageGroup = new T.Group();
  stageGroup.name = 'crazyRhythmStage';
  stageGroup.visible = false;
  stageRings = [];
  stageOrbs = [];

  const ringColors = [0x0066cc, 0x0ea5e9, 0xf59e0b];
  for (let i = 0; i < 3; i++) {
    const r0 = 2.4 + i * 2.0;
    const mat = new T.MeshBasicMaterial({
      color: ringColors[i],
      transparent: true,
      opacity: 0.65 - i * 0.14,
      side: T.DoubleSide,
      depthWrite: false
    });
    const ring = new T.Mesh(new T.RingGeometry(r0, r0 + 0.34, 48), mat);
    ring.rotation.x = -PI / 2;
    ring.position.y = 0.14 + i * 0.03;
    stageGroup.add(ring);
    stageRings.push(ring);
  }

  // Orbiting cheering crowd glow orbs around the street stage
  const orbColors = [0x0066cc, 0x38bdf8, 0xf59e0b, 0xec4899];
  for (let i = 0; i < 12; i++) {
    const orb = new T.Mesh(
      new T.SphereGeometry(0.28, 12, 10),
      new T.MeshBasicMaterial({ color: orbColors[i % orbColors.length], transparent: true, opacity: 0.88 })
    );
    const angle = (i / 12) * TAU;
    orb.userData = { angle, rad: 4.8 + (i % 2) * 1.4, phase: i * 0.6 };
    stageGroup.add(orb);
    stageOrbs.push(orb);
  }
  gigsRoot.add(stageGroup);
}

function ensure3DWorld() {
  const sc = getScene();
  if (!sc || gigsRoot) return;
  gigsRoot = new T.Group();
  gigsRoot.name = 'crazyGigsRoot';

  const wickerTex = createWickerTexture();
  balloonEntities = BALLOON_SPOTS.map(spot => {
    const ent = buildHotAirBalloon3D(spot, wickerTex);
    gigsRoot.add(ent.root);
    return ent;
  });

  buildDelivery3D();
  buildRhythmStage3D();
  sc.add(gigsRoot);
}

// =========================================================================
// APPLE LIGHT-FIRST STYLES & DOM SCAFFOLDING (Zero Dark Panels, Zero Emojis)
// =========================================================================
let stylesInjected = false;
let hubOverlayEl = null;
let deliveryHudEl = null;
let deliveryBannerEl = null;
let deliverySummaryEl = null;
let balloonHudEl = null;
let balloonPromptEl = null;
let rhythmOverlayEl = null;

function ensureStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'crazy-gigs-apple-styles';
  style.textContent = `
    .cg-backdrop {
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
    .cg-backdrop[hidden] { display: none !important; }
    .cg-backdrop *, .cg-hud *, .cg-prompt * { box-sizing: border-box; }

    .cg-sheet {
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

    .cg-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 20px 24px 16px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
    }
    .cg-title-wrap { display: flex; flex-direction: column; gap: 3px; }
    .cg-eyebrow {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #0066cc;
    }
    .cg-title {
      margin: 0;
      font-size: 21px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #1d1d1f;
    }
    .cg-subtitle {
      margin: 0;
      font-size: 13px;
      color: #6e6e73;
    }

    .cg-close {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      color: #1d1d1f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
      flex-shrink: 0;
    }
    .cg-close:hover { background: #e8e8ed; border-color: #d0d0d5; }

    .cg-tabs {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
      overflow-x: auto;
    }
    .cg-tab {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      height: 36px;
      padding: 0 16px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .cg-tab:hover { background: #f5f5f7; border-color: #c8c8ce; }
    .cg-tab.active {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }

    .cg-body {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .cg-kpi-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
    }
    .cg-kpi {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 16px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .cg-kpi-lbl { font-size: 11.5px; color: #6e6e73; font-weight: 500; }
    .cg-kpi-val {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }
    .cg-kpi-val.accent { color: #0066cc; }

    .cg-hero {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 20px;
      padding: 20px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
    }
    .cg-hero-copy { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 6px; }
    .cg-hero-copy h3 { margin: 0; font-size: 18px; font-weight: 700; color: #1d1d1f; letter-spacing: -0.015em; }
    .cg-hero-copy p { margin: 0; font-size: 13.5px; line-height: 1.55; color: #6e6e73; }

    .cg-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(265px, 1fr));
      gap: 14px;
    }
    .cg-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .cg-card:hover {
      border-color: #c5c5cc;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
    }
    .cg-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .cg-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      color: #6e6e73;
    }
    .cg-pill.blue {
      background: rgba(0, 102, 204, 0.08);
      border-color: rgba(0, 102, 204, 0.22);
      color: #0066cc;
    }
    .cg-card h4 { margin: 0; font-size: 15.5px; font-weight: 700; color: #1d1d1f; }
    .cg-card-desc { margin: 0; font-size: 12.5px; line-height: 1.5; color: #6e6e73; flex: 1; }
    .cg-card-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      color: #6e6e73;
      padding-top: 8px;
      border-top: 1px solid #f0f0f2;
    }

    .cg-swatch-row {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .cg-swatch {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.12);
    }

    .cg-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 38px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid #0066cc;
      background: #0066cc;
      color: #ffffff;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.14s ease, transform 0.1s ease;
    }
    .cg-btn:hover { background: #0055b3; }
    .cg-btn:active { transform: scale(0.98); }
    .cg-btn.secondary {
      background: #ffffff;
      border-color: #d6d6dc;
      color: #1d1d1f;
    }
    .cg-btn.secondary:hover { background: #f5f5f7; border-color: #0066cc; color: #0066cc; }
    .cg-btn.sm { height: 32px; padding: 0 14px; font-size: 12.5px; }

    /* Live Floating HUDs (Delivery & Balloon) */
    .cg-hud {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 44;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      max-width: calc(100vw - 24px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", system-ui, sans-serif;
      color: #1d1d1f;
      pointer-events: none;
    }
    .cg-hud[hidden] { display: none !important; }
    .cg-hud-bar {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 10px 16px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid #e0e0e0;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.10);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      flex-wrap: wrap;
      justify-content: center;
    }
    .cg-hud-order {
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 150px;
    }
    .cg-hud-order strong { font-size: 13.5px; font-weight: 700; color: #1d1d1f; }
    .cg-hud-order span { font-size: 11.5px; color: #6e6e73; }

    .cg-hud-timer {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: #0066cc;
      min-width: 66px;
      text-align: center;
    }
    .cg-hud-timer.urgent { color: #d93025; }

    .cg-hud-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 54px;
    }
    .cg-hud-stat strong { font-size: 14px; font-weight: 700; font-variant-numeric: tabular-nums; color: #1d1d1f; }
    .cg-hud-stat span { font-size: 10px; color: #6e6e73; }

    .cg-hud-actions { display: flex; align-items: center; gap: 6px; }
    .cg-hud-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 30px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid #d8d8dd;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .cg-hud-btn:hover { background: #f5f5f7; border-color: #0066cc; color: #0066cc; }
    .cg-hud-btn.primary { background: #0066cc; border-color: #0066cc; color: #ffffff; }
    .cg-hud-btn.primary:hover { background: #0055b3; color: #ffffff; }

    .cg-banner {
      position: fixed;
      top: 92px;
      left: 50%;
      transform: translateX(-50%) translateY(-6px);
      z-index: 46;
      padding: 10px 20px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid #e0e0e0;
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.12);
      backdrop-filter: saturate(180%) blur(18px);
      text-align: center;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s ease, transform 0.2s ease;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", system-ui, sans-serif;
    }
    .cg-banner.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    .cg-banner strong { display: block; font-size: 14.5px; font-weight: 700; color: #0066cc; }
    .cg-banner span { display: block; font-size: 12px; color: #6e6e73; margin-top: 2px; }

    .cg-prompt {
      position: fixed;
      left: 50%;
      bottom: 88px;
      transform: translateX(-50%);
      z-index: 26;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 18px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: rgba(255, 255, 255, 0.90);
      color: #1d1d1f;
      font: 600 13.5px/1.2 -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", system-ui, sans-serif;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
      backdrop-filter: saturate(180%) blur(20px);
      cursor: pointer;
    }
    .cg-prompt[hidden] { display: none !important; }
    .cg-prompt:hover { border-color: #0066cc; color: #0066cc; }

    /* Rhythm Party Stage Modal (Strictly Apple Light) */
    .cg-rhythm-sheet {
      width: min(860px, 100%);
      max-height: min(92vh, 820px);
      display: flex;
      flex-direction: column;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      border-radius: 24px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.14);
      overflow: hidden;
    }
    .cg-rhythm-layout {
      display: grid;
      grid-template-columns: 1fr 270px;
      gap: 16px;
      padding: 18px 20px 20px;
      align-items: stretch;
      overflow-y: auto;
    }
    .cg-stage-wrap {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 20px;
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      position: relative;
    }
    .cg-rhythm-canvas {
      width: 100%;
      height: 410px;
      display: block;
      border-radius: 14px;
      background: #f8f9fb;
      border: 1px solid #e5e5ea;
    }
    .cg-pad-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }
    .cg-pad {
      height: 52px;
      border-radius: 14px;
      border: 1px solid #d8d8dd;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 16px;
      font-weight: 700;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      cursor: pointer;
      user-select: none;
      touch-action: manipulation;
      transition: background 0.08s ease, border-color 0.08s ease, transform 0.06s ease;
    }
    .cg-pad span { font-size: 10px; font-weight: 600; color: #6e6e73; }
    .cg-pad.pressed, .cg-pad:active {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
      transform: scale(0.97);
    }
    .cg-pad.pressed span, .cg-pad:active span { color: rgba(255, 255, 255, 0.85); }

    .cg-rhythm-side {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .cg-side-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .cg-track-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      color: #1d1d1f;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      gap: 2px;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .cg-track-btn:hover { background: #ececf0; }
    .cg-track-btn.active {
      background: #ffffff;
      border-color: #0066cc;
      box-shadow: 0 0 0 2px rgba(0, 102, 204, 0.14);
    }
    .cg-track-btn strong { font-size: 13.5px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
    .cg-track-btn span { font-size: 11.5px; color: #6e6e73; }

    .cg-fever-bar {
      width: 100%;
      height: 8px;
      border-radius: 999px;
      background: #ececef;
      overflow: hidden;
    }
    .cg-fever-fill {
      height: 100%;
      width: 0%;
      background: #0066cc;
      border-radius: 999px;
      transition: width 0.12s ease;
    }

    .cg-rank-badge {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #f5f5f7;
      border: 1px solid #0066cc;
      color: #0066cc;
      font-size: 28px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .cg-summary-card {
      width: min(460px, 100%);
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 24px;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.14);
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      text-align: center;
    }

    @media (max-width: 760px) {
      .cg-kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .cg-rhythm-layout { grid-template-columns: 1fr; }
      .cg-rhythm-canvas { height: 320px; }
      .cg-hud-bar { border-radius: 20px; padding: 10px 14px; gap: 10px; }
    }
  `;
  document.head.appendChild(style);
}

function ensureDom() {
  if (typeof document === 'undefined') return;
  ensureStyles();

  if (!hubOverlayEl) {
    hubOverlayEl = document.createElement('div');
    hubOverlayEl.id = 'crazyGigsHubModal';
    hubOverlayEl.className = 'cg-backdrop';
    hubOverlayEl.hidden = true;
    hubOverlayEl.addEventListener('click', e => {
      if (e.target === hubOverlayEl) closeCrazyGigsHub();
    });
    document.body.appendChild(hubOverlayEl);
  }

  if (!deliveryHudEl) {
    deliveryHudEl = document.createElement('div');
    deliveryHudEl.id = 'crazyDeliveryHud';
    deliveryHudEl.className = 'cg-hud';
    deliveryHudEl.hidden = true;
    deliveryHudEl.innerHTML = `
      <div class="cg-hud-bar">
        <div class="cg-hud-order">
          <strong data-cg="orderDish">随缘早餐店 · 鱼汤面</strong>
          <span data-cg="orderDest">送往 丰中南门 · 任意载具狂飙</span>
        </div>
        <div class="cg-hud-timer" data-cg="timer">65.0s</div>
        <div class="cg-hud-stat">
          <strong data-cg="combo">x1</strong>
          <span>连单倍率</span>
        </div>
        <div class="cg-hud-stat">
          <strong data-cg="dist">0 m</strong>
          <span>距送达点</span>
        </div>
        <div class="cg-hud-stat">
          <strong data-cg="coins">+0</strong>
          <span>本轮渔币</span>
        </div>
        <div class="cg-hud-actions">
          <button type="button" class="cg-hud-btn" data-cg-act="skip">换顺路单</button>
          <button type="button" class="cg-hud-btn" data-cg-act="stop">结束送单</button>
        </div>
      </div>
    `;
    deliveryHudEl.querySelector('[data-cg-act="skip"]')?.addEventListener('click', () => {
      queueNextDeliveryOrder(false);
    });
    deliveryHudEl.querySelector('[data-cg-act="stop"]')?.addEventListener('click', () => {
      stopCrazyDelivery();
    });
    document.body.appendChild(deliveryHudEl);
  }

  if (!deliveryBannerEl) {
    deliveryBannerEl = document.createElement('div');
    deliveryBannerEl.id = 'crazyDeliveryBanner';
    deliveryBannerEl.className = 'cg-banner';
    document.body.appendChild(deliveryBannerEl);
  }

  if (!deliverySummaryEl) {
    deliverySummaryEl = document.createElement('div');
    deliverySummaryEl.id = 'crazyDeliverySummary';
    deliverySummaryEl.className = 'cg-backdrop';
    deliverySummaryEl.hidden = true;
    deliverySummaryEl.addEventListener('click', e => {
      if (e.target === deliverySummaryEl) closeDeliverySummary();
    });
    document.body.appendChild(deliverySummaryEl);
  }

  if (!balloonHudEl) {
    balloonHudEl = document.createElement('div');
    balloonHudEl.id = 'crazyBalloonHud';
    balloonHudEl.className = 'cg-hud';
    balloonHudEl.hidden = true;
    balloonHudEl.innerHTML = `
      <div class="cg-hud-bar">
        <div class="cg-hud-order">
          <strong data-cg="bName">热气球观光</strong>
          <span data-cg="bHint">W/Space 点火上升 · S/C 缓降 · P 高空自拍 · Z 着陆</span>
        </div>
        <div class="cg-hud-stat">
          <strong data-cg="bAlt">0.0 m</strong>
          <span>当前高度</span>
        </div>
        <div class="cg-hud-stat">
          <strong data-cg="bBurner">待命</strong>
          <span>燃烧器</span>
        </div>
        <div class="cg-hud-actions">
          <button type="button" class="cg-hud-btn primary" data-cg-b="burn">${svg('flame', 13)}<span>点火</span></button>
          <button type="button" class="cg-hud-btn" data-cg-b="vent">${svg('down', 13)}<span>缓降</span></button>
          <button type="button" class="cg-hud-btn" data-cg-b="selfie">${svg('camera', 13)}<span>自拍</span></button>
          <button type="button" class="cg-hud-btn" data-cg-b="land">着陆</button>
        </div>
      </div>
    `;
    const burnBtn = balloonHudEl.querySelector('[data-cg-b="burn"]');
    const ventBtn = balloonHudEl.querySelector('[data-cg-b="vent"]');
    if (burnBtn) {
      burnBtn.addEventListener('pointerdown', () => { state.heldKeys.add('__uiBurn'); state.balloon.landing = false; });
      const stopBurn = () => state.heldKeys.delete('__uiBurn');
      burnBtn.addEventListener('pointerup', stopBurn);
      burnBtn.addEventListener('pointerleave', stopBurn);
      burnBtn.addEventListener('pointercancel', stopBurn);
    }
    if (ventBtn) {
      ventBtn.addEventListener('pointerdown', () => { state.heldKeys.add('__uiVent'); state.balloon.landing = false; });
      const stopVent = () => state.heldKeys.delete('__uiVent');
      ventBtn.addEventListener('pointerup', stopVent);
      ventBtn.addEventListener('pointerleave', stopVent);
      ventBtn.addEventListener('pointercancel', stopVent);
    }
    balloonHudEl.querySelector('[data-cg-b="selfie"]')?.addEventListener('click', () => triggerBalloonSelfie());
    balloonHudEl.querySelector('[data-cg-b="land"]')?.addEventListener('click', () => dismountBalloon());
    document.body.appendChild(balloonHudEl);
  }

  if (!balloonPromptEl) {
    balloonPromptEl = document.createElement('button');
    balloonPromptEl.id = 'crazyBalloonPrompt';
    balloonPromptEl.type = 'button';
    balloonPromptEl.className = 'cg-prompt';
    balloonPromptEl.hidden = true;
    balloonPromptEl.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (state.balloon.nearSpot && !state.balloon.riding) {
        boardHotAirBalloon(state.balloon.nearSpot.id);
      }
    });
    document.body.appendChild(balloonPromptEl);
  }

  if (!rhythmOverlayEl) {
    rhythmOverlayEl = document.createElement('div');
    rhythmOverlayEl.id = 'crazyRhythmModal';
    rhythmOverlayEl.className = 'cg-backdrop';
    rhythmOverlayEl.hidden = true;
    rhythmOverlayEl.addEventListener('click', e => {
      if (e.target === rhythmOverlayEl) closeRhythmParty();
    });
    document.body.appendChild(rhythmOverlayEl);
  }
}

// =========================================================================
// ACTIVITY 1: CRAZY DAFENG DELIVERY (startCrazyDelivery / stopCrazyDelivery)
// =========================================================================
function showDeliveryBanner(title, sub, duration = 2.6) {
  state.delivery.bannerText = title;
  state.delivery.bannerSub = sub;
  state.delivery.bannerTimer = duration;
  if (deliveryBannerEl) {
    deliveryBannerEl.innerHTML = `<strong>${esc(title)}</strong><span>${esc(sub)}</span>`;
    deliveryBannerEl.classList.add('show');
  }
}

function pickNextOrder(fromX, fromZ, preferredId = null) {
  if (preferredId) {
    const found = DELIVERY_ORDERS.find(o => o.id === preferredId);
    if (found) return found;
  }
  const d = state.delivery;
  const recent = new Set(d.historyIds.slice(-3));
  const pool = DELIVERY_ORDERS.filter(o => !recent.has(o.id));
  const list = pool.length ? pool : DELIVERY_ORDERS;
  // Prefer a fresh drop-off between 450m and 2600m away for crisp Crazy Taxi pacing
  let best = list[0];
  let bestScore = Infinity;
  for (const o of list) {
    const distDrop = Math.hypot(o.drop.x - fromX, o.drop.z - fromZ);
    if (distDrop < 220) continue;
    const score = Math.abs(distDrop - 1250) + Math.random() * 680;
    if (score < bestScore) {
      bestScore = score;
      best = o;
    }
  }
  return best;
}

function activateDeliveryOrder(order, teleportToPickup = false) {
  const d = state.delivery;
  d.order = order;
  d.historyIds.push(order.id);
  if (d.historyIds.length > 8) d.historyIds.shift();

  const safeDrop = verifyDrySpot(order.drop.x, order.drop.z);
  d.dropPos = safeDrop;

  if (teleportToPickup) {
    const safePick = verifyDrySpot(order.pickup.x, order.pickup.z);
    const yaw = Math.atan2(safeDrop.x - safePick.x, safePick.z - safeDrop.z);
    teleportPlayer({ x: safePick.x, z: safePick.z, yaw, pitch: 0.04 });
  }

  ensure3DWorld();
  if (deliveryBeacon) {
    const by = spotWorldY(safeDrop.x, safeDrop.z);
    deliveryBeacon.position.set(safeDrop.x, by, safeDrop.z);
    deliveryBeacon.visible = true;
  }
  if (deliveryArrow) deliveryArrow.visible = true;
  deps.dirty?.();
}

function queueNextDeliveryOrder(isRewardChain = true) {
  const d = state.delivery;
  const p = deps.p;
  const px = p ? p.x : 2301.81;
  const pz = p ? p.z : 282.65;
  const next = pickNextOrder(px, pz);
  activateDeliveryOrder(next, false);
  if (isRewardChain) {
    d.timeLeft = Math.min(DELIVERY_MAX_TIME, d.timeLeft + DELIVERY_BONUS_TIME);
  } else {
    showDeliveryBanner(`已切换顺路单 · ${next.dish}`, `目标：${next.destName}（${next.destNote}）`, 2.2);
  }
}

export function startCrazyDelivery(orderId = null) {
  ensureDom();
  ensure3DWorld();
  if (state.balloon.riding) dismountBalloon(true);
  if (state.rhythm.open) closeRhythmParty(true);
  if (state.hubOpen) closeCrazyGigsHub(true);
  if (state.delivery.summaryOpen) closeDeliverySummary(true);

  const d = state.delivery;
  d.active = true;
  d.timeLeft = DELIVERY_INIT_TIME;
  d.combo = 0;
  d.deliveredCount = 0;
  d.runCoins = 0;
  d.lastTickSec = 99;
  d.historyIds = [];

  const first = orderId
    ? (DELIVERY_ORDERS.find(o => o.id === orderId) || DELIVERY_ORDERS[0])
    : DELIVERY_ORDERS[d.orderIndex++ % DELIVERY_ORDERS.length];

  activateDeliveryOrder(first, true);
  if (deliveryHudEl) deliveryHudEl.hidden = false;

  showDeliveryBanner(
    `热单出炉 · ${first.dish}`,
    `65 秒极限送往 ${first.destName}！电瓶车 / 超跑 / 火箭背包均可使用`,
    3.2
  );
  notifyToast(`疯狂外卖开始！送往 ${first.destName}`, 2800);
  deps.dirty?.();
}

export function stopCrazyDelivery(showSummary = false) {
  const d = state.delivery;
  const wasActive = d.active;
  const delivered = d.deliveredCount;
  const runCoins = d.runCoins;
  const combo = d.combo;

  d.active = false;
  if (deliveryBeacon) deliveryBeacon.visible = false;
  if (deliveryArrow) deliveryArrow.visible = false;
  if (deliveryHudEl) deliveryHudEl.hidden = true;
  if (deliveryBannerEl) deliveryBannerEl.classList.remove('show');

  if (wasActive && delivered > 0) {
    saveData.delivery.bestCombo = Math.max(saveData.delivery.bestCombo, combo);
    saveData.delivery.bestDeliveries = Math.max(saveData.delivery.bestDeliveries, delivered);
    saveData.delivery.bestRunCoins = Math.max(saveData.delivery.bestRunCoins, runCoins);
    persistSave();
  }

  if (showSummary && wasActive) {
    openDeliverySummary(delivered, combo, runCoins);
  } else if (wasActive) {
    notifyToast(`疯狂外卖已结束 · 本轮送达 ${delivered} 单 (+${runCoins} 渔币)`, 2400);
  }
  deps.dirty?.();
}

function openDeliverySummary(delivered, combo, runCoins) {
  ensureDom();
  state.delivery.summaryOpen = true;
  deps.onOpen?.();
  deliverySummaryEl.hidden = false;
  deliverySummaryEl.innerHTML = `
    <div class="cg-summary-card">
      <div class="cg-eyebrow">DAFENG CRAZY DELIVERY</div>
      <h2 class="cg-title" style="font-size:22px;">本轮配送战报</h2>
      <p class="cg-subtitle">${delivered > 0 ? '满城热单极速送达，大丰食客全五星好评！' : '时间已到！下次骑上电瓶车或火箭背包冲刺更快。'}</p>
      <div class="cg-kpi-row" style="grid-template-columns:repeat(3,1fr);">
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">送达单数</span>
          <span class="cg-kpi-val accent">${delivered}</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">最高连单</span>
          <span class="cg-kpi-val">x${Math.min(5, Math.max(1, combo))}</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">本轮赏金</span>
          <span class="cg-kpi-val accent">+${runCoins}</span>
        </div>
      </div>
      <div style="display:flex;gap:10px;justify-content:center;padding-top:4px;">
        <button type="button" class="cg-btn secondary" data-cg-sum="hub">狂欢中心</button>
        <button type="button" class="cg-btn" data-cg-sum="retry">${svg('refresh', 15)}<span>再来一轮</span></button>
        <button type="button" class="cg-btn secondary" data-cg-sum="close">返回漫游</button>
      </div>
    </div>
  `;
  deliverySummaryEl.querySelector('[data-cg-sum="close"]')?.addEventListener('click', () => closeDeliverySummary());
  deliverySummaryEl.querySelector('[data-cg-sum="hub"]')?.addEventListener('click', () => {
    closeDeliverySummary(true);
    openCrazyGigsHub('delivery');
  });
  deliverySummaryEl.querySelector('[data-cg-sum="retry"]')?.addEventListener('click', () => {
    closeDeliverySummary(true);
    startCrazyDelivery();
  });
}

function closeDeliverySummary(silent = false) {
  if (!state.delivery.summaryOpen) return;
  state.delivery.summaryOpen = false;
  if (deliverySummaryEl) deliverySummaryEl.hidden = true;
  if (!silent) deps.onClose?.();
  deps.dirty?.();
}

function completeCurrentDelivery() {
  const d = state.delivery;
  d.deliveredCount++;
  d.combo++;
  const mult = Math.min(5, d.combo);
  const speedBonus = Math.round(clamp(d.timeLeft / 65, 0, 1) * 55);
  const rawTip = (d.order?.baseTip || 105) + speedBonus + (mult - 1) * 28;
  const coins = clamp(Math.round(rawTip), 90, 280);
  d.runCoins += coins;

  saveData.delivery.totalDeliveries++;
  saveData.delivery.totalCoins += coins;
  saveData.delivery.bestCombo = Math.max(saveData.delivery.bestCombo, mult);
  saveData.delivery.bestDeliveries = Math.max(saveData.delivery.bestDeliveries, d.deliveredCount);
  saveData.delivery.bestRunCoins = Math.max(saveData.delivery.bestRunCoins, d.runCoins);
  persistSave();

  grantCoins(coins, 24 + mult * 8);
  playCashRegisterChime(mult);
  if (d.dropPos) {
    triggerDeliveryBurst(d.dropPos.x, spotWorldY(d.dropPos.x, d.dropPos.z), d.dropPos.z);
  }

  const finishedDest = d.order?.destName || '目的地';
  queueNextDeliveryOrder(true);
  const nextOrder = d.order;

  showDeliveryBanner(
    `送达 ${finishedDest} · 连单 x${mult} · +${coins} 渔币 · +45s`,
    `下一热单：${nextOrder.dish} -> ${nextOrder.destName}`,
    3.1
  );
}

function updateDeliveryFrame(dt, p, sim) {
  // Update celebratory gold particles even after completion
  if (deliveryBurst && deliveryBurst.active) {
    const ps = deliveryBurst;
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
    if (!alive) ps.active = false;
  }

  const d = state.delivery;
  if (d.bannerTimer > 0) {
    d.bannerTimer -= dt;
    if (d.bannerTimer <= 0 && deliveryBannerEl) {
      deliveryBannerEl.classList.remove('show');
    }
  }

  if (!d.active || !d.dropPos || !p) return;

  d.timeLeft = Math.max(0, d.timeLeft - dt);
  const wholeSec = Math.ceil(d.timeLeft);
  if (wholeSec <= 10 && wholeSec > 0 && wholeSec !== d.lastTickSec) {
    d.lastTickSec = wholeSec;
    playUrgentTick(wholeSec <= 3);
  }
  if (d.timeLeft <= 0) {
    playShiftEndBell();
    stopCrazyDelivery(true);
    return;
  }

  const dx = d.dropPos.x - p.x;
  const dz = d.dropPos.z - p.z;
  const distM = Math.hypot(dx, dz);
  d.lastDist = distM;

  // Animate 3D golden beacon pillar
  const t = sim?.time || performance.now() * 0.001;
  if (deliveryBeacon && deliveryBeacon.visible) {
    const ud = deliveryBeacon.userData;
    const pulse = 1 + Math.sin(t * 4.2) * 0.14;
    ud.ringOuter.scale.set(pulse, pulse, 1);
    ud.ringInner.scale.set(1.12 - Math.sin(t * 4.2) * 0.1, 1.12 - Math.sin(t * 4.2) * 0.1, 1);
    ud.diamond.rotation.y = t * 2.1;
    ud.diamond.position.y = 5.8 + Math.sin(t * 3.0) * 0.85;
    ud.colMesh.material.opacity = 0.20 + Math.sin(t * 5.0) * 0.07;
  }

  // Position floating 3D Crazy-Taxi directional arrow ahead of player
  if (deliveryArrow && deliveryArrow.visible) {
    const yaw = p.yaw || 0;
    const aheadX = p.x + Math.sin(yaw) * 4.2;
    const aheadZ = p.z - Math.cos(yaw) * 4.2;
    const baseY = terrainY(p.x, p.z) + (p.h || 0) + 3.45 + Math.sin(t * 5.2) * 0.18;
    deliveryArrow.position.set(aheadX, baseY, aheadZ);
    const targetAngle = Math.atan2(dx, -dz);
    deliveryArrow.rotation.set(0, -targetAngle, 0);
  }

  // Check drop-off arrival
  if (distM <= DELIVERY_ARRIVAL_RADIUS) {
    completeCurrentDelivery();
  }

  // Update Apple-Light delivery HUD
  if (deliveryHudEl && !deliveryHudEl.hidden && d.order) {
    const dishEl = deliveryHudEl.querySelector('[data-cg="orderDish"]');
    const destEl = deliveryHudEl.querySelector('[data-cg="orderDest"]');
    const timerEl = deliveryHudEl.querySelector('[data-cg="timer"]');
    const comboEl = deliveryHudEl.querySelector('[data-cg="combo"]');
    const distEl = deliveryHudEl.querySelector('[data-cg="dist"]');
    const coinsEl = deliveryHudEl.querySelector('[data-cg="coins"]');

    if (dishEl) dishEl.textContent = d.order.dish;
    if (destEl) destEl.textContent = `送往 ${d.order.destName} · ${d.order.destNote}`;
    if (timerEl) {
      timerEl.textContent = `${d.timeLeft.toFixed(1)}s`;
      timerEl.classList.toggle('urgent', d.timeLeft <= 12);
    }
    if (comboEl) comboEl.textContent = `x${Math.min(5, Math.max(1, d.combo + 1))}`;
    if (distEl) distEl.textContent = distM >= 1000 ? `${(distM / 1000).toFixed(2)} km` : `${Math.round(distM)} m`;
    if (coinsEl) coinsEl.textContent = `+${d.runCoins}`;
  }
  deps.dirty?.();
}

// =========================================================================
// ACTIVITY 2: 3D GIANT HOT AIR BALLOONS (boardHotAirBalloon / dismountBalloon)
// =========================================================================
function findBalloonEntity(spotId) {
  if (!spotId) return balloonEntities[0] || null;
  return balloonEntities.find(b => b.spot.id === spotId) || balloonEntities[0] || null;
}

export function boardHotAirBalloon(spotId = 'mingde') {
  ensureDom();
  ensure3DWorld();
  if (state.hubOpen) closeCrazyGigsHub(true);
  if (state.rhythm.open) closeRhythmParty(true);
  if (state.delivery.summaryOpen) closeDeliverySummary(true);

  const ent = findBalloonEntity(spotId);
  if (!ent) return;

  // Dismount any current ground vehicle cleanly
  if (deps.drive?.mode) {
    deps.resetRide?.();
    deps.changeRide?.(0, true);
  }
  deps.halt?.();

  const b = state.balloon;
  b.riding = true;
  b.landing = false;
  b.spot = ent.spot;
  b.altitude = Math.max(0.5, ent.craft.position.y);
  b.targetAlt = BALLOON_DEFAULT_CRUISE;
  b.velY = 3.2;
  b.driftX = 0;
  b.driftZ = 0;
  b.burnerPower = 0.75;
  b.sessionMaxAlt = b.altitude;

  // Record visit & flight count
  saveData.balloon.flights++;
  if (!saveData.balloon.visited.includes(ent.spot.id)) {
    saveData.balloon.visited.push(ent.spot.id);
  }
  persistSave();

  teleportPlayer({ x: ent.safe.x, z: ent.safe.z, yaw: ent.spot.yaw, pitch: -0.06 });

  if (balloonHudEl) {
    balloonHudEl.hidden = false;
    balloonHudEl.style.display = '';
    const nameEl = balloonHudEl.querySelector('[data-cg="bName"]');
    if (nameEl) nameEl.textContent = ent.spot.name;
  }
  if (balloonPromptEl) balloonPromptEl.hidden = true;

  notifyToast(`已登上 ${ent.spot.name}！点火升空中，按 W / Space 爬升至百米云端`, 3200);
  deps.dirty?.();
}

export function dismountBalloon(immediate = false) {
  const b = state.balloon;
  if (!b.riding) return;

  if (!immediate && b.altitude > 2.2) {
    b.landing = true;
    b.targetAlt = 0;
    notifyToast('正在打开气囊排气阀，热气球缓缓降落中…', 2200);
    return;
  }

  const ent = findBalloonEntity(b.spot?.id);
  if (b.sessionMaxAlt > saveData.balloon.maxAltitude) {
    saveData.balloon.maxAltitude = Math.round(b.sessionMaxAlt * 10) / 10;
    persistSave();
  }

  b.riding = false;
  b.landing = false;
  b.velY = 0;
  b.burnerPower = 0;
  stopBurnerAudio();

  if (balloonHudEl) { balloonHudEl.hidden = true; balloonHudEl.style.display = 'none'; }

  if (ent) {
    ent.craft.position.set(0, 0, 0);
    ent.craft.rotation.set(0, 0, 0);
    const exitPos = verifyDrySpot(ent.safe.x + 3.4, ent.safe.z + 2.2);
    const p = deps.p;
    if (p) {
      p.x = exitPos.x;
      p.z = exitPos.z;
      p.h = groundHeight(exitPos.x, exitPos.z, 0);
      p.vy = 0;
      p.vx = 0;
      p.vz = 0;
      p.air = false;
    }
  }

  if (!immediate) {
    notifyToast('热气球已平稳着陆！欢迎再次体验高空观光', 2400);
  }
  deps.dirty?.();
}

function triggerBalloonSelfie() {
  if (state.balloon.selfieCooldown > 0) return;
  state.balloon.selfieCooldown = 1.0;
  if (typeof deps.openPhotoMode === 'function') {
    deps.openPhotoMode('free');
  } else if (typeof deps.photo === 'function') {
    deps.photo();
  } else {
    notifyToast('高空全景视角已就绪！按 P 键可定格大丰云端大片', 2200);
  }
}

function updateBalloonsFrame(dt, p, cam, drive, sim, keys) {
  if (!balloonEntities.length) return;
  const t = sim?.time || performance.now() * 0.001;
  const b = state.balloon;
  if (b.selfieCooldown > 0) b.selfieCooldown = Math.max(0, b.selfieCooldown - dt);

  let closestSpot = null;
  let closestDist = BALLOON_BOARD_DIST;

  for (const ent of balloonEntities) {
    const isCurrent = b.riding && b.spot?.id === ent.spot.id;
    if (p) {
      const dist = Math.hypot(ent.safe.x - p.x, ent.safe.z - p.z);
      ent.root.visible = isCurrent || dist < 2400;
      if (!b.riding && !drive?.mode && !crazyGigsModalOpen() && dist < closestDist) {
        closestDist = dist;
        closestSpot = ent.spot;
      }
    }

    if (!isCurrent) {
      // Majestic idle hover on mooring pad
      const bob = 0.65 + Math.sin(t * 1.15 + ent.idlePhase) * 0.45;
      ent.craft.position.set(0, bob, 0);
      ent.craft.rotation.z = Math.sin(t * 0.7 + ent.idlePhase) * 0.025;
      ent.craft.rotation.y = Math.sin(t * 0.35 + ent.idlePhase) * 0.14;
      const idleFlame = 0.42 + Math.sin(t * 16 + ent.idlePhase) * 0.14;
      ent.flameGroup.scale.set(0.65, idleFlame, 0.65);
      ent.burnerLight.intensity = 0.55 + idleFlame * 0.4;
      continue;
    }

    // Active passenger flight physics
    const upPressed = state.heldKeys.has('KeyW') || state.heldKeys.has('Space') || state.heldKeys.has('__uiBurn') || (keys?.z < -0.35);
    const downPressed = state.heldKeys.has('KeyS') || state.heldKeys.has('KeyC') || state.heldKeys.has('__uiVent') || (keys?.z > 0.35);
    const leftPressed = state.heldKeys.has('KeyA') || (keys?.x < -0.35);
    const rightPressed = state.heldKeys.has('KeyD') || (keys?.x > 0.35);

    if (upPressed || downPressed) b.landing = false;

    let accelY = 0;
    let burnerTarget = 0.2;

    if (b.landing) {
      // Smooth auto-descent + drift recentering back onto launch pad
      const desiredV = -Math.min(11.5, Math.max(2.6, b.altitude * 0.45));
      b.velY += (desiredV - b.velY) * Math.min(1, dt * 3.5);
      b.driftX *= Math.max(0, 1 - dt * 1.1);
      b.driftZ *= Math.max(0, 1 - dt * 1.1);
      burnerTarget = 0.12;
    } else if (upPressed) {
      accelY = 12.0;
      burnerTarget = 1.0;
      b.targetAlt = clamp(b.altitude + 12, 0, ent.spot.maxAlt || BALLOON_MAX_ALT);
    } else if (downPressed) {
      accelY = -10.5;
      burnerTarget = 0.05;
      b.targetAlt = clamp(b.altitude - 10, 0, ent.spot.maxAlt || BALLOON_MAX_ALT);
    } else {
      // Gentle auto-buoyancy toward target altitude
      const altErr = b.targetAlt - b.altitude;
      accelY = clamp(altErr * 0.65, -4.5, 5.2);
      burnerTarget = altErr > 1.2 ? 0.72 : 0.26;
    }

    if (!b.landing) {
      b.velY += accelY * dt;
      b.velY *= Math.exp(-dt * 1.45);
      b.velY = clamp(b.velY, -9.5, 10.5);
    }

    b.altitude = clamp(b.altitude + b.velY * dt, 0, ent.spot.maxAlt || BALLOON_MAX_ALT);
    if (b.altitude >= (ent.spot.maxAlt || BALLOON_MAX_ALT) && b.velY > 0) b.velY = 0;
    if (b.altitude > b.sessionMaxAlt) b.sessionMaxAlt = b.altitude;

    // Gentle high-altitude breeze steer with A/D (relative to camera heading)
    if (!b.landing && b.altitude > 4.5 && (leftPressed || rightPressed)) {
      const yaw = p?.yaw || 0;
      const steer = (rightPressed ? 1 : 0) - (leftPressed ? 1 : 0);
      const speed = 6.2;
      b.driftX += Math.cos(yaw) * steer * speed * dt;
      b.driftZ += Math.sin(yaw) * steer * speed * dt;
      const dr = Math.hypot(b.driftX, b.driftZ);
      if (dr > BALLOON_TETHER_RADIUS) {
        b.driftX = (b.driftX / dr) * BALLOON_TETHER_RADIUS;
        b.driftZ = (b.driftZ / dr) * BALLOON_TETHER_RADIUS;
      }
    }

    // Subtle organic coastal wind sway
    const swayX = Math.sin(t * 0.65) * Math.min(1.2, b.altitude * 0.025);
    const swayZ = Math.cos(t * 0.52) * Math.min(1.2, b.altitude * 0.025);

    ent.craft.position.set(b.driftX + swayX, b.altitude, b.driftZ + swayZ);
    ent.craft.rotation.z = Math.sin(t * 0.9) * 0.028;
    ent.craft.rotation.x = Math.cos(t * 0.78) * 0.022;

    // Burner flame & roar SFX
    b.burnerPower += (burnerTarget - b.burnerPower) * Math.min(1, dt * 8);
    const flicker = 0.85 + Math.sin(t * 34) * 0.16 + Math.cos(t * 53) * 0.1;
    const fScaleY = (0.35 + b.burnerPower * 1.15) * flicker;
    const fScaleXZ = 0.55 + b.burnerPower * 0.65;
    ent.flameGroup.scale.set(fScaleXZ, fScaleY, fScaleXZ);
    ent.burnerLight.intensity = 0.5 + b.burnerPower * 2.4 * flicker;
    updateBurnerAudio(b.burnerPower > 0.45 ? b.burnerPower : 0);

    // Sync player & camera cleanly inside wicker basket
    const worldX = ent.safe.x + ent.craft.position.x;
    const worldZ = ent.safe.z + ent.craft.position.z;
    const localH = b.altitude + 0.42;
    if (p) {
      p.x = worldX;
      p.z = worldZ;
      p.h = localH;
      p.eye = localH + 1.55;
      p.vx = 0;
      p.vz = 0;
      p.vy = 0;
      p.air = false;
      p.walking = false;
      // Optional arrow-key look while riding
      const lookYaw = (state.heldKeys.has('ArrowRight') ? 1 : 0) - (state.heldKeys.has('ArrowLeft') ? 1 : 0);
      const lookPitch = (state.heldKeys.has('ArrowUp') ? 1 : 0) - (state.heldKeys.has('ArrowDown') ? 1 : 0);
      if (lookYaw) p.yaw += lookYaw * dt * 1.65;
      if (lookPitch) p.pitch = clamp((p.pitch || 0) + lookPitch * dt * 1.2, -1.15, 1.05);
    }
    if (cam && p) {
      cam.position.set(worldX, ent.baseY + localH + 1.55, worldZ);
    }

    // Update Balloon Telemetry HUD
    if (balloonHudEl && !balloonHudEl.hidden) {
      const altEl = balloonHudEl.querySelector('[data-cg="bAlt"]');
      const burnEl = balloonHudEl.querySelector('[data-cg="bBurner"]');
      if (altEl) altEl.textContent = `${b.altitude.toFixed(1)} m`;
      if (burnEl) {
        burnEl.textContent = b.landing ? '缓降着陆' : b.burnerPower > 0.6 ? '全功率点火' : downPressed ? '排气下降' : '悬停观光';
      }
    }

    // Touchdown completion
    if (b.landing && b.altitude <= 0.15) {
      dismountBalloon(true);
      notifyToast(`热气球已平稳着陆于 ${ent.spot.shortName}！本次最高升空 ${b.sessionMaxAlt.toFixed(1)} m`, 3000);
    }
    deps.dirty?.();
  }

  // Update walk-up boarding prompt
  b.nearSpot = closestSpot;
  if (balloonPromptEl) {
    if (closestSpot && !b.riding && !crazyGigsModalOpen()) {
      const label = `[E] 登上 ${closestSpot.shortName} 热气球`;
      if (balloonPromptEl.textContent !== label) balloonPromptEl.textContent = label;
      balloonPromptEl.hidden = false;
    } else {
      balloonPromptEl.hidden = true;
    }
  }
}

// =========================================================================
// ACTIVITY 3: 4-LANE RHYTHM PARTY (openRhythmParty)
// =========================================================================
const LANE_KEYS = ['D', 'F', 'J', 'K'];
const LANE_CODES = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
const LANE_COLORS = ['#0066cc', '#0ea5e9', '#0066cc', '#0284c7'];

export function openRhythmParty(trackId = null) {
  ensureDom();
  ensure3DWorld();
  if (state.hubOpen) closeCrazyGigsHub(true);
  if (state.delivery.summaryOpen) closeDeliverySummary(true);

  if (trackId) {
    const found = RHYTHM_TRACKS.find(t => t.id === trackId);
    if (found) state.rhythm.track = found;
  }

  state.rhythm.open = true;
  state.rhythm.playing = false;
  state.rhythm.finished = false;
  state.rhythm.lastResult = null;
  deps.onOpen?.();

  positionRhythmStage3D();
  renderRhythmModal();
  rhythmOverlayEl.hidden = false;
  startRhythmLoop();
  deps.dirty?.();
}

function closeRhythmParty(silent = false) {
  if (!state.rhythm.open) return;
  state.rhythm.open = false;
  state.rhythm.playing = false;
  state.rhythm.finished = false;
  if (state.rhythm.rafId) {
    cancelAnimationFrame(state.rhythm.rafId);
    state.rhythm.rafId = 0;
  }
  if (stageGroup) stageGroup.visible = false;
  if (rhythmOverlayEl) rhythmOverlayEl.hidden = true;
  if (!silent) deps.onClose?.();
  deps.dirty?.();
}

function positionRhythmStage3D() {
  const p = deps.p;
  if (!stageGroup || !p) return;
  const wy = spotWorldY(p.x, p.z);
  stageGroup.position.set(p.x, wy, p.z);
  stageGroup.visible = true;
}

function startRhythmSong() {
  const r = state.rhythm;
  const built = buildChartNotes(r.track);
  r.notes = built.notes;
  r.duration = built.duration;
  r.leadIn = built.leadIn;
  r.spb = built.spb;
  r.songTime = 0;
  r.nextStepIdx = 0;
  r.score = 0;
  r.combo = 0;
  r.maxCombo = 0;
  r.fever = 0;
  r.feverActive = false;
  r.counts = { perfect: 0, great: 0, good: 0, miss: 0 };
  r.judgeText = '准备打 Call';
  r.judgeKind = 'ready';
  r.judgeTimer = 1.2;
  r.hitBursts = [];
  r.lastResult = null;
  r.finished = false;
  r.playing = true;

  const ctx = ensureAudio(true);
  r.audioStartTime = ctx ? ctx.currentTime + 0.06 : 0;
  r.perfStartTime = performance.now() * 0.001 + 0.06;

  updateRhythmSidebar();
}

function triggerRhythmLane(lane, isDown) {
  const r = state.rhythm;
  r.lanePressed[lane] = isDown;
  const padEl = rhythmOverlayEl?.querySelector(`[data-cg-pad="${lane}"]`);
  if (padEl) padEl.classList.toggle('pressed', isDown);
  if (!isDown || !r.playing) return;

  r.laneFlash[lane] = 1.0;

  // Find closest unjudged note in this lane within 175ms window
  let bestNote = null;
  let bestAbs = 0.175;
  for (const n of r.notes) {
    if (n.judged || n.lane !== lane) continue;
    const diff = Math.abs(n.time - r.songTime);
    if (diff < bestAbs) {
      bestAbs = diff;
      bestNote = n;
    }
  }

  if (!bestNote) {
    playRhythmHitSfx('good', lane);
    return;
  }

  bestNote.judged = true;
  let kind = 'miss';
  let pts = 0;
  if (bestAbs <= 0.058) {
    kind = 'perfect'; pts = 300; r.counts.perfect++;
    r.fever = Math.min(100, r.fever + 6.5);
  } else if (bestAbs <= 0.112) {
    kind = 'great'; pts = 200; r.counts.great++;
    r.fever = Math.min(100, r.fever + 3.8);
  } else if (bestAbs <= 0.165) {
    kind = 'good'; pts = 100; r.counts.good++;
    r.fever = Math.min(100, r.fever + 1.5);
  } else {
    kind = 'miss'; pts = 0; r.counts.miss++;
    r.fever = Math.max(0, r.fever - 12);
  }
  bestNote.result = kind;

  if (kind === 'miss') {
    r.combo = 0;
    r.feverActive = false;
    r.judgeText = 'MISS';
  } else {
    r.combo++;
    if (r.combo > r.maxCombo) r.maxCombo = r.combo;
    if (r.fever >= 100) r.feverActive = true;
    const feverMult = r.feverActive ? 2 : 1;
    const comboMult = 1 + Math.min(0.8, Math.floor(r.combo / 10) * 0.1);
    r.score += Math.round(pts * feverMult * comboMult);
    r.judgeText = kind.toUpperCase();
  }
  r.judgeKind = kind;
  r.judgeTimer = 0.55;
  r.hitBursts.push({ lane, age: 0, kind });
  playRhythmHitSfx(kind, lane);

  if (r.combo > 0 && r.combo % 20 === 0) {
    notifyToast(`街头节拍连击 ${r.combo} Combo！全场围观喝彩`, 1800);
  }
  updateRhythmSidebar();
}

function finishRhythmSong() {
  const r = state.rhythm;
  r.playing = false;
  r.finished = true;

  const total = Math.max(1, r.notes.length);
  const weighted = r.counts.perfect * 1.0 + r.counts.great * 0.78 + r.counts.good * 0.45;
  const accuracy = Math.round((weighted / total) * 1000) / 10;
  const rank = accuracy >= 92 ? 'S' : accuracy >= 80 ? 'A' : accuracy >= 65 ? 'B' : 'C';

  const ratio = clamp(accuracy / 100, 0.25, 1);
  const coins = clamp(
    Math.round(r.track.baseReward + (r.track.maxReward - r.track.baseReward) * ratio + (rank === 'S' ? 35 : 0)),
    120,
    380
  );

  // Persist best record per track
  saveData.rhythm.totalPlays++;
  saveData.rhythm.totalCoins += coins;
  const prev = saveData.rhythm.tracks[r.track.id] || { bestScore: 0, bestCombo: 0, bestAccuracy: 0, rank: 'C' };
  const rankOrder = { S: 4, A: 3, B: 2, C: 1 };
  saveData.rhythm.tracks[r.track.id] = {
    bestScore: Math.max(prev.bestScore, r.score),
    bestCombo: Math.max(prev.bestCombo, r.maxCombo),
    bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
    rank: (rankOrder[rank] || 0) >= (rankOrder[prev.rank] || 0) ? rank : prev.rank
  };
  persistSave();

  grantCoins(coins, rank === 'S' ? 60 : rank === 'A' ? 40 : 25);
  playCashRegisterChime(rank === 'S' ? 4 : 2);

  r.lastResult = { rank, accuracy, coins, score: r.score, maxCombo: r.maxCombo };
  updateRhythmSidebar();
  notifyToast(`节奏派对完成 · ${rank} 级评价 · 奖励 +${coins} 渔币`, 3000);
}

function updateRhythmModalTick() {
  const r = state.rhythm;
  if (!r.open) return;

  const nowPerf = performance.now() * 0.001;
  if (r.playing) {
    if (audioCtx && !r.muted && r.audioStartTime > 0) {
      r.songTime = Math.max(0, audioCtx.currentTime - r.audioStartTime);
    } else {
      r.songTime = Math.max(0, nowPerf - r.perfStartTime);
    }

    // Lookahead synth scheduler (eighth-note steps)
    const stepDur = r.spb * 0.5;
    const totalSteps = r.track.bars * 8;
    while (r.nextStepIdx < totalSteps) {
      const stepTime = r.leadIn + r.nextStepIdx * stepDur;
      if (stepTime > r.songTime + 0.14) break;
      if (audioCtx && !r.muted) {
        playRhythmStep(r.track, r.nextStepIdx, r.audioStartTime + stepTime);
      }
      r.nextStepIdx++;
    }

    // Check missed notes past judgment window
    for (const n of r.notes) {
      if (!n.judged && r.songTime - n.time > 0.165) {
        n.judged = true;
        n.result = 'miss';
        r.counts.miss++;
        r.combo = 0;
        r.feverActive = false;
        r.fever = Math.max(0, r.fever - 10);
        r.judgeText = 'MISS';
        r.judgeKind = 'miss';
        r.judgeTimer = 0.45;
        updateRhythmSidebar();
      }
    }

    if (r.feverActive) {
      r.fever = Math.max(0, r.fever - 0.14);
      if (r.fever <= 0) r.feverActive = false;
    }

    if (r.songTime >= r.duration) {
      finishRhythmSong();
    }
  }

  for (let i = 0; i < 4; i++) {
    r.laneFlash[i] = Math.max(0, r.laneFlash[i] - 0.08);
  }
  if (r.judgeTimer > 0) r.judgeTimer = Math.max(0, r.judgeTimer - 0.016);
  for (let i = r.hitBursts.length - 1; i >= 0; i--) {
    r.hitBursts[i].age += 0.045;
    if (r.hitBursts[i].age >= 1) r.hitBursts.splice(i, 1);
  }

  drawRhythmCanvas();
  r.rafId = requestAnimationFrame(updateRhythmModalTick);
}

function startRhythmLoop() {
  if (state.rhythm.rafId) cancelAnimationFrame(state.rhythm.rafId);
  state.rhythm.rafId = requestAnimationFrame(updateRhythmModalTick);
}

function drawRhythmCanvas() {
  const canvas = rhythmOverlayEl?.querySelector('canvas[data-cg="rhythmCanvas"]');
  if (!canvas) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const cw = Math.max(280, Math.round(rect.width));
  const ch = Math.max(260, Math.round(rect.height));
  if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
  }

  const g = canvas.getContext('2d');
  g.save();
  g.scale(dpr, dpr);

  const r = state.rhythm;
  const laneW = cw / 4;
  const hitY = ch - 54;
  const approachSec = 1.42;

  // Clean Apple-Light parchment background
  g.fillStyle = '#f8f9fb';
  g.fillRect(0, 0, cw, ch);

  // Subtle Fever luminous tint at top
  if (r.feverActive) {
    g.fillStyle = 'rgba(0, 102, 204, 0.06)';
    g.fillRect(0, 0, cw, ch);
  }

  // Draw 4 lanes + active press flash
  for (let i = 0; i < 4; i++) {
    const lx = i * laneW;
    if (r.lanePressed[i] || r.laneFlash[i] > 0.01) {
      const alpha = r.lanePressed[i] ? 0.14 : r.laneFlash[i] * 0.12;
      g.fillStyle = `rgba(0, 102, 204, ${alpha.toFixed(3)})`;
      g.fillRect(lx, 0, laneW, ch);
    }
    if (i > 0) {
      g.strokeStyle = '#e5e5ea';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(lx + 0.5, 0);
      g.lineTo(lx + 0.5, ch);
      g.stroke();
    }
  }

  // Beat horizontal guide lines
  if (r.playing) {
    const beatDur = r.spb;
    const firstBeat = Math.floor(Math.max(0, r.songTime - 0.2) / beatDur);
    for (let b = firstBeat; b <= firstBeat + 8; b++) {
      const bt = r.leadIn + b * beatDur;
      const dtRem = bt - r.songTime;
      if (dtRem < -0.1 || dtRem > approachSec) continue;
      const y = hitY * (1 - dtRem / approachSec);
      g.strokeStyle = b % 4 === 0 ? '#d2d2d7' : '#ececf0';
      g.lineWidth = b % 4 === 0 ? 1.5 : 1;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(cw, y);
      g.stroke();
    }
  }

  // Crisp judgment target line & keycap receptors
  g.strokeStyle = r.feverActive ? '#0066cc' : '#c7c7cc';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, hitY);
  g.lineTo(cw, hitY);
  g.stroke();

  for (let i = 0; i < 4; i++) {
    const cx = i * laneW + laneW * 0.5;
    const active = r.lanePressed[i];
    g.fillStyle = active ? '#0066cc' : '#ffffff';
    g.strokeStyle = active ? '#0066cc' : '#c7c7cc';
    g.lineWidth = 1.6;
    const rw = Math.min(laneW - 18, 76);
    const rh = 24;
    roundRect(g, cx - rw / 2, hitY - rh / 2, rw, rh, 12);
    g.fill();
    g.stroke();

    g.fillStyle = active ? '#ffffff' : '#6e6e73';
    g.font = '700 12px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(LANE_KEYS[i], cx, hitY + 0.5);
  }

  // Falling notes
  if (r.playing) {
    for (const n of r.notes) {
      if (n.judged) continue;
      const dtRem = n.time - r.songTime;
      if (dtRem > approachSec || dtRem < -0.2) continue;
      const y = hitY * (1 - dtRem / approachSec);
      const cx = n.lane * laneW + laneW * 0.5;
      const nw = Math.min(laneW - 18, 74);
      const nh = 20;

      g.fillStyle = r.feverActive ? '#0066cc' : LANE_COLORS[n.lane];
      roundRect(g, cx - nw / 2, y - nh / 2, nw, nh, 10);
      g.fill();

      // Inner white highlight stripe for crisp visual readability
      g.fillStyle = 'rgba(255, 255, 255, 0.72)';
      roundRect(g, cx - nw * 0.34, y - 2.5, nw * 0.68, 5, 2.5);
      g.fill();
    }
  }

  // Hit ring bursts
  for (const b of r.hitBursts) {
    const cx = b.lane * laneW + laneW * 0.5;
    const rad = 16 + b.age * 34;
    const alpha = Math.max(0, 1 - b.age);
    g.strokeStyle = b.kind === 'miss'
      ? `rgba(217, 48, 37, ${(alpha * 0.75).toFixed(3)})`
      : b.kind === 'perfect'
        ? `rgba(0, 102, 204, ${(alpha * 0.9).toFixed(3)})`
        : `rgba(14, 165, 233, ${(alpha * 0.8).toFixed(3)})`;
    g.lineWidth = 3 * (1 - b.age * 0.5);
    g.beginPath();
    g.arc(cx, hitY, rad, 0, TAU);
    g.stroke();
  }

  // Live Combo & Judgment feedback centered in upper highway
  if (r.playing && r.combo >= 2) {
    g.fillStyle = '#0066cc';
    g.font = '800 34px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(r.combo), cw / 2, 74);
    g.fillStyle = '#6e6e73';
    g.font = '700 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif';
    g.fillText(r.feverActive ? 'FEVER x2 COMBO' : 'COMBO', cw / 2, 100);
  }

  if (r.judgeTimer > 0 && r.judgeText) {
    const alpha = Math.min(1, r.judgeTimer * 2.5);
    g.fillStyle = r.judgeKind === 'miss'
      ? `rgba(217, 48, 37, ${alpha})`
      : r.judgeKind === 'perfect'
        ? `rgba(0, 102, 204, ${alpha})`
        : `rgba(29, 29, 31, ${alpha})`;
    g.font = '800 18px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(r.judgeText, cw / 2, 134);
  }

  // Ready / Finished overlay card drawn cleanly on light canvas
  if (!r.playing) {
    g.fillStyle = 'rgba(255, 255, 255, 0.84)';
    roundRect(g, cw * 0.14, ch * 0.28, cw * 0.72, ch * 0.42, 18);
    g.fill();
    g.strokeStyle = '#e0e0e0';
    g.lineWidth = 1;
    g.stroke();

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (r.finished && r.lastResult) {
      g.fillStyle = '#0066cc';
      g.font = '800 40px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
      g.fillText(`RANK ${r.lastResult.rank}`, cw / 2, ch * 0.41);
      g.fillStyle = '#1d1d1f';
      g.font = '700 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      g.fillText(`得分 ${r.lastResult.score} · 准度 ${r.lastResult.accuracy}% · +${r.lastResult.coins} 渔币`, cw / 2, ch * 0.53);
      g.fillStyle = '#6e6e73';
      g.font = '500 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      g.fillText('点击右侧「再来一曲」或按 Space 键继续打 Call', cw / 2, ch * 0.62);
    } else {
      g.fillStyle = '#1d1d1f';
      g.font = '700 19px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      g.fillText(`${r.track.name} · ${r.track.bpm} BPM`, cw / 2, ch * 0.42);
      g.fillStyle = '#6e6e73';
      g.font = '500 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      g.fillText('键盘 D / F / J / K 或直接点击下方 4 键打 Call', cw / 2, ch * 0.52);
      g.fillStyle = '#0066cc';
      g.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      g.fillText('点击右侧「开始演奏」或按 Space 键开场', cw / 2, ch * 0.61);
    }
  }

  // Top progress bar
  if (r.playing && r.duration > 0) {
    const pct = clamp(r.songTime / r.duration, 0, 1);
    g.fillStyle = '#e5e5ea';
    g.fillRect(0, 0, cw, 3);
    g.fillStyle = '#0066cc';
    g.fillRect(0, 0, cw * pct, 3);
  }

  g.restore();
}

function roundRect(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

function updateRhythmSidebar() {
  if (!rhythmOverlayEl) return;
  const r = state.rhythm;
  const scoreEl = rhythmOverlayEl.querySelector('[data-cg="rScore"]');
  const comboEl = rhythmOverlayEl.querySelector('[data-cg="rMaxCombo"]');
  const feverEl = rhythmOverlayEl.querySelector('[data-cg="rFever"]');
  const feverLabelEl = rhythmOverlayEl.querySelector('[data-cg="rFeverLbl"]');
  const startBtn = rhythmOverlayEl.querySelector('[data-cg-r="start"]');
  const statsEl = rhythmOverlayEl.querySelector('[data-cg="rJudges"]');

  if (scoreEl) scoreEl.textContent = String(r.score);
  if (comboEl) comboEl.textContent = String(r.maxCombo);
  if (feverEl) feverEl.style.width = `${Math.round(r.fever)}%`;
  if (feverLabelEl) feverLabelEl.textContent = r.feverActive ? 'FEVER x2 已激活' : `能量槽 ${Math.round(r.fever)}%`;
  if (startBtn) startBtn.innerHTML = `${svg(r.playing ? 'refresh' : 'play', 15)}<span>${r.playing ? '重新演奏' : r.finished ? '再来一曲' : '开始演奏'}</span>`;
  if (statsEl) {
    statsEl.textContent = `P ${r.counts.perfect} · Gr ${r.counts.great} · Go ${r.counts.good} · M ${r.counts.miss}`;
  }
}

function renderRhythmModal() {
  if (!rhythmOverlayEl) return;
  const r = state.rhythm;
  rhythmOverlayEl.innerHTML = `
    <div class="cg-rhythm-sheet">
      <div class="cg-header">
        <div class="cg-title-wrap">
          <span class="cg-eyebrow">DAFENG STREET RHYTHM PARTY</span>
          <h2 class="cg-title">大丰广场节奏打 Call 派对</h2>
          <p class="cg-subtitle">键盘 D / F / J / K 或直接触控点击音轨 · 脚下 3D 光环同步律动</p>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" class="cg-btn secondary sm" data-cg-r="mute">
            ${svg(r.muted ? 'volumeOff' : 'volumeOn', 15)}
            <span>${r.muted ? '已静音' : '伴奏开'}</span>
          </button>
          <button type="button" class="cg-btn secondary sm" data-cg-r="hub">狂欢中心</button>
          <button type="button" class="cg-close" data-cg-r="close" aria-label="关闭">${svg('close', 17)}</button>
        </div>
      </div>

      <div class="cg-rhythm-layout">
        <div class="cg-stage-wrap">
          <canvas class="cg-rhythm-canvas" data-cg="rhythmCanvas"></canvas>
          <div class="cg-pad-row">
            ${LANE_KEYS.map((k, idx) => `
              <button type="button" class="cg-pad" data-cg-pad="${idx}">
                ${k}
                <span>音轨 ${idx + 1}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="cg-rhythm-side">
          <div class="cg-side-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="cg-kpi-lbl">实时得分</span>
              <span class="cg-pill blue" data-cg="rFeverLbl">能量槽 0%</span>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span class="cg-kpi-val accent" style="font-size:26px;" data-cg="rScore">0</span>
              <span class="cg-kpi-lbl">最大连击 <strong style="color:#1d1d1f;" data-cg="rMaxCombo">0</strong></span>
            </div>
            <div class="cg-fever-bar"><div class="cg-fever-fill" data-cg="rFever"></div></div>
            <div style="font-size:11.5px;color:#6e6e73;font-variant-numeric:tabular-nums;" data-cg="rJudges">P 0 · Gr 0 · Go 0 · M 0</div>
            <button type="button" class="cg-btn" data-cg-r="start" style="width:100%;">
              ${svg('play', 15)}<span>开始演奏</span>
            </button>
          </div>

          <div class="cg-side-card">
            <span class="cg-kpi-lbl" style="font-weight:600;color:#1d1d1f;">选择大丰怀旧曲目</span>
            ${RHYTHM_TRACKS.map(tr => {
              const rec = saveData.rhythm.tracks[tr.id];
              const active = r.track.id === tr.id;
              return `
                <button type="button" class="cg-track-btn${active ? ' active' : ''}" data-cg-track="${tr.id}">
                  <strong>
                    <span>${esc(tr.name)} · ${tr.bpm} BPM</span>
                    <span class="cg-pill${rec?.rank === 'S' ? ' blue' : ''}">${rec ? `${rec.rank} 级` : tr.difficulty}</span>
                  </strong>
                  <span>${esc(tr.subtitle)}</span>
                  <span>赏金 +${tr.baseReward}~${tr.maxReward} 渔币${rec ? ` · 最高 ${rec.bestScore}` : ''}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  rhythmOverlayEl.querySelector('[data-cg-r="close"]')?.addEventListener('click', () => closeRhythmParty());
  rhythmOverlayEl.querySelector('[data-cg-r="hub"]')?.addEventListener('click', () => {
    closeRhythmParty(true);
    openCrazyGigsHub('rhythm');
  });
  rhythmOverlayEl.querySelector('[data-cg-r="start"]')?.addEventListener('click', () => startRhythmSong());
  rhythmOverlayEl.querySelector('[data-cg-r="mute"]')?.addEventListener('click', () => {
    r.muted = !r.muted;
    renderRhythmModal();
    updateRhythmSidebar();
  });

  rhythmOverlayEl.querySelectorAll('[data-cg-track]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cg-track');
      const found = RHYTHM_TRACKS.find(t => t.id === id);
      if (found) {
        r.track = found;
        r.playing = false;
        r.finished = false;
        renderRhythmModal();
        updateRhythmSidebar();
      }
    });
  });

  rhythmOverlayEl.querySelectorAll('[data-cg-pad]').forEach(btn => {
    const lane = Number(btn.getAttribute('data-cg-pad'));
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      triggerRhythmLane(lane, true);
    });
    const up = () => triggerRhythmLane(lane, false);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });

  updateRhythmSidebar();
}

function updateRhythmStage3D(dt, p, sim) {
  if (!stageGroup || !stageGroup.visible) return;
  const r = state.rhythm;
  const t = sim?.time || performance.now() * 0.001;
  if (p) {
    stageGroup.position.set(p.x, spotWorldY(p.x, p.z), p.z);
  }
  const beatPhase = r.playing ? ((r.songTime / r.spb) % 1) : ((t * 1.5) % 1);
  const pulse = 1 + Math.pow(1 - beatPhase, 3) * (r.feverActive ? 0.34 : 0.2);

  stageRings.forEach((ring, i) => {
    const s = pulse + i * 0.03 * Math.sin(t * 3 + i);
    ring.scale.set(s, s, 1);
  });

  stageOrbs.forEach(orb => {
    const ud = orb.userData;
    const a = ud.angle + t * (r.feverActive ? 1.45 : 0.75);
    const hop = Math.abs(Math.sin(t * (r.playing ? PI / r.spb : 3.2) + ud.phase)) * (r.feverActive ? 1.85 : 1.05);
    orb.position.set(Math.cos(a) * ud.rad, 0.9 + hop, Math.sin(a) * ud.rad);
  });
  deps.dirty?.();
}

// =========================================================================
// APPLE-LIGHT 「大丰狂欢中心」 3-TAB HUB MODAL
// =========================================================================
function renderHubModal() {
  if (!hubOverlayEl) return;
  const tab = state.hubTab;
  const ds = saveData.delivery;
  const bs = saveData.balloon;
  const rs = saveData.rhythm;

  let bodyHtml = '';

  if (tab === 'delivery') {
    bodyHtml = `
      <div class="cg-kpi-row">
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">最高连单倍率</span>
          <span class="cg-kpi-val accent">x${Math.max(1, ds.bestCombo)}</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">单轮最多送达</span>
          <span class="cg-kpi-val">${ds.bestDeliveries} 单</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">累计送达热单</span>
          <span class="cg-kpi-val">${ds.totalDeliveries} 单</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">累计外卖赏金</span>
          <span class="cg-kpi-val accent">+${ds.totalCoins} 渔币</span>
        </div>
      </div>

      <div class="cg-hero">
        <div class="cg-hero-copy">
          <h3>大丰疯狂外卖 · 65 秒极限狂飙送单</h3>
          <p>穿越真实大丰街区与地标！电瓶车、超跑、火箭背包、自行车或双层公交均可使用。冲入 3D 黄金光柱即刻结算 +90~280 渔币小费，连单最高 x5 倍率并加时 +45 秒！</p>
        </div>
        <button type="button" class="cg-btn" data-cg-launch="delivery">
          ${svg('scooter', 16)}<span>${state.delivery.active ? '重新开跑热单' : '立即接单出发'}</span>
        </button>
      </div>

      <div class="cg-grid">
        ${DELIVERY_ORDERS.slice(0, 6).map(o => {
          const dMeters = Math.round(Math.hypot(o.drop.x - o.pickup.x, o.drop.z - o.pickup.z));
          return `
            <div class="cg-card">
              <div class="cg-card-top">
                <span class="cg-pill blue">${esc(o.tag)}</span>
                <span class="cg-pill">${dMeters >= 1000 ? `${(dMeters / 1000).toFixed(1)} km` : `${dMeters} m`}</span>
              </div>
              <h4>${esc(o.dish)}</h4>
              <p class="cg-card-desc">取餐：${esc(o.shop)}<br>送达：${esc(o.destName)}（${esc(o.destNote)}）</p>
              <div class="cg-card-meta">
                <span>基础小费 +${o.baseTip} 渔币</span>
                <button type="button" class="cg-btn secondary sm" data-cg-order="${esc(o.id)}">接此单</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (tab === 'balloon') {
    bodyHtml = `
      <div class="cg-kpi-row">
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">累计观光航次</span>
          <span class="cg-kpi-val accent">${bs.flights} 次</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">最高升空高度</span>
          <span class="cg-kpi-val">${bs.maxAltitude.toFixed(1)} m</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">已打卡起降点</span>
          <span class="cg-kpi-val">${bs.visited.length} / ${BALLOON_SPOTS.length}</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">最大观光高度</span>
          <span class="cg-kpi-val accent">110 m</span>
        </div>
      </div>

      <div class="cg-hero">
        <div class="cg-hero-copy">
          <h3>3D 巨型载人热气球高空观光</h3>
          <p>登临手工编织藤篮，伴随逼真丙烷燃烧器焰火与低沉轰鸣声徐徐攀升至 105~110 米高空。支持 W / Space 点火上升、S / C 缓降、P 全景云端自拍、Z 缓缓着陆。</p>
        </div>
        ${state.balloon.riding
          ? `<button type="button" class="cg-btn secondary" data-cg-launch="land">${svg('down', 16)}<span>缓缓降落</span></button>`
          : `<button type="button" class="cg-btn" data-cg-balloon="mingde">${svg('balloon', 16)}<span>一键登篮升空</span></button>`
        }
      </div>

      <div class="cg-grid">
        ${BALLOON_SPOTS.map(s => {
          const visited = bs.visited.includes(s.id);
          return `
            <div class="cg-card">
              <div class="cg-card-top">
                <span class="cg-pill${visited ? ' blue' : ''}">${visited ? '已升空打卡' : '开放登篮'}</span>
                <div class="cg-swatch-row">
                  ${s.palette.map(col => `<span class="cg-swatch" style="background:${col};"></span>`).join('')}
                </div>
              </div>
              <h4>${esc(s.name)}</h4>
              <p class="cg-card-desc">${esc(s.subtitle)}</p>
              <div class="cg-card-meta">
                <span>${esc(s.landmark)}</span>
                <button type="button" class="cg-btn sm" data-cg-balloon="${esc(s.id)}">立即登篮</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else {
    const rankOrder = { S: 4, A: 3, B: 2, C: 1 };
    let bestRank = '--';
    let bestOrd = 0;
    for (const tr of RHYTHM_TRACKS) {
      const rec = rs.tracks[tr.id];
      if (rec && (rankOrder[rec.rank] || 0) > bestOrd) {
        bestOrd = rankOrder[rec.rank];
        bestRank = rec.rank;
      }
    }
    bodyHtml = `
      <div class="cg-kpi-row">
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">最高演奏评级</span>
          <span class="cg-kpi-val accent">${bestRank}</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">已解锁曲目</span>
          <span class="cg-kpi-val">${RHYTHM_TRACKS.length} 首</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">累计打 Call 场次</span>
          <span class="cg-kpi-val">${rs.totalPlays} 场</span>
        </div>
        <div class="cg-kpi">
          <span class="cg-kpi-lbl">累计派对赏金</span>
          <span class="cg-kpi-val accent">+${rs.totalCoins} 渔币</span>
        </div>
      </div>

      <div class="cg-hero">
        <div class="cg-hero-copy">
          <h3>大丰街头音乐节拍打 Call 派对</h3>
          <p>60fps 丝滑 4 轨下落音符（键盘 D / F / J / K 或直接点击打 Call 键），内置 WebAudio 怀旧电音伴奏、FEVER x2 能量槽、3D 广场律动光环与 S / A / B 评级勋章！</p>
        </div>
        <button type="button" class="cg-btn" data-cg-launch="rhythm">
          ${svg('music', 16)}<span>开启打 Call 舞台</span>
        </button>
      </div>

      <div class="cg-grid">
        ${RHYTHM_TRACKS.map(tr => {
          const rec = rs.tracks[tr.id];
          return `
            <div class="cg-card">
              <div class="cg-card-top">
                <span class="cg-pill blue">${tr.bpm} BPM · ${esc(tr.difficulty)}</span>
                <span class="cg-pill">${rec ? `最佳 ${rec.rank} 级` : '未挑战'}</span>
              </div>
              <h4>${esc(tr.name)}</h4>
              <p class="cg-card-desc">${esc(tr.subtitle)}${rec ? `<br>最高得分 ${rec.bestScore} · 最大连击 ${rec.bestCombo} · 准度 ${rec.bestAccuracy}%` : ''}</p>
              <div class="cg-card-meta">
                <span>赏金 +${tr.baseReward} ~ ${tr.maxReward} 渔币</span>
                <button type="button" class="cg-btn sm" data-cg-rtrack="${esc(tr.id)}">开始演奏</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  hubOverlayEl.innerHTML = `
    <div class="cg-sheet" role="dialog" aria-modal="true" aria-label="大丰狂欢中心">
      <div class="cg-header">
        <div class="cg-title-wrap">
          <span class="cg-eyebrow">DAFENG ARCADE &amp; WORLD ACTIVITIES</span>
          <h2 class="cg-title">大丰狂欢中心</h2>
          <p class="cg-subtitle">全城极限送单 · 百米热气球云端观光 · 街头节拍打 Call 派对</p>
        </div>
        <button type="button" class="cg-close" data-cg-close aria-label="关闭">${svg('close', 18)}</button>
      </div>

      <div class="cg-tabs" role="tablist">
        <button type="button" class="cg-tab${tab === 'delivery' ? ' active' : ''}" data-cg-tab="delivery">
          ${svg('scooter', 15)}<span>疯狂外卖</span>
        </button>
        <button type="button" class="cg-tab${tab === 'balloon' ? ' active' : ''}" data-cg-tab="balloon">
          ${svg('balloon', 15)}<span>热气球观光</span>
        </button>
        <button type="button" class="cg-tab${tab === 'rhythm' ? ' active' : ''}" data-cg-tab="rhythm">
          ${svg('music', 15)}<span>节奏派对</span>
        </button>
      </div>

      <div class="cg-body">${bodyHtml}</div>
    </div>
  `;

  hubOverlayEl.querySelector('[data-cg-close]')?.addEventListener('click', () => closeCrazyGigsHub());
  hubOverlayEl.querySelectorAll('[data-cg-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.hubTab = btn.getAttribute('data-cg-tab') || 'delivery';
      renderHubModal();
    });
  });

  hubOverlayEl.querySelector('[data-cg-launch="delivery"]')?.addEventListener('click', () => startCrazyDelivery());
  hubOverlayEl.querySelector('[data-cg-launch="land"]')?.addEventListener('click', () => {
    closeCrazyGigsHub();
    dismountBalloon();
  });
  hubOverlayEl.querySelector('[data-cg-launch="rhythm"]')?.addEventListener('click', () => openRhythmParty());

  hubOverlayEl.querySelectorAll('[data-cg-order]').forEach(btn => {
    btn.addEventListener('click', () => startCrazyDelivery(btn.getAttribute('data-cg-order')));
  });
  hubOverlayEl.querySelectorAll('[data-cg-balloon]').forEach(btn => {
    btn.addEventListener('click', () => boardHotAirBalloon(btn.getAttribute('data-cg-balloon')));
  });
  hubOverlayEl.querySelectorAll('[data-cg-rtrack]').forEach(btn => {
    btn.addEventListener('click', () => openRhythmParty(btn.getAttribute('data-cg-rtrack')));
  });
}

// =========================================================================
// PUBLIC EXPORTS
// =========================================================================
export function initCrazyGigs(options = {}) {
  Object.assign(deps, options);
  state.initialized = true;
  ensureDom();
  ensure3DWorld();
  return crazyGigsState();
}

export function openCrazyGigsHub(tab = 'delivery') {
  ensureDom();
  ensure3DWorld();
  if (state.rhythm.open) closeRhythmParty(true);
  if (state.delivery.summaryOpen) closeDeliverySummary(true);
  if (tab === 'delivery' || tab === 'balloon' || tab === 'rhythm') {
    state.hubTab = tab;
  }
  state.hubOpen = true;
  deps.onOpen?.();
  renderHubModal();
  hubOverlayEl.hidden = false;
  deps.dirty?.();
}

export function closeCrazyGigsHub(silent = false) {
  if (!state.hubOpen) return;
  state.hubOpen = false;
  if (hubOverlayEl) hubOverlayEl.hidden = true;
  if (!silent) deps.onClose?.();
  deps.dirty?.();
}

export function crazyGigsModalOpen() {
  return !!(state.hubOpen || state.rhythm.open || state.delivery.summaryOpen);
}

export function crazyGigsActive() {
  return !!(state.delivery.active || state.balloon.riding || state.rhythm.open);
}

export function crazyGigsFrame(dt, p, cam, drive, sim, keys) {
  if (!state.initialized) return;
  const safeDt = Math.min(0.085, Math.max(0.0001, dt || 0.016));
  const player = p || deps.p;
  const camera = cam || deps.cam;
  const vehicle = drive || deps.drive;
  const worldSim = sim || getSim();

  updateDeliveryFrame(safeDt, player, worldSim);
  updateBalloonsFrame(safeDt, player, camera, vehicle, worldSim, keys);
  updateRhythmStage3D(safeDt, player, worldSim);
}

export function handleCrazyGigsKey(e, down) {
  const code = e?.code || '';
  if (!code) return false;

  if (down) state.heldKeys.add(code);
  else state.heldKeys.delete(code);

  // 1. Rhythm Party Modal Controls
  if (state.rhythm.open) {
    if (down && code === 'Escape') {
      e.preventDefault?.();
      closeRhythmParty();
      return true;
    }
    const laneIdx = LANE_CODES.indexOf(code);
    if (laneIdx >= 0) {
      e.preventDefault?.();
      if (down && e.repeat) return true;
      triggerRhythmLane(laneIdx, down);
      return true;
    }
    if (down && code === 'Space' && !e.repeat) {
      e.preventDefault?.();
      if (!state.rhythm.playing) startRhythmSong();
      return true;
    }
    return false;
  }

  // 2. Hub or Delivery Summary Modal Escape
  if (state.hubOpen || state.delivery.summaryOpen) {
    if (down && code === 'Escape') {
      e.preventDefault?.();
      if (state.hubOpen) closeCrazyGigsHub();
      if (state.delivery.summaryOpen) closeDeliverySummary();
      return true;
    }
    return false;
  }

  // 3. Hot Air Balloon Flight Controls
  if (state.balloon.riding) {
    if (down && !e.repeat && code === 'KeyZ') {
      e.preventDefault?.();
      dismountBalloon();
      return true;
    }
    if (down && !e.repeat && code === 'KeyP') {
      e.preventDefault?.();
      triggerBalloonSelfie();
      return true;
    }
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'KeyC'].includes(code)) {
      e.preventDefault?.();
      return true;
    }
    return false;
  }

  // 4. Walk-up Balloon Boarding via E
  if (down && !e.repeat && code === 'KeyE' && state.balloon.nearSpot && !deps.drive?.mode) {
    e.preventDefault?.();
    boardHotAirBalloon(state.balloon.nearSpot.id);
    return true;
  }

  return false;
}

export function crazyGigsState() {
  return {
    hubOpen: state.hubOpen,
    hubTab: state.hubTab,
    modalOpen: crazyGigsModalOpen(),
    active: crazyGigsActive(),
    delivery: {
      active: state.delivery.active,
      order: state.delivery.order ? {
        id: state.delivery.order.id,
        dish: state.delivery.order.dish,
        destName: state.delivery.order.destName
      } : null,
      timeLeft: Math.round(state.delivery.timeLeft * 10) / 10,
      combo: state.delivery.combo,
      deliveredCount: state.delivery.deliveredCount,
      runCoins: state.delivery.runCoins,
      distMeters: Math.round(state.delivery.lastDist),
      records: { ...saveData.delivery }
    },
    balloon: {
      riding: state.balloon.riding,
      landing: state.balloon.landing,
      spotId: state.balloon.spot?.id || null,
      altitude: Math.round(state.balloon.altitude * 10) / 10,
      nearSpotId: state.balloon.nearSpot?.id || null,
      records: { ...saveData.balloon }
    },
    rhythm: {
      open: state.rhythm.open,
      playing: state.rhythm.playing,
      trackId: state.rhythm.track?.id || null,
      score: state.rhythm.score,
      combo: state.rhythm.combo,
      maxCombo: state.rhythm.maxCombo,
      fever: Math.round(state.rhythm.fever),
      records: { ...saveData.rhythm }
    }
  };
}
