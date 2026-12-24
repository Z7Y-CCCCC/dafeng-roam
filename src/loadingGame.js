// Pixel-Art "Angry Birds × 大丰" Interactive Loading Mini-Game
// Pure 1-Bit / Monochrome Black & White Editorial Pixel Art (Chrome Dino / Playdate style)
// 320×168 crisp canvas, 6 cycling monochrome Dafeng landmark backdrops (7s Bayer-dither wipe),
// 3 Dafeng pixel birds, 4 destructible Dafeng landmark stages,
// test-safe loading lifecycle & standalone modal mode.

const CANVAS_W = 320;
const CANVAS_H = 168;
const GROUND_Y = 144;
const WATER_Y = 152;
const SLING_X = 52;
const SLING_Y = 112;
const MAX_PULL = 30;
const LAUNCH_MULT = 7.15;
const GRAVITY = 282;
const BEST_KEY = 'dafeng_pixel_sling_best_v1';

const BG_CYCLE_INTERVAL = 7.0;
const BG_TRANS_DURATION = 0.85;

// Strictly Pure Monochrome Black & White Palette (ZERO chromatic colors)
const PAL = {
  white: '#ffffff',
  paper: '#f6f6f6',
  paperMid: '#efefef',
  paperLow: '#e6e6e6',
  g1: '#d8d8d8', // lightest haze / cloud shadow / distant silhouette
  g2: '#c8c8c8', // landmark far silhouette
  g3: '#a8a8a8', // landmark mid facade / wood base / glass tint
  g4: '#888888', // landmark fine detail / stone shade
  g5: '#6e6e6e', // mid-dark shade / dithered accents
  g6: '#383838', // deep charcoal / brick body / dark accents
  ink: '#141414', // pure ink black (foreground outlines, slingshot, active silhouettes)
  black: '#0a0a0a'
};

// 6 Iconic Dafeng Architectural Landmarks for the Background Carousel
const LANDMARKS = [
  { id: 'fz', name: '江苏省大丰高级中学' },
  { id: 'huahai', name: '荷兰花海 · 郁金香风车' },
  { id: 'ermaoyou', name: '二卯酉河 · 人民桥与白栏河岸' },
  { id: 'port', name: '大丰港 · 集装箱岸桥与灯塔' },
  { id: 'milu', name: '中华麋鹿园 · 巨型鹿角牌楼与望鹿楼' },
  { id: 'riyuehu', name: '日月湖 · 斜拉桥与湖心亭' }
];

// 4×4 Bayer ordered-dither threshold matrix (0..15)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const MATERIALS = {
  glass: { hp: 22, mass: 0.7, score: 60, bounce: 0.25 },
  wood: { hp: 42, mass: 1.0, score: 90, bounce: 0.22 },
  brick: { hp: 66, mass: 1.45, score: 120, bounce: 0.16 },
  stone: { hp: 82, mass: 1.75, score: 130, bounce: 0.14 },
  container: { hp: 56, mass: 1.35, score: 110, bounce: 0.18 }
};

const BIRD_DEFS = {
  milu: {
    id: 'milu',
    name: '麋鹿团子',
    tag: '重击破砖',
    hint: '重型稳击 · 空中点按沉坠',
    radius: 5.2,
    mass: 1.55,
    brickMult: 1.75,
    woodMult: 1.2,
    glassMult: 1.15
  },
  crane: {
    id: 'crane',
    name: '湿地丹顶鹤',
    tag: '空中冲刺',
    hint: '飞行中点击屏幕极速冲刺',
    radius: 4.8,
    mass: 1.05,
    brickMult: 1.05,
    woodMult: 1.35,
    glassMult: 1.3
  },
  sparrow: {
    id: 'sparrow',
    name: '花海小雀',
    tag: '空中三分',
    hint: '飞行中点击屏幕分裂三只',
    radius: 4.1,
    mass: 0.85,
    brickMult: 0.85,
    woodMult: 1.1,
    glassMult: 1.85
  }
};

// 3×5 crisp bitmap glyphs for pixel score popups & banners
const GLYPHS = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '!': ['010', '010', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
  '/': ['001', '001', '010', '100', '100'],
  'A': ['010', '101', '111', '101', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'C': ['111', '100', '100', '100', '111'],
  'D': ['110', '101', '101', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'F': ['111', '100', '110', '100', '100'],
  'G': ['111', '100', '101', '101', '111'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['111', '010', '010', '010', '111'],
  'K': ['101', '101', '110', '101', '101'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['101', '111', '111', '101', '101'],
  'N': ['111', '101', '101', '101', '101'],
  'O': ['111', '101', '101', '101', '111'],
  'P': ['111', '101', '111', '100', '100'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['111', '100', '111', '001', '111'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'W': ['101', '101', '111', '111', '101'],
  'X': ['101', '101', '010', '101', '101'],
  'Y': ['101', '101', '010', '010', '010'],
  ' ': ['00', '00', '00', '00', '00']
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawPixelText(ctx, text, cx, y, color, shadowColor = PAL.white) {
  const str = String(text).toUpperCase();
  let totalW = 0;
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] || GLYPHS[' '];
    totalW += g[0].length + 1;
  }
  totalW = Math.max(0, totalW - 1);
  let ox = Math.round(cx - totalW * 0.5);
  const oy = Math.round(y);
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] || GLYPHS[' '];
    for (let r = 0; r < g.length; r++) {
      const row = g[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          if (shadowColor) {
            ctx.fillStyle = shadowColor;
            ctx.fillRect(ox + c + 1, oy + r + 1, 1, 1);
          }
          ctx.fillStyle = color;
          ctx.fillRect(ox + c, oy + r, 1, 1);
        }
      }
    }
    ox += g[0].length + 1;
  }
}

// Create a 2x2 or 4x4 monochrome Bayer pixel-dither CanvasPattern
function createBayerPattern(ctx, color, level, size = 4) {
  if (typeof document === 'undefined') return color;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return color;
  tctx.fillStyle = color;
  if (size === 2) {
    // 2x2 checkerboard / sparse stipple (level 1..3)
    const m2 = [
      [0, 2],
      [3, 1]
    ];
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        if (m2[y][x] < level) tctx.fillRect(x, y, 1, 1);
      }
    }
  } else {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (BAYER_4X4[y][x] < level) tctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return ctx.createPattern(tile, 'repeat') || color;
}

// 4 Handcrafted Destructible Dafeng Stages (all stacked cleanly onto GROUND_Y = 144)
const STAGES = [
  {
    name: '丰中红墙门楼',
    short: '丰中门楼',
    targetName: '校徽',
    birds: ['milu', 'crane', 'sparrow', 'milu', 'crane'],
    build() {
      return {
        blocks: [
          { x: 186, y: 112, w: 12, h: 32, mat: 'brick' },
          { x: 214, y: 112, w: 10, h: 32, mat: 'brick' },
          { x: 248, y: 112, w: 10, h: 32, mat: 'brick' },
          { x: 274, y: 112, w: 12, h: 32, mat: 'brick' },
          { x: 184, y: 106, w: 42, h: 6, mat: 'wood' },
          { x: 246, y: 106, w: 42, h: 6, mat: 'wood' },
          { x: 214, y: 100, w: 44, h: 6, mat: 'brick' },
          { x: 218, y: 78, w: 8, h: 22, mat: 'brick' },
          { x: 246, y: 78, w: 8, h: 22, mat: 'brick' },
          { x: 210, y: 72, w: 52, h: 6, mat: 'wood' },
          { x: 222, y: 66, w: 28, h: 6, mat: 'stone' }
        ],
        targets: [
          { x: 231, y: 134, kind: 'emblem' },
          { x: 231, y: 90, kind: 'emblem' },
          { x: 261, y: 134, kind: 'emblem' }
        ]
      };
    }
  },
  {
    name: '荷兰花海风车',
    short: '荷兰花海',
    targetName: '郁金香',
    birds: ['sparrow', 'crane', 'milu', 'sparrow', 'crane'],
    build() {
      return {
        blocks: [
          { x: 186, y: 122, w: 6, h: 22, mat: 'glass' },
          { x: 216, y: 122, w: 6, h: 22, mat: 'glass' },
          { x: 184, y: 116, w: 40, h: 6, mat: 'wood' },
          { x: 236, y: 116, w: 10, h: 28, mat: 'stone' },
          { x: 274, y: 116, w: 10, h: 28, mat: 'stone' },
          { x: 234, y: 110, w: 52, h: 6, mat: 'wood' },
          { x: 242, y: 86, w: 8, h: 24, mat: 'brick' },
          { x: 270, y: 86, w: 8, h: 24, mat: 'brick' },
          { x: 256, y: 92, w: 8, h: 18, mat: 'glass' },
          { x: 240, y: 80, w: 40, h: 6, mat: 'wood' },
          { x: 248, y: 68, w: 24, h: 12, mat: 'wood' }
        ],
        targets: [
          { x: 199, y: 134, kind: 'tulip', tint: PAL.g6 },
          { x: 199, y: 106, kind: 'tulip', tint: PAL.g4 },
          { x: 255, y: 134, kind: 'tulip', tint: PAL.g5 }
        ]
      };
    }
  },
  {
    name: '二卯酉河白栏桥',
    short: '白栏桥',
    targetName: '河灯',
    birds: ['crane', 'sparrow', 'milu', 'crane', 'sparrow'],
    build() {
      return {
        blocks: [
          { x: 184, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 232, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 280, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 180, y: 112, w: 58, h: 6, mat: 'stone' },
          { x: 238, y: 112, w: 58, h: 6, mat: 'stone' },
          { x: 186, y: 100, w: 6, h: 12, mat: 'glass' },
          { x: 284, y: 100, w: 6, h: 12, mat: 'glass' },
          { x: 214, y: 86, w: 8, h: 26, mat: 'wood' },
          { x: 254, y: 86, w: 8, h: 26, mat: 'wood' },
          { x: 206, y: 80, w: 64, h: 6, mat: 'wood' },
          { x: 224, y: 74, w: 28, h: 6, mat: 'brick' }
        ],
        targets: [
          { x: 209, y: 134, kind: 'lantern' },
          { x: 257, y: 134, kind: 'lantern' },
          { x: 233, y: 102, kind: 'lantern' }
        ]
      };
    }
  },
  {
    name: '大丰港集装箱堆场',
    short: '大丰港',
    targetName: '灯塔信标',
    birds: ['milu', 'sparrow', 'crane', 'milu', 'sparrow'],
    build() {
      return {
        blocks: [
          { x: 182, y: 126, w: 32, h: 18, mat: 'container', tint: 'dark' },
          { x: 220, y: 126, w: 32, h: 18, mat: 'container', tint: 'mid' },
          { x: 260, y: 126, w: 32, h: 18, mat: 'container', tint: 'light' },
          { x: 188, y: 108, w: 30, h: 18, mat: 'container', tint: 'light' },
          { x: 258, y: 108, w: 30, h: 18, mat: 'container', tint: 'dark' },
          { x: 214, y: 102, w: 50, h: 6, mat: 'wood' },
          { x: 224, y: 82, w: 6, h: 20, mat: 'glass' },
          { x: 248, y: 82, w: 6, h: 20, mat: 'glass' },
          { x: 220, y: 76, w: 38, h: 6, mat: 'stone' }
        ],
        targets: [
          { x: 198, y: 98, kind: 'beacon' },
          { x: 234, y: 92, kind: 'beacon' },
          { x: 268, y: 98, kind: 'beacon' }
        ]
      };
    }
  }
];

// Gentle, safe 8-bit chiptune Web Audio synthesizer (muted until user interacts)
class PixelAudio {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = true; // Strictly muted by default until user interacts
    this.userExplicitMute = false;
  }

  unlock(forceEnable = false) {
    try {
      if (forceEnable) this.userExplicitMute = false;
      if (!this.userExplicitMute) this.muted = false;
      this.unlocked = true;
      if (!this.muted) this._ensureCtx();
    } catch {
      // Never throw on restricted audio devices
    }
  }

  toggleMute() {
    try {
      if (this.muted) {
        this.userExplicitMute = false;
        this.muted = false;
        this.unlocked = true;
        this._ensureCtx();
        this.play('ui');
      } else {
        this.userExplicitMute = true;
        this.muted = true;
      }
    } catch {
      // Ignore
    }
    return !this.muted;
  }

  isOn() {
    return this.unlocked && !this.muted;
  }

  _ensureCtx() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return null;
    this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  _tone(freq0, freq1, dur, type = 'square', gainPeak = 0.045, delay = 0) {
    if (!this.isOn()) return;
    try {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq0, t0);
      if (freq1 !== freq0) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq1), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.015);
    } catch {
      // Never error
    }
  }

  play(kind) {
    if (!this.isOn()) return;
    switch (kind) {
      case 'ui':
        this._tone(520, 660, 0.06, 'square', 0.032);
        break;
      case 'pull':
        this._tone(185, 225, 0.045, 'triangle', 0.035);
        break;
      case 'launch':
        this._tone(190, 490, 0.12, 'triangle', 0.052);
        this._tone(310, 620, 0.08, 'square', 0.025, 0.02);
        break;
      case 'dash':
        this._tone(520, 980, 0.13, 'square', 0.038);
        this._tone(740, 1240, 0.09, 'triangle', 0.03, 0.03);
        break;
      case 'split':
        this._tone(460, 690, 0.06, 'square', 0.032, 0);
        this._tone(580, 860, 0.06, 'square', 0.03, 0.045);
        this._tone(720, 1020, 0.07, 'square', 0.028, 0.09);
        break;
      case 'slam':
        this._tone(210, 74, 0.14, 'triangle', 0.06);
        break;
      case 'wood':
        this._tone(220, 110, 0.075, 'triangle', 0.048);
        break;
      case 'brick':
        this._tone(145, 68, 0.09, 'square', 0.04);
        break;
      case 'glass':
        this._tone(960, 1480, 0.065, 'square', 0.026);
        this._tone(1280, 820, 0.06, 'triangle', 0.024, 0.025);
        break;
      case 'target':
        this._tone(440, 660, 0.08, 'square', 0.038, 0);
        this._tone(660, 880, 0.1, 'triangle', 0.042, 0.055);
        break;
      case 'clear':
        this._tone(392, 392, 0.08, 'square', 0.034, 0);
        this._tone(494, 494, 0.08, 'square', 0.034, 0.08);
        this._tone(587, 587, 0.09, 'square', 0.034, 0.16);
        this._tone(784, 784, 0.18, 'triangle', 0.045, 0.24);
        break;
      default:
        break;
    }
  }

  dispose() {
    try {
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.close().catch(() => {});
      }
    } catch {
      // Ignore
    }
    this.ctx = null;
  }
}

function loadBestScore() {
  try {
    const v = Number(localStorage.getItem(BEST_KEY) || 0);
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    const prev = loadBestScore();
    if (score > prev) localStorage.setItem(BEST_KEY, String(Math.floor(score)));
  } catch {
    // Ignore storage failures in private/sandbox mode
  }
}

// Core reusable Pure-Monochrome Pixel Slingshot Engine (powers both #loading widget and standalone modal)
class PixelSlingshotGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;

    this.callbacks = callbacks;
    this.audio = new PixelAudio();

    this.rafId = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.disposed = false;

    this.stageIndex = 0;
    this.score = 0;
    this.bestScore = loadBestScore();
    this.combo = 0;

    // Cycling Dafeng Landmark Carousel state (auto-cycles every 7s with Bayer dither wipe)
    this.bgIndex = 0;
    this.bgPrevIndex = 0;
    this.bgTimer = 0;
    this.bgTransProgress = 1;

    // Cached offscreen buffers & Bayer dithering patterns for crisp 1-bit rendering
    this._initPixelBuffers();

    this.blocks = [];
    this.targets = [];
    this.queue = [];
    this.activeBirds = [];
    this.particles = [];
    this.popups = [];
    this.trails = [];

    this.loadedBird = null;
    this.dragging = false;
    this.dragX = SLING_X;
    this.dragY = SLING_Y;
    this.activePointerId = null;

    this.flightTimer = 0;
    this.settleTimer = 0;
    this.stageBanner = '';
    this.stageBannerTimer = 0;
    this.stageState = 'playing'; // 'playing' | 'cleared' | 'retry'
    this.stageEndTimer = 0;
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.interacted = false;
    this.lastPointerAt = 0;

    this.clouds = [
      { x: 32, y: 19, w: 30, speed: 2.1 },
      { x: 126, y: 12, w: 38, speed: 1.5 },
      { x: 218, y: 21, w: 28, speed: 2.4 },
      { x: 286, y: 14, w: 34, speed: 1.8 }
    ];

    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._loop = this._loop.bind(this);

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);

    this.loadStage(0, false);
    this.start();
  }

  _initPixelBuffers() {
    this._bayerMaskPatterns = [];
    this._glassDither = null;
    this._skyDither = null;
    this._groundDither = null;
    this._beamDither = null;
    this._bgCurrCanvas = null;
    this._bgCurrCtx = null;
    this._bgMaskCanvas = null;
    this._bgMaskCtx = null;
    this._staticBgCache = new Array(LANDMARKS.length).fill(null);

    if (typeof document === 'undefined' || !this.ctx) return;

    const cCurr = document.createElement('canvas');
    cCurr.width = CANVAS_W;
    cCurr.height = GROUND_Y;
    const ctxCurr = cCurr.getContext('2d');
    if (ctxCurr) {
      ctxCurr.imageSmoothingEnabled = false;
      this._bgCurrCanvas = cCurr;
      this._bgCurrCtx = ctxCurr;
    }

    const cMask = document.createElement('canvas');
    cMask.width = CANVAS_W;
    cMask.height = GROUND_Y;
    const ctxMask = cMask.getContext('2d');
    if (ctxMask) {
      ctxMask.imageSmoothingEnabled = false;
      this._bgMaskCanvas = cMask;
      this._bgMaskCtx = ctxMask;
      for (let lvl = 0; lvl < 16; lvl++) {
        this._bayerMaskPatterns.push(createBayerPattern(ctxMask, '#000000', lvl + 1, 4));
      }
    }

    // Crisp monochrome 2x2 Bayer textures for glass, sky mist, ground stipple & lighthouse beam
    this._glassDither = createBayerPattern(this.ctx, PAL.g2, 2, 2);
    this._skyDither = createBayerPattern(this.ctx, PAL.paperLow, 1, 2);
    this._groundDither = createBayerPattern(this.ctx, PAL.g5, 1, 2);
    this._beamDither = createBayerPattern(this.ctx, PAL.g2, 2, 2);
  }

  start() {
    if (this.disposed || this.rafId) return;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    if (this._staticBgCache) this._staticBgCache.fill(null);
    this.audio.dispose();
  }

  markInteracted() {
    if (!this.interacted) {
      this.interacted = true;
      this.audio.unlock(false);
      this.callbacks.onInteract?.();
      this._emitHud();
    } else if (!this.audio.unlocked) {
      this.audio.unlock(false);
    }
  }

  toggleAudio() {
    const on = this.audio.toggleMute();
    this._emitHud();
    return on;
  }

  nextLandmark(fromUser = false) {
    if (fromUser) {
      this.markInteracted();
      this.audio.play('ui');
    }
    this.bgPrevIndex = this.bgIndex;
    this.bgIndex = (this.bgIndex + 1) % LANDMARKS.length;
    this.bgTimer = 0;
    this.bgTransProgress = 0;
    this._emitHud();
  }

  loadStage(idx, resetScore = false) {
    this.stageIndex = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    if (resetScore) this.score = 0;

    const spec = STAGES[this.stageIndex];
    const data = spec.build();

    this.blocks = data.blocks.map((b) => {
      const mat = MATERIALS[b.mat] || MATERIALS.wood;
      return {
        x: b.x,
        y: b.y,
        w: b.w,
        h: b.h,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        mat: b.mat,
        tint: b.tint || null,
        hp: mat.hp,
        maxHp: mat.hp,
        mass: mat.mass,
        bounce: mat.bounce,
        score: mat.score,
        awake: false,
        hitFlash: 0,
        dead: false
      };
    });

    this.targets = data.targets.map((t, i) => ({
      x: t.x,
      y: t.y,
      w: 10,
      h: 10,
      vx: 0,
      vy: 0,
      kind: t.kind,
      tint: t.tint || PAL.g6,
      hp: 24,
      maxHp: 24,
      awake: false,
      hitFlash: 0,
      dead: false,
      phase: i * 1.7
    }));

    this.queue = spec.birds.slice();
    this.activeBirds = [];
    this.particles = [];
    this.popups = [];
    this.trails = [];
    this.dragging = false;
    this.activePointerId = null;
    this.flightTimer = 0;
    this.settleTimer = 0;
    this.stageState = 'playing';
    this.stageEndTimer = 0;
    this.combo = 0;
    this.stageBanner = `STAGE ${this.stageIndex + 1}`;
    this.stageBannerTimer = 1.6;

    this._loadNextBird();
    this._emitHud();
  }

  resetStage() {
    this.markInteracted();
    this.audio.play('ui');
    this.loadStage(this.stageIndex, false);
  }

  selectStage(idx) {
    this.markInteracted();
    this.audio.play('ui');
    this.loadStage(idx, false);
  }

  _loadNextBird() {
    if (this.queue.length > 0) {
      const id = this.queue.shift();
      this.loadedBird = {
        type: id,
        def: BIRD_DEFS[id] || BIRD_DEFS.milu,
        x: SLING_X,
        y: SLING_Y
      };
      this.dragX = SLING_X;
      this.dragY = SLING_Y;
    } else {
      this.loadedBird = null;
    }
    this._emitHud();
  }

  _emitHud() {
    const spec = STAGES[this.stageIndex];
    const lm = LANDMARKS[this.bgIndex] || LANDMARKS[0];
    const currentBird = this.loadedBird
      ? this.loadedBird.def
      : this.activeBirds[0]
        ? this.activeBirds[0].def
        : null;
    this.callbacks.onHud?.({
      stageIndex: this.stageIndex,
      stageCount: STAGES.length,
      stageName: spec.name,
      stageShort: spec.short,
      landmarkIndex: this.bgIndex,
      landmarkCount: LANDMARKS.length,
      landmarkName: lm.name,
      score: this.score,
      bestScore: this.bestScore,
      bird: currentBird,
      remainingBirds: this.queue.length + (this.loadedBird ? 1 : 0),
      remainingTargets: this.targets.filter((t) => !t.dead).length,
      soundOn: this.audio.isOn(),
      interacted: this.interacted,
      stageState: this.stageState
    });
  }

  _canvasPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / Math.max(1, rect.width);
    const scaleY = CANVAS_H / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  _onPointerDown(e) {
    if (this.disposed) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const pt = this._canvasPoint(e);
    this.markInteracted();
    this.lastPointerAt = performance.now();

    // If a bird is currently flying and can use its mid-air skill, trigger it!
    if (this.activeBirds.length > 0 && !this.dragging) {
      if (this._triggerActiveAbility()) return;
    }

    // Grab the slingshot bird (generous grab zone on left half when ready)
    if (this.loadedBird && this.stageState === 'playing') {
      const dx = pt.x - SLING_X;
      const dy = pt.y - SLING_Y;
      if (dx * dx + dy * dy <= 44 * 44 || pt.x < 118) {
        this.dragging = true;
        this.activePointerId = e.pointerId;
        this._updateDrag(pt.x, pt.y);
        this.audio.play('pull');
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic event
        }
      }
    }
  }

  _onPointerMove(e) {
    if (!this.dragging || this.disposed) return;
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    this.lastPointerAt = performance.now();
    const pt = this._canvasPoint(e);
    this._updateDrag(pt.x, pt.y);
  }

  _onPointerUp(e) {
    if (!this.dragging || this.disposed) return;
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    this.lastPointerAt = performance.now();
    this.dragging = false;
    this.activePointerId = null;

    const dx = SLING_X - this.dragX;
    const dy = SLING_Y - this.dragY;
    const dist = Math.hypot(dx, dy);

    if (dist < 4.5 || !this.loadedBird) {
      this.dragX = SLING_X;
      this.dragY = SLING_Y;
      return;
    }

    this._launchBird(dx * LAUNCH_MULT, dy * LAUNCH_MULT);
  }

  _onKeyDown(e) {
    if (this.disposed || !this.interacted) return;
    if (e.code === 'Space' && this.activeBirds.length > 0) {
      if (this._triggerActiveAbility()) e.preventDefault();
    }
  }

  _updateDrag(px, py) {
    let dx = px - SLING_X;
    let dy = py - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    // Keep bird above ground while aiming
    const ny = Math.min(GROUND_Y - 7, SLING_Y + dy);
    this.dragX = clamp(SLING_X + dx, 14, SLING_X + 18);
    this.dragY = clamp(ny, 44, GROUND_Y - 7);
  }

  _launchBird(vx, vy) {
    const loaded = this.loadedBird;
    if (!loaded) return;
    this.loadedBird = null;
    this.combo = 0;
    this.flightTimer = 0;
    this.settleTimer = 0;
    this.trails = [];

    this.activeBirds.push({
      type: loaded.type,
      def: loaded.def,
      x: this.dragX,
      y: this.dragY,
      vx,
      vy,
      r: loaded.def.radius,
      mass: loaded.def.mass,
      abilityUsed: false,
      mini: false,
      hitCount: 0,
      alive: true,
      trailAccum: 0,
      dashFlash: 0
    });

    this.dragX = SLING_X;
    this.dragY = SLING_Y;
    this.audio.play('launch');
    this._spawnDust(SLING_X, SLING_Y, PAL.g5, 6, 42);
    this._emitHud();
  }

  _triggerActiveAbility() {
    const primary = this.activeBirds.find((b) => b.alive && !b.abilityUsed && !b.mini && b.hitCount === 0);
    if (!primary) return false;
    primary.abilityUsed = true;

    if (primary.type === 'crane') {
      const speed = Math.hypot(primary.vx, primary.vy);
      const nx = speed > 10 ? primary.vx / speed : 1;
      const ny = speed > 10 ? primary.vy / speed : 0;
      const boost = Math.max(245, speed * 1.9);
      primary.vx = Math.max(155, nx * boost);
      primary.vy = clamp(ny * boost - 14, -75, 130);
      primary.dashFlash = 0.35;
      this.audio.play('dash');
      this._spawnPopup('DASH!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.g6, 10, 85);
      this._addShake(1.6, 0.14);
      return true;
    }

    if (primary.type === 'sparrow') {
      const speed = Math.hypot(primary.vx, primary.vy);
      const baseAngle = Math.atan2(primary.vy, primary.vx);
      const spread = 0.23; // ~13 deg
      const offsets = [-spread, spread];
      for (const ang of offsets) {
        const a = baseAngle + ang;
        this.activeBirds.push({
          type: 'sparrow',
          def: primary.def,
          x: primary.x,
          y: primary.y,
          vx: Math.cos(a) * speed * 1.04,
          vy: Math.sin(a) * speed * 1.04,
          r: 3.3,
          mass: 0.7,
          abilityUsed: true,
          mini: true,
          hitCount: 0,
          alive: true,
          trailAccum: 0,
          dashFlash: 0.22
        });
      }
      primary.r = 3.5;
      primary.dashFlash = 0.22;
      this.audio.play('split');
      this._spawnPopup('SPLIT!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.g5, 10, 70);
      return true;
    }

    if (primary.type === 'milu') {
      primary.vx *= 0.88;
      primary.vy = Math.max(primary.vy + 115, 145);
      primary.mass = 2.05;
      primary.dashFlash = 0.28;
      this.audio.play('slam');
      this._spawnPopup('SLAM!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.ink, 8, 65);
      return true;
    }

    return false;
  }

  _addScore(pts, x, y, color = PAL.ink) {
    this.score += pts;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }
    this._spawnPopup(`+${pts}`, x, y, color);
    this._emitHud();
  }

  _spawnPopup(text, x, y, color = PAL.ink) {
    this.popups.push({
      text,
      x: clamp(x, 22, CANVAS_W - 22),
      y: clamp(y, 16, GROUND_Y - 6),
      vy: -20,
      life: 0.95,
      maxLife: 0.95,
      color
    });
  }

  _spawnDust(x, y, color, count = 8, speed = 65, size = 2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 24,
        size: Math.random() < 0.45 ? size : Math.max(1, size - 1),
        color,
        life: 0.38 + Math.random() * 0.34,
        maxLife: 0.72,
        gravity: 190
      });
    }
  }

  _addShake(mag, dur) {
    if (mag >= this.shakeMag || this.shakeTimer <= 0) {
      this.shakeMag = Math.min(2.5, mag);
      this.shakeTimer = Math.max(this.shakeTimer, dur);
    }
  }

  _loop(now) {
    if (this.disposed) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = clamp(rawDt, 0.001, 0.045);

    this._update(dt);
    this._render();

    this.rafId = requestAnimationFrame(this._loop);
  }

  _update(dt) {
    this.elapsed += dt;
    if (this.stageBannerTimer > 0) this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Advance background Dafeng landmark carousel every 7 seconds
    if (this.bgTransProgress < 1) {
      this.bgTransProgress = Math.min(1, this.bgTransProgress + dt / BG_TRANS_DURATION);
    }
    this.bgTimer += dt;
    if (this.bgTimer >= BG_CYCLE_INTERVAL) {
      this.nextLandmark(false);
    }

    // Drift monochrome pixel clouds
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > CANVAS_W + 24) c.x = -c.w - 14;
    }

    // Sub-step physics for crisp non-tunneling collisions
    const substeps = 2;
    const sdt = dt / substeps;
    for (let s = 0; s < substeps; s++) {
      this._stepBirds(sdt);
      this._stepBlocksAndTargets(sdt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > GROUND_Y - 1) {
        p.y = GROUND_Y - 1;
        p.vy *= -0.35;
        p.vx *= 0.65;
      }
    }

    // Update floating score popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
    }

    // Update flight / round progression
    this._updateRoundState(dt);
  }

  _stepBirds(dt) {
    for (const b of this.activeBirds) {
      if (!b.alive) continue;
      if (b.dashFlash > 0) b.dashFlash = Math.max(0, b.dashFlash - dt);

      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Pixel breadcrumb trail while flying
      b.trailAccum += dt;
      if (b.trailAccum >= 0.045 && b.hitCount < 2) {
        b.trailAccum = 0;
        this.trails.push({
          x: b.x,
          y: b.y,
          r: b.dashFlash > 0 ? 2 : 1,
          color: b.dashFlash > 0 ? PAL.ink : PAL.g5
        });
        if (this.trails.length > 48) this.trails.shift();
      }

      // Ground bounce & rolling friction
      if (b.y + b.r > GROUND_Y) {
        b.y = GROUND_Y - b.r;
        if (Math.abs(b.vy) > 35) {
          b.vy = -b.vy * 0.42;
          b.vx *= 0.76;
          this._spawnDust(b.x, GROUND_Y, PAL.g5, 4, 38, 1);
        } else {
          b.vy = 0;
          b.vx *= 0.88;
        }
        b.hitCount++;
      }

      // Off-screen bounds
      if (b.x < -18 || b.x > CANVAS_W + 24) {
        b.alive = false;
        continue;
      }

      // Collide bird vs blocks
      for (const blk of this.blocks) {
        if (blk.dead) continue;
        const cx = clamp(b.x, blk.x, blk.x + blk.w);
        const cy = clamp(b.y, blk.y, blk.y + blk.h);
        const dx = b.x - cx;
        const dy = b.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < b.r * b.r) {
          const dist = Math.sqrt(d2) || 0.001;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = b.r - dist;
          b.x += nx * overlap * 0.7;
          b.y += ny * overlap * 0.7;

          const relSpeed = Math.hypot(b.vx - blk.vx, b.vy - blk.vy);
          const mult = blk.mat === 'brick' || blk.mat === 'stone'
            ? b.def.brickMult
            : blk.mat === 'glass'
              ? b.def.glassMult
              : b.def.woodMult;
          const dmg = relSpeed * 0.32 * b.mass * mult;

          // Wake surrounding structure so toppling cascades naturally
          this._wakeNearby(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, 42);
          blk.awake = true;

          // Transfer knockback impulse
          const imp = (relSpeed * 0.55 * b.mass) / (b.mass + blk.mass);
          blk.vx += (b.vx > 0 ? Math.max(25, b.vx * 0.48) : b.vx * 0.48) / blk.mass;
          blk.vy += (b.vy * 0.34 - 16) / blk.mass;
          blk.vrot += (b.vx >= 0 ? 1 : -1) * clamp(relSpeed * 0.015, 0.3, 3.2);

          if (dmg >= 4) this._damageBlock(blk, dmg, b.x, b.y);

          // Heavy milu pierces weakened blocks; lighter birds rebound
          if (blk.dead && b.mass >= 1.35) {
            b.vx *= 0.82;
            b.vy *= 0.82;
          } else {
            b.vx = (b.vx - nx * imp * 1.4) * 0.58;
            b.vy = (b.vy - ny * imp * 1.4) * 0.58;
          }
          b.hitCount++;
        }
      }

      // Collide bird vs targets
      for (const t of this.targets) {
        if (t.dead) continue;
        const tx = t.x + t.w * 0.5;
        const ty = t.y + t.h * 0.5;
        const dx = b.x - tx;
        const dy = b.y - ty;
        const minR = b.r + 5.2;
        if (dx * dx + dy * dy < minR * minR) {
          const speed = Math.hypot(b.vx, b.vy);
          t.awake = true;
          t.vx += b.vx * 0.52;
          t.vy += b.vy * 0.4 - 24;
          this._damageTarget(t, Math.max(26, speed * 0.45 * b.mass));
          b.vx *= 0.75;
          b.vy *= 0.75;
          b.hitCount++;
        }
      }
    }
  }

  _wakeNearby(cx, cy, radius) {
    const r2 = radius * radius;
    for (const blk of this.blocks) {
      if (blk.dead || blk.awake) continue;
      const bx = blk.x + blk.w * 0.5;
      const by = blk.y + blk.h * 0.5;
      if ((bx - cx) * (bx - cx) + (by - cy) * (by - cy) <= r2) blk.awake = true;
    }
    for (const t of this.targets) {
      if (t.dead || t.awake) continue;
      const tx = t.x + t.w * 0.5;
      const ty = t.y + t.h * 0.5;
      if ((tx - cx) * (tx - cx) + (ty - cy) * (ty - cy) <= r2) t.awake = true;
    }
  }

  _hasSupportBelow(item) {
    if (item.y + item.h >= GROUND_Y - 0.8) return true;
    for (const other of this.blocks) {
      if (other === item || other.dead) continue;
      const horizOverlap = Math.min(item.x + item.w, other.x + other.w) - Math.max(item.x, other.x);
      if (horizOverlap > 1.5) {
        const gap = other.y - (item.y + item.h);
        if (gap >= -2.5 && gap <= 2.2) return true;
      }
    }
    return false;
  }

  _stepBlocksAndTargets(dt) {
    // Check if any sleeping block or target lost support underneath
    for (const blk of this.blocks) {
      if (blk.dead) continue;
      if (blk.hitFlash > 0) blk.hitFlash = Math.max(0, blk.hitFlash - dt);
      if (!blk.awake && !this._hasSupportBelow(blk)) blk.awake = true;
    }
    for (const t of this.targets) {
      if (t.dead) continue;
      if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (!t.awake && !this._hasSupportBelow(t)) t.awake = true;
    }

    // Integrate dynamic blocks
    for (const blk of this.blocks) {
      if (blk.dead || !blk.awake) continue;
      blk.vy += GRAVITY * dt;
      blk.x += blk.vx * dt;
      blk.y += blk.vy * dt;
      blk.rot = clamp(blk.rot + blk.vrot * dt, -0.52, 0.52);
      blk.vrot *= 0.92;
      blk.vx *= 0.985;

      // Ground contact
      if (blk.y + blk.h > GROUND_Y) {
        const impact = blk.vy;
        blk.y = GROUND_Y - blk.h;
        blk.vy = Math.abs(impact) > 45 ? -impact * blk.bounce : 0;
        blk.vx *= 0.72;
        blk.rot *= 0.82;
        if (impact > 76) {
          this._damageBlock(blk, (impact - 56) * 0.42, blk.x + blk.w * 0.5, GROUND_Y);
        }
      }

      // Off right/left edge
      if (blk.x > CANVAS_W + 24 || blk.x + blk.w < -24) {
        blk.dead = true;
      }
    }

    // Block-vs-Block settling & toppling impulse transfer
    for (let i = 0; i < this.blocks.length; i++) {
      const a = this.blocks[i];
      if (a.dead) continue;
      for (let j = i + 1; j < this.blocks.length; j++) {
        const b = this.blocks[j];
        if (b.dead) continue;
        if (!a.awake && !b.awake) continue;

        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox <= 0 || oy <= 0) continue;

        const relVx = a.vx - b.vx;
        const relVy = a.vy - b.vy;
        const relSpeed = Math.hypot(relVx, relVy);

        if (oy < ox) {
          // Vertical separation (stacking / falling onto block)
          const aAbove = (a.y + a.h * 0.5) < (b.y + b.h * 0.5);
          const top = aAbove ? a : b;
          const bot = aAbove ? b : a;
          if (bot.awake) {
            top.y -= oy * 0.7;
            bot.y += oy * 0.3;
          } else {
            top.y -= oy;
          }
          if (top.vy > 0) {
            const impact = top.vy - bot.vy;
            if (impact > 62) {
              bot.awake = true;
              this._damageBlock(bot, (impact - 46) * 0.38 * top.mass, top.x + top.w * 0.5, bot.y);
              this._damageBlock(top, (impact - 52) * 0.25, top.x + top.w * 0.5, bot.y);
            }
            top.vy = Math.abs(impact) > 40 ? -impact * 0.16 : 0;
            top.vx *= 0.82;
          }
        } else {
          // Horizontal push / topple
          const aLeft = (a.x + a.w * 0.5) < (b.x + b.w * 0.5);
          const left = aLeft ? a : b;
          const right = aLeft ? b : a;
          left.x -= ox * 0.5;
          right.x += ox * 0.5;
          if (relSpeed > 22) {
            a.awake = true;
            b.awake = true;
            const avgVx = (a.vx * a.mass + b.vx * b.mass) / (a.mass + b.mass);
            a.vx = avgVx * 0.82;
            b.vx = avgVx * 0.82;
            if (relSpeed > 65) {
              this._damageBlock(a, (relSpeed - 48) * 0.32, right.x, a.y + a.h * 0.5);
              this._damageBlock(b, (relSpeed - 48) * 0.32, right.x, b.y + b.h * 0.5);
            }
          }
        }
      }
    }

    // Integrate targets & check crushing/falling impacts
    for (const t of this.targets) {
      if (t.dead || !t.awake) continue;
      t.vy += GRAVITY * dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vx *= 0.96;

      if (t.y + t.h > GROUND_Y) {
        const impact = t.vy;
        t.y = GROUND_Y - t.h;
        t.vy = Math.abs(impact) > 38 ? -impact * 0.3 : 0;
        t.vx *= 0.72;
        if (impact > 58) this._damageTarget(t, (impact - 34) * 0.85);
      }

      if (t.x > CANVAS_W + 18 || t.x + t.w < -18) {
        this._damageTarget(t, 999);
        continue;
      }

      // Dynamic blocks colliding with / crushing targets
      for (const blk of this.blocks) {
        if (blk.dead) continue;
        const ox = Math.min(t.x + t.w, blk.x + blk.w) - Math.max(t.x, blk.x);
        const oy = Math.min(t.y + t.h, blk.y + blk.h) - Math.max(t.y, blk.y);
        if (ox <= 0 || oy <= 0) continue;

        const relSpeed = Math.hypot(blk.vx - t.vx, blk.vy - t.vy);
        if (oy < ox) {
          if (t.y < blk.y) {
            t.y -= oy;
            if (t.vy > 0) t.vy = 0;
          } else {
            // Block falling on top of target!
            t.y += oy * 0.25;
            if (blk.vy > 28) {
              this._damageTarget(t, blk.vy * 0.65 * blk.mass);
            }
          }
        } else {
          if (t.x < blk.x) t.x -= ox * 0.7;
          else t.x += ox * 0.7;
          t.vx += blk.vx * 0.45;
        }
        if (relSpeed > 34) {
          this._damageTarget(t, relSpeed * 0.55 * blk.mass);
        }
      }
    }
  }

  _damageBlock(blk, dmg, hx, hy) {
    if (blk.dead || dmg <= 0) return;
    blk.hp -= dmg;
    blk.hitFlash = 0.1;

    const pColor = blk.mat === 'glass'
      ? PAL.g3
      : blk.mat === 'brick'
        ? PAL.g6
        : blk.mat === 'stone'
          ? PAL.g4
          : blk.mat === 'container'
            ? PAL.g6
            : PAL.g5;

    if (blk.hp <= 0) {
      blk.dead = true;
      this.combo++;
      const pts = blk.score + (this.combo > 2 ? 25 : 0);
      this._addScore(pts, blk.x + blk.w * 0.5, blk.y, PAL.ink);
      this._spawnDust(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, pColor, 10, 78, 2);
      this._spawnDust(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, PAL.ink, 4, 52, 1);
      this._addShake(blk.mat === 'brick' || blk.mat === 'stone' ? 1.8 : 1.1, 0.12);
      this.audio.play(blk.mat === 'glass' ? 'glass' : blk.mat === 'wood' ? 'wood' : 'brick');
    } else if (dmg > 9) {
      this._spawnDust(hx, hy, pColor, 4, 48, 1);
      this.audio.play(blk.mat === 'glass' ? 'glass' : blk.mat === 'wood' ? 'wood' : 'brick');
    }
  }

  _damageTarget(t, dmg) {
    if (t.dead || dmg <= 0) return;
    t.hp -= dmg;
    t.hitFlash = 0.14;
    if (t.hp <= 0) {
      t.dead = true;
      this.combo++;
      this._addScore(250, t.x + 5, t.y - 2, PAL.ink);
      this._spawnDust(t.x + 5, t.y + 5, PAL.ink, 10, 85, 2);
      this._spawnDust(t.x + 5, t.y + 5, PAL.g4, 6, 62, 1);
      this._addShake(2.0, 0.16);
      this.audio.play('target');
    }
  }

  _updateRoundState(dt) {
    const aliveTargets = this.targets.filter((t) => !t.dead).length;

    if (this.stageState === 'playing' && aliveTargets === 0) {
      this.stageState = 'cleared';
      this.stageEndTimer = 1.95;
      const unused = this.queue.length + (this.loadedBird ? 1 : 0);
      if (unused > 0) {
        this._addScore(unused * 200, SLING_X + 18, SLING_Y - 14, PAL.ink);
      }
      this.stageBanner = 'CLEAR!';
      this.stageBannerTimer = 1.95;
      this.audio.play('clear');
      this._emitHud();
      return;
    }

    if (this.stageState === 'cleared') {
      this.stageEndTimer -= dt;
      if (this.stageEndTimer <= 0) {
        this.loadStage(this.stageIndex + 1, false);
      }
      return;
    }

    if (this.stageState === 'retry') {
      this.stageEndTimer -= dt;
      if (this.stageEndTimer <= 0) {
        this.loadStage(this.stageIndex, false);
      }
      return;
    }

    // Check if active birds have finished their flight
    if (this.activeBirds.length > 0) {
      this.flightTimer += dt;
      let anyMoving = false;
      for (const b of this.activeBirds) {
        if (!b.alive) continue;
        if (Math.hypot(b.vx, b.vy) > 12 || b.y + b.r < GROUND_Y - 1.5) {
          anyMoving = true;
        }
      }
      let blocksMoving = false;
      for (const blk of this.blocks) {
        if (!blk.dead && blk.awake && Math.hypot(blk.vx, blk.vy) > 12) {
          blocksMoving = true;
          break;
        }
      }

      if ((!anyMoving && !blocksMoving) || this.flightTimer > 5.0) {
        this.settleTimer += dt;
      } else {
        this.settleTimer = 0;
      }

      if (this.settleTimer > 0.55 || this.flightTimer > 5.8) {
        this.activeBirds = [];
        this.flightTimer = 0;
        this.settleTimer = 0;
        if (this.queue.length > 0) {
          this._loadNextBird();
        } else if (aliveTargets > 0) {
          this.stageState = 'retry';
          this.stageEndTimer = 1.55;
          this.stageBanner = 'RETRY';
          this.stageBannerTimer = 1.55;
          this._emitHud();
        }
      }
    }
  }

  // ==================== PURE MONOCHROME PIXEL RENDERER (320×168) ====================
  _render() {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = Math.round((Math.random() - 0.5) * 2 * this.shakeMag);
      const sy = Math.round((Math.random() - 0.5) * 2 * this.shakeMag);
      ctx.translate(sx, sy);
    }

    this._drawBackdropCarousel(ctx);
    this._drawGroundAndWater(ctx);
    this._drawQueuedBirds(ctx);
    this._drawSlingshotBack(ctx);
    this._drawTrajectory(ctx);
    this._drawBlocks(ctx);
    this._drawTargets(ctx);
    this._drawTrails(ctx);

    // Loaded bird in slingshot
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y + Math.sin(this.elapsed * 3.5) * 0.6;
      this._drawBird(ctx, this.loadedBird.type, bx, by, 1, this.dragging, false);
    }

    // Active flying birds
    for (const b of this.activeBirds) {
      if (!b.alive) continue;
      const scale = b.mini ? 0.78 : 1;
      this._drawBird(ctx, b.type, b.x, b.y, scale, true, b.dashFlash > 0);
    }

    this._drawSlingshotFront(ctx);
    this._drawParticles(ctx);
    this._drawPopups(ctx);

    // Crisp pure black & white pixel stage banner
    if (this.stageBannerTimer > 0 && this.stageBanner) {
      const alpha = clamp(this.stageBannerTimer * 1.4, 0, 1);
      ctx.globalAlpha = alpha;
      const bw = 68;
      const bh = 15;
      const bx = Math.round(CANVAS_W * 0.5 - bw * 0.5);
      const by = 20;
      // Hard 1-bit pixel shadow
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(bx + 2, by + 2, bw, bh);
      // Pure ink plate with crisp white inner frame
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(bx + 1, by + 1, bw - 2, 1);
      ctx.fillRect(bx + 1, by + bh - 2, bw - 2, 1);
      ctx.fillRect(bx + 1, by + 1, 1, bh - 2);
      ctx.fillRect(bx + bw - 2, by + 1, 1, bh - 2);
      drawPixelText(ctx, this.stageBanner, CANVAS_W * 0.5, by + 5, PAL.white, null);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // ==================== CYCLING DAFENG LANDMARKS CAROUSEL ====================
  _drawBackdropCarousel(ctx) {
    // Subtle parallax offset driven by aiming
    const px = this.dragging ? (SLING_X - this.dragX) * 0.16 : 0;

    if (this.bgTransProgress >= 1 || !this._bgCurrCtx || !this._bgMaskCtx || this._bayerMaskPatterns.length < 16) {
      this._drawLandmarkScene(ctx, this.bgIndex, px);
      return;
    }

    // 1. Draw outgoing landmark on main canvas
    this._drawLandmarkScene(ctx, this.bgPrevIndex, px);

    // 2. Render incoming landmark onto offscreen buffer
    const currCtx = this._bgCurrCtx;
    currCtx.globalCompositeOperation = 'source-over';
    currCtx.clearRect(0, 0, CANVAS_W, GROUND_Y);
    this._drawLandmarkScene(currCtx, this.bgIndex, px);

    // 3. Build crisp 4×4 Bayer ordered-dither wipe mask
    const maskCtx = this._bgMaskCtx;
    maskCtx.clearRect(0, 0, CANVAS_W, GROUND_Y);
    const bandW = 4;
    const totalBands = 16;
    const featherW = bandW * totalBands; // 64px Bayer dither curtain
    const wipeEdge = this.bgTransProgress * (CANVAS_W + featherW);
    const solidW = Math.floor(wipeEdge - featherW);

    if (solidW > 0) {
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, Math.min(CANVAS_W, solidW), GROUND_Y);
    }
    for (let i = 0; i < totalBands; i++) {
      const bx = solidW + i * bandW;
      if (bx + bandW <= 0 || bx >= CANVAS_W) continue;
      maskCtx.fillStyle = this._bayerMaskPatterns[totalBands - 1 - i];
      maskCtx.fillRect(bx, 0, bandW, GROUND_Y);
    }

    // 4. Apply Bayer mask to incoming landmark and composite cleanly over outgoing
    currCtx.globalCompositeOperation = 'destination-in';
    currCtx.drawImage(this._bgMaskCanvas, 0, 0);
    currCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this._bgCurrCanvas, 0, 0);
  }

  _drawStaticSky(ctx, landmarkId) {
    // Crisp paper-white editorial sky with subtle 1-bit top dither band
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

    if (this._skyDither) {
      ctx.fillStyle = this._skyDither;
      ctx.fillRect(0, 0, CANVAS_W, 24);
    }

    // Subtle paper horizon rule
    ctx.fillStyle = PAL.paperMid;
    ctx.fillRect(0, 118, CANVAS_W, GROUND_Y - 118);

    // Sun or Crescent emblem depending on landmark (日月湖 gets a crisp crescent!)
    if (landmarkId === 'riyuehu') {
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(266, 17, 10, 12);
      ctx.fillRect(264, 19, 14, 8);
      ctx.fillStyle = PAL.paper;
      ctx.fillRect(269, 17, 9, 10);
      ctx.fillRect(268, 19, 10, 6);
    } else {
      ctx.fillStyle = PAL.white;
      ctx.fillRect(264, 17, 10, 10);
      ctx.fillRect(266, 15, 6, 14);
      ctx.fillRect(262, 19, 14, 6);
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(266, 15, 6, 1);
      ctx.fillRect(266, 28, 6, 1);
      ctx.fillRect(262, 19, 1, 6);
      ctx.fillRect(275, 19, 1, 6);
    }
  }

  _drawClouds(ctx) {
    // Crisp monochrome pixel clouds (white body + light gray pixel outline; y = 12..27, above all landmarks)
    for (const c of this.clouds) {
      const x = Math.round(c.x);
      const y = Math.round(c.y);
      const w = c.w;
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(x + 1, y + 6, w - 2, 1);
      ctx.fillRect(x, y + 3, 1, 3);
      ctx.fillRect(x + w - 1, y + 3, 1, 3);
      ctx.fillRect(x + 4, y + 1, w - 8, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x + 1, y + 3, w - 2, 3);
      ctx.fillRect(x + 5, y + 2, w - 10, 2);
      ctx.fillRect(x + 9, y + 1, Math.max(4, w - 18), 1);
    }
  }

  _getStaticBgCanvas(index) {
    const idx = ((index % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
    if (this._staticBgCache && this._staticBgCache[idx]) {
      return this._staticBgCache[idx];
    }
    if (typeof document === 'undefined') return null;

    const c = document.createElement('canvas');
    c.width = CANVAS_W;
    c.height = CANVAS_H;
    const bctx = c.getContext('2d');
    if (!bctx) return null;
    bctx.imageSmoothingEnabled = false;

    const lm = LANDMARKS[idx] || LANDMARKS[0];
    this._drawStaticSky(bctx, lm.id);
    this._drawLandmarkStatic(bctx, lm.id);

    if (!this._staticBgCache) this._staticBgCache = new Array(LANDMARKS.length).fill(null);
    this._staticBgCache[idx] = c;
    return c;
  }

  _drawLandmarkScene(ctx, index, px) {
    const idx = ((index % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
    const lm = LANDMARKS[idx] || LANDMARKS[0];
    const shift = px ? Math.round(px * 0.45) : 0;
    const cached = this._getStaticBgCanvas(idx);

    if (cached) {
      if (shift === 0) {
        ctx.drawImage(cached, 0, 0, CANVAS_W, GROUND_Y, 0, 0, CANVAS_W, GROUND_Y);
      } else {
        ctx.drawImage(cached, 0, 0, CANVAS_W, GROUND_Y, shift, 0, CANVAS_W, GROUND_Y);
        if (shift > 0) {
          ctx.drawImage(cached, 0, 0, 1, GROUND_Y, 0, 0, shift, GROUND_Y);
        } else {
          ctx.drawImage(cached, CANVAS_W - 1, 0, 1, GROUND_Y, CANVAS_W + shift, 0, -shift, GROUND_Y);
        }
      }
    } else {
      this._drawStaticSky(ctx, lm.id);
      this._drawLandmarkStatic(ctx, lm.id);
    }

    this._drawClouds(ctx);
    this._drawLandmarkDynamic(ctx, lm.id, shift);
  }

  _drawLandmarkStatic(ctx, id) {
    switch (id) {
      case 'fz':
        this._drawBgDafengHighSchoolStatic(ctx);
        break;
      case 'huahai':
        this._drawBgHollandFlowerSeaStatic(ctx);
        break;
      case 'ermaoyou':
        this._drawBgErmaoyouRiverStatic(ctx);
        break;
      case 'port':
        this._drawBgDafengPortStatic(ctx);
        break;
      case 'milu':
        this._drawBgMiluParkStatic(ctx);
        break;
      case 'riyuehu':
        this._drawBgRiyueLakeStatic(ctx);
        break;
      default:
        this._drawBgDafengHighSchoolStatic(ctx);
        break;
    }
  }

  _drawLandmarkDynamic(ctx, id, ox) {
    switch (id) {
      case 'fz':
        this._drawBgDafengHighSchoolDynamic(ctx, ox);
        break;
      case 'huahai':
        this._drawBgHollandFlowerSeaDynamic(ctx, ox);
        break;
      case 'ermaoyou':
        this._drawBgErmaoyouRiverDynamic(ctx, ox);
        break;
      case 'port':
        this._drawBgDafengPortDynamic(ctx, ox);
        break;
      case 'milu':
        this._drawBgMiluParkDynamic(ctx, ox);
        break;
      case 'riyuehu':
        this._drawBgRiyueLakeDynamic(ctx, ox);
        break;
      default:
        this._drawBgDafengHighSchoolDynamic(ctx, ox);
        break;
    }
  }

  // 1) 江苏省大丰高级中学 — Grand South Gatehouse + Main Teaching Building + Flagpole
  _drawBgDafengHighSchoolStatic(ctx) {
    // Distant campus tree skyline (far layer)
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 126, CANVAS_W, 18);
    const trees = [8, 22, 38, 56, 206, 224, 248, 272, 294, 310];
    for (let i = 0; i < trees.length; i++) {
      const tx = trees[i];
      const th = 14 + (i % 3) * 5;
      ctx.fillRect(tx, 128 - th, 8, th);
      ctx.fillRect(tx + 2, 124 - th, 4, 4);
    }

    // Main Teaching Building behind gate (x = 46..226, classic pitched roof + classroom grid)
    const bx = 54;
    const bw = 164;
    const by = 76;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(bx, by, bw, GROUND_Y - by);
    // Pitched hip roof & central pediment gable
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(bx - 4, by - 4, bw + 8, 5);
    ctx.fillRect(bx + 2, by - 8, bw - 4, 4);
    ctx.fillRect(bx + 10, by - 11, bw - 20, 3);
    // Central clock gable rising above roofline
    const gx = bx + 62;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(gx, by - 19, 40, 12);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(gx - 2, by - 21, 44, 2);
    ctx.fillRect(gx + 6, by - 25, 28, 4);
    ctx.fillRect(gx + 13, by - 28, 14, 3);
    // Clock circle & hands
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(gx + 16, by - 17, 8, 8);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(gx + 19, by - 15, 1, 3);
    ctx.fillRect(gx + 19, by - 13, 3, 1);

    // Flagpole mast atop central courtyard
    const fx = gx + 20;
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(fx, 32, 1, by - 28 - 32);

    // Rhythmic classroom window grid on Main Building
    ctx.fillStyle = PAL.paper;
    for (let row = 0; row < 3; row++) {
      const wy = by + 6 + row * 12;
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 11) {
        ctx.fillRect(wx, wy, 6, 7);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(wx + 3, wy, 1, 7);
        ctx.fillStyle = PAL.paper;
      }
    }

    // Iconic South Gatehouse (南大门红墙门楼, foreground-mid centered at x = 86..178)
    const mx = 84;
    const mw = 96;
    // Long flanking campus perimeter walls
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(0, 126, CANVAS_W, 2);
    // Subtle brick courses on perimeter wall
    ctx.fillStyle = PAL.paperMid;
    for (let wy = 132; wy < GROUND_Y; wy += 4) {
      ctx.fillRect(0, wy, CANVAS_W, 1);
    }

    // Gatehouse main wall body
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(mx, 108, mw, GROUND_Y - 108);
    // Upper central pavilion tier
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(mx + 18, 96, mw - 36, 14);
    // Overhanging eaves (tier 1 & tier 2)
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(mx - 4, 106, mw + 8, 3);
    ctx.fillRect(mx + 14, 94, mw - 28, 3);
    ctx.fillRect(mx + 22, 91, mw - 44, 3);
    // Brick masonry lines on gatehouse
    ctx.fillStyle = PAL.g2;
    for (let y = 112; y < GROUND_Y; y += 5) {
      ctx.fillRect(mx + 2, y, mw - 4, 1);
    }
    // School name plaque band above central archway
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(mx + 26, 99, mw - 52, 6);
    ctx.fillStyle = PAL.g4;
    for (let dx = mx + 29; dx < mx + mw - 29; dx += 4) {
      ctx.fillRect(dx, 101, 2, 2);
    }
    // Grand central archway + twin side pedestrian arches
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(mx + 36, 118, 24, GROUND_Y - 118);
    ctx.fillRect(mx + 39, 114, 18, 5);
    ctx.fillRect(mx + 12, 124, 12, GROUND_Y - 124);
    ctx.fillRect(mx + mw - 24, 124, 12, GROUND_Y - 124);
    // Stone gate piers & pillar caps
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(mx + 32, 110, 4, GROUND_Y - 110);
    ctx.fillRect(mx + 60, 110, 4, GROUND_Y - 110);
    ctx.fillRect(mx, 109, 4, GROUND_Y - 109);
    ctx.fillRect(mx + mw - 4, 109, 4, GROUND_Y - 109);
  }

  _drawBgDafengHighSchoolDynamic(ctx, ox) {
    // Gently waving school flag atop central courtyard flagpole
    const fx = 136 + ox;
    const wave = Math.round(Math.sin(this.elapsed * 3.4));
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(fx + 1, 34, 6, 6);
    ctx.fillRect(fx + 7, 34 + wave, 6, 6);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(fx + 1, 34, 12, 1);
    ctx.fillRect(fx + 1, 39, 6, 1);
  }

  // 2) 荷兰花海 · 郁金香风车 — Tall Rotating Dutch Windmill + Gabled Chapel + Pixel Tulips
  _drawBgHollandFlowerSeaStatic(ctx) {
    // Far gentle meadow hill
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 126, CANVAS_W, 18);
    ctx.fillRect(28, 122, 96, 4);
    ctx.fillRect(184, 120, 120, 6);

    // Far-right secondary Dutch windmill silhouette in mist
    const sWmX = 294;
    const sWmY = 98;
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(sWmX - 5, sWmY, 11, GROUND_Y - sWmY);
    ctx.fillRect(sWmX - 7, sWmY + 18, 15, GROUND_Y - sWmY - 18);

    // Left: Gabled European Chapel / Flower Hall (x = 18..90)
    const cx = 22;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(cx, 96, 56, GROUND_Y - 96);
    // Stepped Dutch gable roof
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(cx - 2, 94, 60, 3);
    ctx.fillRect(cx + 4, 88, 48, 6);
    ctx.fillRect(cx + 10, 82, 36, 6);
    ctx.fillRect(cx + 16, 76, 24, 6);
    ctx.fillRect(cx + 22, 70, 12, 6);
    // Slender chapel spire & cross finial
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(cx + 27, 56, 2, 14);
    ctx.fillRect(cx + 25, 60, 6, 1);
    // Rose window & arched nave windows
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(cx + 24, 84, 8, 8);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(cx + 27, 84, 2, 8);
    ctx.fillRect(cx + 24, 87, 8, 2);
    ctx.fillStyle = PAL.paper;
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx + 9 + i * 16, 106, 7, 14);
      ctx.fillRect(cx + 10 + i * 16, 104, 5, 2);
    }

    // Center-Right low European glass flower conservatory (x = 186..258)
    const hx = 186;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(hx, 112, 68, GROUND_Y - 112);
    ctx.fillRect(hx + 8, 105, 52, 7);
    ctx.fillStyle = PAL.paper;
    for (let rx = hx + 5; rx < hx + 62; rx += 9) {
      ctx.fillRect(rx, 115, 6, 14);
    }
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(hx + 6, 104, 56, 2);

    // Focal Centerpiece: Tall Iconic Dutch Windmill tower (x = 128)
    const wmX = 128;
    const wmTop = 62;
    // Tapered stone & timber windmill tower
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(wmX - 10, wmTop + 6, 21, 20);
    ctx.fillRect(wmX - 12, wmTop + 26, 25, 22);
    ctx.fillRect(wmX - 15, wmTop + 48, 31, GROUND_Y - (wmTop + 48));
    // Shingle striping & structural outline
    ctx.fillStyle = PAL.g3;
    for (let sy = wmTop + 10; sy < GROUND_Y - 8; sy += 6) {
      const half = sy < wmTop + 26 ? 10 : sy < wmTop + 48 ? 12 : 15;
      ctx.fillRect(wmX - half, sy, half * 2 + 1, 1);
    }
    // Rounded windmill cap
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(wmX - 11, wmTop + 2, 23, 5);
    ctx.fillRect(wmX - 8, wmTop - 2, 17, 4);
    ctx.fillRect(wmX - 4, wmTop - 5, 9, 3);
    // Gallery balcony deck
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(wmX - 18, wmTop + 34, 37, 2);
    ctx.fillStyle = PAL.g3;
    for (let bx = wmX - 17; bx <= wmX + 17; bx += 4) {
      ctx.fillRect(bx, wmTop + 31, 1, 3);
    }
    ctx.fillRect(wmX - 18, wmTop + 30, 37, 1);
    // Arched door & tower windows
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(wmX - 4, GROUND_Y - 14, 9, 14);
    ctx.fillRect(wmX - 3, GROUND_Y - 16, 7, 2);
    ctx.fillRect(wmX - 2, wmTop + 16, 5, 6);
    ctx.fillRect(wmX - 2, wmTop + 44, 5, 7);
  }

  _drawBgHollandFlowerSeaDynamic(ctx, ox) {
    // Rotating secondary windmill blades
    this._drawWindmillBlades(ctx, 294 + ox, 100, 14, -this.elapsed * 0.45, PAL.g2, PAL.g1);
    // Large rotating 4-blade Dutch lattice sails!
    this._drawWindmillBlades(ctx, 128 + ox, 68, 29, this.elapsed * 0.55, PAL.g4, PAL.g2);

    // Rows of swaying monochrome pixel tulip silhouettes spanning the entire 320px horizon
    const sway = Math.round(Math.sin(this.elapsed * 2.2));
    for (let row = 0; row < 2; row++) {
      const baseY = GROUND_Y - (row === 0 ? 1 : 6);
      const step = row === 0 ? 7 : 9;
      ctx.fillStyle = row === 0 ? PAL.g3 : PAL.g2;
      for (let x = (row * 4); x < CANVAS_W; x += step) {
        const h = 4 + ((x * 5) % 4);
        const topY = baseY - h;
        const dx = ((x + row) % 3 === 0) ? sway : 0;
        // Stem
        ctx.fillRect(x, topY + 2, 1, h - 1);
        // Cupped pixel tulip blossom
        ctx.fillStyle = row === 0 ? PAL.g4 : PAL.g3;
        ctx.fillRect(x - 1 + dx, topY, 3, 2);
        ctx.fillRect(x - 1 + dx, topY - 1, 1, 1);
        ctx.fillRect(x + 1 + dx, topY - 1, 1, 1);
        ctx.fillStyle = row === 0 ? PAL.g3 : PAL.g2;
      }
    }
  }

  _drawWindmillBlades(ctx, cx, cy, len, angle, sparColor, latticeColor) {
    // Center hub
    ctx.fillStyle = sparColor;
    ctx.fillRect(cx - 2, cy - 2, 5, 5);
    for (let k = 0; k < 4; k++) {
      const a = angle + (k * Math.PI) / 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const perpX = -sinA;
      const perpY = cosA;
      for (let d = 2; d <= len; d += 1) {
        const sx = Math.round(cx + cosA * d);
        const sy = Math.round(cy + sinA * d);
        ctx.fillStyle = sparColor;
        ctx.fillRect(sx, sy, 1, 1);
        // Lattice sail cloth attached to trailing edge of each blade
        if (d >= 6 && d <= len - 1) {
          const width = d > len * 0.45 ? 4 : 3;
          if (d % 3 === 0) {
            ctx.fillStyle = sparColor;
            for (let w = 1; w <= width; w++) {
              ctx.fillRect(Math.round(sx + perpX * w), Math.round(sy + perpY * w), 1, 1);
            }
          } else {
            ctx.fillStyle = latticeColor;
            ctx.fillRect(Math.round(sx + perpX * width), Math.round(sy + perpY * width), 1, 1);
            if (d % 2 === 0) {
              ctx.fillRect(Math.round(sx + perpX * 2), Math.round(sy + perpY * 2), 1, 1);
            }
          }
        }
      }
    }
  }

  // 3) 二卯酉河 · 人民桥与白栏河岸 — Arched River Bridge + Stone Balustrades + Weeping Willows + River Shimmer
  _drawBgErmaoyouRiverStatic(ctx) {
    // Distant old-town riverside eaves & roofs along far bank (y = 92..120)
    ctx.fillStyle = PAL.g1;
    const roofs = [
      { x: 4, w: 38, h: 18 },
      { x: 44, w: 32, h: 24 },
      { x: 84, w: 42, h: 16 },
      { x: 144, w: 36, h: 22 },
      { x: 204, w: 44, h: 20 },
      { x: 254, w: 38, h: 26 },
      { x: 294, w: 30, h: 18 }
    ];
    for (const r of roofs) {
      ctx.fillRect(r.x, 118 - r.h, r.w, r.h + 4);
      ctx.fillRect(r.x + 3, 115 - r.h, r.w - 6, 3);
    }

    // Calm river water band in background (y = 122..144)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 122, CANVAS_W, GROUND_Y - 122);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 122, CANVAS_W, 1);

    // Arched 人民桥 (People's Bridge) spanning x = 62..214
    const brX = 62;
    const brW = 152;
    const deckY = 104;
    // Bridge masonry spandrels & piers
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(brX, deckY, brW, 24);
    // Gentle arched bridge crown
    ctx.fillRect(brX + 20, deckY - 3, brW - 40, 3);
    ctx.fillRect(brX + 44, deckY - 5, brW - 88, 2);

    // Carve 3 classic semicircular river arches + water reflection arcs
    const arches = [
      { cx: brX + 28, rx: 18, ry: 12 },
      { cx: brX + 76, rx: 24, ry: 16 },
      { cx: brX + 124, rx: 18, ry: 12 }
    ];
    for (const a of arches) {
      for (let dx = -a.rx; dx <= a.rx; dx++) {
        const norm = dx / a.rx;
        const h = Math.round(Math.sqrt(Math.max(0, 1 - norm * norm)) * a.ry);
        // Sky/water opening under arch
        ctx.fillStyle = PAL.paperLow;
        ctx.fillRect(a.cx + dx, 128 - h, 1, h);
        // Arch ring stone accent
        ctx.fillStyle = PAL.g4;
        ctx.fillRect(a.cx + dx, 128 - h - 1, 1, 2);
        // Subtle reflected dark arch curve in the river below
        if (dx % 2 === 0 && h > 2) {
          ctx.fillStyle = PAL.g2;
          ctx.fillRect(a.cx + dx, 128 + Math.min(12, Math.floor(h * 0.6)), 1, 1);
        }
      }
    }

    // Crisp White Stone Balustrades (白栏) along bridge deck & flanking riverbanks
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(brX - 2, deckY - 1, brW + 4, 2);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(brX, deckY - 6, brW, 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(brX, deckY - 7, brW, 1);
    for (let x = brX + 2; x <= brX + brW - 2; x += 5) {
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x, deckY - 6, 2, 5);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(x + 2, deckY - 5, 1, 4);
    }

    // Vintage bridge globe streetlamps
    const lampXs = [brX + 12, brX + 52, brX + 100, brX + 140];
    for (const lx of lampXs) {
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(lx, deckY - 19, 1, 13);
      ctx.fillRect(lx - 2, deckY - 19, 5, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(lx - 1, deckY - 22, 3, 3);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(lx - 1, deckY - 23, 3, 1);
    }

    // Flanking riverside white balustrade walls (left & right banks)
    const drawBankRail = (x0, w) => {
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(x0, 126, w, 18);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(x0, 125, w, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x0, 120, w, 1);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(x0, 119, w, 1);
      for (let x = x0 + 2; x < x0 + w; x += 6) {
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x, 120, 2, 5);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(x + 2, 121, 1, 4);
      }
    };
    drawBankRail(0, brX);
    drawBankRail(brX + brW, CANVAS_W - (brX + brW));

    // Weeping willow trunks & crowns (static base)
    const willows = [
      { x: 24, y: 78, r: 16 },
      { x: 52, y: 86, r: 12 },
      { x: 234, y: 82, r: 15 },
      { x: 290, y: 76, r: 17 }
    ];
    for (const w of willows) {
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(w.x - 1, w.y + 4, 3, GROUND_Y - w.y - 18);
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(w.x - w.r, w.y, w.r * 2, 10);
      ctx.fillRect(w.x - w.r + 4, w.y - 5, (w.r - 4) * 2, 6);
    }
  }

  _drawBgErmaoyouRiverDynamic(ctx, ox) {
    // Shimmering pixel water dashes across open 二卯酉河 under People's Bridge
    const brL = 64 + ox;
    const brR = 212 + ox;
    const shift = Math.floor(this.elapsed * 8) % 24;
    ctx.fillStyle = PAL.white;
    for (let row = 1; row < 4; row++) {
      const ry = 126 + row * 4;
      const len = 10 - row;
      for (let x = brL - 24; x < brR + 24; x += 24) {
        const rx = x + (row % 2 === 0 ? shift : 24 - shift);
        const cx0 = Math.max(brL, rx);
        const cx1 = Math.min(brR, rx + len);
        if (cx1 > cx0) ctx.fillRect(cx0, ry, cx1 - cx0, 1);
      }
    }

    // Hanging willow frond curtains swaying gently
    const willowSway = Math.round(Math.sin(this.elapsed * 1.9));
    const willows = [
      { x: 24 + ox, y: 78, r: 16 },
      { x: 52 + ox, y: 86, r: 12 },
      { x: 234 + ox, y: 82, r: 15 },
      { x: 290 + ox, y: 76, r: 17 }
    ];
    ctx.fillStyle = PAL.g3;
    for (const w of willows) {
      for (let fx = w.x - w.r + 2; fx <= w.x + w.r - 2; fx += 3) {
        const drop = 14 + ((fx * 7) % 14);
        ctx.fillRect(fx, w.y + 8, 1, Math.floor(drop * 0.55));
        ctx.fillRect(fx + willowSway, w.y + 8 + Math.floor(drop * 0.55), 1, Math.floor(drop * 0.45));
      }
    }
  }

  // 4) 大丰港 · 集装箱岸桥与灯塔 — Lattice Gantry Cranes + Striped Lighthouse with Beam + Moored Cargo Ship
  _drawBgDafengPortStatic(ctx) {
    // Distant coastal sea horizon & harbor quay
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 127, CANVAS_W, 2);

    // Two Towering Lattice Gantry Cranes (集装箱岸桥, static towers & booms)
    const drawCraneStatic = (cx, topY, boomLeft, boomRight) => {
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(cx - 10, topY + 14, 2, GROUND_Y - topY - 22);
      ctx.fillRect(cx + 10, topY + 14, 2, GROUND_Y - topY - 22);
      ctx.fillRect(cx - 12, topY + 26, 26, 2);
      ctx.fillRect(cx - 12, topY + 46, 26, 2);
      ctx.fillRect(cx - 12, topY + 66, 26, 2);
      ctx.fillRect(cx - 2, topY, 5, 14);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(cx - boomLeft, topY + 18, boomLeft + boomRight, 3);
      ctx.fillRect(cx - boomLeft, topY + 15, boomLeft + boomRight, 1);
      this._drawPixelLine(ctx, cx, topY + 1, cx - boomLeft + 2, topY + 16, PAL.g3);
      this._drawPixelLine(ctx, cx, topY + 1, cx + boomRight - 2, topY + 16, PAL.g3);
      this._drawPixelLine(ctx, cx - 9, topY + 28, cx + 9, topY + 46, PAL.g2);
      this._drawPixelLine(ctx, cx + 9, topY + 28, cx - 9, topY + 46, PAL.g2);
    };

    drawCraneStatic(68, 46, 24, 34);
    drawCraneStatic(128, 52, 22, 30);

    // Distant stacked dockyard container silhouettes
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(14, 118, 22, 10);
    ctx.fillRect(38, 118, 22, 10);
    ctx.fillRect(22, 108, 22, 10);
    ctx.fillStyle = PAL.g3;
    for (let rx = 17; rx < 58; rx += 4) {
      ctx.fillRect(rx, 119, 1, 8);
    }

    // Moored Ocean Cargo Ship (center-right x = 152..246)
    const sx = 152;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx, 118, 86, 12);
    ctx.fillRect(sx - 4, 115, 92, 4);
    ctx.fillRect(sx - 7, 113, 6, 3);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(sx, 126, 86, 2);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(sx + 4, 106, 16, 9);
    ctx.fillRect(sx + 22, 106, 16, 9);
    ctx.fillRect(sx + 40, 106, 16, 9);
    ctx.fillRect(sx + 10, 98, 16, 8);
    ctx.fillRect(sx + 28, 98, 16, 8);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 4, 106, 52, 1);
    ctx.fillRect(sx + 10, 98, 34, 1);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(sx + 60, 92, 18, 23);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 60, 92, 18, 1);
    ctx.fillRect(sx + 60, 92, 1, 23);
    ctx.fillRect(sx + 77, 92, 1, 23);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(sx + 62, 95, 14, 2);
    ctx.fillRect(sx + 62, 100, 14, 2);
    ctx.fillRect(sx + 69, 84, 1, 8);
    ctx.fillRect(sx + 66, 86, 7, 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 74, 86, 4, 7);

    // Striped Harbor Lighthouse (x = 276, static tower & plinth)
    const lhX = 276;
    const lhTop = 52;
    ctx.fillStyle = PAL.white;
    ctx.fillRect(lhX - 6, lhTop + 14, 13, 30);
    ctx.fillRect(lhX - 8, lhTop + 44, 17, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX - 6, lhTop + 18, 13, 7);
    ctx.fillRect(lhX - 6, lhTop + 33, 13, 7);
    ctx.fillRect(lhX - 8, lhTop + 49, 17, 8);
    ctx.fillRect(lhX - 8, lhTop + 65, 17, 8);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(lhX - 7, lhTop + 14, 1, 30);
    ctx.fillRect(lhX + 7, lhTop + 14, 1, 30);
    ctx.fillRect(lhX - 9, lhTop + 44, 1, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillRect(lhX + 9, lhTop + 44, 1, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillRect(lhX - 9, lhTop + 11, 19, 3);
    ctx.fillRect(lhX - 5, lhTop + 1, 11, 10);
    ctx.fillRect(lhX - 4, lhTop - 3, 9, 4);
    ctx.fillRect(lhX, lhTop - 7, 1, 4);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(lhX - 3, lhTop + 3, 7, 6);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX, lhTop + 3, 1, 6);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX - 14, GROUND_Y - 12, 29, 12);
  }

  _drawBgDafengPortDynamic(ctx, ox) {
    // Gentle harbor wave dashes (keeping lighthouse plinth crisp)
    const lhX = 276 + ox;
    const wShift = Math.floor(this.elapsed * 6) % 20;
    ctx.fillStyle = PAL.g1;
    for (let x = -20; x < CANVAS_W + 20; x += 20) {
      const rx1 = x + wShift;
      if (rx1 + 8 < lhX - 14 || rx1 > lhX + 15) ctx.fillRect(rx1, 134, 8, 1);
      const rx2 = x + 20 - wShift;
      if (rx2 + 6 < lhX - 14 || rx2 > lhX + 15) ctx.fillRect(rx2, 139, 6, 1);
    }

    // Moving crane trolleys & hanging spreader cables
    const drawTrolley = (cx, topY) => {
      const trolleyX = cx + Math.round(Math.sin(this.elapsed * 0.7 + cx) * 10) + 12;
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(trolleyX - 2, topY + 21, 5, 4);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(trolleyX, topY + 25, 1, 18);
      ctx.fillRect(trolleyX - 4, topY + 43, 9, 2);
    };
    drawTrolley(68 + ox, 46);
    drawTrolley(128 + ox, 52);

    // Drifting tiny pixel smoke puffs from ship funnel
    const sx = 152 + ox;
    const sp = Math.floor(this.elapsed * 5) % 12;
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(sx + 77 + sp, 82 - Math.floor(sp * 0.4), 4, 2);
    ctx.fillRect(sx + 83 + sp, 78 - Math.floor(sp * 0.4), 3, 2);

    // Sweeping lighthouse light beam (outside lantern glass so tower stays crisp)
    const lhTop = 52;
    const sweep = Math.sin(this.elapsed * 1.15);
    const dir = sweep >= 0 ? -1 : 1;
    const beamLen = Math.round(28 + Math.abs(sweep) * 56);
    if (beamLen > 12) {
      ctx.fillStyle = this._beamDither || PAL.g1;
      for (let d = 7; d < beamLen; d += 2) {
        const spread = Math.max(1, Math.floor((d / beamLen) * 11));
        ctx.fillRect(lhX + dir * d, lhTop + 4 - Math.floor(spread * 0.5), 2, spread);
      }
    }
  }

  // 5) 中华麋鹿园 · 巨型鹿角牌楼与望鹿楼 — Monumental Twin-Antler Arch + Octagonal Tower + Grazing Milu Deer
  _drawBgMiluParkStatic(ctx) {
    // Distant wetland mist & reed marsh silhouette
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    for (let x = 2; x < CANVAS_W; x += 6) {
      const h = 4 + ((x * 11) % 6);
      ctx.fillRect(x, 128 - h, 2, h);
    }

    // Focal Center-Left: Monumental Twin-Antler Gateway Arch (巨型鹿角牌楼, x = 66..162)
    const ax = 114;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(ax - 34, 118, 12, GROUND_Y - 118);
    ctx.fillRect(ax + 22, 118, 12, GROUND_Y - 118);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(ax - 36, 116, 16, 2);
    ctx.fillRect(ax + 20, 116, 16, 2);

    for (let s = -1; s <= 1; s += 2) {
      const pts = [
        [28, 116], [28, 104], [25, 92], [19, 80], [11, 71], [2, 66]
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        this._drawThickPixelLine(ctx, ax + s * x0, y0, ax + s * x1, y1, 3, PAL.g3);
        this._drawPixelLine(ctx, ax + s * x0, y0 - 1, ax + s * x1, y1 - 1, PAL.g4);
      }
      this._drawThickPixelLine(ctx, ax + s * 25, 92, ax + s * 40, 74, 2, PAL.g3);
      this._drawThickPixelLine(ctx, ax + s * 40, 74, ax + s * 46, 58, 1, PAL.g4);
      this._drawThickPixelLine(ctx, ax + s * 33, 82, ax + s * 36, 65, 2, PAL.g4);
      this._drawThickPixelLine(ctx, ax + s * 19, 80, ax + s * 26, 56, 2, PAL.g3);
      this._drawThickPixelLine(ctx, ax + s * 11, 71, ax + s * 14, 52, 2, PAL.g4);
    }

    ctx.fillStyle = PAL.g4;
    ctx.fillRect(ax - 24, 86, 48, 9);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(ax - 21, 88, 42, 5);
    ctx.fillStyle = PAL.g4;
    for (let lx = ax - 17; lx <= ax + 15; lx += 5) {
      ctx.fillRect(lx, 90, 3, 2);
    }

    // Mid-Right: Octagonal Wooden Deer-Watching Tower (望鹿楼, x = 198)
    const tx = 198;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(tx - 18, 126, 37, GROUND_Y - 126);
    ctx.fillRect(tx - 14, 108, 29, 18);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 21, 105, 43, 3);
    ctx.fillRect(tx - 23, 103, 4, 2);
    ctx.fillRect(tx + 20, 103, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(tx - 17, 101, 35, 4);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(tx - 11, 88, 23, 13);
    ctx.fillStyle = PAL.g3;
    for (let cx = tx - 11; cx <= tx + 11; cx += 5) {
      ctx.fillRect(cx, 88, 2, 13);
    }
    ctx.fillRect(tx - 12, 97, 25, 2);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 18, 85, 37, 3);
    ctx.fillRect(tx - 20, 83, 4, 2);
    ctx.fillRect(tx + 17, 83, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(tx - 14, 80, 29, 5);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(tx - 8, 70, 17, 10);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 13, 67, 27, 3);
    ctx.fillRect(tx - 9, 63, 19, 4);
    ctx.fillRect(tx - 5, 59, 11, 4);
    ctx.fillRect(tx - 2, 55, 5, 4);
    ctx.fillRect(tx, 49, 1, 6);
  }

  _drawBgMiluParkDynamic(ctx, ox) {
    // Tiny distant wetland cranes flying in V-formation in upper sky
    const birdShift = Math.floor(this.elapsed * 7) % (CANVAS_W + 40);
    const wingFlap = Math.sin(this.elapsed * 5.2) > 0 ? -1 : 1;
    ctx.fillStyle = PAL.g3;
    const flock = [
      { dx: 0, dy: 0 },
      { dx: -10, dy: 4 },
      { dx: -19, dy: 9 },
      { dx: -11, dy: -4 }
    ];
    for (const f of flock) {
      const bx = ((birdShift + f.dx) % (CANVAS_W + 40)) - 20;
      const by = 36 + f.dy;
      ctx.fillRect(bx, by, 3, 1);
      ctx.fillRect(bx - 1, by + wingFlap, 1, 1);
      ctx.fillRect(bx + 3, by + wingFlap, 1, 1);
    }

    // Grazing Pixel Milu Deer Silhouettes in the wetland meadow
    const drawDeer = (dx, dir, phase) => {
      const graze = Math.sin(this.elapsed * 1.4 + phase) > 0.25;
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(dx - 4, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx - 2, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx + 2, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx + 4, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx - 5, GROUND_Y - 12, 11, 5);
      const hx = dx + dir * 6;
      if (graze) {
        ctx.fillRect(dx + dir * 4, GROUND_Y - 11, 3, 4);
        ctx.fillRect(hx, GROUND_Y - 8, 3, 2);
        ctx.fillRect(hx, GROUND_Y - 11, 1, 3);
        ctx.fillRect(hx + dir, GROUND_Y - 12, 2, 1);
      } else {
        ctx.fillRect(dx + dir * 4, GROUND_Y - 16, 2, 5);
        ctx.fillRect(hx - (dir < 0 ? 1 : 0), GROUND_Y - 17, 3, 2);
        ctx.fillRect(hx, GROUND_Y - 21, 1, 4);
        ctx.fillRect(hx - dir, GROUND_Y - 22, 1, 2);
        ctx.fillRect(hx + dir, GROUND_Y - 20, 1, 2);
      }
    };

    drawDeer(36 + ox, 1, 0);
    drawDeer(156 + ox, -1, 2.1);
    drawDeer(254 + ox, -1, 4.0);
    drawDeer(296 + ox, 1, 1.1);
  }

  // 6) 日月湖 · 斜拉桥与湖心亭 — Twin-Pylon Cable-Stayed Bridge + Lakeside Pavilion + Crescent Lake Reflection
  _drawBgRiyueLakeStatic(ctx) {
    // Distant serene lakeside tree line
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 120, CANVAS_W, 8);
    for (let x = 4; x < CANVAS_W; x += 16) {
      const h = 3 + ((x * 5) % 6);
      ctx.fillRect(x, 120 - h, 11, h);
    }

    // Calm mirror lake surface (y = 124..144)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 124, CANVAS_W, GROUND_Y - 124);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 124, CANVAS_W, 1);

    // Twin-Pylon Cable-Stayed Pedestrian Bridge (日月湖斜拉桥, x = 52..232)
    const p1x = 104;
    const p2x = 178;
    const deckY = 112;
    const pylonTop = 44;

    const drawFan = (pxCenter) => {
      const anchors = [12, 22, 32, 42, 52];
      for (let i = 0; i < anchors.length; i++) {
        const dist = anchors[i];
        const ay = pylonTop + 6 + i * 7;
        this._drawPixelLine(ctx, pxCenter, ay, pxCenter - dist, deckY, PAL.g3);
        this._drawPixelLine(ctx, pxCenter, ay, pxCenter + dist, deckY, PAL.g3);
      }
    };
    drawFan(p1x);
    drawFan(p2x);

    const drawPylon = (pxCenter) => {
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(pxCenter - 6, deckY + 2, 3, 14);
      ctx.fillRect(pxCenter + 4, deckY + 2, 3, 14);
      this._drawThickPixelLine(ctx, pxCenter - 7, deckY, pxCenter - 1, pylonTop, 2, PAL.g4);
      this._drawThickPixelLine(ctx, pxCenter + 7, deckY, pxCenter + 1, pylonTop, 2, PAL.g4);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(pxCenter - 5, pylonTop + 34, 11, 2);
      ctx.fillRect(pxCenter - 3, pylonTop + 16, 7, 2);
      ctx.fillRect(pxCenter - 1, pylonTop - 5, 3, 6);
      ctx.fillStyle = PAL.g1;
      for (let ry = 128; ry < GROUND_Y; ry += 3) {
        const w = 10 - Math.floor((ry - 128) * 0.4);
        ctx.fillRect(pxCenter - Math.floor(w * 0.5), ry, Math.max(2, w), 1);
      }
    };
    drawPylon(p1x);
    drawPylon(p2x);

    ctx.fillStyle = PAL.g4;
    ctx.fillRect(p1x - 58, deckY, (p2x - p1x) + 116, 3);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(p1x - 56, deckY - 2, (p2x - p1x) + 112, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(p1x - 56, deckY - 3, (p2x - p1x) + 112, 1);

    // Lakeside Island Pavilion (湖心亭, right-side island x = 258..304)
    const pavX = 278;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(pavX - 24, 121, 48, 6);
    ctx.fillRect(pavX - 38, 122, 16, 3);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(pavX - 12, 104, 2, 17);
    ctx.fillRect(pavX - 4, 104, 2, 17);
    ctx.fillRect(pavX + 4, 104, 2, 17);
    ctx.fillRect(pavX + 11, 104, 2, 17);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(pavX - 18, 101, 37, 3);
    ctx.fillRect(pavX - 20, 99, 4, 2);
    ctx.fillRect(pavX + 17, 99, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(pavX - 13, 97, 27, 4);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(pavX - 12, 92, 25, 3);
    ctx.fillRect(pavX - 8, 88, 17, 4);
    ctx.fillRect(pavX - 4, 85, 9, 3);
    ctx.fillRect(pavX, 81, 1, 4);
  }

  _drawBgRiyueLakeDynamic(ctx, ox) {
    // Shimmering crescent moon reflection across 日月湖
    const shimmer = Math.sin(this.elapsed * 2.6);
    ctx.fillStyle = PAL.white;
    const moonRefXs = [
      { y: 128, w: 12 },
      { y: 131, w: 16 },
      { y: 134, w: 10 },
      { y: 137, w: 14 },
      { y: 140, w: 7 }
    ];
    for (let i = 0; i < moonRefXs.length; i++) {
      const m = moonRefXs[i];
      const dx = Math.round(Math.sin(this.elapsed * 2.4 + i) * 1.5);
      ctx.fillRect(264 + ox + dx - Math.floor(m.w * 0.5), m.y, m.w, 1);
    }
    // Additional gentle lake shimmer dashes
    const shift = Math.floor(this.elapsed * 5) % 30;
    for (let x = -30; x < 240; x += 30) {
      ctx.fillRect(x + shift, 130, 7 + Math.round(shimmer), 1);
      ctx.fillRect(x + 15 - shift, 136, 9, 1);
    }
  }

  _drawThickPixelLine(ctx, x0, y0, x1, y1, thickness, color) {
    ctx.fillStyle = color;
    const rx0 = Math.round(x0);
    const ry0 = Math.round(y0);
    const rx1 = Math.round(x1);
    const ry1 = Math.round(y1);
    let dx = Math.abs(rx1 - rx0);
    let dy = Math.abs(ry1 - ry0);
    const sx = rx0 < rx1 ? 1 : -1;
    const sy = ry0 < ry1 ? 1 : -1;
    let err = dx - dy;
    let cx = rx0;
    let cy = ry0;
    const off = Math.floor(thickness * 0.5);
    for (let guard = 0; guard < 240; guard++) {
      ctx.fillRect(cx - off, cy - off, thickness, thickness);
      if (cx === rx1 && cy === ry1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  // ==================== FOREGROUND MONOCHROME PLAYABLE ARENA ====================
  _drawGroundAndWater(ctx) {
    // Crisp Chrome-Dino / 1-bit ink horizon line
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 2);

    // Embankment textured monochrome strip (GROUND_Y+2 .. WATER_Y)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, GROUND_Y + 2, CANVAS_W, WATER_Y - GROUND_Y - 2);
    if (this._groundDither) {
      ctx.fillStyle = this._groundDither;
      ctx.fillRect(0, GROUND_Y + 2, CANVAS_W, 4);
    }

    // Crisp pixel pebbles / masonry ticks along embankment
    ctx.fillStyle = PAL.g6;
    for (let x = 2; x < CANVAS_W; x += 14) {
      ctx.fillRect(x, GROUND_Y + 4, 6, 1);
      ctx.fillRect(x + 9, GROUND_Y + 6, 3, 1);
    }

    // Monochrome ink-and-paper water strip (WATER_Y .. CANVAS_H)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, WATER_Y, CANVAS_W, 1);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, WATER_Y + 1, CANVAS_W, CANVAS_H - WATER_Y - 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(0, WATER_Y + 1, CANVAS_W, 2);
    ctx.fillStyle = PAL.g5;
    ctx.fillRect(0, CANVAS_H - 3, CANVAS_W, 3);

    // Animated crisp monochrome pixel ripples
    const shift = Math.floor(this.elapsed * 9) % 28;
    for (let row = 0; row < 3; row++) {
      const ry = WATER_Y + 4 + row * 4;
      ctx.fillStyle = row === 0 ? PAL.white : row === 1 ? PAL.g6 : PAL.white;
      for (let x = -28; x < CANVAS_W + 28; x += 28) {
        const rx = x + (row % 2 === 0 ? shift : 28 - shift);
        ctx.fillRect(rx, ry, 9 - row * 2, 1);
      }
    }

    // Left bank crisp black swaying pixel reeds
    const sway = Math.round(Math.sin(this.elapsed * 2.1));
    ctx.fillStyle = PAL.ink;
    const reedXs = [9, 13, 21, 74, 81];
    for (let i = 0; i < reedXs.length; i++) {
      const rx = reedXs[i];
      ctx.fillRect(rx, GROUND_Y - 5, 1, 5);
      ctx.fillRect(rx + (i % 2 ? sway : 0), GROUND_Y - 8, 1, 3);
    }
  }

  _drawQueuedBirds(ctx) {
    for (let i = 0; i < this.queue.length; i++) {
      const id = this.queue[i];
      const qx = 34 - i * 11;
      if (qx < 6) continue;
      const hop = Math.max(0, Math.sin(this.elapsed * 4.2 + i * 1.4)) * 1.4;
      const qy = GROUND_Y - 5 - hop;
      this._drawBird(ctx, id, qx, qy, 0.85, false, false);
    }
  }

  _drawSlingshotBack(ctx) {
    // Crisp black-outlined monochrome stone plinth
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 8, GROUND_Y - 4, 17, 4);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(SLING_X - 7, GROUND_Y - 3, 15, 2);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X - 7, GROUND_Y - 3, 15, 1);

    // Main timber stem + back fork (pure black outline + dark charcoal fill + white specular edge)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 3, SLING_Y + 7, 7, GROUND_Y - SLING_Y - 11);
    ctx.fillStyle = PAL.g6;
    ctx.fillRect(SLING_X - 2, SLING_Y + 8, 5, GROUND_Y - SLING_Y - 12);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(SLING_X - 1, SLING_Y + 8, 1, GROUND_Y - SLING_Y - 13);

    // Back fork prong (right)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X + 1, SLING_Y - 2, 5, 11);
    ctx.fillStyle = PAL.g5;
    ctx.fillRect(SLING_X + 2, SLING_Y - 1, 3, 9);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X + 2, SLING_Y, 1, 7);

    // Back elastic band when aiming
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y;
      this._drawPixelLine(ctx, SLING_X + 3, SLING_Y + 1, Math.round(bx), Math.round(by), PAL.g5);
    }
  }

  _drawSlingshotFront(ctx) {
    // Front elastic band + ink leather pouch
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y;
      this._drawPixelLine(ctx, SLING_X - 3, SLING_Y + 1, Math.round(bx), Math.round(by), PAL.ink);
      if (this.dragging) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 1, 4, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(Math.round(bx) - 1, Math.round(by), 1, 1);
      }
    }

    // Front fork prong (left)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 5, SLING_Y - 2, 5, 11);
    ctx.fillStyle = PAL.g6;
    ctx.fillRect(SLING_X - 4, SLING_Y - 1, 3, 9);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X - 4, SLING_Y, 1, 7);
  }

  _drawPixelLine(ctx, x0, y0, x1, y1, color) {
    ctx.fillStyle = color;
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let cx = x0;
    let cy = y0;
    for (let guard = 0; guard < 180; guard++) {
      ctx.fillRect(cx, cy, 1, 1);
      if (cx === x1 && cy === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  _drawTrajectory(ctx) {
    if (!this.dragging || !this.loadedBird) return;
    const dx = SLING_X - this.dragX;
    const dy = SLING_Y - this.dragY;
    if (Math.hypot(dx, dy) < 4.5) return;

    const vx = dx * LAUNCH_MULT;
    const vy = dy * LAUNCH_MULT;

    for (let i = 1; i <= 15; i++) {
      const t = i * 0.068;
      const px = Math.round(this.dragX + vx * t);
      const py = Math.round(this.dragY + vy * t + 0.5 * GRAVITY * t * t);
      if (px > CANVAS_W - 2 || py > GROUND_Y - 1) break;
      if (i < 6) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(px - 1, py - 1, 3, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(px, py, 1, 1);
      } else {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }

  _drawTrails(ctx) {
    for (let i = 0; i < this.trails.length; i++) {
      const t = this.trails[i];
      ctx.globalAlpha = 0.25 + (i / this.trails.length) * 0.65;
      ctx.fillStyle = t.color;
      ctx.fillRect(Math.round(t.x), Math.round(t.y), t.r, t.r);
    }
    ctx.globalAlpha = 1;
  }

  // Pure High-Contrast Black & White Pixel Birds
  _drawBird(ctx, type, x, y, scale, alert, flash) {
    const cx = Math.round(x);
    const cy = Math.round(y);

    ctx.save();
    ctx.translate(cx, cy);
    if (scale !== 1) ctx.scale(scale, scale);

    if (flash) {
      // Crisp 1-bit inverted shockwave ring
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-8, -6, 16, 12);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-7, -5, 14, 10);
    }

    if (type === 'milu') {
      // 麋鹿团子: high-contrast monochrome deer ball with crisp black antlers
      ctx.fillStyle = PAL.ink;
      // Branching pixel antlers
      ctx.fillRect(-3, -9, 1, 4);
      ctx.fillRect(-5, -10, 2, 1);
      ctx.fillRect(-4, -8, 1, 1);
      ctx.fillRect(2, -9, 1, 4);
      ctx.fillRect(3, -10, 2, 1);
      ctx.fillRect(3, -8, 1, 1);
      // Outer ink silhouette
      ctx.fillRect(-6, -4, 12, 9);
      ctx.fillRect(-5, -5, 10, 11);
      ctx.fillRect(-4, -6, 8, 12);
      // Shaded mid-gray body + crisp white highlight
      ctx.fillStyle = PAL.g5;
      ctx.fillRect(-5, -4, 10, 8);
      ctx.fillRect(-4, -5, 8, 10);
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(-4, -4, 7, 6);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-3, -4, 3, 2);
      // Crisp white muzzle & black nose/eye
      ctx.fillStyle = PAL.white;
      ctx.fillRect(1, 0, 4, 3);
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(4, 1, 1, 1);
      ctx.fillRect(1, -2, 1, alert ? 2 : 1);
      if (alert) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, -3, 3, 1);
      }
    } else if (type === 'crane') {
      // 湿地丹顶鹤: pure white crane with ink outline, black tail plumes & distinctive crown spot
      ctx.fillStyle = PAL.ink;
      // Black tail plumes
      ctx.fillRect(-7, -1, 3, 3);
      ctx.fillRect(-6, -2, 2, 1);
      // Crisp black outline
      ctx.fillRect(-5, -3, 10, 7);
      ctx.fillRect(-4, -4, 8, 9);
      ctx.fillRect(-3, -5, 6, 10);
      // Crisp pure white plumage
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-4, -3, 8, 6);
      ctx.fillRect(-3, -4, 6, 8);
      // Subtle gray underside feather shade
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(-3, 1, 5, 2);
      // Iconic black crown crest (with crisp white rim)
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(0, -6, 3, 2);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(1, -6, 1, 1);
      // Black wing bar & sharp beak
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-3, -1, 4, 2);
      ctx.fillStyle = PAL.g6;
      ctx.fillRect(4, -1, 4, 2);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(5, -1, 2, 1);
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(2, -2, 1, 1);
    } else {
      // 花海小雀: compact 1-bit tuxedo sparrow (black cap & wing, white cheek & belly)
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-5, -3, 10, 7);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.fillRect(-3, -5, 6, 9);
      // Dark cap & back
      ctx.fillStyle = PAL.g6;
      ctx.fillRect(-4, -3, 8, 3);
      ctx.fillRect(-3, -4, 6, 2);
      // Crisp white cheek & belly
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-2, 0, 6, 3);
      ctx.fillRect(1, -2, 3, 2);
      // Tiny white wing glint
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-3, -2, 2, 1);
      // Pointed black beak & sharp eye
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(4, -1, 3, 2);
      ctx.fillRect(2, -2, 1, 1);
    }

    ctx.restore();
  }

  // Crisp High-Contrast Monochrome Destructible Blocks
  _drawBlocks(ctx) {
    for (const blk of this.blocks) {
      if (blk.dead) continue;
      const x = Math.round(blk.x);
      const y = Math.round(blk.y);
      const w = Math.round(blk.w);
      const h = Math.round(blk.h);
      const damaged = blk.hp < blk.maxHp * 0.58;

      ctx.save();
      if (Math.abs(blk.rot) > 0.04) {
        ctx.translate(x + w * 0.5, y + h * 0.5);
        ctx.rotate(blk.rot);
        ctx.translate(-w * 0.5, -h * 0.5);
      } else {
        ctx.translate(x, y);
      }

      if (blk.hitFlash > 0) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, Math.max(0, w - 2), Math.max(0, h - 2));
        ctx.restore();
        continue;
      }

      if (blk.mat === 'brick') {
        // Dark charcoal bricks with razor-sharp white mortar courses & ink border
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g6;
        ctx.fillRect(1, 1, w - 2, h - 2);
        // Crisp white staggered mortar lines
        ctx.fillStyle = PAL.paper;
        for (let ry = 4, row = 0; ry < h - 1; ry += 5, row++) {
          ctx.fillRect(1, ry, w - 2, 1);
          const startX = row % 2 === 0 ? 4 : 7;
          for (let rx = startX; rx < w - 2; rx += 7) {
            ctx.fillRect(rx, Math.max(1, ry - 4), 1, 4);
          }
        }
        // Subtle inner highlight edge
        ctx.fillStyle = PAL.g4;
        ctx.fillRect(1, 1, w - 2, 1);
      } else if (blk.mat === 'stone') {
        // Cut limestone block with crisp 1-bit bevel & corner stipple
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g2;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, 1);
        ctx.fillRect(1, 1, 1, h - 2);
        ctx.fillStyle = PAL.g5;
        ctx.fillRect(1, h - 2, w - 2, 1);
        ctx.fillRect(w - 2, 1, 1, h - 2);
        // Stone texture dots
        ctx.fillStyle = PAL.g4;
        if (w >= 10 && h >= 10) {
          ctx.fillRect(3, 3, 1, 1);
          ctx.fillRect(w - 4, h - 4, 1, 1);
          ctx.fillRect(Math.floor(w * 0.5), Math.floor(h * 0.5), 1, 1);
        }
      } else if (blk.mat === 'wood') {
        // Hatched monochrome timber beam with end-cap rivets
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, 1);
        ctx.fillStyle = PAL.g6;
        if (w > h) {
          ctx.fillRect(3, Math.floor(h * 0.5), Math.max(1, w - 6), 1);
          // Diagonal wood grain hatches
          for (let gx = 5; gx < w - 5; gx += 8) {
            ctx.fillRect(gx, 2, 1, 1);
            ctx.fillRect(gx + 1, Math.min(h - 2, 3), 1, 1);
          }
          ctx.fillRect(2, 2, 1, 1);
          ctx.fillRect(w - 3, 2, 1, 1);
        } else {
          ctx.fillRect(Math.floor(w * 0.5), 3, 1, Math.max(1, h - 6));
          for (let gy = 5; gy < h - 5; gy += 6) {
            ctx.fillRect(2, gy, 1, 1);
            ctx.fillRect(Math.min(w - 2, 3), gy + 1, 1, 1);
          }
        }
      } else if (blk.mat === 'glass') {
        // Crisp 2x2 Bayer-dithered glass pane with diagonal specular shine
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, h - 2);
        if (this._glassDither) {
          ctx.fillStyle = this._glassDither;
          ctx.fillRect(1, 1, w - 2, h - 2);
        }
        // Crisp white diagonal shine pixels
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, Math.max(1, w - 3), 1);
        ctx.fillRect(1, 1, 1, Math.max(1, h - 3));
        ctx.fillStyle = PAL.g5;
        for (let d = 2; d < Math.min(w, h) - 1; d += 3) {
          ctx.fillRect(d, d, 1, 1);
        }
      } else if (blk.mat === 'container') {
        // Corrugated monochrome shipping container
        const base = blk.tint === 'dark' ? PAL.g6 : blk.tint === 'light' ? PAL.g3 : PAL.g5;
        const hi = blk.tint === 'dark' ? PAL.g4 : PAL.white;
        const rib = blk.tint === 'dark' ? PAL.ink : PAL.g6;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = base;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = hi;
        ctx.fillRect(1, 1, w - 2, 1);
        // Corrugated vertical ribs
        for (let rx = 4; rx < w - 3; rx += 4) {
          ctx.fillStyle = rib;
          ctx.fillRect(rx, 3, 1, h - 5);
          ctx.fillStyle = hi;
          ctx.fillRect(rx + 1, 3, 1, h - 6);
        }
        // Corner casting brackets
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(1, 1, 2, 2);
        ctx.fillRect(w - 3, 1, 2, 2);
        ctx.fillRect(1, h - 3, 2, 2);
        ctx.fillRect(w - 3, h - 3, 2, 2);
      }

      // High-contrast jagged pixel fracture lines when damaged
      if (damaged) {
        const mx = Math.floor(w * 0.5);
        const my = Math.floor(h * 0.5);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(mx - 2, my - 2, 1, 2);
        ctx.fillRect(mx - 1, my, 2, 1);
        ctx.fillRect(mx, my + 1, 1, 2);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(mx - 1, my - 2, 1, 2);
        ctx.fillRect(mx, my, 2, 1);
        ctx.fillRect(mx + 1, my + 1, 1, 2);
      }

      ctx.restore();
    }
  }

  // Pure Monochrome High-Contrast Targets
  _drawTargets(ctx) {
    for (const t of this.targets) {
      if (t.dead) continue;
      const x = Math.round(t.x);
      const y = Math.round(t.y + (t.awake ? 0 : Math.sin(this.elapsed * 3.1 + t.phase) * 0.6));

      if (t.hitFlash > 0) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x, y, 10, 10);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 1, y + 1, 8, 8);
        continue;
      }

      if (t.kind === 'emblem') {
        // Crisp 1-bit octagonal 丰中校徽 seal target
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 1, y, 8, 10);
        ctx.fillRect(x, y + 1, 10, 8);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 2, y + 1, 6, 8);
        ctx.fillRect(x + 1, y + 2, 8, 6);
        ctx.fillStyle = PAL.g2;
        ctx.fillRect(x + 2, y + 2, 6, 6);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 2, 2, 6);
        ctx.fillRect(x + 2, y + 4, 6, 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 4, y + 4, 2, 2);
      } else if (t.kind === 'tulip') {
        // High-contrast monochrome pixel tulip target
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 6, 2, 4);
        ctx.fillRect(x + 2, y + 7, 2, 2);
        ctx.fillRect(x + 6, y + 7, 2, 2);
        // Flower cup outline
        ctx.fillRect(x + 1, y + 1, 8, 5);
        ctx.fillRect(x + 2, y, 2, 1);
        ctx.fillRect(x + 6, y, 2, 1);
        ctx.fillRect(x + 4, y, 2, 2);
        // Monochrome petal fill + white highlight
        ctx.fillStyle = t.tint || PAL.g5;
        ctx.fillRect(x + 2, y + 2, 6, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 3, y + 2, 1, 3);
        ctx.fillRect(x + 6, y + 2, 1, 2);
      } else if (t.kind === 'lantern') {
        // Monochrome 二卯酉河灯笼 target with blinking paper core
        const glow = Math.sin(this.elapsed * 4.5 + t.phase) > 0;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 3, y, 4, 1);
        ctx.fillRect(x + 3, y + 9, 4, 1);
        ctx.fillRect(x + 1, y + 1, 8, 8);
        ctx.fillStyle = glow ? PAL.white : PAL.g1;
        ctx.fillRect(x + 2, y + 2, 6, 6);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 2, 2, 6);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 4, y + 3, 2, 3);
      } else {
        // Monochrome 大丰港灯塔信标 beacon target
        const pulse = (Math.sin(this.elapsed * 5 + t.phase) + 1) * 0.5;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 1, y + 7, 8, 3);
        ctx.fillRect(x + 2, y + 3, 6, 5);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 3, y + 4, 4, 3);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 3, y + 5, 4, 1);
        // Blinking monochrome beacon lantern
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 2, y, 6, 4);
        ctx.fillStyle = pulse > 0.45 ? PAL.white : PAL.g3;
        ctx.fillRect(x + 3, y + 1, 4, 2);
      }
    }
  }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  _drawPopups(ctx) {
    for (const pop of this.popups) {
      ctx.globalAlpha = clamp((pop.life / pop.maxLife) * 1.35, 0, 1);
      drawPixelText(ctx, pop.text, pop.x, pop.y, pop.color, PAL.white);
    }
    ctx.globalAlpha = 1;
  }
}


// ==================== DEDICATED OFFSCREENCANVAS WEB WORKER ====================
// Self-contained inline Blob Worker script (ZERO outer module references, 100% esbuild-minify safe)
const WORKER_SOURCE = `(function () {
  'use strict';
  const scheduleFrame = typeof self.requestAnimationFrame === 'function'
    ? function (cb) { return self.requestAnimationFrame(cb); }
    : function (cb) { return self.setTimeout(function () { cb(performance.now()); }, 16); };
  const cancelFrame = typeof self.cancelAnimationFrame === 'function'
    ? function (id) { self.cancelAnimationFrame(id); }
    : function (id) { self.clearTimeout(id); };

const CANVAS_W = 320;
const CANVAS_H = 168;
const GROUND_Y = 144;
const WATER_Y = 152;
const SLING_X = 52;
const SLING_Y = 112;
const MAX_PULL = 30;
const LAUNCH_MULT = 7.15;
const GRAVITY = 282;

const BG_CYCLE_INTERVAL = 7.0;
const BG_TRANS_DURATION = 0.85;

// Strictly Pure Monochrome Black & White Palette (ZERO chromatic colors)
const PAL = {
  white: '#ffffff',
  paper: '#f6f6f6',
  paperMid: '#efefef',
  paperLow: '#e6e6e6',
  g1: '#d8d8d8', // lightest haze / cloud shadow / distant silhouette
  g2: '#c8c8c8', // landmark far silhouette
  g3: '#a8a8a8', // landmark mid facade / wood base / glass tint
  g4: '#888888', // landmark fine detail / stone shade
  g5: '#6e6e6e', // mid-dark shade / dithered accents
  g6: '#383838', // deep charcoal / brick body / dark accents
  ink: '#141414', // pure ink black (foreground outlines, slingshot, active silhouettes)
  black: '#0a0a0a'
};

// 6 Iconic Dafeng Architectural Landmarks for the Background Carousel
const LANDMARKS = [
  { id: 'fz', name: '江苏省大丰高级中学' },
  { id: 'huahai', name: '荷兰花海 · 郁金香风车' },
  { id: 'ermaoyou', name: '二卯酉河 · 人民桥与白栏河岸' },
  { id: 'port', name: '大丰港 · 集装箱岸桥与灯塔' },
  { id: 'milu', name: '中华麋鹿园 · 巨型鹿角牌楼与望鹿楼' },
  { id: 'riyuehu', name: '日月湖 · 斜拉桥与湖心亭' }
];

// 4×4 Bayer ordered-dither threshold matrix (0..15)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

const MATERIALS = {
  glass: { hp: 22, mass: 0.7, score: 60, bounce: 0.25 },
  wood: { hp: 42, mass: 1.0, score: 90, bounce: 0.22 },
  brick: { hp: 66, mass: 1.45, score: 120, bounce: 0.16 },
  stone: { hp: 82, mass: 1.75, score: 130, bounce: 0.14 },
  container: { hp: 56, mass: 1.35, score: 110, bounce: 0.18 }
};

const BIRD_DEFS = {
  milu: {
    id: 'milu',
    name: '麋鹿团子',
    tag: '重击破砖',
    hint: '重型稳击 · 空中点按沉坠',
    radius: 5.2,
    mass: 1.55,
    brickMult: 1.75,
    woodMult: 1.2,
    glassMult: 1.15
  },
  crane: {
    id: 'crane',
    name: '湿地丹顶鹤',
    tag: '空中冲刺',
    hint: '飞行中点击屏幕极速冲刺',
    radius: 4.8,
    mass: 1.05,
    brickMult: 1.05,
    woodMult: 1.35,
    glassMult: 1.3
  },
  sparrow: {
    id: 'sparrow',
    name: '花海小雀',
    tag: '空中三分',
    hint: '飞行中点击屏幕分裂三只',
    radius: 4.1,
    mass: 0.85,
    brickMult: 0.85,
    woodMult: 1.1,
    glassMult: 1.85
  }
};

// 3×5 crisp bitmap glyphs for pixel score popups & banners
const GLYPHS = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '001', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  '+': ['000', '010', '111', '010', '000'],
  '-': ['000', '000', '111', '000', '000'],
  '!': ['010', '010', '010', '000', '010'],
  '.': ['000', '000', '000', '000', '010'],
  '/': ['001', '001', '010', '100', '100'],
  'A': ['010', '101', '111', '101', '101'],
  'B': ['110', '101', '110', '101', '110'],
  'C': ['111', '100', '100', '100', '111'],
  'D': ['110', '101', '101', '101', '110'],
  'E': ['111', '100', '110', '100', '111'],
  'F': ['111', '100', '110', '100', '100'],
  'G': ['111', '100', '101', '101', '111'],
  'H': ['101', '101', '111', '101', '101'],
  'I': ['111', '010', '010', '010', '111'],
  'K': ['101', '101', '110', '101', '101'],
  'L': ['100', '100', '100', '100', '111'],
  'M': ['101', '111', '111', '101', '101'],
  'N': ['111', '101', '101', '101', '101'],
  'O': ['111', '101', '101', '101', '111'],
  'P': ['111', '101', '111', '100', '100'],
  'R': ['110', '101', '110', '101', '101'],
  'S': ['111', '100', '111', '001', '111'],
  'T': ['111', '010', '010', '010', '010'],
  'U': ['101', '101', '101', '101', '111'],
  'W': ['101', '101', '111', '111', '101'],
  'X': ['101', '101', '010', '101', '101'],
  'Y': ['101', '101', '010', '010', '010'],
  ' ': ['00', '00', '00', '00', '00']
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawPixelText(ctx, text, cx, y, color, shadowColor = PAL.white) {
  const str = String(text).toUpperCase();
  let totalW = 0;
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] || GLYPHS[' '];
    totalW += g[0].length + 1;
  }
  totalW = Math.max(0, totalW - 1);
  let ox = Math.round(cx - totalW * 0.5);
  const oy = Math.round(y);
  for (let i = 0; i < str.length; i++) {
    const g = GLYPHS[str[i]] || GLYPHS[' '];
    for (let r = 0; r < g.length; r++) {
      const row = g[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          if (shadowColor) {
            ctx.fillStyle = shadowColor;
            ctx.fillRect(ox + c + 1, oy + r + 1, 1, 1);
          }
          ctx.fillStyle = color;
          ctx.fillRect(ox + c, oy + r, 1, 1);
        }
      }
    }
    ox += g[0].length + 1;
  }
}

// Create a 2x2 or 4x4 monochrome Bayer pixel-dither CanvasPattern
function createBayerPattern(ctx, color, level, size = 4) {
  if (typeof OffscreenCanvas === 'undefined') return color;
  const tile = new OffscreenCanvas(size, size);
  const tctx = tile.getContext('2d');
  if (!tctx) return color;
  tctx.fillStyle = color;
  if (size === 2) {
    // 2x2 checkerboard / sparse stipple (level 1..3)
    const m2 = [
      [0, 2],
      [3, 1]
    ];
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        if (m2[y][x] < level) tctx.fillRect(x, y, 1, 1);
      }
    }
  } else {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        if (BAYER_4X4[y][x] < level) tctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return ctx.createPattern(tile, 'repeat') || color;
}

// 4 Handcrafted Destructible Dafeng Stages (all stacked cleanly onto GROUND_Y = 144)
const STAGES = [
  {
    name: '丰中红墙门楼',
    short: '丰中门楼',
    targetName: '校徽',
    birds: ['milu', 'crane', 'sparrow', 'milu', 'crane'],
    build() {
      return {
        blocks: [
          { x: 186, y: 112, w: 12, h: 32, mat: 'brick' },
          { x: 214, y: 112, w: 10, h: 32, mat: 'brick' },
          { x: 248, y: 112, w: 10, h: 32, mat: 'brick' },
          { x: 274, y: 112, w: 12, h: 32, mat: 'brick' },
          { x: 184, y: 106, w: 42, h: 6, mat: 'wood' },
          { x: 246, y: 106, w: 42, h: 6, mat: 'wood' },
          { x: 214, y: 100, w: 44, h: 6, mat: 'brick' },
          { x: 218, y: 78, w: 8, h: 22, mat: 'brick' },
          { x: 246, y: 78, w: 8, h: 22, mat: 'brick' },
          { x: 210, y: 72, w: 52, h: 6, mat: 'wood' },
          { x: 222, y: 66, w: 28, h: 6, mat: 'stone' }
        ],
        targets: [
          { x: 231, y: 134, kind: 'emblem' },
          { x: 231, y: 90, kind: 'emblem' },
          { x: 261, y: 134, kind: 'emblem' }
        ]
      };
    }
  },
  {
    name: '荷兰花海风车',
    short: '荷兰花海',
    targetName: '郁金香',
    birds: ['sparrow', 'crane', 'milu', 'sparrow', 'crane'],
    build() {
      return {
        blocks: [
          { x: 186, y: 122, w: 6, h: 22, mat: 'glass' },
          { x: 216, y: 122, w: 6, h: 22, mat: 'glass' },
          { x: 184, y: 116, w: 40, h: 6, mat: 'wood' },
          { x: 236, y: 116, w: 10, h: 28, mat: 'stone' },
          { x: 274, y: 116, w: 10, h: 28, mat: 'stone' },
          { x: 234, y: 110, w: 52, h: 6, mat: 'wood' },
          { x: 242, y: 86, w: 8, h: 24, mat: 'brick' },
          { x: 270, y: 86, w: 8, h: 24, mat: 'brick' },
          { x: 256, y: 92, w: 8, h: 18, mat: 'glass' },
          { x: 240, y: 80, w: 40, h: 6, mat: 'wood' },
          { x: 248, y: 68, w: 24, h: 12, mat: 'wood' }
        ],
        targets: [
          { x: 199, y: 134, kind: 'tulip', tint: PAL.g6 },
          { x: 199, y: 106, kind: 'tulip', tint: PAL.g4 },
          { x: 255, y: 134, kind: 'tulip', tint: PAL.g5 }
        ]
      };
    }
  },
  {
    name: '二卯酉河白栏桥',
    short: '白栏桥',
    targetName: '河灯',
    birds: ['crane', 'sparrow', 'milu', 'crane', 'sparrow'],
    build() {
      return {
        blocks: [
          { x: 184, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 232, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 280, y: 118, w: 12, h: 26, mat: 'stone' },
          { x: 180, y: 112, w: 58, h: 6, mat: 'stone' },
          { x: 238, y: 112, w: 58, h: 6, mat: 'stone' },
          { x: 186, y: 100, w: 6, h: 12, mat: 'glass' },
          { x: 284, y: 100, w: 6, h: 12, mat: 'glass' },
          { x: 214, y: 86, w: 8, h: 26, mat: 'wood' },
          { x: 254, y: 86, w: 8, h: 26, mat: 'wood' },
          { x: 206, y: 80, w: 64, h: 6, mat: 'wood' },
          { x: 224, y: 74, w: 28, h: 6, mat: 'brick' }
        ],
        targets: [
          { x: 209, y: 134, kind: 'lantern' },
          { x: 257, y: 134, kind: 'lantern' },
          { x: 233, y: 102, kind: 'lantern' }
        ]
      };
    }
  },
  {
    name: '大丰港集装箱堆场',
    short: '大丰港',
    targetName: '灯塔信标',
    birds: ['milu', 'sparrow', 'crane', 'milu', 'sparrow'],
    build() {
      return {
        blocks: [
          { x: 182, y: 126, w: 32, h: 18, mat: 'container', tint: 'dark' },
          { x: 220, y: 126, w: 32, h: 18, mat: 'container', tint: 'mid' },
          { x: 260, y: 126, w: 32, h: 18, mat: 'container', tint: 'light' },
          { x: 188, y: 108, w: 30, h: 18, mat: 'container', tint: 'light' },
          { x: 258, y: 108, w: 30, h: 18, mat: 'container', tint: 'dark' },
          { x: 214, y: 102, w: 50, h: 6, mat: 'wood' },
          { x: 224, y: 82, w: 6, h: 20, mat: 'glass' },
          { x: 248, y: 82, w: 6, h: 20, mat: 'glass' },
          { x: 220, y: 76, w: 38, h: 6, mat: 'stone' }
        ],
        targets: [
          { x: 198, y: 98, kind: 'beacon' },
          { x: 234, y: 92, kind: 'beacon' },
          { x: 268, y: 98, kind: 'beacon' }
        ]
      };
    }
  }
];

class WorkerSlingshotEngine {
  constructor(canvas, initialBestScore = 0) {
    this.canvas = canvas;
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;

    this.rafId = 0;
    this.lastTime = 0;
    this.elapsed = 0;
    this.disposed = false;

    this.stageIndex = 0;
    this.score = 0;
    this.bestScore = Number.isFinite(initialBestScore) && initialBestScore > 0 ? Math.floor(initialBestScore) : 0;
    this.combo = 0;

    this.bgIndex = 0;
    this.bgPrevIndex = 0;
    this.bgTimer = 0;
    this.bgTransProgress = 1;

    this._initPixelBuffers();

    this.blocks = [];
    this.targets = [];
    this.queue = [];
    this.activeBirds = [];
    this.particles = [];
    this.popups = [];
    this.trails = [];

    this.loadedBird = null;
    this.dragging = false;
    this.dragX = SLING_X;
    this.dragY = SLING_Y;
    this.activePointerId = null;

    this.flightTimer = 0;
    this.settleTimer = 0;
    this.stageBanner = '';
    this.stageBannerTimer = 0;
    this.stageState = 'playing';
    this.stageEndTimer = 0;
    this.shakeTimer = 0;
    this.shakeMag = 0;
    this.interacted = false;
    this.lastPointerAt = 0;

    this.clouds = [
      { x: 32, y: 19, w: 30, speed: 2.1 },
      { x: 126, y: 12, w: 38, speed: 1.5 },
      { x: 218, y: 21, w: 28, speed: 2.4 },
      { x: 286, y: 14, w: 34, speed: 1.8 }
    ];

    this._loop = this._loop.bind(this);
    this.loadStage(0, false);
    this.start();
  }

  _initPixelBuffers() {
    this._bayerMaskPatterns = [];
    this._glassDither = null;
    this._skyDither = null;
    this._groundDither = null;
    this._beamDither = null;
    this._bgCurrCanvas = null;
    this._bgCurrCtx = null;
    this._bgMaskCanvas = null;
    this._bgMaskCtx = null;
    this._staticBgCache = new Array(LANDMARKS.length).fill(null);

    if (typeof OffscreenCanvas === 'undefined' || !this.ctx) return;

    const cCurr = new OffscreenCanvas(CANVAS_W, GROUND_Y);
    const ctxCurr = cCurr.getContext('2d');
    if (ctxCurr) {
      ctxCurr.imageSmoothingEnabled = false;
      this._bgCurrCanvas = cCurr;
      this._bgCurrCtx = ctxCurr;
    }

    const cMask = new OffscreenCanvas(CANVAS_W, GROUND_Y);
    const ctxMask = cMask.getContext('2d');
    if (ctxMask) {
      ctxMask.imageSmoothingEnabled = false;
      this._bgMaskCanvas = cMask;
      this._bgMaskCtx = ctxMask;
      for (let lvl = 0; lvl < 16; lvl++) {
        this._bayerMaskPatterns.push(createBayerPattern(ctxMask, '#000000', lvl + 1, 4));
      }
    }

    // Crisp monochrome 2x2 Bayer textures for glass, sky mist, ground stipple & lighthouse beam
    this._glassDither = createBayerPattern(this.ctx, PAL.g2, 2, 2);
    this._skyDither = createBayerPattern(this.ctx, PAL.paperLow, 1, 2);
    this._groundDither = createBayerPattern(this.ctx, PAL.g5, 1, 2);
    this._beamDither = createBayerPattern(this.ctx, PAL.g2, 2, 2);
  }

  start() {
    if (this.disposed || this.rafId) return;
    this.lastTime = performance.now();
    this.rafId = scheduleFrame(this._loop);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) {
      cancelFrame(this.rafId);
      this.rafId = 0;
    }
    if (this._staticBgCache) this._staticBgCache.fill(null);
  }

  _playSfx(kind) {
    self.postMessage({ type: 'sfx', kind });
  }

  _emitState() {
    self.postMessage({
      type: 'state',
      dragging: this.dragging,
      hasActiveBirds: this.activeBirds.length > 0
    });
  }

  markInteracted() {
    if (!this.interacted) {
      this.interacted = true;
      self.postMessage({ type: 'interact' });
      this._emitHud();
    }
  }

  nextLandmark(fromUser = false) {
    if (fromUser) {
      this.markInteracted();
      this._playSfx('ui');
    }
    this.bgPrevIndex = this.bgIndex;
    this.bgIndex = (this.bgIndex + 1) % LANDMARKS.length;
    this.bgTimer = 0;
    this.bgTransProgress = 0;
    this._emitHud();
  }

  loadStage(idx, resetScore = false) {
    this.stageIndex = ((idx % STAGES.length) + STAGES.length) % STAGES.length;
    if (resetScore) this.score = 0;

    const spec = STAGES[this.stageIndex];
    const data = spec.build();

    this.blocks = data.blocks.map((b) => {
      const mat = MATERIALS[b.mat] || MATERIALS.wood;
      return {
        x: b.x,
        y: b.y,
        w: b.w,
        h: b.h,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        mat: b.mat,
        tint: b.tint || null,
        hp: mat.hp,
        maxHp: mat.hp,
        mass: mat.mass,
        bounce: mat.bounce,
        score: mat.score,
        awake: false,
        hitFlash: 0,
        dead: false
      };
    });

    this.targets = data.targets.map((t, i) => ({
      x: t.x,
      y: t.y,
      w: 10,
      h: 10,
      vx: 0,
      vy: 0,
      kind: t.kind,
      tint: t.tint || PAL.g6,
      hp: 24,
      maxHp: 24,
      awake: false,
      hitFlash: 0,
      dead: false,
      phase: i * 1.7
    }));

    this.queue = spec.birds.slice();
    this.activeBirds = [];
    this.particles = [];
    this.popups = [];
    this.trails = [];
    this.dragging = false;
    this.activePointerId = null;
    this.flightTimer = 0;
    this.settleTimer = 0;
    this.stageState = 'playing';
    this.stageEndTimer = 0;
    this.combo = 0;
    this.stageBanner = 'STAGE ' + (this.stageIndex + 1);
    this.stageBannerTimer = 1.6;

    this._loadNextBird();
    this._emitHud();
  }

  resetStage() {
    this.markInteracted();
    this._playSfx('ui');
    this.loadStage(this.stageIndex, false);
  }

  selectStage(idx) {
    this.markInteracted();
    this._playSfx('ui');
    this.loadStage(idx, false);
  }

  _loadNextBird() {
    if (this.queue.length > 0) {
      const id = this.queue.shift();
      this.loadedBird = {
        type: id,
        def: BIRD_DEFS[id] || BIRD_DEFS.milu,
        x: SLING_X,
        y: SLING_Y
      };
      this.dragX = SLING_X;
      this.dragY = SLING_Y;
    } else {
      this.loadedBird = null;
    }
    this._emitHud();
  }

  _emitHud() {
    const spec = STAGES[this.stageIndex];
    const lm = LANDMARKS[this.bgIndex] || LANDMARKS[0];
    const currentBird = this.loadedBird
      ? this.loadedBird.def
      : this.activeBirds[0]
        ? this.activeBirds[0].def
        : null;
    const remainingBirds = this.queue.length + (this.loadedBird ? 1 : 0);
    const remainingTargets = this.targets.filter((t) => !t.dead).length;
    self.postMessage({
      type: 'hud',
      score: this.score,
      bestScore: this.bestScore,
      birdsLeft: remainingBirds,
      stageIdx: this.stageIndex,
      stageIndex: this.stageIndex,
      stageCount: STAGES.length,
      stageName: spec.name,
      stageShort: spec.short,
      bgIdx: this.bgIndex,
      landmarkIndex: this.bgIndex,
      landmarkCount: LANDMARKS.length,
      bgName: lm.name,
      landmarkName: lm.name,
      bird: currentBird ? { id: currentBird.id, name: currentBird.name, tag: currentBird.tag, hint: currentBird.hint } : null,
      remainingBirds: remainingBirds,
      remainingTargets: remainingTargets,
      interacted: this.interacted,
      stageState: this.stageState,
      dragging: this.dragging,
      hasActiveBirds: this.activeBirds.length > 0
    });
  }

  onPointerDown(px, py, pointerId) {
    if (this.disposed) return;
    this.markInteracted();
    this.lastPointerAt = performance.now();

    if (this.activeBirds.length > 0 && !this.dragging) {
      if (this._triggerActiveAbility()) return;
    }

    if (this.loadedBird && this.stageState === 'playing') {
      const dx = px - SLING_X;
      const dy = py - SLING_Y;
      if (dx * dx + dy * dy <= 44 * 44 || px < 118) {
        this.dragging = true;
        this.activePointerId = pointerId;
        this._updateDrag(px, py);
        this._playSfx('pull');
        this._emitState();
      }
    }
  }

  onPointerMove(px, py, pointerId) {
    if (!this.dragging || this.disposed) return;
    if (this.activePointerId !== null && pointerId !== this.activePointerId) return;
    this.lastPointerAt = performance.now();
    this._updateDrag(px, py);
  }

  onPointerUp(pointerId) {
    if (!this.dragging || this.disposed) return;
    if (this.activePointerId !== null && pointerId !== this.activePointerId) return;
    this.lastPointerAt = performance.now();
    this.dragging = false;
    this.activePointerId = null;

    const dx = SLING_X - this.dragX;
    const dy = SLING_Y - this.dragY;
    const dist = Math.hypot(dx, dy);

    if (dist < 4.5 || !this.loadedBird) {
      this.dragX = SLING_X;
      this.dragY = SLING_Y;
      this._emitState();
      return;
    }

    this._launchBird(dx * LAUNCH_MULT, dy * LAUNCH_MULT);
  }

  onKeyDown(code) {
    if (this.disposed || !this.interacted) return;
    if (code === 'Space' && this.activeBirds.length > 0) {
      this._triggerActiveAbility();
    }
  }

  _updateDrag(px, py) {
    let dx = px - SLING_X;
    let dy = py - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    // Keep bird above ground while aiming
    const ny = Math.min(GROUND_Y - 7, SLING_Y + dy);
    this.dragX = clamp(SLING_X + dx, 14, SLING_X + 18);
    this.dragY = clamp(ny, 44, GROUND_Y - 7);
  }

  _launchBird(vx, vy) {
    const loaded = this.loadedBird;
    if (!loaded) return;
    this.loadedBird = null;
    this.combo = 0;
    this.flightTimer = 0;
    this.settleTimer = 0;
    this.trails = [];

    this.activeBirds.push({
      type: loaded.type,
      def: loaded.def,
      x: this.dragX,
      y: this.dragY,
      vx,
      vy,
      r: loaded.def.radius,
      mass: loaded.def.mass,
      abilityUsed: false,
      mini: false,
      hitCount: 0,
      alive: true,
      trailAccum: 0,
      dashFlash: 0
    });

    this.dragX = SLING_X;
    this.dragY = SLING_Y;
    this._playSfx('launch');
    this._spawnDust(SLING_X, SLING_Y, PAL.g5, 6, 42);
    this._emitHud();
  }

  _triggerActiveAbility() {
    const primary = this.activeBirds.find((b) => b.alive && !b.abilityUsed && !b.mini && b.hitCount === 0);
    if (!primary) return false;
    primary.abilityUsed = true;

    if (primary.type === 'crane') {
      const speed = Math.hypot(primary.vx, primary.vy);
      const nx = speed > 10 ? primary.vx / speed : 1;
      const ny = speed > 10 ? primary.vy / speed : 0;
      const boost = Math.max(245, speed * 1.9);
      primary.vx = Math.max(155, nx * boost);
      primary.vy = clamp(ny * boost - 14, -75, 130);
      primary.dashFlash = 0.35;
      this._playSfx('dash');
      this._spawnPopup('DASH!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.g6, 10, 85);
      this._addShake(1.6, 0.14);
      return true;
    }

    if (primary.type === 'sparrow') {
      const speed = Math.hypot(primary.vx, primary.vy);
      const baseAngle = Math.atan2(primary.vy, primary.vx);
      const spread = 0.23; // ~13 deg
      const offsets = [-spread, spread];
      for (const ang of offsets) {
        const a = baseAngle + ang;
        this.activeBirds.push({
          type: 'sparrow',
          def: primary.def,
          x: primary.x,
          y: primary.y,
          vx: Math.cos(a) * speed * 1.04,
          vy: Math.sin(a) * speed * 1.04,
          r: 3.3,
          mass: 0.7,
          abilityUsed: true,
          mini: true,
          hitCount: 0,
          alive: true,
          trailAccum: 0,
          dashFlash: 0.22
        });
      }
      primary.r = 3.5;
      primary.dashFlash = 0.22;
      this._playSfx('split');
      this._spawnPopup('SPLIT!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.g5, 10, 70);
      return true;
    }

    if (primary.type === 'milu') {
      primary.vx *= 0.88;
      primary.vy = Math.max(primary.vy + 115, 145);
      primary.mass = 2.05;
      primary.dashFlash = 0.28;
      this._playSfx('slam');
      this._spawnPopup('SLAM!', primary.x, primary.y - 10, PAL.ink);
      this._spawnDust(primary.x, primary.y, PAL.ink, 8, 65);
      return true;
    }

    return false;
  }

  _addScore(pts, x, y, color = PAL.ink) {
    this.score += pts;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    this._spawnPopup('+' + pts, x, y, color);
    this._emitHud();
  }

  _spawnPopup(text, x, y, color = PAL.ink) {
    this.popups.push({
      text,
      x: clamp(x, 22, CANVAS_W - 22),
      y: clamp(y, 16, GROUND_Y - 6),
      vy: -20,
      life: 0.95,
      maxLife: 0.95,
      color
    });
  }

  _spawnDust(x, y, color, count = 8, speed = 65, size = 2) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 24,
        size: Math.random() < 0.45 ? size : Math.max(1, size - 1),
        color,
        life: 0.38 + Math.random() * 0.34,
        maxLife: 0.72,
        gravity: 190
      });
    }
  }

  _addShake(mag, dur) {
    if (mag >= this.shakeMag || this.shakeTimer <= 0) {
      this.shakeMag = Math.min(2.5, mag);
      this.shakeTimer = Math.max(this.shakeTimer, dur);
    }
  }

  _loop(now) {
    if (this.disposed) return;
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = clamp(rawDt, 0.001, 0.045);

    this._update(dt);
    this._render();

    this.rafId = scheduleFrame(this._loop);
  }

  _update(dt) {
    this.elapsed += dt;
    if (this.stageBannerTimer > 0) this.stageBannerTimer = Math.max(0, this.stageBannerTimer - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Advance background Dafeng landmark carousel every 7 seconds
    if (this.bgTransProgress < 1) {
      this.bgTransProgress = Math.min(1, this.bgTransProgress + dt / BG_TRANS_DURATION);
    }
    this.bgTimer += dt;
    if (this.bgTimer >= BG_CYCLE_INTERVAL) {
      this.nextLandmark(false);
    }

    // Drift monochrome pixel clouds
    for (const c of this.clouds) {
      c.x += c.speed * dt;
      if (c.x > CANVAS_W + 24) c.x = -c.w - 14;
    }

    // Sub-step physics for crisp non-tunneling collisions
    const substeps = 2;
    const sdt = dt / substeps;
    for (let s = 0; s < substeps; s++) {
      this._stepBirds(sdt);
      this._stepBlocksAndTargets(sdt);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > GROUND_Y - 1) {
        p.y = GROUND_Y - 1;
        p.vy *= -0.35;
        p.vx *= 0.65;
      }
    }

    // Update floating score popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.94;
    }

    // Update flight / round progression
    this._updateRoundState(dt);
  }

  _stepBirds(dt) {
    for (const b of this.activeBirds) {
      if (!b.alive) continue;
      if (b.dashFlash > 0) b.dashFlash = Math.max(0, b.dashFlash - dt);

      b.vy += GRAVITY * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Pixel breadcrumb trail while flying
      b.trailAccum += dt;
      if (b.trailAccum >= 0.045 && b.hitCount < 2) {
        b.trailAccum = 0;
        this.trails.push({
          x: b.x,
          y: b.y,
          r: b.dashFlash > 0 ? 2 : 1,
          color: b.dashFlash > 0 ? PAL.ink : PAL.g5
        });
        if (this.trails.length > 48) this.trails.shift();
      }

      // Ground bounce & rolling friction
      if (b.y + b.r > GROUND_Y) {
        b.y = GROUND_Y - b.r;
        if (Math.abs(b.vy) > 35) {
          b.vy = -b.vy * 0.42;
          b.vx *= 0.76;
          this._spawnDust(b.x, GROUND_Y, PAL.g5, 4, 38, 1);
        } else {
          b.vy = 0;
          b.vx *= 0.88;
        }
        b.hitCount++;
      }

      // Off-screen bounds
      if (b.x < -18 || b.x > CANVAS_W + 24) {
        b.alive = false;
        continue;
      }

      // Collide bird vs blocks
      for (const blk of this.blocks) {
        if (blk.dead) continue;
        const cx = clamp(b.x, blk.x, blk.x + blk.w);
        const cy = clamp(b.y, blk.y, blk.y + blk.h);
        const dx = b.x - cx;
        const dy = b.y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < b.r * b.r) {
          const dist = Math.sqrt(d2) || 0.001;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = b.r - dist;
          b.x += nx * overlap * 0.7;
          b.y += ny * overlap * 0.7;

          const relSpeed = Math.hypot(b.vx - blk.vx, b.vy - blk.vy);
          const mult = blk.mat === 'brick' || blk.mat === 'stone'
            ? b.def.brickMult
            : blk.mat === 'glass'
              ? b.def.glassMult
              : b.def.woodMult;
          const dmg = relSpeed * 0.32 * b.mass * mult;

          // Wake surrounding structure so toppling cascades naturally
          this._wakeNearby(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, 42);
          blk.awake = true;

          // Transfer knockback impulse
          const imp = (relSpeed * 0.55 * b.mass) / (b.mass + blk.mass);
          blk.vx += (b.vx > 0 ? Math.max(25, b.vx * 0.48) : b.vx * 0.48) / blk.mass;
          blk.vy += (b.vy * 0.34 - 16) / blk.mass;
          blk.vrot += (b.vx >= 0 ? 1 : -1) * clamp(relSpeed * 0.015, 0.3, 3.2);

          if (dmg >= 4) this._damageBlock(blk, dmg, b.x, b.y);

          // Heavy milu pierces weakened blocks; lighter birds rebound
          if (blk.dead && b.mass >= 1.35) {
            b.vx *= 0.82;
            b.vy *= 0.82;
          } else {
            b.vx = (b.vx - nx * imp * 1.4) * 0.58;
            b.vy = (b.vy - ny * imp * 1.4) * 0.58;
          }
          b.hitCount++;
        }
      }

      // Collide bird vs targets
      for (const t of this.targets) {
        if (t.dead) continue;
        const tx = t.x + t.w * 0.5;
        const ty = t.y + t.h * 0.5;
        const dx = b.x - tx;
        const dy = b.y - ty;
        const minR = b.r + 5.2;
        if (dx * dx + dy * dy < minR * minR) {
          const speed = Math.hypot(b.vx, b.vy);
          t.awake = true;
          t.vx += b.vx * 0.52;
          t.vy += b.vy * 0.4 - 24;
          this._damageTarget(t, Math.max(26, speed * 0.45 * b.mass));
          b.vx *= 0.75;
          b.vy *= 0.75;
          b.hitCount++;
        }
      }
    }
  }

  _wakeNearby(cx, cy, radius) {
    const r2 = radius * radius;
    for (const blk of this.blocks) {
      if (blk.dead || blk.awake) continue;
      const bx = blk.x + blk.w * 0.5;
      const by = blk.y + blk.h * 0.5;
      if ((bx - cx) * (bx - cx) + (by - cy) * (by - cy) <= r2) blk.awake = true;
    }
    for (const t of this.targets) {
      if (t.dead || t.awake) continue;
      const tx = t.x + t.w * 0.5;
      const ty = t.y + t.h * 0.5;
      if ((tx - cx) * (tx - cx) + (ty - cy) * (ty - cy) <= r2) t.awake = true;
    }
  }

  _hasSupportBelow(item) {
    if (item.y + item.h >= GROUND_Y - 0.8) return true;
    for (const other of this.blocks) {
      if (other === item || other.dead) continue;
      const horizOverlap = Math.min(item.x + item.w, other.x + other.w) - Math.max(item.x, other.x);
      if (horizOverlap > 1.5) {
        const gap = other.y - (item.y + item.h);
        if (gap >= -2.5 && gap <= 2.2) return true;
      }
    }
    return false;
  }

  _stepBlocksAndTargets(dt) {
    // Check if any sleeping block or target lost support underneath
    for (const blk of this.blocks) {
      if (blk.dead) continue;
      if (blk.hitFlash > 0) blk.hitFlash = Math.max(0, blk.hitFlash - dt);
      if (!blk.awake && !this._hasSupportBelow(blk)) blk.awake = true;
    }
    for (const t of this.targets) {
      if (t.dead) continue;
      if (t.hitFlash > 0) t.hitFlash = Math.max(0, t.hitFlash - dt);
      if (!t.awake && !this._hasSupportBelow(t)) t.awake = true;
    }

    // Integrate dynamic blocks
    for (const blk of this.blocks) {
      if (blk.dead || !blk.awake) continue;
      blk.vy += GRAVITY * dt;
      blk.x += blk.vx * dt;
      blk.y += blk.vy * dt;
      blk.rot = clamp(blk.rot + blk.vrot * dt, -0.52, 0.52);
      blk.vrot *= 0.92;
      blk.vx *= 0.985;

      // Ground contact
      if (blk.y + blk.h > GROUND_Y) {
        const impact = blk.vy;
        blk.y = GROUND_Y - blk.h;
        blk.vy = Math.abs(impact) > 45 ? -impact * blk.bounce : 0;
        blk.vx *= 0.72;
        blk.rot *= 0.82;
        if (impact > 76) {
          this._damageBlock(blk, (impact - 56) * 0.42, blk.x + blk.w * 0.5, GROUND_Y);
        }
      }

      // Off right/left edge
      if (blk.x > CANVAS_W + 24 || blk.x + blk.w < -24) {
        blk.dead = true;
      }
    }

    // Block-vs-Block settling & toppling impulse transfer
    for (let i = 0; i < this.blocks.length; i++) {
      const a = this.blocks[i];
      if (a.dead) continue;
      for (let j = i + 1; j < this.blocks.length; j++) {
        const b = this.blocks[j];
        if (b.dead) continue;
        if (!a.awake && !b.awake) continue;

        const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ox <= 0 || oy <= 0) continue;

        const relVx = a.vx - b.vx;
        const relVy = a.vy - b.vy;
        const relSpeed = Math.hypot(relVx, relVy);

        if (oy < ox) {
          // Vertical separation (stacking / falling onto block)
          const aAbove = (a.y + a.h * 0.5) < (b.y + b.h * 0.5);
          const top = aAbove ? a : b;
          const bot = aAbove ? b : a;
          if (bot.awake) {
            top.y -= oy * 0.7;
            bot.y += oy * 0.3;
          } else {
            top.y -= oy;
          }
          if (top.vy > 0) {
            const impact = top.vy - bot.vy;
            if (impact > 62) {
              bot.awake = true;
              this._damageBlock(bot, (impact - 46) * 0.38 * top.mass, top.x + top.w * 0.5, bot.y);
              this._damageBlock(top, (impact - 52) * 0.25, top.x + top.w * 0.5, bot.y);
            }
            top.vy = Math.abs(impact) > 40 ? -impact * 0.16 : 0;
            top.vx *= 0.82;
          }
        } else {
          // Horizontal push / topple
          const aLeft = (a.x + a.w * 0.5) < (b.x + b.w * 0.5);
          const left = aLeft ? a : b;
          const right = aLeft ? b : a;
          left.x -= ox * 0.5;
          right.x += ox * 0.5;
          if (relSpeed > 22) {
            a.awake = true;
            b.awake = true;
            const avgVx = (a.vx * a.mass + b.vx * b.mass) / (a.mass + b.mass);
            a.vx = avgVx * 0.82;
            b.vx = avgVx * 0.82;
            if (relSpeed > 65) {
              this._damageBlock(a, (relSpeed - 48) * 0.32, right.x, a.y + a.h * 0.5);
              this._damageBlock(b, (relSpeed - 48) * 0.32, right.x, b.y + b.h * 0.5);
            }
          }
        }
      }
    }

    // Integrate targets & check crushing/falling impacts
    for (const t of this.targets) {
      if (t.dead || !t.awake) continue;
      t.vy += GRAVITY * dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vx *= 0.96;

      if (t.y + t.h > GROUND_Y) {
        const impact = t.vy;
        t.y = GROUND_Y - t.h;
        t.vy = Math.abs(impact) > 38 ? -impact * 0.3 : 0;
        t.vx *= 0.72;
        if (impact > 58) this._damageTarget(t, (impact - 34) * 0.85);
      }

      if (t.x > CANVAS_W + 18 || t.x + t.w < -18) {
        this._damageTarget(t, 999);
        continue;
      }

      // Dynamic blocks colliding with / crushing targets
      for (const blk of this.blocks) {
        if (blk.dead) continue;
        const ox = Math.min(t.x + t.w, blk.x + blk.w) - Math.max(t.x, blk.x);
        const oy = Math.min(t.y + t.h, blk.y + blk.h) - Math.max(t.y, blk.y);
        if (ox <= 0 || oy <= 0) continue;

        const relSpeed = Math.hypot(blk.vx - t.vx, blk.vy - t.vy);
        if (oy < ox) {
          if (t.y < blk.y) {
            t.y -= oy;
            if (t.vy > 0) t.vy = 0;
          } else {
            // Block falling on top of target!
            t.y += oy * 0.25;
            if (blk.vy > 28) {
              this._damageTarget(t, blk.vy * 0.65 * blk.mass);
            }
          }
        } else {
          if (t.x < blk.x) t.x -= ox * 0.7;
          else t.x += ox * 0.7;
          t.vx += blk.vx * 0.45;
        }
        if (relSpeed > 34) {
          this._damageTarget(t, relSpeed * 0.55 * blk.mass);
        }
      }
    }
  }

  _damageBlock(blk, dmg, hx, hy) {
    if (blk.dead || dmg <= 0) return;
    blk.hp -= dmg;
    blk.hitFlash = 0.1;

    const pColor = blk.mat === 'glass'
      ? PAL.g3
      : blk.mat === 'brick'
        ? PAL.g6
        : blk.mat === 'stone'
          ? PAL.g4
          : blk.mat === 'container'
            ? PAL.g6
            : PAL.g5;

    if (blk.hp <= 0) {
      blk.dead = true;
      this.combo++;
      const pts = blk.score + (this.combo > 2 ? 25 : 0);
      this._addScore(pts, blk.x + blk.w * 0.5, blk.y, PAL.ink);
      this._spawnDust(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, pColor, 10, 78, 2);
      this._spawnDust(blk.x + blk.w * 0.5, blk.y + blk.h * 0.5, PAL.ink, 4, 52, 1);
      this._addShake(blk.mat === 'brick' || blk.mat === 'stone' ? 1.8 : 1.1, 0.12);
      this._playSfx(blk.mat === 'glass' ? 'glass' : blk.mat === 'wood' ? 'wood' : 'brick');
    } else if (dmg > 9) {
      this._spawnDust(hx, hy, pColor, 4, 48, 1);
      this._playSfx(blk.mat === 'glass' ? 'glass' : blk.mat === 'wood' ? 'wood' : 'brick');
    }
  }

  _damageTarget(t, dmg) {
    if (t.dead || dmg <= 0) return;
    t.hp -= dmg;
    t.hitFlash = 0.14;
    if (t.hp <= 0) {
      t.dead = true;
      this.combo++;
      this._addScore(250, t.x + 5, t.y - 2, PAL.ink);
      this._spawnDust(t.x + 5, t.y + 5, PAL.ink, 10, 85, 2);
      this._spawnDust(t.x + 5, t.y + 5, PAL.g4, 6, 62, 1);
      this._addShake(2.0, 0.16);
      this._playSfx('target');
    }
  }

  _updateRoundState(dt) {
    const aliveTargets = this.targets.filter((t) => !t.dead).length;

    if (this.stageState === 'playing' && aliveTargets === 0) {
      this.stageState = 'cleared';
      this.stageEndTimer = 1.95;
      const unused = this.queue.length + (this.loadedBird ? 1 : 0);
      if (unused > 0) {
        this._addScore(unused * 200, SLING_X + 18, SLING_Y - 14, PAL.ink);
      }
      this.stageBanner = 'CLEAR!';
      this.stageBannerTimer = 1.95;
      this._playSfx('clear');
      this._emitHud();
      return;
    }

    if (this.stageState === 'cleared') {
      this.stageEndTimer -= dt;
      if (this.stageEndTimer <= 0) {
        this.loadStage(this.stageIndex + 1, false);
      }
      return;
    }

    if (this.stageState === 'retry') {
      this.stageEndTimer -= dt;
      if (this.stageEndTimer <= 0) {
        this.loadStage(this.stageIndex, false);
      }
      return;
    }

    // Check if active birds have finished their flight
    if (this.activeBirds.length > 0) {
      this.flightTimer += dt;
      let anyMoving = false;
      for (const b of this.activeBirds) {
        if (!b.alive) continue;
        if (Math.hypot(b.vx, b.vy) > 12 || b.y + b.r < GROUND_Y - 1.5) {
          anyMoving = true;
        }
      }
      let blocksMoving = false;
      for (const blk of this.blocks) {
        if (!blk.dead && blk.awake && Math.hypot(blk.vx, blk.vy) > 12) {
          blocksMoving = true;
          break;
        }
      }

      if ((!anyMoving && !blocksMoving) || this.flightTimer > 5.0) {
        this.settleTimer += dt;
      } else {
        this.settleTimer = 0;
      }

      if (this.settleTimer > 0.55 || this.flightTimer > 5.8) {
        this.activeBirds = [];
        this.flightTimer = 0;
        this.settleTimer = 0;
        this._emitState();
        if (this.queue.length > 0) {
          this._loadNextBird();
        } else if (aliveTargets > 0) {
          this.stageState = 'retry';
          this.stageEndTimer = 1.55;
          this.stageBanner = 'RETRY';
          this.stageBannerTimer = 1.55;
          this._emitHud();
        }
      }
    }
  }

  // ==================== PURE MONOCHROME PIXEL RENDERER (320×168) ====================
  _render() {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.save();
    if (this.shakeTimer > 0) {
      const sx = Math.round((Math.random() - 0.5) * 2 * this.shakeMag);
      const sy = Math.round((Math.random() - 0.5) * 2 * this.shakeMag);
      ctx.translate(sx, sy);
    }

    this._drawBackdropCarousel(ctx);
    this._drawGroundAndWater(ctx);
    this._drawQueuedBirds(ctx);
    this._drawSlingshotBack(ctx);
    this._drawTrajectory(ctx);
    this._drawBlocks(ctx);
    this._drawTargets(ctx);
    this._drawTrails(ctx);

    // Loaded bird in slingshot
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y + Math.sin(this.elapsed * 3.5) * 0.6;
      this._drawBird(ctx, this.loadedBird.type, bx, by, 1, this.dragging, false);
    }

    // Active flying birds
    for (const b of this.activeBirds) {
      if (!b.alive) continue;
      const scale = b.mini ? 0.78 : 1;
      this._drawBird(ctx, b.type, b.x, b.y, scale, true, b.dashFlash > 0);
    }

    this._drawSlingshotFront(ctx);
    this._drawParticles(ctx);
    this._drawPopups(ctx);

    // Crisp pure black & white pixel stage banner
    if (this.stageBannerTimer > 0 && this.stageBanner) {
      const alpha = clamp(this.stageBannerTimer * 1.4, 0, 1);
      ctx.globalAlpha = alpha;
      const bw = 68;
      const bh = 15;
      const bx = Math.round(CANVAS_W * 0.5 - bw * 0.5);
      const by = 20;
      // Hard 1-bit pixel shadow
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(bx + 2, by + 2, bw, bh);
      // Pure ink plate with crisp white inner frame
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(bx + 1, by + 1, bw - 2, 1);
      ctx.fillRect(bx + 1, by + bh - 2, bw - 2, 1);
      ctx.fillRect(bx + 1, by + 1, 1, bh - 2);
      ctx.fillRect(bx + bw - 2, by + 1, 1, bh - 2);
      drawPixelText(ctx, this.stageBanner, CANVAS_W * 0.5, by + 5, PAL.white, null);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // ==================== CYCLING DAFENG LANDMARKS CAROUSEL ====================
  _drawBackdropCarousel(ctx) {
    // Subtle parallax offset driven by aiming
    const px = this.dragging ? (SLING_X - this.dragX) * 0.16 : 0;

    if (this.bgTransProgress >= 1 || !this._bgCurrCtx || !this._bgMaskCtx || this._bayerMaskPatterns.length < 16) {
      this._drawLandmarkScene(ctx, this.bgIndex, px);
      return;
    }

    // 1. Draw outgoing landmark on main canvas
    this._drawLandmarkScene(ctx, this.bgPrevIndex, px);

    // 2. Render incoming landmark onto offscreen buffer
    const currCtx = this._bgCurrCtx;
    currCtx.globalCompositeOperation = 'source-over';
    currCtx.clearRect(0, 0, CANVAS_W, GROUND_Y);
    this._drawLandmarkScene(currCtx, this.bgIndex, px);

    // 3. Build crisp 4×4 Bayer ordered-dither wipe mask
    const maskCtx = this._bgMaskCtx;
    maskCtx.clearRect(0, 0, CANVAS_W, GROUND_Y);
    const bandW = 4;
    const totalBands = 16;
    const featherW = bandW * totalBands; // 64px Bayer dither curtain
    const wipeEdge = this.bgTransProgress * (CANVAS_W + featherW);
    const solidW = Math.floor(wipeEdge - featherW);

    if (solidW > 0) {
      maskCtx.fillStyle = '#000000';
      maskCtx.fillRect(0, 0, Math.min(CANVAS_W, solidW), GROUND_Y);
    }
    for (let i = 0; i < totalBands; i++) {
      const bx = solidW + i * bandW;
      if (bx + bandW <= 0 || bx >= CANVAS_W) continue;
      maskCtx.fillStyle = this._bayerMaskPatterns[totalBands - 1 - i];
      maskCtx.fillRect(bx, 0, bandW, GROUND_Y);
    }

    // 4. Apply Bayer mask to incoming landmark and composite cleanly over outgoing
    currCtx.globalCompositeOperation = 'destination-in';
    currCtx.drawImage(this._bgMaskCanvas, 0, 0);
    currCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this._bgCurrCanvas, 0, 0);
  }

  _drawStaticSky(ctx, landmarkId) {
    // Crisp paper-white editorial sky with subtle 1-bit top dither band
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);

    if (this._skyDither) {
      ctx.fillStyle = this._skyDither;
      ctx.fillRect(0, 0, CANVAS_W, 24);
    }

    // Subtle paper horizon rule
    ctx.fillStyle = PAL.paperMid;
    ctx.fillRect(0, 118, CANVAS_W, GROUND_Y - 118);

    // Sun or Crescent emblem depending on landmark (日月湖 gets a crisp crescent!)
    if (landmarkId === 'riyuehu') {
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(266, 17, 10, 12);
      ctx.fillRect(264, 19, 14, 8);
      ctx.fillStyle = PAL.paper;
      ctx.fillRect(269, 17, 9, 10);
      ctx.fillRect(268, 19, 10, 6);
    } else {
      ctx.fillStyle = PAL.white;
      ctx.fillRect(264, 17, 10, 10);
      ctx.fillRect(266, 15, 6, 14);
      ctx.fillRect(262, 19, 14, 6);
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(266, 15, 6, 1);
      ctx.fillRect(266, 28, 6, 1);
      ctx.fillRect(262, 19, 1, 6);
      ctx.fillRect(275, 19, 1, 6);
    }
  }

  _drawClouds(ctx) {
    // Crisp monochrome pixel clouds (white body + light gray pixel outline; y = 12..27, above all landmarks)
    for (const c of this.clouds) {
      const x = Math.round(c.x);
      const y = Math.round(c.y);
      const w = c.w;
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(x + 1, y + 6, w - 2, 1);
      ctx.fillRect(x, y + 3, 1, 3);
      ctx.fillRect(x + w - 1, y + 3, 1, 3);
      ctx.fillRect(x + 4, y + 1, w - 8, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x + 1, y + 3, w - 2, 3);
      ctx.fillRect(x + 5, y + 2, w - 10, 2);
      ctx.fillRect(x + 9, y + 1, Math.max(4, w - 18), 1);
    }
  }

  _getStaticBgCanvas(index) {
    const idx = ((index % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
    if (this._staticBgCache && this._staticBgCache[idx]) {
      return this._staticBgCache[idx];
    }
    if (typeof OffscreenCanvas === 'undefined') return null;

    const c = new OffscreenCanvas(CANVAS_W, CANVAS_H);
    const bctx = c.getContext('2d');
    if (!bctx) return null;
    bctx.imageSmoothingEnabled = false;

    const lm = LANDMARKS[idx] || LANDMARKS[0];
    this._drawStaticSky(bctx, lm.id);
    this._drawLandmarkStatic(bctx, lm.id);

    if (!this._staticBgCache) this._staticBgCache = new Array(LANDMARKS.length).fill(null);
    this._staticBgCache[idx] = c;
    return c;
  }

  _drawLandmarkScene(ctx, index, px) {
    const idx = ((index % LANDMARKS.length) + LANDMARKS.length) % LANDMARKS.length;
    const lm = LANDMARKS[idx] || LANDMARKS[0];
    const shift = px ? Math.round(px * 0.45) : 0;
    const cached = this._getStaticBgCanvas(idx);

    if (cached) {
      if (shift === 0) {
        ctx.drawImage(cached, 0, 0, CANVAS_W, GROUND_Y, 0, 0, CANVAS_W, GROUND_Y);
      } else {
        ctx.drawImage(cached, 0, 0, CANVAS_W, GROUND_Y, shift, 0, CANVAS_W, GROUND_Y);
        if (shift > 0) {
          ctx.drawImage(cached, 0, 0, 1, GROUND_Y, 0, 0, shift, GROUND_Y);
        } else {
          ctx.drawImage(cached, CANVAS_W - 1, 0, 1, GROUND_Y, CANVAS_W + shift, 0, -shift, GROUND_Y);
        }
      }
    } else {
      this._drawStaticSky(ctx, lm.id);
      this._drawLandmarkStatic(ctx, lm.id);
    }

    this._drawClouds(ctx);
    this._drawLandmarkDynamic(ctx, lm.id, shift);
  }

  _drawLandmarkStatic(ctx, id) {
    switch (id) {
      case 'fz':
        this._drawBgDafengHighSchoolStatic(ctx);
        break;
      case 'huahai':
        this._drawBgHollandFlowerSeaStatic(ctx);
        break;
      case 'ermaoyou':
        this._drawBgErmaoyouRiverStatic(ctx);
        break;
      case 'port':
        this._drawBgDafengPortStatic(ctx);
        break;
      case 'milu':
        this._drawBgMiluParkStatic(ctx);
        break;
      case 'riyuehu':
        this._drawBgRiyueLakeStatic(ctx);
        break;
      default:
        this._drawBgDafengHighSchoolStatic(ctx);
        break;
    }
  }

  _drawLandmarkDynamic(ctx, id, ox) {
    switch (id) {
      case 'fz':
        this._drawBgDafengHighSchoolDynamic(ctx, ox);
        break;
      case 'huahai':
        this._drawBgHollandFlowerSeaDynamic(ctx, ox);
        break;
      case 'ermaoyou':
        this._drawBgErmaoyouRiverDynamic(ctx, ox);
        break;
      case 'port':
        this._drawBgDafengPortDynamic(ctx, ox);
        break;
      case 'milu':
        this._drawBgMiluParkDynamic(ctx, ox);
        break;
      case 'riyuehu':
        this._drawBgRiyueLakeDynamic(ctx, ox);
        break;
      default:
        this._drawBgDafengHighSchoolDynamic(ctx, ox);
        break;
    }
  }

  // 1) 江苏省大丰高级中学 — Grand South Gatehouse + Main Teaching Building + Flagpole
  _drawBgDafengHighSchoolStatic(ctx) {
    // Distant campus tree skyline (far layer)
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 126, CANVAS_W, 18);
    const trees = [8, 22, 38, 56, 206, 224, 248, 272, 294, 310];
    for (let i = 0; i < trees.length; i++) {
      const tx = trees[i];
      const th = 14 + (i % 3) * 5;
      ctx.fillRect(tx, 128 - th, 8, th);
      ctx.fillRect(tx + 2, 124 - th, 4, 4);
    }

    // Main Teaching Building behind gate (x = 46..226, classic pitched roof + classroom grid)
    const bx = 54;
    const bw = 164;
    const by = 76;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(bx, by, bw, GROUND_Y - by);
    // Pitched hip roof & central pediment gable
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(bx - 4, by - 4, bw + 8, 5);
    ctx.fillRect(bx + 2, by - 8, bw - 4, 4);
    ctx.fillRect(bx + 10, by - 11, bw - 20, 3);
    // Central clock gable rising above roofline
    const gx = bx + 62;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(gx, by - 19, 40, 12);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(gx - 2, by - 21, 44, 2);
    ctx.fillRect(gx + 6, by - 25, 28, 4);
    ctx.fillRect(gx + 13, by - 28, 14, 3);
    // Clock circle & hands
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(gx + 16, by - 17, 8, 8);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(gx + 19, by - 15, 1, 3);
    ctx.fillRect(gx + 19, by - 13, 3, 1);

    // Flagpole mast atop central courtyard
    const fx = gx + 20;
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(fx, 32, 1, by - 28 - 32);

    // Rhythmic classroom window grid on Main Building
    ctx.fillStyle = PAL.paper;
    for (let row = 0; row < 3; row++) {
      const wy = by + 6 + row * 12;
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 11) {
        ctx.fillRect(wx, wy, 6, 7);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(wx + 3, wy, 1, 7);
        ctx.fillStyle = PAL.paper;
      }
    }

    // Iconic South Gatehouse (南大门红墙门楼, foreground-mid centered at x = 86..178)
    const mx = 84;
    const mw = 96;
    // Long flanking campus perimeter walls
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(0, 126, CANVAS_W, 2);
    // Subtle brick courses on perimeter wall
    ctx.fillStyle = PAL.paperMid;
    for (let wy = 132; wy < GROUND_Y; wy += 4) {
      ctx.fillRect(0, wy, CANVAS_W, 1);
    }

    // Gatehouse main wall body
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(mx, 108, mw, GROUND_Y - 108);
    // Upper central pavilion tier
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(mx + 18, 96, mw - 36, 14);
    // Overhanging eaves (tier 1 & tier 2)
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(mx - 4, 106, mw + 8, 3);
    ctx.fillRect(mx + 14, 94, mw - 28, 3);
    ctx.fillRect(mx + 22, 91, mw - 44, 3);
    // Brick masonry lines on gatehouse
    ctx.fillStyle = PAL.g2;
    for (let y = 112; y < GROUND_Y; y += 5) {
      ctx.fillRect(mx + 2, y, mw - 4, 1);
    }
    // School name plaque band above central archway
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(mx + 26, 99, mw - 52, 6);
    ctx.fillStyle = PAL.g4;
    for (let dx = mx + 29; dx < mx + mw - 29; dx += 4) {
      ctx.fillRect(dx, 101, 2, 2);
    }
    // Grand central archway + twin side pedestrian arches
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(mx + 36, 118, 24, GROUND_Y - 118);
    ctx.fillRect(mx + 39, 114, 18, 5);
    ctx.fillRect(mx + 12, 124, 12, GROUND_Y - 124);
    ctx.fillRect(mx + mw - 24, 124, 12, GROUND_Y - 124);
    // Stone gate piers & pillar caps
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(mx + 32, 110, 4, GROUND_Y - 110);
    ctx.fillRect(mx + 60, 110, 4, GROUND_Y - 110);
    ctx.fillRect(mx, 109, 4, GROUND_Y - 109);
    ctx.fillRect(mx + mw - 4, 109, 4, GROUND_Y - 109);
  }

  _drawBgDafengHighSchoolDynamic(ctx, ox) {
    // Gently waving school flag atop central courtyard flagpole
    const fx = 136 + ox;
    const wave = Math.round(Math.sin(this.elapsed * 3.4));
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(fx + 1, 34, 6, 6);
    ctx.fillRect(fx + 7, 34 + wave, 6, 6);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(fx + 1, 34, 12, 1);
    ctx.fillRect(fx + 1, 39, 6, 1);
  }

  // 2) 荷兰花海 · 郁金香风车 — Tall Rotating Dutch Windmill + Gabled Chapel + Pixel Tulips
  _drawBgHollandFlowerSeaStatic(ctx) {
    // Far gentle meadow hill
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 126, CANVAS_W, 18);
    ctx.fillRect(28, 122, 96, 4);
    ctx.fillRect(184, 120, 120, 6);

    // Far-right secondary Dutch windmill silhouette in mist
    const sWmX = 294;
    const sWmY = 98;
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(sWmX - 5, sWmY, 11, GROUND_Y - sWmY);
    ctx.fillRect(sWmX - 7, sWmY + 18, 15, GROUND_Y - sWmY - 18);

    // Left: Gabled European Chapel / Flower Hall (x = 18..90)
    const cx = 22;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(cx, 96, 56, GROUND_Y - 96);
    // Stepped Dutch gable roof
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(cx - 2, 94, 60, 3);
    ctx.fillRect(cx + 4, 88, 48, 6);
    ctx.fillRect(cx + 10, 82, 36, 6);
    ctx.fillRect(cx + 16, 76, 24, 6);
    ctx.fillRect(cx + 22, 70, 12, 6);
    // Slender chapel spire & cross finial
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(cx + 27, 56, 2, 14);
    ctx.fillRect(cx + 25, 60, 6, 1);
    // Rose window & arched nave windows
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(cx + 24, 84, 8, 8);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(cx + 27, 84, 2, 8);
    ctx.fillRect(cx + 24, 87, 8, 2);
    ctx.fillStyle = PAL.paper;
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx + 9 + i * 16, 106, 7, 14);
      ctx.fillRect(cx + 10 + i * 16, 104, 5, 2);
    }

    // Center-Right low European glass flower conservatory (x = 186..258)
    const hx = 186;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(hx, 112, 68, GROUND_Y - 112);
    ctx.fillRect(hx + 8, 105, 52, 7);
    ctx.fillStyle = PAL.paper;
    for (let rx = hx + 5; rx < hx + 62; rx += 9) {
      ctx.fillRect(rx, 115, 6, 14);
    }
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(hx + 6, 104, 56, 2);

    // Focal Centerpiece: Tall Iconic Dutch Windmill tower (x = 128)
    const wmX = 128;
    const wmTop = 62;
    // Tapered stone & timber windmill tower
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(wmX - 10, wmTop + 6, 21, 20);
    ctx.fillRect(wmX - 12, wmTop + 26, 25, 22);
    ctx.fillRect(wmX - 15, wmTop + 48, 31, GROUND_Y - (wmTop + 48));
    // Shingle striping & structural outline
    ctx.fillStyle = PAL.g3;
    for (let sy = wmTop + 10; sy < GROUND_Y - 8; sy += 6) {
      const half = sy < wmTop + 26 ? 10 : sy < wmTop + 48 ? 12 : 15;
      ctx.fillRect(wmX - half, sy, half * 2 + 1, 1);
    }
    // Rounded windmill cap
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(wmX - 11, wmTop + 2, 23, 5);
    ctx.fillRect(wmX - 8, wmTop - 2, 17, 4);
    ctx.fillRect(wmX - 4, wmTop - 5, 9, 3);
    // Gallery balcony deck
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(wmX - 18, wmTop + 34, 37, 2);
    ctx.fillStyle = PAL.g3;
    for (let bx = wmX - 17; bx <= wmX + 17; bx += 4) {
      ctx.fillRect(bx, wmTop + 31, 1, 3);
    }
    ctx.fillRect(wmX - 18, wmTop + 30, 37, 1);
    // Arched door & tower windows
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(wmX - 4, GROUND_Y - 14, 9, 14);
    ctx.fillRect(wmX - 3, GROUND_Y - 16, 7, 2);
    ctx.fillRect(wmX - 2, wmTop + 16, 5, 6);
    ctx.fillRect(wmX - 2, wmTop + 44, 5, 7);
  }

  _drawBgHollandFlowerSeaDynamic(ctx, ox) {
    // Rotating secondary windmill blades
    this._drawWindmillBlades(ctx, 294 + ox, 100, 14, -this.elapsed * 0.45, PAL.g2, PAL.g1);
    // Large rotating 4-blade Dutch lattice sails!
    this._drawWindmillBlades(ctx, 128 + ox, 68, 29, this.elapsed * 0.55, PAL.g4, PAL.g2);

    // Rows of swaying monochrome pixel tulip silhouettes spanning the entire 320px horizon
    const sway = Math.round(Math.sin(this.elapsed * 2.2));
    for (let row = 0; row < 2; row++) {
      const baseY = GROUND_Y - (row === 0 ? 1 : 6);
      const step = row === 0 ? 7 : 9;
      ctx.fillStyle = row === 0 ? PAL.g3 : PAL.g2;
      for (let x = (row * 4); x < CANVAS_W; x += step) {
        const h = 4 + ((x * 5) % 4);
        const topY = baseY - h;
        const dx = ((x + row) % 3 === 0) ? sway : 0;
        // Stem
        ctx.fillRect(x, topY + 2, 1, h - 1);
        // Cupped pixel tulip blossom
        ctx.fillStyle = row === 0 ? PAL.g4 : PAL.g3;
        ctx.fillRect(x - 1 + dx, topY, 3, 2);
        ctx.fillRect(x - 1 + dx, topY - 1, 1, 1);
        ctx.fillRect(x + 1 + dx, topY - 1, 1, 1);
        ctx.fillStyle = row === 0 ? PAL.g3 : PAL.g2;
      }
    }
  }

  _drawWindmillBlades(ctx, cx, cy, len, angle, sparColor, latticeColor) {
    // Center hub
    ctx.fillStyle = sparColor;
    ctx.fillRect(cx - 2, cy - 2, 5, 5);
    for (let k = 0; k < 4; k++) {
      const a = angle + (k * Math.PI) / 2;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const perpX = -sinA;
      const perpY = cosA;
      for (let d = 2; d <= len; d += 1) {
        const sx = Math.round(cx + cosA * d);
        const sy = Math.round(cy + sinA * d);
        ctx.fillStyle = sparColor;
        ctx.fillRect(sx, sy, 1, 1);
        // Lattice sail cloth attached to trailing edge of each blade
        if (d >= 6 && d <= len - 1) {
          const width = d > len * 0.45 ? 4 : 3;
          if (d % 3 === 0) {
            ctx.fillStyle = sparColor;
            for (let w = 1; w <= width; w++) {
              ctx.fillRect(Math.round(sx + perpX * w), Math.round(sy + perpY * w), 1, 1);
            }
          } else {
            ctx.fillStyle = latticeColor;
            ctx.fillRect(Math.round(sx + perpX * width), Math.round(sy + perpY * width), 1, 1);
            if (d % 2 === 0) {
              ctx.fillRect(Math.round(sx + perpX * 2), Math.round(sy + perpY * 2), 1, 1);
            }
          }
        }
      }
    }
  }

  // 3) 二卯酉河 · 人民桥与白栏河岸 — Arched River Bridge + Stone Balustrades + Weeping Willows + River Shimmer
  _drawBgErmaoyouRiverStatic(ctx) {
    // Distant old-town riverside eaves & roofs along far bank (y = 92..120)
    ctx.fillStyle = PAL.g1;
    const roofs = [
      { x: 4, w: 38, h: 18 },
      { x: 44, w: 32, h: 24 },
      { x: 84, w: 42, h: 16 },
      { x: 144, w: 36, h: 22 },
      { x: 204, w: 44, h: 20 },
      { x: 254, w: 38, h: 26 },
      { x: 294, w: 30, h: 18 }
    ];
    for (const r of roofs) {
      ctx.fillRect(r.x, 118 - r.h, r.w, r.h + 4);
      ctx.fillRect(r.x + 3, 115 - r.h, r.w - 6, 3);
    }

    // Calm river water band in background (y = 122..144)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 122, CANVAS_W, GROUND_Y - 122);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 122, CANVAS_W, 1);

    // Arched 人民桥 (People's Bridge) spanning x = 62..214
    const brX = 62;
    const brW = 152;
    const deckY = 104;
    // Bridge masonry spandrels & piers
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(brX, deckY, brW, 24);
    // Gentle arched bridge crown
    ctx.fillRect(brX + 20, deckY - 3, brW - 40, 3);
    ctx.fillRect(brX + 44, deckY - 5, brW - 88, 2);

    // Carve 3 classic semicircular river arches + water reflection arcs
    const arches = [
      { cx: brX + 28, rx: 18, ry: 12 },
      { cx: brX + 76, rx: 24, ry: 16 },
      { cx: brX + 124, rx: 18, ry: 12 }
    ];
    for (const a of arches) {
      for (let dx = -a.rx; dx <= a.rx; dx++) {
        const norm = dx / a.rx;
        const h = Math.round(Math.sqrt(Math.max(0, 1 - norm * norm)) * a.ry);
        // Sky/water opening under arch
        ctx.fillStyle = PAL.paperLow;
        ctx.fillRect(a.cx + dx, 128 - h, 1, h);
        // Arch ring stone accent
        ctx.fillStyle = PAL.g4;
        ctx.fillRect(a.cx + dx, 128 - h - 1, 1, 2);
        // Subtle reflected dark arch curve in the river below
        if (dx % 2 === 0 && h > 2) {
          ctx.fillStyle = PAL.g2;
          ctx.fillRect(a.cx + dx, 128 + Math.min(12, Math.floor(h * 0.6)), 1, 1);
        }
      }
    }

    // Crisp White Stone Balustrades (白栏) along bridge deck & flanking riverbanks
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(brX - 2, deckY - 1, brW + 4, 2);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(brX, deckY - 6, brW, 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(brX, deckY - 7, brW, 1);
    for (let x = brX + 2; x <= brX + brW - 2; x += 5) {
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x, deckY - 6, 2, 5);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(x + 2, deckY - 5, 1, 4);
    }

    // Vintage bridge globe streetlamps
    const lampXs = [brX + 12, brX + 52, brX + 100, brX + 140];
    for (const lx of lampXs) {
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(lx, deckY - 19, 1, 13);
      ctx.fillRect(lx - 2, deckY - 19, 5, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(lx - 1, deckY - 22, 3, 3);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(lx - 1, deckY - 23, 3, 1);
    }

    // Flanking riverside white balustrade walls (left & right banks)
    const drawBankRail = (x0, w) => {
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(x0, 126, w, 18);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(x0, 125, w, 1);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(x0, 120, w, 1);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(x0, 119, w, 1);
      for (let x = x0 + 2; x < x0 + w; x += 6) {
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x, 120, 2, 5);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(x + 2, 121, 1, 4);
      }
    };
    drawBankRail(0, brX);
    drawBankRail(brX + brW, CANVAS_W - (brX + brW));

    // Weeping willow trunks & crowns (static base)
    const willows = [
      { x: 24, y: 78, r: 16 },
      { x: 52, y: 86, r: 12 },
      { x: 234, y: 82, r: 15 },
      { x: 290, y: 76, r: 17 }
    ];
    for (const w of willows) {
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(w.x - 1, w.y + 4, 3, GROUND_Y - w.y - 18);
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(w.x - w.r, w.y, w.r * 2, 10);
      ctx.fillRect(w.x - w.r + 4, w.y - 5, (w.r - 4) * 2, 6);
    }
  }

  _drawBgErmaoyouRiverDynamic(ctx, ox) {
    // Shimmering pixel water dashes across open 二卯酉河 under People's Bridge
    const brL = 64 + ox;
    const brR = 212 + ox;
    const shift = Math.floor(this.elapsed * 8) % 24;
    ctx.fillStyle = PAL.white;
    for (let row = 1; row < 4; row++) {
      const ry = 126 + row * 4;
      const len = 10 - row;
      for (let x = brL - 24; x < brR + 24; x += 24) {
        const rx = x + (row % 2 === 0 ? shift : 24 - shift);
        const cx0 = Math.max(brL, rx);
        const cx1 = Math.min(brR, rx + len);
        if (cx1 > cx0) ctx.fillRect(cx0, ry, cx1 - cx0, 1);
      }
    }

    // Hanging willow frond curtains swaying gently
    const willowSway = Math.round(Math.sin(this.elapsed * 1.9));
    const willows = [
      { x: 24 + ox, y: 78, r: 16 },
      { x: 52 + ox, y: 86, r: 12 },
      { x: 234 + ox, y: 82, r: 15 },
      { x: 290 + ox, y: 76, r: 17 }
    ];
    ctx.fillStyle = PAL.g3;
    for (const w of willows) {
      for (let fx = w.x - w.r + 2; fx <= w.x + w.r - 2; fx += 3) {
        const drop = 14 + ((fx * 7) % 14);
        ctx.fillRect(fx, w.y + 8, 1, Math.floor(drop * 0.55));
        ctx.fillRect(fx + willowSway, w.y + 8 + Math.floor(drop * 0.55), 1, Math.floor(drop * 0.45));
      }
    }
  }

  // 4) 大丰港 · 集装箱岸桥与灯塔 — Lattice Gantry Cranes + Striped Lighthouse with Beam + Moored Cargo Ship
  _drawBgDafengPortStatic(ctx) {
    // Distant coastal sea horizon & harbor quay
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 127, CANVAS_W, 2);

    // Two Towering Lattice Gantry Cranes (集装箱岸桥, static towers & booms)
    const drawCraneStatic = (cx, topY, boomLeft, boomRight) => {
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(cx - 10, topY + 14, 2, GROUND_Y - topY - 22);
      ctx.fillRect(cx + 10, topY + 14, 2, GROUND_Y - topY - 22);
      ctx.fillRect(cx - 12, topY + 26, 26, 2);
      ctx.fillRect(cx - 12, topY + 46, 26, 2);
      ctx.fillRect(cx - 12, topY + 66, 26, 2);
      ctx.fillRect(cx - 2, topY, 5, 14);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(cx - boomLeft, topY + 18, boomLeft + boomRight, 3);
      ctx.fillRect(cx - boomLeft, topY + 15, boomLeft + boomRight, 1);
      this._drawPixelLine(ctx, cx, topY + 1, cx - boomLeft + 2, topY + 16, PAL.g3);
      this._drawPixelLine(ctx, cx, topY + 1, cx + boomRight - 2, topY + 16, PAL.g3);
      this._drawPixelLine(ctx, cx - 9, topY + 28, cx + 9, topY + 46, PAL.g2);
      this._drawPixelLine(ctx, cx + 9, topY + 28, cx - 9, topY + 46, PAL.g2);
    };

    drawCraneStatic(68, 46, 24, 34);
    drawCraneStatic(128, 52, 22, 30);

    // Distant stacked dockyard container silhouettes
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(14, 118, 22, 10);
    ctx.fillRect(38, 118, 22, 10);
    ctx.fillRect(22, 108, 22, 10);
    ctx.fillStyle = PAL.g3;
    for (let rx = 17; rx < 58; rx += 4) {
      ctx.fillRect(rx, 119, 1, 8);
    }

    // Moored Ocean Cargo Ship (center-right x = 152..246)
    const sx = 152;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx, 118, 86, 12);
    ctx.fillRect(sx - 4, 115, 92, 4);
    ctx.fillRect(sx - 7, 113, 6, 3);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(sx, 126, 86, 2);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(sx + 4, 106, 16, 9);
    ctx.fillRect(sx + 22, 106, 16, 9);
    ctx.fillRect(sx + 40, 106, 16, 9);
    ctx.fillRect(sx + 10, 98, 16, 8);
    ctx.fillRect(sx + 28, 98, 16, 8);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 4, 106, 52, 1);
    ctx.fillRect(sx + 10, 98, 34, 1);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(sx + 60, 92, 18, 23);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 60, 92, 18, 1);
    ctx.fillRect(sx + 60, 92, 1, 23);
    ctx.fillRect(sx + 77, 92, 1, 23);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(sx + 62, 95, 14, 2);
    ctx.fillRect(sx + 62, 100, 14, 2);
    ctx.fillRect(sx + 69, 84, 1, 8);
    ctx.fillRect(sx + 66, 86, 7, 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(sx + 74, 86, 4, 7);

    // Striped Harbor Lighthouse (x = 276, static tower & plinth)
    const lhX = 276;
    const lhTop = 52;
    ctx.fillStyle = PAL.white;
    ctx.fillRect(lhX - 6, lhTop + 14, 13, 30);
    ctx.fillRect(lhX - 8, lhTop + 44, 17, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX - 6, lhTop + 18, 13, 7);
    ctx.fillRect(lhX - 6, lhTop + 33, 13, 7);
    ctx.fillRect(lhX - 8, lhTop + 49, 17, 8);
    ctx.fillRect(lhX - 8, lhTop + 65, 17, 8);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(lhX - 7, lhTop + 14, 1, 30);
    ctx.fillRect(lhX + 7, lhTop + 14, 1, 30);
    ctx.fillRect(lhX - 9, lhTop + 44, 1, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillRect(lhX + 9, lhTop + 44, 1, GROUND_Y - (lhTop + 44) - 10);
    ctx.fillRect(lhX - 9, lhTop + 11, 19, 3);
    ctx.fillRect(lhX - 5, lhTop + 1, 11, 10);
    ctx.fillRect(lhX - 4, lhTop - 3, 9, 4);
    ctx.fillRect(lhX, lhTop - 7, 1, 4);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(lhX - 3, lhTop + 3, 7, 6);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX, lhTop + 3, 1, 6);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(lhX - 14, GROUND_Y - 12, 29, 12);
  }

  _drawBgDafengPortDynamic(ctx, ox) {
    // Gentle harbor wave dashes (keeping lighthouse plinth crisp)
    const lhX = 276 + ox;
    const wShift = Math.floor(this.elapsed * 6) % 20;
    ctx.fillStyle = PAL.g1;
    for (let x = -20; x < CANVAS_W + 20; x += 20) {
      const rx1 = x + wShift;
      if (rx1 + 8 < lhX - 14 || rx1 > lhX + 15) ctx.fillRect(rx1, 134, 8, 1);
      const rx2 = x + 20 - wShift;
      if (rx2 + 6 < lhX - 14 || rx2 > lhX + 15) ctx.fillRect(rx2, 139, 6, 1);
    }

    // Moving crane trolleys & hanging spreader cables
    const drawTrolley = (cx, topY) => {
      const trolleyX = cx + Math.round(Math.sin(this.elapsed * 0.7 + cx) * 10) + 12;
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(trolleyX - 2, topY + 21, 5, 4);
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(trolleyX, topY + 25, 1, 18);
      ctx.fillRect(trolleyX - 4, topY + 43, 9, 2);
    };
    drawTrolley(68 + ox, 46);
    drawTrolley(128 + ox, 52);

    // Drifting tiny pixel smoke puffs from ship funnel
    const sx = 152 + ox;
    const sp = Math.floor(this.elapsed * 5) % 12;
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(sx + 77 + sp, 82 - Math.floor(sp * 0.4), 4, 2);
    ctx.fillRect(sx + 83 + sp, 78 - Math.floor(sp * 0.4), 3, 2);

    // Sweeping lighthouse light beam (outside lantern glass so tower stays crisp)
    const lhTop = 52;
    const sweep = Math.sin(this.elapsed * 1.15);
    const dir = sweep >= 0 ? -1 : 1;
    const beamLen = Math.round(28 + Math.abs(sweep) * 56);
    if (beamLen > 12) {
      ctx.fillStyle = this._beamDither || PAL.g1;
      for (let d = 7; d < beamLen; d += 2) {
        const spread = Math.max(1, Math.floor((d / beamLen) * 11));
        ctx.fillRect(lhX + dir * d, lhTop + 4 - Math.floor(spread * 0.5), 2, spread);
      }
    }
  }

  // 5) 中华麋鹿园 · 巨型鹿角牌楼与望鹿楼 — Monumental Twin-Antler Arch + Octagonal Tower + Grazing Milu Deer
  _drawBgMiluParkStatic(ctx) {
    // Distant wetland mist & reed marsh silhouette
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 128, CANVAS_W, 16);
    for (let x = 2; x < CANVAS_W; x += 6) {
      const h = 4 + ((x * 11) % 6);
      ctx.fillRect(x, 128 - h, 2, h);
    }

    // Focal Center-Left: Monumental Twin-Antler Gateway Arch (巨型鹿角牌楼, x = 66..162)
    const ax = 114;
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(ax - 34, 118, 12, GROUND_Y - 118);
    ctx.fillRect(ax + 22, 118, 12, GROUND_Y - 118);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(ax - 36, 116, 16, 2);
    ctx.fillRect(ax + 20, 116, 16, 2);

    for (let s = -1; s <= 1; s += 2) {
      const pts = [
        [28, 116], [28, 104], [25, 92], [19, 80], [11, 71], [2, 66]
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        this._drawThickPixelLine(ctx, ax + s * x0, y0, ax + s * x1, y1, 3, PAL.g3);
        this._drawPixelLine(ctx, ax + s * x0, y0 - 1, ax + s * x1, y1 - 1, PAL.g4);
      }
      this._drawThickPixelLine(ctx, ax + s * 25, 92, ax + s * 40, 74, 2, PAL.g3);
      this._drawThickPixelLine(ctx, ax + s * 40, 74, ax + s * 46, 58, 1, PAL.g4);
      this._drawThickPixelLine(ctx, ax + s * 33, 82, ax + s * 36, 65, 2, PAL.g4);
      this._drawThickPixelLine(ctx, ax + s * 19, 80, ax + s * 26, 56, 2, PAL.g3);
      this._drawThickPixelLine(ctx, ax + s * 11, 71, ax + s * 14, 52, 2, PAL.g4);
    }

    ctx.fillStyle = PAL.g4;
    ctx.fillRect(ax - 24, 86, 48, 9);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(ax - 21, 88, 42, 5);
    ctx.fillStyle = PAL.g4;
    for (let lx = ax - 17; lx <= ax + 15; lx += 5) {
      ctx.fillRect(lx, 90, 3, 2);
    }

    // Mid-Right: Octagonal Wooden Deer-Watching Tower (望鹿楼, x = 198)
    const tx = 198;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(tx - 18, 126, 37, GROUND_Y - 126);
    ctx.fillRect(tx - 14, 108, 29, 18);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 21, 105, 43, 3);
    ctx.fillRect(tx - 23, 103, 4, 2);
    ctx.fillRect(tx + 20, 103, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(tx - 17, 101, 35, 4);
    ctx.fillStyle = PAL.paper;
    ctx.fillRect(tx - 11, 88, 23, 13);
    ctx.fillStyle = PAL.g3;
    for (let cx = tx - 11; cx <= tx + 11; cx += 5) {
      ctx.fillRect(cx, 88, 2, 13);
    }
    ctx.fillRect(tx - 12, 97, 25, 2);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 18, 85, 37, 3);
    ctx.fillRect(tx - 20, 83, 4, 2);
    ctx.fillRect(tx + 17, 83, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(tx - 14, 80, 29, 5);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(tx - 8, 70, 17, 10);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(tx - 13, 67, 27, 3);
    ctx.fillRect(tx - 9, 63, 19, 4);
    ctx.fillRect(tx - 5, 59, 11, 4);
    ctx.fillRect(tx - 2, 55, 5, 4);
    ctx.fillRect(tx, 49, 1, 6);
  }

  _drawBgMiluParkDynamic(ctx, ox) {
    // Tiny distant wetland cranes flying in V-formation in upper sky
    const birdShift = Math.floor(this.elapsed * 7) % (CANVAS_W + 40);
    const wingFlap = Math.sin(this.elapsed * 5.2) > 0 ? -1 : 1;
    ctx.fillStyle = PAL.g3;
    const flock = [
      { dx: 0, dy: 0 },
      { dx: -10, dy: 4 },
      { dx: -19, dy: 9 },
      { dx: -11, dy: -4 }
    ];
    for (const f of flock) {
      const bx = ((birdShift + f.dx) % (CANVAS_W + 40)) - 20;
      const by = 36 + f.dy;
      ctx.fillRect(bx, by, 3, 1);
      ctx.fillRect(bx - 1, by + wingFlap, 1, 1);
      ctx.fillRect(bx + 3, by + wingFlap, 1, 1);
    }

    // Grazing Pixel Milu Deer Silhouettes in the wetland meadow
    const drawDeer = (dx, dir, phase) => {
      const graze = Math.sin(this.elapsed * 1.4 + phase) > 0.25;
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(dx - 4, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx - 2, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx + 2, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx + 4, GROUND_Y - 7, 1, 7);
      ctx.fillRect(dx - 5, GROUND_Y - 12, 11, 5);
      const hx = dx + dir * 6;
      if (graze) {
        ctx.fillRect(dx + dir * 4, GROUND_Y - 11, 3, 4);
        ctx.fillRect(hx, GROUND_Y - 8, 3, 2);
        ctx.fillRect(hx, GROUND_Y - 11, 1, 3);
        ctx.fillRect(hx + dir, GROUND_Y - 12, 2, 1);
      } else {
        ctx.fillRect(dx + dir * 4, GROUND_Y - 16, 2, 5);
        ctx.fillRect(hx - (dir < 0 ? 1 : 0), GROUND_Y - 17, 3, 2);
        ctx.fillRect(hx, GROUND_Y - 21, 1, 4);
        ctx.fillRect(hx - dir, GROUND_Y - 22, 1, 2);
        ctx.fillRect(hx + dir, GROUND_Y - 20, 1, 2);
      }
    };

    drawDeer(36 + ox, 1, 0);
    drawDeer(156 + ox, -1, 2.1);
    drawDeer(254 + ox, -1, 4.0);
    drawDeer(296 + ox, 1, 1.1);
  }

  // 6) 日月湖 · 斜拉桥与湖心亭 — Twin-Pylon Cable-Stayed Bridge + Lakeside Pavilion + Crescent Lake Reflection
  _drawBgRiyueLakeStatic(ctx) {
    // Distant serene lakeside tree line
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, 120, CANVAS_W, 8);
    for (let x = 4; x < CANVAS_W; x += 16) {
      const h = 3 + ((x * 5) % 6);
      ctx.fillRect(x, 120 - h, 11, h);
    }

    // Calm mirror lake surface (y = 124..144)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, 124, CANVAS_W, GROUND_Y - 124);
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(0, 124, CANVAS_W, 1);

    // Twin-Pylon Cable-Stayed Pedestrian Bridge (日月湖斜拉桥, x = 52..232)
    const p1x = 104;
    const p2x = 178;
    const deckY = 112;
    const pylonTop = 44;

    const drawFan = (pxCenter) => {
      const anchors = [12, 22, 32, 42, 52];
      for (let i = 0; i < anchors.length; i++) {
        const dist = anchors[i];
        const ay = pylonTop + 6 + i * 7;
        this._drawPixelLine(ctx, pxCenter, ay, pxCenter - dist, deckY, PAL.g3);
        this._drawPixelLine(ctx, pxCenter, ay, pxCenter + dist, deckY, PAL.g3);
      }
    };
    drawFan(p1x);
    drawFan(p2x);

    const drawPylon = (pxCenter) => {
      ctx.fillStyle = PAL.g3;
      ctx.fillRect(pxCenter - 6, deckY + 2, 3, 14);
      ctx.fillRect(pxCenter + 4, deckY + 2, 3, 14);
      this._drawThickPixelLine(ctx, pxCenter - 7, deckY, pxCenter - 1, pylonTop, 2, PAL.g4);
      this._drawThickPixelLine(ctx, pxCenter + 7, deckY, pxCenter + 1, pylonTop, 2, PAL.g4);
      ctx.fillStyle = PAL.g4;
      ctx.fillRect(pxCenter - 5, pylonTop + 34, 11, 2);
      ctx.fillRect(pxCenter - 3, pylonTop + 16, 7, 2);
      ctx.fillRect(pxCenter - 1, pylonTop - 5, 3, 6);
      ctx.fillStyle = PAL.g1;
      for (let ry = 128; ry < GROUND_Y; ry += 3) {
        const w = 10 - Math.floor((ry - 128) * 0.4);
        ctx.fillRect(pxCenter - Math.floor(w * 0.5), ry, Math.max(2, w), 1);
      }
    };
    drawPylon(p1x);
    drawPylon(p2x);

    ctx.fillStyle = PAL.g4;
    ctx.fillRect(p1x - 58, deckY, (p2x - p1x) + 116, 3);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(p1x - 56, deckY - 2, (p2x - p1x) + 112, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(p1x - 56, deckY - 3, (p2x - p1x) + 112, 1);

    // Lakeside Island Pavilion (湖心亭, right-side island x = 258..304)
    const pavX = 278;
    ctx.fillStyle = PAL.g2;
    ctx.fillRect(pavX - 24, 121, 48, 6);
    ctx.fillRect(pavX - 38, 122, 16, 3);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(pavX - 12, 104, 2, 17);
    ctx.fillRect(pavX - 4, 104, 2, 17);
    ctx.fillRect(pavX + 4, 104, 2, 17);
    ctx.fillRect(pavX + 11, 104, 2, 17);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(pavX - 18, 101, 37, 3);
    ctx.fillRect(pavX - 20, 99, 4, 2);
    ctx.fillRect(pavX + 17, 99, 4, 2);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(pavX - 13, 97, 27, 4);
    ctx.fillStyle = PAL.g4;
    ctx.fillRect(pavX - 12, 92, 25, 3);
    ctx.fillRect(pavX - 8, 88, 17, 4);
    ctx.fillRect(pavX - 4, 85, 9, 3);
    ctx.fillRect(pavX, 81, 1, 4);
  }

  _drawBgRiyueLakeDynamic(ctx, ox) {
    // Shimmering crescent moon reflection across 日月湖
    const shimmer = Math.sin(this.elapsed * 2.6);
    ctx.fillStyle = PAL.white;
    const moonRefXs = [
      { y: 128, w: 12 },
      { y: 131, w: 16 },
      { y: 134, w: 10 },
      { y: 137, w: 14 },
      { y: 140, w: 7 }
    ];
    for (let i = 0; i < moonRefXs.length; i++) {
      const m = moonRefXs[i];
      const dx = Math.round(Math.sin(this.elapsed * 2.4 + i) * 1.5);
      ctx.fillRect(264 + ox + dx - Math.floor(m.w * 0.5), m.y, m.w, 1);
    }
    // Additional gentle lake shimmer dashes
    const shift = Math.floor(this.elapsed * 5) % 30;
    for (let x = -30; x < 240; x += 30) {
      ctx.fillRect(x + shift, 130, 7 + Math.round(shimmer), 1);
      ctx.fillRect(x + 15 - shift, 136, 9, 1);
    }
  }

  _drawThickPixelLine(ctx, x0, y0, x1, y1, thickness, color) {
    ctx.fillStyle = color;
    const rx0 = Math.round(x0);
    const ry0 = Math.round(y0);
    const rx1 = Math.round(x1);
    const ry1 = Math.round(y1);
    let dx = Math.abs(rx1 - rx0);
    let dy = Math.abs(ry1 - ry0);
    const sx = rx0 < rx1 ? 1 : -1;
    const sy = ry0 < ry1 ? 1 : -1;
    let err = dx - dy;
    let cx = rx0;
    let cy = ry0;
    const off = Math.floor(thickness * 0.5);
    for (let guard = 0; guard < 240; guard++) {
      ctx.fillRect(cx - off, cy - off, thickness, thickness);
      if (cx === rx1 && cy === ry1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  // ==================== FOREGROUND MONOCHROME PLAYABLE ARENA ====================
  _drawGroundAndWater(ctx) {
    // Crisp Chrome-Dino / 1-bit ink horizon line
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, GROUND_Y, CANVAS_W, 2);

    // Embankment textured monochrome strip (GROUND_Y+2 .. WATER_Y)
    ctx.fillStyle = PAL.paperLow;
    ctx.fillRect(0, GROUND_Y + 2, CANVAS_W, WATER_Y - GROUND_Y - 2);
    if (this._groundDither) {
      ctx.fillStyle = this._groundDither;
      ctx.fillRect(0, GROUND_Y + 2, CANVAS_W, 4);
    }

    // Crisp pixel pebbles / masonry ticks along embankment
    ctx.fillStyle = PAL.g6;
    for (let x = 2; x < CANVAS_W; x += 14) {
      ctx.fillRect(x, GROUND_Y + 4, 6, 1);
      ctx.fillRect(x + 9, GROUND_Y + 6, 3, 1);
    }

    // Monochrome ink-and-paper water strip (WATER_Y .. CANVAS_H)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(0, WATER_Y, CANVAS_W, 1);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(0, WATER_Y + 1, CANVAS_W, CANVAS_H - WATER_Y - 1);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(0, WATER_Y + 1, CANVAS_W, 2);
    ctx.fillStyle = PAL.g5;
    ctx.fillRect(0, CANVAS_H - 3, CANVAS_W, 3);

    // Animated crisp monochrome pixel ripples
    const shift = Math.floor(this.elapsed * 9) % 28;
    for (let row = 0; row < 3; row++) {
      const ry = WATER_Y + 4 + row * 4;
      ctx.fillStyle = row === 0 ? PAL.white : row === 1 ? PAL.g6 : PAL.white;
      for (let x = -28; x < CANVAS_W + 28; x += 28) {
        const rx = x + (row % 2 === 0 ? shift : 28 - shift);
        ctx.fillRect(rx, ry, 9 - row * 2, 1);
      }
    }

    // Left bank crisp black swaying pixel reeds
    const sway = Math.round(Math.sin(this.elapsed * 2.1));
    ctx.fillStyle = PAL.ink;
    const reedXs = [9, 13, 21, 74, 81];
    for (let i = 0; i < reedXs.length; i++) {
      const rx = reedXs[i];
      ctx.fillRect(rx, GROUND_Y - 5, 1, 5);
      ctx.fillRect(rx + (i % 2 ? sway : 0), GROUND_Y - 8, 1, 3);
    }
  }

  _drawQueuedBirds(ctx) {
    for (let i = 0; i < this.queue.length; i++) {
      const id = this.queue[i];
      const qx = 34 - i * 11;
      if (qx < 6) continue;
      const hop = Math.max(0, Math.sin(this.elapsed * 4.2 + i * 1.4)) * 1.4;
      const qy = GROUND_Y - 5 - hop;
      this._drawBird(ctx, id, qx, qy, 0.85, false, false);
    }
  }

  _drawSlingshotBack(ctx) {
    // Crisp black-outlined monochrome stone plinth
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 8, GROUND_Y - 4, 17, 4);
    ctx.fillStyle = PAL.g1;
    ctx.fillRect(SLING_X - 7, GROUND_Y - 3, 15, 2);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X - 7, GROUND_Y - 3, 15, 1);

    // Main timber stem + back fork (pure black outline + dark charcoal fill + white specular edge)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 3, SLING_Y + 7, 7, GROUND_Y - SLING_Y - 11);
    ctx.fillStyle = PAL.g6;
    ctx.fillRect(SLING_X - 2, SLING_Y + 8, 5, GROUND_Y - SLING_Y - 12);
    ctx.fillStyle = PAL.g3;
    ctx.fillRect(SLING_X - 1, SLING_Y + 8, 1, GROUND_Y - SLING_Y - 13);

    // Back fork prong (right)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X + 1, SLING_Y - 2, 5, 11);
    ctx.fillStyle = PAL.g5;
    ctx.fillRect(SLING_X + 2, SLING_Y - 1, 3, 9);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X + 2, SLING_Y, 1, 7);

    // Back elastic band when aiming
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y;
      this._drawPixelLine(ctx, SLING_X + 3, SLING_Y + 1, Math.round(bx), Math.round(by), PAL.g5);
    }
  }

  _drawSlingshotFront(ctx) {
    // Front elastic band + ink leather pouch
    if (this.loadedBird) {
      const bx = this.dragging ? this.dragX : SLING_X;
      const by = this.dragging ? this.dragY : SLING_Y;
      this._drawPixelLine(ctx, SLING_X - 3, SLING_Y + 1, Math.round(bx), Math.round(by), PAL.ink);
      if (this.dragging) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(Math.round(bx) - 2, Math.round(by) - 1, 4, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(Math.round(bx) - 1, Math.round(by), 1, 1);
      }
    }

    // Front fork prong (left)
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(SLING_X - 5, SLING_Y - 2, 5, 11);
    ctx.fillStyle = PAL.g6;
    ctx.fillRect(SLING_X - 4, SLING_Y - 1, 3, 9);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(SLING_X - 4, SLING_Y, 1, 7);
  }

  _drawPixelLine(ctx, x0, y0, x1, y1, color) {
    ctx.fillStyle = color;
    let dx = Math.abs(x1 - x0);
    let dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let cx = x0;
    let cy = y0;
    for (let guard = 0; guard < 180; guard++) {
      ctx.fillRect(cx, cy, 1, 1);
      if (cx === x1 && cy === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cy += sy;
      }
    }
  }

  _drawTrajectory(ctx) {
    if (!this.dragging || !this.loadedBird) return;
    const dx = SLING_X - this.dragX;
    const dy = SLING_Y - this.dragY;
    if (Math.hypot(dx, dy) < 4.5) return;

    const vx = dx * LAUNCH_MULT;
    const vy = dy * LAUNCH_MULT;

    for (let i = 1; i <= 15; i++) {
      const t = i * 0.068;
      const px = Math.round(this.dragX + vx * t);
      const py = Math.round(this.dragY + vy * t + 0.5 * GRAVITY * t * t);
      if (px > CANVAS_W - 2 || py > GROUND_Y - 1) break;
      if (i < 6) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(px - 1, py - 1, 3, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(px, py, 1, 1);
      } else {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }

  _drawTrails(ctx) {
    for (let i = 0; i < this.trails.length; i++) {
      const t = this.trails[i];
      ctx.globalAlpha = 0.25 + (i / this.trails.length) * 0.65;
      ctx.fillStyle = t.color;
      ctx.fillRect(Math.round(t.x), Math.round(t.y), t.r, t.r);
    }
    ctx.globalAlpha = 1;
  }

  // Pure High-Contrast Black & White Pixel Birds
  _drawBird(ctx, type, x, y, scale, alert, flash) {
    const cx = Math.round(x);
    const cy = Math.round(y);

    ctx.save();
    ctx.translate(cx, cy);
    if (scale !== 1) ctx.scale(scale, scale);

    if (flash) {
      // Crisp 1-bit inverted shockwave ring
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-8, -6, 16, 12);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-7, -5, 14, 10);
    }

    if (type === 'milu') {
      // 麋鹿团子: high-contrast monochrome deer ball with crisp black antlers
      ctx.fillStyle = PAL.ink;
      // Branching pixel antlers
      ctx.fillRect(-3, -9, 1, 4);
      ctx.fillRect(-5, -10, 2, 1);
      ctx.fillRect(-4, -8, 1, 1);
      ctx.fillRect(2, -9, 1, 4);
      ctx.fillRect(3, -10, 2, 1);
      ctx.fillRect(3, -8, 1, 1);
      // Outer ink silhouette
      ctx.fillRect(-6, -4, 12, 9);
      ctx.fillRect(-5, -5, 10, 11);
      ctx.fillRect(-4, -6, 8, 12);
      // Shaded mid-gray body + crisp white highlight
      ctx.fillStyle = PAL.g5;
      ctx.fillRect(-5, -4, 10, 8);
      ctx.fillRect(-4, -5, 8, 10);
      ctx.fillStyle = PAL.g2;
      ctx.fillRect(-4, -4, 7, 6);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-3, -4, 3, 2);
      // Crisp white muzzle & black nose/eye
      ctx.fillStyle = PAL.white;
      ctx.fillRect(1, 0, 4, 3);
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(4, 1, 1, 1);
      ctx.fillRect(1, -2, 1, alert ? 2 : 1);
      if (alert) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, -3, 3, 1);
      }
    } else if (type === 'crane') {
      // 湿地丹顶鹤: pure white crane with ink outline, black tail plumes & distinctive crown spot
      ctx.fillStyle = PAL.ink;
      // Black tail plumes
      ctx.fillRect(-7, -1, 3, 3);
      ctx.fillRect(-6, -2, 2, 1);
      // Crisp black outline
      ctx.fillRect(-5, -3, 10, 7);
      ctx.fillRect(-4, -4, 8, 9);
      ctx.fillRect(-3, -5, 6, 10);
      // Crisp pure white plumage
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-4, -3, 8, 6);
      ctx.fillRect(-3, -4, 6, 8);
      // Subtle gray underside feather shade
      ctx.fillStyle = PAL.g1;
      ctx.fillRect(-3, 1, 5, 2);
      // Iconic black crown crest (with crisp white rim)
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(0, -6, 3, 2);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(1, -6, 1, 1);
      // Black wing bar & sharp beak
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-3, -1, 4, 2);
      ctx.fillStyle = PAL.g6;
      ctx.fillRect(4, -1, 4, 2);
      ctx.fillStyle = PAL.white;
      ctx.fillRect(5, -1, 2, 1);
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(2, -2, 1, 1);
    } else {
      // 花海小雀: compact 1-bit tuxedo sparrow (black cap & wing, white cheek & belly)
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(-5, -3, 10, 7);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.fillRect(-3, -5, 6, 9);
      // Dark cap & back
      ctx.fillStyle = PAL.g6;
      ctx.fillRect(-4, -3, 8, 3);
      ctx.fillRect(-3, -4, 6, 2);
      // Crisp white cheek & belly
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-2, 0, 6, 3);
      ctx.fillRect(1, -2, 3, 2);
      // Tiny white wing glint
      ctx.fillStyle = PAL.white;
      ctx.fillRect(-3, -2, 2, 1);
      // Pointed black beak & sharp eye
      ctx.fillStyle = PAL.ink;
      ctx.fillRect(4, -1, 3, 2);
      ctx.fillRect(2, -2, 1, 1);
    }

    ctx.restore();
  }

  // Crisp High-Contrast Monochrome Destructible Blocks
  _drawBlocks(ctx) {
    for (const blk of this.blocks) {
      if (blk.dead) continue;
      const x = Math.round(blk.x);
      const y = Math.round(blk.y);
      const w = Math.round(blk.w);
      const h = Math.round(blk.h);
      const damaged = blk.hp < blk.maxHp * 0.58;

      ctx.save();
      if (Math.abs(blk.rot) > 0.04) {
        ctx.translate(x + w * 0.5, y + h * 0.5);
        ctx.rotate(blk.rot);
        ctx.translate(-w * 0.5, -h * 0.5);
      } else {
        ctx.translate(x, y);
      }

      if (blk.hitFlash > 0) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, Math.max(0, w - 2), Math.max(0, h - 2));
        ctx.restore();
        continue;
      }

      if (blk.mat === 'brick') {
        // Dark charcoal bricks with razor-sharp white mortar courses & ink border
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g6;
        ctx.fillRect(1, 1, w - 2, h - 2);
        // Crisp white staggered mortar lines
        ctx.fillStyle = PAL.paper;
        for (let ry = 4, row = 0; ry < h - 1; ry += 5, row++) {
          ctx.fillRect(1, ry, w - 2, 1);
          const startX = row % 2 === 0 ? 4 : 7;
          for (let rx = startX; rx < w - 2; rx += 7) {
            ctx.fillRect(rx, Math.max(1, ry - 4), 1, 4);
          }
        }
        // Subtle inner highlight edge
        ctx.fillStyle = PAL.g4;
        ctx.fillRect(1, 1, w - 2, 1);
      } else if (blk.mat === 'stone') {
        // Cut limestone block with crisp 1-bit bevel & corner stipple
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g2;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, 1);
        ctx.fillRect(1, 1, 1, h - 2);
        ctx.fillStyle = PAL.g5;
        ctx.fillRect(1, h - 2, w - 2, 1);
        ctx.fillRect(w - 2, 1, 1, h - 2);
        // Stone texture dots
        ctx.fillStyle = PAL.g4;
        if (w >= 10 && h >= 10) {
          ctx.fillRect(3, 3, 1, 1);
          ctx.fillRect(w - 4, h - 4, 1, 1);
          ctx.fillRect(Math.floor(w * 0.5), Math.floor(h * 0.5), 1, 1);
        }
      } else if (blk.mat === 'wood') {
        // Hatched monochrome timber beam with end-cap rivets
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.g3;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, 1);
        ctx.fillStyle = PAL.g6;
        if (w > h) {
          ctx.fillRect(3, Math.floor(h * 0.5), Math.max(1, w - 6), 1);
          // Diagonal wood grain hatches
          for (let gx = 5; gx < w - 5; gx += 8) {
            ctx.fillRect(gx, 2, 1, 1);
            ctx.fillRect(gx + 1, Math.min(h - 2, 3), 1, 1);
          }
          ctx.fillRect(2, 2, 1, 1);
          ctx.fillRect(w - 3, 2, 1, 1);
        } else {
          ctx.fillRect(Math.floor(w * 0.5), 3, 1, Math.max(1, h - 6));
          for (let gy = 5; gy < h - 5; gy += 6) {
            ctx.fillRect(2, gy, 1, 1);
            ctx.fillRect(Math.min(w - 2, 3), gy + 1, 1, 1);
          }
        }
      } else if (blk.mat === 'glass') {
        // Crisp 2x2 Bayer-dithered glass pane with diagonal specular shine
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, w - 2, h - 2);
        if (this._glassDither) {
          ctx.fillStyle = this._glassDither;
          ctx.fillRect(1, 1, w - 2, h - 2);
        }
        // Crisp white diagonal shine pixels
        ctx.fillStyle = PAL.white;
        ctx.fillRect(1, 1, Math.max(1, w - 3), 1);
        ctx.fillRect(1, 1, 1, Math.max(1, h - 3));
        ctx.fillStyle = PAL.g5;
        for (let d = 2; d < Math.min(w, h) - 1; d += 3) {
          ctx.fillRect(d, d, 1, 1);
        }
      } else if (blk.mat === 'container') {
        // Corrugated monochrome shipping container
        const base = blk.tint === 'dark' ? PAL.g6 : blk.tint === 'light' ? PAL.g3 : PAL.g5;
        const hi = blk.tint === 'dark' ? PAL.g4 : PAL.white;
        const rib = blk.tint === 'dark' ? PAL.ink : PAL.g6;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = base;
        ctx.fillRect(1, 1, w - 2, h - 2);
        ctx.fillStyle = hi;
        ctx.fillRect(1, 1, w - 2, 1);
        // Corrugated vertical ribs
        for (let rx = 4; rx < w - 3; rx += 4) {
          ctx.fillStyle = rib;
          ctx.fillRect(rx, 3, 1, h - 5);
          ctx.fillStyle = hi;
          ctx.fillRect(rx + 1, 3, 1, h - 6);
        }
        // Corner casting brackets
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(1, 1, 2, 2);
        ctx.fillRect(w - 3, 1, 2, 2);
        ctx.fillRect(1, h - 3, 2, 2);
        ctx.fillRect(w - 3, h - 3, 2, 2);
      }

      // High-contrast jagged pixel fracture lines when damaged
      if (damaged) {
        const mx = Math.floor(w * 0.5);
        const my = Math.floor(h * 0.5);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(mx - 2, my - 2, 1, 2);
        ctx.fillRect(mx - 1, my, 2, 1);
        ctx.fillRect(mx, my + 1, 1, 2);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(mx - 1, my - 2, 1, 2);
        ctx.fillRect(mx, my, 2, 1);
        ctx.fillRect(mx + 1, my + 1, 1, 2);
      }

      ctx.restore();
    }
  }

  // Pure Monochrome High-Contrast Targets
  _drawTargets(ctx) {
    for (const t of this.targets) {
      if (t.dead) continue;
      const x = Math.round(t.x);
      const y = Math.round(t.y + (t.awake ? 0 : Math.sin(this.elapsed * 3.1 + t.phase) * 0.6));

      if (t.hitFlash > 0) {
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x, y, 10, 10);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 1, y + 1, 8, 8);
        continue;
      }

      if (t.kind === 'emblem') {
        // Crisp 1-bit octagonal 丰中校徽 seal target
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 1, y, 8, 10);
        ctx.fillRect(x, y + 1, 10, 8);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 2, y + 1, 6, 8);
        ctx.fillRect(x + 1, y + 2, 8, 6);
        ctx.fillStyle = PAL.g2;
        ctx.fillRect(x + 2, y + 2, 6, 6);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 2, 2, 6);
        ctx.fillRect(x + 2, y + 4, 6, 2);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 4, y + 4, 2, 2);
      } else if (t.kind === 'tulip') {
        // High-contrast monochrome pixel tulip target
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 6, 2, 4);
        ctx.fillRect(x + 2, y + 7, 2, 2);
        ctx.fillRect(x + 6, y + 7, 2, 2);
        // Flower cup outline
        ctx.fillRect(x + 1, y + 1, 8, 5);
        ctx.fillRect(x + 2, y, 2, 1);
        ctx.fillRect(x + 6, y, 2, 1);
        ctx.fillRect(x + 4, y, 2, 2);
        // Monochrome petal fill + white highlight
        ctx.fillStyle = t.tint || PAL.g5;
        ctx.fillRect(x + 2, y + 2, 6, 3);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 3, y + 2, 1, 3);
        ctx.fillRect(x + 6, y + 2, 1, 2);
      } else if (t.kind === 'lantern') {
        // Monochrome 二卯酉河灯笼 target with blinking paper core
        const glow = Math.sin(this.elapsed * 4.5 + t.phase) > 0;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 3, y, 4, 1);
        ctx.fillRect(x + 3, y + 9, 4, 1);
        ctx.fillRect(x + 1, y + 1, 8, 8);
        ctx.fillStyle = glow ? PAL.white : PAL.g1;
        ctx.fillRect(x + 2, y + 2, 6, 6);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 4, y + 2, 2, 6);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 4, y + 3, 2, 3);
      } else {
        // Monochrome 大丰港灯塔信标 beacon target
        const pulse = (Math.sin(this.elapsed * 5 + t.phase) + 1) * 0.5;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 1, y + 7, 8, 3);
        ctx.fillRect(x + 2, y + 3, 6, 5);
        ctx.fillStyle = PAL.white;
        ctx.fillRect(x + 3, y + 4, 4, 3);
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 3, y + 5, 4, 1);
        // Blinking monochrome beacon lantern
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x + 2, y, 6, 4);
        ctx.fillStyle = pulse > 0.45 ? PAL.white : PAL.g3;
        ctx.fillRect(x + 3, y + 1, 4, 2);
      }
    }
  }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  _drawPopups(ctx) {
    for (const pop of this.popups) {
      ctx.globalAlpha = clamp((pop.life / pop.maxLife) * 1.35, 0, 1);
      drawPixelText(ctx, pop.text, pop.x, pop.y, pop.color, PAL.white);
    }
    ctx.globalAlpha = 1;
  }
}

  let engine = null;
  self.onmessage = function (ev) {
    const d = ev.data;
    if (!d || typeof d !== 'object') return;
    switch (d.type) {
      case 'init':
        if (engine) engine.dispose();
        engine = new WorkerSlingshotEngine(d.canvas, d.bestScore || 0);
        self.postMessage({ type: 'ready' });
        break;
      case 'pointerdown':
        if (engine) engine.onPointerDown(d.x, d.y, d.pointerId);
        break;
      case 'pointermove':
        if (engine) engine.onPointerMove(d.x, d.y, d.pointerId);
        break;
      case 'pointerup':
        if (engine) engine.onPointerUp(d.pointerId);
        break;
      case 'keydown':
        if (engine) engine.onKeyDown(d.code);
        break;
      case 'nextLandmark':
        if (engine) engine.nextLandmark(!!d.fromUser);
        break;
      case 'resetStage':
        if (engine) engine.resetStage();
        break;
      case 'selectStage':
        if (engine) engine.selectStage(d.idx);
        break;
      case 'dispose':
        if (engine) {
          engine.dispose();
          engine = null;
        }
        break;
      default:
        break;
    }
  };
})();`;

// Main-thread proxy controller for the dedicated OffscreenCanvas Web Worker
class WorkerSlingshotGame {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.audio = new PixelAudio();
    this.isWorker = true;
    this.disposed = false;
    this.interacted = false;
    this.dragging = false;
    this.hasActiveBirds = false;
    this.activePointerId = null;
    this.lastHud = null;
    this.worker = null;
    this.blobUrl = null;
    this.transferred = false;

    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    let worker;
    try {
      worker = new Worker(blobUrl);
    } catch (err) {
      URL.revokeObjectURL(blobUrl);
      throw err;
    }

    this.blobUrl = blobUrl;
    this.worker = worker;

    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    const offscreen = this.canvas.transferControlToOffscreen();
    this.transferred = true;

    this._onWorkerMessage = this._onWorkerMessage.bind(this);
    this._onWorkerError = this._onWorkerError.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);

    this.worker.addEventListener('message', this._onWorkerMessage);
    this.worker.addEventListener('error', this._onWorkerError);

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);

    this.worker.postMessage(
      { type: 'init', canvas: offscreen, bestScore: loadBestScore() },
      [offscreen]
    );
  }

  _onWorkerMessage(ev) {
    if (this.disposed) return;
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    switch (msg.type) {
      case 'interact':
        this.markInteracted();
        break;
      case 'sfx':
        this.audio.play(msg.kind);
        break;
      case 'state':
        this.dragging = !!msg.dragging;
        this.hasActiveBirds = !!msg.hasActiveBirds;
        break;
      case 'hud':
        this.dragging = !!msg.dragging;
        this.hasActiveBirds = !!msg.hasActiveBirds;
        if (msg.bestScore > 0) saveBestScore(msg.bestScore);
        this.lastHud = { ...msg, soundOn: this.audio.isOn() };
        this.callbacks.onHud?.(this.lastHud);
        break;
      default:
        break;
    }
  }

  _onWorkerError() {
    if (this.disposed) return;
    const onFatal = this.callbacks.onFatalError;
    this.dispose();
    if (typeof onFatal === 'function') onFatal();
  }

  markInteracted() {
    if (!this.interacted) {
      this.interacted = true;
      this.audio.unlock(false);
      this.callbacks.onInteract?.();
      if (this.lastHud) {
        this.lastHud = { ...this.lastHud, soundOn: this.audio.isOn(), interacted: true };
        this.callbacks.onHud?.(this.lastHud);
      }
    } else if (!this.audio.unlocked) {
      this.audio.unlock(false);
    }
  }

  toggleAudio() {
    const on = this.audio.toggleMute();
    if (this.lastHud) {
      this.lastHud = { ...this.lastHud, soundOn: on };
      this.callbacks.onHud?.(this.lastHud);
    }
    return on;
  }

  nextLandmark(fromUser = false) {
    if (this.disposed) return;
    if (fromUser) this.markInteracted();
    this.worker?.postMessage({ type: 'nextLandmark', fromUser: !!fromUser });
  }

  resetStage() {
    if (this.disposed) return;
    this.markInteracted();
    this.dragging = false;
    this.worker?.postMessage({ type: 'resetStage' });
  }

  selectStage(idx) {
    if (this.disposed) return;
    this.markInteracted();
    this.dragging = false;
    this.worker?.postMessage({ type: 'selectStage', idx });
  }

  _canvasPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / Math.max(1, rect.width);
    const scaleY = CANVAS_H / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  _onPointerDown(e) {
    if (this.disposed) return;
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    const pt = this._canvasPoint(e);
    this.markInteracted();
    this.activePointerId = e.pointerId;
    if (!this.hasActiveBirds) {
      const dx = pt.x - SLING_X;
      const dy = pt.y - SLING_Y;
      if (dx * dx + dy * dy <= 44 * 44 || pt.x < 118) {
        this.dragging = true;
      }
    }
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event
    }
    this.worker?.postMessage({ type: 'pointerdown', x: pt.x, y: pt.y, pointerId: e.pointerId });
  }

  _onPointerMove(e) {
    if (this.disposed || this.activePointerId === null) return;
    if (e.pointerId !== this.activePointerId) return;
    const pt = this._canvasPoint(e);
    this.worker?.postMessage({ type: 'pointermove', x: pt.x, y: pt.y, pointerId: e.pointerId });
  }

  _onPointerUp(e) {
    if (this.disposed || this.activePointerId === null) return;
    if (e.pointerId !== this.activePointerId) return;
    const pid = e.pointerId;
    this.activePointerId = null;
    this.dragging = false;
    try {
      if (this.canvas.hasPointerCapture?.(pid)) this.canvas.releasePointerCapture(pid);
    } catch {
      // Ignore
    }
    this.worker?.postMessage({ type: 'pointerup', pointerId: pid });
  }

  _onKeyDown(e) {
    if (this.disposed || !this.interacted) return;
    if (e.code === 'Space' && this.hasActiveBirds) {
      e.preventDefault();
      this.worker?.postMessage({ type: 'keydown', code: 'Space' });
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.dragging = false;
    this.hasActiveBirds = false;
    this.activePointerId = null;
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    if (this.worker) {
      this.worker.removeEventListener('message', this._onWorkerMessage);
      this.worker.removeEventListener('error', this._onWorkerError);
      try {
        this.worker.postMessage({ type: 'dispose' });
      } catch {
        // Ignore
      }
      try {
        this.worker.terminate();
      } catch {
        // Ignore
      }
      this.worker = null;
    }
    if (this.blobUrl) {
      try {
        URL.revokeObjectURL(this.blobUrl);
      } catch {
        // Ignore
      }
      this.blobUrl = null;
    }
    this.audio.dispose();
  }
}

// ==================== SCOPED MONOCHROME EDITORIAL STYLES & DOM SHELL ====================

const STYLE_ID = 'dfp-loading-game-style';

function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
#loading.dfp-has-game .loadCard{
  transform:none;
  width:min(444px,88vw);
  max-width:88vw;
}
#loading.dfp-has-game strong{
  font-size:clamp(38px,5.2vw,76px);
  margin:8px -.06em 4px;
  line-height:1.15;
}
#loading.dfp-has-game .loadLine{
  font-size:clamp(13px,1.2vw,19px);
  letter-spacing:.22em;
}
#loading.dfp-has-game .loadTrack{
  margin-top:10px;
  width:100%;
}
#loading.dfp-has-game p{
  margin-top:7px;
  font-size:clamp(12px,.92vw,14px);
}
#dfp-loading-box{
  margin-top:12px;
  width:100%;
  background:#141414;
  border:2px solid #f6f6f6;
  box-shadow:0 12px 28px rgba(0,0,0,.55),4px 4px 0 #0a0a0a;
  border-radius:0;
  padding:8px 9px 9px;
  text-shadow:none;
  color:#f6f6f6;
  font-family:"Microsoft YaHei UI","PingFang SC",monospace;
}
.dfp-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-bottom:7px;
  font-size:12px;
  line-height:1.25;
}
.dfp-meta{
  display:flex;
  align-items:center;
  gap:6px;
  min-width:0;
  flex-wrap:wrap;
}
.dfp-badge{
  display:inline-flex;
  align-items:center;
  padding:2px 6px;
  border-radius:0;
  background:#f6f6f6;
  border:1px solid #ffffff;
  color:#141414;
  font-size:11px;
  font-weight:700;
  letter-spacing:.04em;
  white-space:nowrap;
}
.dfp-bird{
  display:inline-flex;
  align-items:center;
  padding:2px 6px;
  border-radius:0;
  background:#1e1e1e;
  border:1px solid #6e6e6e;
  color:#e6e6e6;
  font-size:11px;
  white-space:nowrap;
}
.dfp-ctrls{
  display:flex;
  align-items:center;
  gap:5px;
  flex:none;
}
.dfp-score{
  font-family:Consolas,"Courier New",monospace;
  font-size:12px;
  font-weight:700;
  color:#ffffff;
  letter-spacing:.06em;
  margin-right:4px;
}
.dfp-btn{
  height:22px;
  padding:0 7px;
  border-radius:0;
  background:#141414;
  border:1px solid #a8a8a8;
  color:#f6f6f6;
  font-size:11px;
  line-height:1;
  cursor:pointer;
  transition:background .12s,color .12s,border-color .12s;
}
.dfp-btn:hover{
  background:#ffffff;
  border-color:#ffffff;
  color:#141414;
}
.dfp-stage-wrap{
  position:relative;
  width:100%;
  aspect-ratio:320/168;
  background:#f6f6f6;
  border:2px solid #ffffff;
  outline:1px solid #383838;
  border-radius:0;
  overflow:hidden;
}
.dfp-canvas{
  display:block;
  width:100%;
  height:100%;
  image-rendering:pixelated;
  image-rendering:crisp-edges;
  cursor:grab;
  touch-action:none;
}
.dfp-canvas:active{cursor:grabbing}
.dfp-bg-pill{
  position:absolute;
  top:5px;
  left:5px;
  z-index:2;
  display:inline-flex;
  align-items:center;
  gap:4px;
  padding:2px 6px;
  border-radius:0;
  background:rgba(246,246,246,.92);
  border:1px solid #141414;
  box-shadow:2px 2px 0 #141414;
  color:#141414;
  font-family:Consolas,"Microsoft YaHei UI","PingFang SC",monospace;
  font-size:10px;
  font-weight:700;
  line-height:1.25;
  letter-spacing:.03em;
  cursor:pointer;
  white-space:nowrap;
  max-width:calc(100% - 14px);
  overflow:hidden;
  text-overflow:ellipsis;
  transition:background .12s,color .12s;
}
.dfp-bg-pill:hover{
  background:#141414;
  color:#ffffff;
  box-shadow:2px 2px 0 #6e6e6e;
}
.dfp-tip{
  position:absolute;
  left:6px;
  bottom:6px;
  padding:2px 7px;
  border-radius:0;
  background:#141414;
  border:1px solid #ffffff;
  color:#ffffff;
  font-size:11px;
  letter-spacing:.04em;
  pointer-events:none;
  transition:opacity .25s;
}
.dfp-tip.is-hidden{opacity:0}
.dfp-prog-row{
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:7px;
  font-size:11px;
  color:#d8d8d8;
}
.dfp-prog-track{
  flex:1;
  height:8px;
  background:#141414;
  border:1px solid #a8a8a8;
  padding:1px;
  border-radius:0;
  overflow:hidden;
}
.dfp-prog-fill{
  height:100%;
  width:6%;
  background:repeating-linear-gradient(90deg,#ffffff 0 6px,#a8a8a8 6px 8px);
  transition:width .3s ease-out;
}
.dfp-prog-pct{
  font-family:Consolas,"Courier New",monospace;
  font-size:11px;
  font-weight:700;
  color:#ffffff;
  min-width:34px;
  text-align:right;
}
#dfp-enter-btn{
  display:none;
  width:100%;
  margin-top:8px;
  height:34px;
  padding:0 14px;
  border-radius:0;
  background:#ffffff;
  border:2px solid #ffffff;
  box-shadow:0 0 12px rgba(255,255,255,.35),3px 3px 0 #6e6e6e;
  color:#141414;
  font-size:13px;
  font-weight:700;
  letter-spacing:.08em;
  cursor:pointer;
  animation:dfpPulse 1.7s ease-in-out infinite;
}
#dfp-enter-btn.is-ready{display:inline-flex;align-items:center;justify-content:center}
#dfp-enter-btn:hover{background:#e6e6e6;border-color:#e6e6e6}
@keyframes dfpPulse{
  0%,100%{box-shadow:0 0 8px rgba(255,255,255,.25),3px 3px 0 #6e6e6e}
  50%{box-shadow:0 0 18px rgba(255,255,255,.65),3px 3px 0 #a8a8a8}
}
#dfp-modal-backdrop{
  position:fixed;
  inset:0;
  z-index:85;
  display:flex;
  align-items:center;
  justify-content:center;
  padding:16px;
  background:rgba(10,10,10,.76);
  backdrop-filter:blur(6px);
  -webkit-backdrop-filter:blur(6px);
}
.dfp-modal{
  width:min(568px,94vw);
  background:#141414;
  border:2px solid #f6f6f6;
  box-shadow:0 20px 50px rgba(0,0,0,.78),5px 5px 0 #0a0a0a;
  border-radius:0;
  padding:12px 13px 13px;
  color:#f6f6f6;
}
.dfp-modal-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  margin-bottom:9px;
  padding-bottom:7px;
  border-bottom:1px solid #383838;
}
.dfp-modal-title{
  font-size:14px;
  font-weight:700;
  letter-spacing:.08em;
  color:#ffffff;
}
.dfp-modal-sub{
  font-size:11px;
  color:#a8a8a8;
  margin-left:8px;
  font-weight:400;
  font-family:Consolas,"Courier New",monospace;
}
.dfp-modal-foot{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  margin-top:9px;
  flex-wrap:wrap;
  font-size:11px;
  color:#a8a8a8;
}
.dfp-stage-pills{
  display:flex;
  gap:5px;
  flex-wrap:wrap;
}
.dfp-stage-pill{
  height:22px;
  padding:0 7px;
  border-radius:0;
  background:#141414;
  border:1px solid #6e6e6e;
  color:#d8d8d8;
  font-size:11px;
  cursor:pointer;
  transition:background .12s,color .12s,border-color .12s;
}
.dfp-stage-pill:hover{
  border-color:#ffffff;
  color:#ffffff;
}
.dfp-stage-pill.is-active{
  background:#ffffff;
  border-color:#ffffff;
  color:#141414;
  font-weight:700;
}
@media(max-height:600px){
  #loading.dfp-has-game strong{font-size:34px;margin:4px -.04em 2px}
  #loading.dfp-has-game .loadLine{display:none}
  #dfp-loading-box{margin-top:8px;padding:6px 7px}
}
`;
  document.head.appendChild(style);
}

// ==================== MODULE LIFECYCLE STATE ====================

let loadingSession = null;
let modalSession = null;

function createGameBoxDom(isModal) {
  // NOTE: Deliberately avoids <span>, <p>, <strong> inside #loading
  // because style.css styles `#loading span`, `#loading p`, `#loading strong`.
  const box = document.createElement('div');
  if (!isModal) box.id = 'dfp-loading-box';

  const bar = document.createElement('div');
  bar.className = 'dfp-bar';

  const meta = document.createElement('div');
  meta.className = 'dfp-meta';

  const stageBadge = document.createElement('div');
  stageBadge.className = 'dfp-badge';
  stageBadge.textContent = '1/4 丰中门楼';

  const birdBadge = document.createElement('div');
  birdBadge.className = 'dfp-bird';
  birdBadge.textContent = '麋鹿团子 · 重击破砖';

  meta.append(stageBadge, birdBadge);

  const ctrls = document.createElement('div');
  ctrls.className = 'dfp-ctrls';

  const scoreEl = document.createElement('div');
  scoreEl.className = 'dfp-score';
  scoreEl.textContent = '0';

  const soundBtn = document.createElement('button');
  soundBtn.type = 'button';
  soundBtn.className = 'dfp-btn';
  soundBtn.textContent = '静音';
  soundBtn.title = '切换 8-bit 音效';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'dfp-btn';
  resetBtn.textContent = '重来';
  resetBtn.title = '重置当前关卡';

  ctrls.append(scoreEl, soundBtn, resetBtn);
  bar.append(meta, ctrls);

  const stageWrap = document.createElement('div');
  stageWrap.className = 'dfp-stage-wrap';

  const canvas = document.createElement('canvas');
  canvas.className = 'dfp-canvas';
  canvas.setAttribute('aria-label', '像素大丰弹弓小游戏');

  const bgPill = document.createElement('button');
  bgPill.type = 'button';
  bgPill.className = 'dfp-bg-pill';
  bgPill.textContent = `[BG 1/${LANDMARKS.length}] ${LANDMARKS[0].name}`;
  bgPill.title = '点击切换大丰地标背景（每 7 秒自动轮播）';

  const tip = document.createElement('div');
  tip.className = 'dfp-tip';
  tip.textContent = '拖拽左侧弹弓发射 · 空中点按释放技能';

  stageWrap.append(canvas, bgPill, tip);
  box.append(bar, stageWrap);

  return { box, stageBadge, birdBadge, scoreEl, soundBtn, resetBtn, canvas, bgPill, tip };
}

/**
 * Mounts the Pixel-Art Dafeng Slingshot mini-game cleanly inside `#loading`
 * and starts its 60fps animation loop. Safe to call multiple times (idempotent).
 */
export function initLoadingGame() {
  if (typeof document === 'undefined') return null;
  if (loadingSession && !loadingSession.disposed) return loadingSession;

  const loadingEl = document.getElementById('loading');
  if (!loadingEl) return null;

  injectStyles();

  const card = loadingEl.querySelector('.loadCard') || loadingEl;
  const track = card.querySelector('.loadTrack');
  loadingEl.classList.add('dfp-has-game');

  const dom = createGameBoxDom(false);

  // Crisp pixel progress bar synced with setLoadingProgress(pct, msg)
  const progRow = document.createElement('div');
  progRow.className = 'dfp-prog-row';

  const progTrack = document.createElement('div');
  progTrack.className = 'dfp-prog-track';

  const progFill = document.createElement('div');
  progFill.className = 'dfp-prog-fill';
  progTrack.appendChild(progFill);

  const progPct = document.createElement('div');
  progPct.className = 'dfp-prog-pct';
  progPct.textContent = '6%';

  progRow.append(progTrack, progPct);

  // Ready-to-enter button (only revealed if user interacted before load completed)
  const enterBtn = document.createElement('button');
  enterBtn.type = 'button';
  enterBtn.id = 'dfp-enter-btn';
  enterBtn.textContent = '大丰已就绪 · 进入漫游 →';

  dom.box.append(progRow, enterBtn);

  if (track && track.parentNode === card) {
    card.insertBefore(dom.box, track);
  } else {
    card.appendChild(dom.box);
  }

  const session = {
    disposed: false,
    userInteracted: false,
    readyPending: false,
    onEnter: null,
    entered: false,
    loadingEl,
    dom,
    progFill,
    progPct,
    enterBtn,
    game: null,
    onEnterKey: null
  };

  const enterWorld = () => {
    if (session.entered) return;
    session.entered = true;
    const cb = session.onEnter;
    disposeLoadingGame();
    if (typeof cb === 'function') cb();
  };

  enterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    enterWorld();
  });

  session.onEnterKey = (e) => {
    if (session.readyPending && !session.entered && e.key === 'Enter') {
      e.preventDefault();
      enterWorld();
    }
  };
  window.addEventListener('keydown', session.onEnterKey);

  const gameCallbacks = {
    onInteract() {
      session.userInteracted = true;
      dom.tip.classList.add('is-hidden');
    },
    onHud(h) {
      dom.stageBadge.textContent = `${h.stageIndex + 1}/${h.stageCount} ${h.stageShort}`;
      dom.birdBadge.textContent = h.bird ? `${h.bird.name} · ${h.bird.tag}` : '准备下一发…';
      dom.bgPill.textContent = `[BG ${h.landmarkIndex + 1}/${h.landmarkCount}] ${h.landmarkName}`;
      dom.scoreEl.textContent = `${h.score}`;
      dom.soundBtn.textContent = h.soundOn ? '音效' : '静音';
    }
  };

  const mountFallback = () => {
    if (session.disposed) return null;
    const oldCanvas = session.dom.canvas;
    const freshCanvas = document.createElement('canvas');
    freshCanvas.className = 'dfp-canvas';
    freshCanvas.setAttribute('aria-label', '像素大丰弹弓小游戏');
    if (oldCanvas && oldCanvas.parentNode) {
      oldCanvas.parentNode.replaceChild(freshCanvas, oldCanvas);
    }
    session.dom.canvas = freshCanvas;
    const fallback = new PixelSlingshotGame(freshCanvas, gameCallbacks);
    session.game = fallback;
    return fallback;
  };

  let game = null;
  const canUseOffscreenWorker =
    typeof Worker === 'function' &&
    typeof Blob === 'function' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function' &&
    typeof dom.canvas.transferControlToOffscreen === 'function';

  if (canUseOffscreenWorker) {
    try {
      game = new WorkerSlingshotGame(dom.canvas, {
        ...gameCallbacks,
        onFatalError: mountFallback
      });
    } catch {
      game = mountFallback();
    }
  } else {
    game = new PixelSlingshotGame(dom.canvas, gameCallbacks);
  }

  dom.bgPill.addEventListener('click', (e) => {
    e.stopPropagation();
    session.game?.nextLandmark(true);
  });

  dom.soundBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    session.game?.toggleAudio();
  });

  dom.resetBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    session.userInteracted = true;
    dom.tip.classList.add('is-hidden');
    session.game?.resetStage();
  });

  session.game = game;
  loadingSession = session;
  return session;
}

/**
 * Updates the crisp pixel progress bar & status text (and syncs `#loading` / `#loadMsg`).
 * Accepts `pct` in either `0..1` or `0..100`.
 */
export function setLoadingProgress(pct, msg) {
  const num = Number(pct);
  const ratio = Number.isFinite(num) ? clamp(num > 1 ? num / 100 : num, 0, 1) : 0;
  const pctInt = Math.round(ratio * 100);

  if (typeof document !== 'undefined') {
    const loadingEl = document.getElementById('loading');
    if (loadingEl) loadingEl.style.setProperty('--load', String(ratio));
    if (typeof msg === 'string') {
      const msgEl = document.getElementById('loadMsg');
      if (msgEl) msgEl.textContent = msg;
    }
  }

  if (loadingSession && !loadingSession.disposed) {
    loadingSession.progFill.style.width = `${pctInt}%`;
    loadingSession.progPct.textContent = `${pctInt}%`;
  }
}

/**
 * Returns true while the player is actively dragging the slingshot,
 * watching a launched bird fly, or just interacted with the loading mini-game.
 */
export function loadingGameBusy() {
  if (!loadingSession || loadingSession.disposed || !loadingSession.game) return false;
  return !!loadingSession.game.dragging;
}

/**
 * Yields cleanly to the browser's animation frame so the pixel mini-game stays silky 60fps
 * during heavy 3D world initialization without slowing total load time.
 * While the player is actively dragging the slingshot, yields one extra rAF (capped at maxWaitMs).
 */
export async function waitForLoadingFrame(maxWaitMs = 48) {
  // When the dedicated OffscreenCanvas worker is driving 60fps rendering off the main thread,
  // micro-slices only need a fast macrotask yield so pointer/HUD messages flush with <10ms latency
  // without stalling total 3D load time on extra rAF frames.
  if (loadingSession && !loadingSession.disposed && loadingSession.game?.isWorker && !loadingGameBusy() && maxWaitMs <= 40) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    return;
  }
  const frameTick = (fallbackMs = 35) => new Promise(resolve => {
    let settled = false;
    let rafId = 0;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
      resolve();
    };
    const timerId = setTimeout(finish, fallbackMs);
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(finish);
    }
  });
  await frameTick(Math.min(35, Math.max(16, maxWaitMs)));
  if (!loadingSession || loadingSession.disposed || !loadingSession.userInteracted) return;
  if (loadingGameBusy() && maxWaitMs > 20) {
    await frameTick(35);
  }
}

/**
 * Notifies the loading game that the 3D world is ready to enter.
 * - If `!userInteracted`: enters immediately and disposes cleanly (zero delay for smoke tests / impatient players).
 * - If `userInteracted`: reveals the monochrome "大丰已就绪 · 进入漫游 →" button and keeps the current game alive.
 */
export function notifyLoadingReady(onEnter) {
  if (!loadingSession || loadingSession.disposed || !loadingSession.userInteracted) {
    disposeLoadingGame();
    if (typeof onEnter === 'function') onEnter();
    return;
  }

  loadingSession.readyPending = true;
  loadingSession.onEnter = onEnter;
  setLoadingProgress(1, '大丰已就绪 · 随时点击进入漫游');
  loadingSession.enterBtn.classList.add('is-ready');
}

/**
 * Disposes the loading-overlay mini-game, cancels rAF, and removes listeners & injected DOM cleanly.
 */
export function disposeLoadingGame() {
  if (!loadingSession) return;
  const s = loadingSession;
  loadingSession = null;
  s.disposed = true;

  if (s.onEnterKey) {
    window.removeEventListener('keydown', s.onEnterKey);
    s.onEnterKey = null;
  }
  if (s.game) {
    s.game.dispose();
    s.game = null;
  }
  if (s.dom?.box?.parentNode) {
    s.dom.box.parentNode.removeChild(s.dom.box);
  }
  if (s.loadingEl) {
    s.loadingEl.classList.remove('dfp-has-game');
  }
}

/**
 * Opens the pixel mini-game in a clean lightweight monochrome modal anytime during gameplay
 * (e.g., from the Phone OS or a keyboard shortcut), with stage selector & close button.
 */
export function openLoadingMiniGame() {
  if (typeof document === 'undefined') return null;

  // Close any existing modal cleanly before opening a fresh one
  if (modalSession) {
    modalSession.close();
  }

  injectStyles();

  const backdrop = document.createElement('div');
  backdrop.id = 'dfp-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', '像素大丰弹弓小游戏');

  const panel = document.createElement('div');
  panel.className = 'dfp-modal';

  const head = document.createElement('div');
  head.className = 'dfp-modal-head';

  const titleWrap = document.createElement('div');
  const title = document.createElement('span');
  title.className = 'dfp-modal-title';
  title.textContent = '像素大丰 · 黑白弹弓';
  const sub = document.createElement('span');
  sub.className = 'dfp-modal-sub';
  sub.textContent = `最高分 ${loadBestScore()}`;
  titleWrap.append(title, sub);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'dfp-btn';
  closeBtn.textContent = '关闭 ×';
  closeBtn.setAttribute('aria-label', '关闭小游戏');

  head.append(titleWrap, closeBtn);

  const dom = createGameBoxDom(true);
  dom.tip.textContent = '拖拽左侧弹弓发射 · 点按左上地标铭牌可随时切换背景';

  const foot = document.createElement('div');
  foot.className = 'dfp-modal-foot';

  const pills = document.createElement('div');
  pills.className = 'dfp-stage-pills';

  const pillEls = STAGES.map((st, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dfp-stage-pill' + (idx === 0 ? ' is-active' : '');
    b.textContent = `${idx + 1} ${st.short}`;
    pills.appendChild(b);
    return b;
  });

  const hintEl = document.createElement('div');
  hintEl.textContent = 'Esc 关闭';

  foot.append(pills, hintEl);
  panel.append(head, dom.box, foot);
  backdrop.appendChild(panel);
  document.body.appendChild(backdrop);

  const game = new PixelSlingshotGame(dom.canvas, {
    onInteract() {
      dom.tip.classList.add('is-hidden');
    },
    onHud(h) {
      dom.stageBadge.textContent = `${h.stageIndex + 1}/${h.stageCount} ${h.stageName}`;
      dom.birdBadge.textContent = h.bird ? `${h.bird.name} · ${h.bird.tag}` : '准备下一发…';
      dom.bgPill.textContent = `[BG ${h.landmarkIndex + 1}/${h.landmarkCount}] ${h.landmarkName}`;
      dom.scoreEl.textContent = `${h.score}`;
      sub.textContent = `最高分 ${h.bestScore}`;
      dom.soundBtn.textContent = h.soundOn ? '音效' : '静音';
      pillEls.forEach((p, idx) => p.classList.toggle('is-active', idx === h.stageIndex));
    }
  });

  dom.bgPill.addEventListener('click', (e) => {
    e.stopPropagation();
    game.nextLandmark(true);
  });
  dom.soundBtn.addEventListener('click', () => game.toggleAudio());
  dom.resetBtn.addEventListener('click', () => {
    dom.tip.classList.add('is-hidden');
    game.resetStage();
  });
  pillEls.forEach((b, idx) => {
    b.addEventListener('click', () => {
      dom.tip.classList.add('is-hidden');
      game.selectStage(idx);
    });
  });

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onEsc);
    game.dispose();
    if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    if (modalSession?.close === close) modalSession = null;
  };

  const onEsc = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  window.addEventListener('keydown', onEsc);

  modalSession = { close, game, element: backdrop };
  return modalSession;
}
