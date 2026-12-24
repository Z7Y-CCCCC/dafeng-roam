// Dafeng Roam — 「大丰电玩与夜市游乐厅」
// Two playable 60fps Canvas 2D arcade minigames + collectible showcase:
// 1. 「大丰限定实景抓娃娃机」 — 12 custom-illustrated Dafeng plushies, pendulum-physics 3-prong claw,
//    tactile gantry controls, daily 3 free tokens, duplicate coin exchange & showcase cabinet.
// 2. 「大华路夜市套圈小摊」 — 3-row 3D-projected perspective night-market ring toss, charge-and-release
//    parabolic bamboo rings, realistic rim bounce & clatter SFX, instant coins & stall trophies.
// Strictly follows Apple DESIGN.md Light UI rules:
// #ffffff surface, #f5f5f7 parchment, #1d1d1f ink, #6e6e73 muted text, 1px solid #e0e0e0 hairlines,
// single #0066cc Action Blue primary pill CTA, zero dark obsidian panels, zero decorative gradients,
// zero Unicode emojis.

import {
  fishingState as defaultFishingState,
  grantFishingReward as defaultGrantFishingReward,
  spendFishingCoins as defaultSpendFishingCoins,
} from './fishing.js';

const STORAGE_KEY = 'df.arcade.v1';
const STYLE_ID = 'dfArcadeStyles';
const MODAL_ID = 'dfArcadeModal';

const CLAW_PLAY_COST = 15;
const DAILY_FREE_CLAW_TOKENS = 3;
const RING_PACK_COST = 20;
const RING_PACK_COUNT = 5;
const DAILY_FREE_RINGS = 5;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[c]));

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatNum(n) {
  return Math.max(0, Math.round(Number(n) || 0)).toLocaleString('zh-CN');
}

// =========================================================================
// 1. Catalog: 12 Collectible Dafeng Plushies & 6 Night-Market Ring Prizes
// =========================================================================

const RARITY_META = {
  common: { label: '普通', color: '#6e6e73', bg: '#f2f2f5', border: '#dcdce2' },
  uncommon: { label: '精良', color: '#1b6d4a', bg: '#ecf7f1', border: '#c4e6d4' },
  rare: { label: '稀有', color: '#0066cc', bg: '#ebf4ff', border: '#c2ddff' },
  epic: { label: '史诗', color: '#7a3ec8', bg: '#f5effe', border: '#dec9fa' },
  legendary: { label: '传说', color: '#9c6500', bg: '#fef7e5', border: '#efd597' },
};

export const ARCADE_PLUSHIES = [
  {
    id: 'milu_plush',
    name: '鹿茸茸小麋鹿公仔',
    rarity: 'rare',
    sellValue: 85,
    weight: 1.05,
    spawnWeight: 10,
    origin: '中华麋鹿园',
    desc: '暖棕色毛绒小麋鹿，顶着对称嫩芽鹿角，胸前系着海风蓝丝带。',
    accent: '#b77b47',
  },
  {
    id: 'fz_cat',
    name: '丰中胖大橘团子',
    rarity: 'uncommon',
    sellValue: 55,
    weight: 0.96,
    spawnWeight: 14,
    origin: '大丰中学',
    desc: '红砖连廊下晒太阳的圆滚滚胖大橘，腮帮鼓鼓、额头带虎斑纹。',
    accent: '#e59546',
  },
  {
    id: 'tulip_pillow',
    name: '荷兰郁金香抱枕',
    rarity: 'common',
    sellValue: 35,
    weight: 0.85,
    spawnWeight: 18,
    origin: '荷兰花海',
    desc: '珊瑚粉花瓣配清新翠绿叶托，蓬松柔软的大丰春季限定抱枕。',
    accent: '#e8687f',
  },
  {
    id: 'dafeng_crab',
    name: '大丰大闸蟹毛绒玩偶',
    rarity: 'rare',
    sellValue: 90,
    weight: 1.08,
    spawnWeight: 10,
    origin: '大丰港水产',
    desc: '暖橙圆壳毛绒小蟹，高举一对饱满大钳，神气又憨态可掬。',
    accent: '#e4693a',
  },
  {
    id: 'red_brick',
    name: '丰中红墙小砖块挂件',
    rarity: 'common',
    sellValue: 35,
    weight: 0.88,
    spawnWeight: 18,
    origin: '丰中老教学楼',
    desc: '温润陶红小砖块毛绒挂件，带白色砖缝线与乖巧笑脸，情怀满分。',
    accent: '#b55447',
  },
  {
    id: 'red_crane',
    name: '湿地丹顶鹤公仔',
    rarity: 'epic',
    sellValue: 145,
    weight: 1.12,
    spawnWeight: 6,
    origin: '黄海湿地',
    desc: '雪白羽翼点缀墨黑尾羽与朱红鹤顶，优雅灵动的珍稀湿地公仔。',
    accent: '#d64545',
  },
  {
    id: 'port_lighthouse',
    name: '大丰港红白小灯塔',
    rarity: 'uncommon',
    sellValue: 60,
    weight: 0.98,
    spawnWeight: 14,
    origin: '大丰港海堤',
    desc: '红白条纹小灯塔软偶，塔顶暖黄灯罩微笑守望黄海潮汐。',
    accent: '#d94d42',
  },
  {
    id: 'fish_noodle',
    name: '鱼汤面小碗公仔',
    rarity: 'common',
    sellValue: 40,
    weight: 0.9,
    spawnWeight: 17,
    origin: '老城面馆',
    desc: '青花小瓷碗盛着奶白鱼汤面，配溏心蛋与翠绿葱花毛绒装饰。',
    accent: '#3e7db8',
  },
  {
    id: 'river_koi',
    name: '二卯酉河灵鲤抱枕',
    rarity: 'epic',
    sellValue: 155,
    weight: 1.14,
    spawnWeight: 6,
    origin: '二卯酉河',
    desc: '红白斑纹锦鲤抱枕，圆眼弯弯、尾鳍飘逸，抱在怀里好运连连。',
    accent: '#e0573f',
  },
  {
    id: 'shinaian_doll',
    name: '施耐庵小书生玩偶',
    rarity: 'uncommon',
    sellValue: 65,
    weight: 0.95,
    spawnWeight: 14,
    origin: '施耐庵纪念馆',
    desc: '头戴青色方巾、手抱线装书卷的 Q 版文雅书生公仔。',
    accent: '#4a728c',
  },
  {
    id: 'chestnut_bag',
    name: '糖炒栗子笑脸包',
    rarity: 'common',
    sellValue: 40,
    weight: 0.86,
    spawnWeight: 17,
    origin: '大华路海俊板栗',
    desc: '油亮栗壳露出金黄开口笑脸，拉链小挂包散发秋日老街暖意。',
    accent: '#8a5233',
  },
  {
    id: 'golden_milu',
    name: '黄金传奇麋鹿王',
    rarity: 'legendary',
    sellValue: 260,
    weight: 1.2,
    spawnWeight: 3,
    origin: '中华麋鹿园 · 秘境',
    desc: '鎏金绒毛搭配小皇冠与朱红披风，电玩厅镇店传奇限定公仔。',
    accent: '#c9931a',
  },
];

const PLUSHIE_BY_ID = Object.fromEntries(ARCADE_PLUSHIES.map(p => [p.id, p]));

export const RING_TOSS_PRIZES = [
  {
    id: 'tin_frog',
    name: '铁皮青蛙',
    row: 0,
    rowLabel: '前排怀旧区',
    coins: 40,
    points: 40,
    catchRadius: 0.145,
    rimRadius: 0.22,
    rarity: 'common',
    desc: '拧上发条就会一跳一跳的翠绿铁皮小青蛙，大华路童年必套款。',
  },
  {
    id: 'marble_jar',
    name: '玻璃弹珠瓶',
    row: 0,
    rowLabel: '前排怀旧区',
    coins: 50,
    points: 55,
    catchRadius: 0.135,
    rimRadius: 0.21,
    rarity: 'common',
    desc: '透明汽水瓶里装满猫眼彩纹玻璃弹珠，灯光下晶莹闪亮。',
  },
  {
    id: 'baiju_candy',
    name: '白驹酥糖盒',
    row: 1,
    rowLabel: '中排特产区',
    coins: 85,
    points: 95,
    catchRadius: 0.125,
    rimRadius: 0.195,
    rarity: 'uncommon',
    desc: '朱红描金礼盒装满酥脆芝麻糖，地道大丰白驹老字号风味。',
  },
  {
    id: 'dafeng_blindbox',
    name: '大丰限定盲盒',
    row: 1,
    rowLabel: '中排特产区',
    coins: 110,
    points: 125,
    catchRadius: 0.118,
    rimRadius: 0.188,
    rarity: 'rare',
    desc: '奶白配海蓝封绘的城市潮玩盲盒，拆盒充满惊喜。',
  },
  {
    id: 'lucky_cat',
    name: '陶瓷招财猫',
    row: 2,
    rowLabel: '后排大奖区',
    coins: 190,
    points: 210,
    catchRadius: 0.105,
    rimRadius: 0.175,
    rarity: 'epic',
    desc: '白釉铃铛招财猫，系着朱红围兜高举圆爪，夜市人气头牌。',
  },
  {
    id: 'gold_milu_statue',
    name: '传说金麋鹿摆件',
    row: 2,
    rowLabel: '后排大奖区',
    coins: 320,
    points: 380,
    catchRadius: 0.095,
    rimRadius: 0.165,
    rarity: 'legendary',
    desc: '胡桃木底座托起鎏金麋鹿雕像，夜市套圈摊最高荣耀战利品。',
  },
];

const RING_PRIZE_BY_ID = Object.fromEntries(RING_TOSS_PRIZES.map(p => [p.id, p]));

// =========================================================================
// 2. Persistent State & Economy Bridge
// =========================================================================

let deps = {};
let initialized = false;
let modalOpen = false;
let activeTab = 'claw'; // 'claw' | 'ring' | 'showcase'

let backdropEl = null;
let rafId = null;
let lastFrameTs = 0;

function defaultSave() {
  const today = todayKey();
  return {
    plushies: {},
    freeClawDate: today,
    freeClawTokens: DAILY_FREE_CLAW_TOKENS,
    freeRingDate: today,
    ringStock: DAILY_FREE_RINGS,
    clawStats: {
      attempts: 0,
      catches: 0,
      coinsEarned: 0,
      duplicatesExchanged: 0,
    },
    ringStats: {
      throws: 0,
      hits: 0,
      currentStreak: 0,
      bestStreak: 0,
      sessionScore: 0,
      bestScore: 0,
      coinsEarned: 0,
      trophies: {},
    },
  };
}

let save = defaultSave();

function refreshDailyAllowances() {
  const today = todayKey();
  let changed = false;
  if (save.freeClawDate !== today) {
    save.freeClawDate = today;
    save.freeClawTokens = Math.max(save.freeClawTokens || 0, DAILY_FREE_CLAW_TOKENS);
    changed = true;
  }
  if (save.freeRingDate !== today) {
    save.freeRingDate = today;
    save.ringStock = Math.max(save.ringStock || 0, DAILY_FREE_RINGS);
    changed = true;
  }
  if (changed) persistSave();
}

function loadSave() {
  const base = defaultSave();
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          save = {
            ...base,
            ...parsed,
            plushies: { ...(parsed.plushies || {}) },
            clawStats: { ...base.clawStats, ...(parsed.clawStats || {}) },
            ringStats: {
              ...base.ringStats,
              ...(parsed.ringStats || {}),
              trophies: { ...(parsed.ringStats?.trophies || {}) },
            },
          };
        }
      }
    }
  } catch {
    save = base;
  }
  refreshDailyAllowances();
}

function persistSave() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    }
  } catch {}
}

function getCoins() {
  try {
    if (typeof deps.getCoins === 'function') {
      return Math.max(0, Math.round(Number(deps.getCoins()) || 0));
    }
    const fn = deps.fishingState || defaultFishingState;
    const st = fn?.();
    if (st && Number.isFinite(st.coins)) return Math.max(0, Math.round(st.coins));
  } catch {}
  return 0;
}

function spendCoins(amount, reason = '') {
  const cost = Math.max(0, Math.round(Number(amount) || 0));
  if (cost <= 0) return { ok: true, spent: 0, remaining: getCoins() };
  try {
    if (typeof deps.spendCoins === 'function') {
      const res = deps.spendCoins(cost, reason);
      if (typeof res === 'boolean') return { ok: res, spent: res ? cost : 0, remaining: getCoins() };
      if (res && typeof res === 'object') return res;
    }
    const fn = deps.spendFishingCoins || defaultSpendFishingCoins;
    if (typeof fn === 'function') return fn(cost, reason);
  } catch {}
  return { ok: false, spent: 0, remaining: getCoins(), needed: cost };
}

function grantCoins(amount, xp = 0) {
  const coins = Math.max(0, Math.round(Number(amount) || 0));
  if (coins <= 0 && xp <= 0) return { coinsGranted: 0, totalCoins: getCoins() };
  try {
    if (typeof deps.addCoins === 'function') {
      deps.addCoins(coins);
      return { coinsGranted: coins, totalCoins: getCoins() };
    }
    const fn = deps.grantFishingReward || defaultGrantFishingReward;
    if (typeof fn === 'function') return fn({ coins, xp });
  } catch {}
  return { coinsGranted: coins, totalCoins: getCoins() };
}

function notify(msg, duration = 2600) {
  try {
    const fn = deps.toast || deps.showToast;
    if (typeof fn === 'function') fn(msg, duration);
  } catch {}
}

function uniquePlushieCount() {
  let n = 0;
  for (const p of ARCADE_PLUSHIES) {
    if ((save.plushies[p.id] || 0) > 0) n++;
  }
  return n;
}

function uniqueTrophyCount() {
  let n = 0;
  for (const p of RING_TOSS_PRIZES) {
    if ((save.ringStats.trophies[p.id] || 0) > 0) n++;
  }
  return n;
}

function duplicateSummary() {
  let dupCount = 0;
  let dupValue = 0;
  for (const p of ARCADE_PLUSHIES) {
    const owned = save.plushies[p.id] || 0;
    if (owned > 1) {
      const extra = owned - 1;
      dupCount += extra;
      dupValue += extra * p.sellValue;
    }
  }
  return { dupCount, dupValue };
}

// =========================================================================
// 3. Web Audio Tactile Arcade SFX Engine
// =========================================================================

let audioCtx = null;

function soundAllowed() {
  if (typeof deps.soundEnabled === 'function') {
    try { return !!deps.soundEnabled(); } catch { return true; }
  }
  return true;
}

function getAudioCtx() {
  if (!soundAllowed() || typeof window === 'undefined') return null;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!audioCtx) audioCtx = new Ctor();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(freq, dur, type = 'sine', vol = 0.08, delay = 0, freqEnd = null) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {}
}

function playWoodClatter(intensity = 1) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const vol = clamp(0.07 * intensity, 0.02, 0.12);
  playTone(540 + Math.random() * 140, 0.055, 'triangle', vol, 0, 220);
  playTone(860 + Math.random() * 180, 0.04, 'sine', vol * 0.65, 0.025, 340);
}

function playArcadeSfx(kind) {
  if (!soundAllowed()) return;
  switch (kind) {
    case 'tick':
      playTone(620, 0.028, 'triangle', 0.035, 0, 520);
      break;
    case 'drop':
      playTone(460, 0.18, 'triangle', 0.065, 0, 260);
      playTone(340, 0.14, 'sine', 0.045, 0.09, 210);
      break;
    case 'grab':
      playTone(300, 0.07, 'square', 0.04, 0, 440);
      playTone(520, 0.06, 'triangle', 0.05, 0.05, 620);
      break;
    case 'slip':
      playTone(420, 0.18, 'sine', 0.065, 0, 175);
      playTone(250, 0.16, 'triangle', 0.045, 0.1, 140);
      break;
    case 'win':
      playTone(523.25, 0.14, 'triangle', 0.085, 0);
      playTone(659.25, 0.14, 'triangle', 0.085, 0.08);
      playTone(783.99, 0.16, 'triangle', 0.09, 0.16);
      playTone(1046.5, 0.34, 'sine', 0.095, 0.24);
      break;
    case 'legendary':
      playTone(523.25, 0.12, 'triangle', 0.09, 0);
      playTone(659.25, 0.12, 'triangle', 0.09, 0.07);
      playTone(783.99, 0.12, 'triangle', 0.09, 0.14);
      playTone(1046.5, 0.16, 'triangle', 0.1, 0.21);
      playTone(1318.5, 0.38, 'sine', 0.1, 0.3);
      break;
    case 'throw':
      playTone(280, 0.16, 'sine', 0.06, 0, 620);
      break;
    case 'clatter':
      playWoodClatter(0.9);
      break;
    case 'rim':
      playWoodClatter(1.25);
      playTone(380, 0.09, 'triangle', 0.055, 0.04, 240);
      break;
    case 'ringHit':
      playWoodClatter(0.7);
      playTone(587.33, 0.12, 'triangle', 0.08, 0.04);
      playTone(880.0, 0.18, 'sine', 0.09, 0.12);
      playTone(1174.66, 0.28, 'sine', 0.085, 0.2);
      break;
    case 'coin':
      playTone(987.77, 0.08, 'sine', 0.075, 0);
      playTone(1318.5, 0.18, 'sine', 0.08, 0.06);
      break;
    case 'error':
      playTone(240, 0.12, 'sawtooth', 0.045, 0, 180);
      break;
    default:
      break;
  }
}

// =========================================================================
// 4. Custom Crisp Canvas 2D Vector Illustrators (12 Plushies + 6 Night Prizes)
// =========================================================================

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCuteFace(ctx, yOffset = 0, scale = 1, style = 'happy', ink = '#2b2420') {
  const s = scale;
  ctx.save();
  ctx.translate(0, yOffset);

  // Soft blush cheeks
  ctx.fillStyle = 'rgba(244, 134, 150, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-11 * s, 3.5 * s, 4.2 * s, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(11 * s, 3.5 * s, 4.2 * s, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = ink;
  if (style === 'wink') {
    ctx.beginPath();
    ctx.arc(-7.2 * s, -0.5 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.9 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(7.2 * s, 0.4 * s, 2.7 * s, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-7.2 * s, -0.5 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.arc(7.2 * s, -0.5 * s, 2.4 * s, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-6.4 * s, -1.3 * s, 0.85 * s, 0, Math.PI * 2);
    ctx.arc(8.0 * s, -1.3 * s, 0.85 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.65 * s;
  ctx.lineCap = 'round';
  if (style === 'cat') {
    ctx.beginPath();
    ctx.arc(-2.5 * s, 2.8 * s, 2.5 * s, 0.15, Math.PI - 0.1);
    ctx.arc(2.5 * s, 2.8 * s, 2.5 * s, 0.1, Math.PI - 0.15);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, 2.0 * s, 3.4 * s, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlushie(ctx, id, x, y, radius = 32, opts = {}) {
  const { rot = 0, locked = false, shadow = false } = opts;
  const s = radius / 32;

  ctx.save();
  ctx.translate(x, y);

  if (shadow) {
    ctx.fillStyle = 'rgba(29, 29, 31, 0.11)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.84, radius * 0.72, radius * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(rot);
  if (locked) {
    ctx.filter = 'grayscale(1) opacity(0.28)';
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (id) {
    case 'milu_plush': {
      // Symmetrical branching antlers
      ctx.strokeStyle = '#7d5434';
      ctx.lineWidth = 3.2 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 9 * s, -18 * s);
        ctx.lineTo(dir * 16 * s, -30 * s);
        ctx.moveTo(dir * 13 * s, -24 * s);
        ctx.lineTo(dir * 9 * s, -29 * s);
        ctx.moveTo(dir * 14 * s, -26 * s);
        ctx.lineTo(dir * 20 * s, -25 * s);
        ctx.stroke();
      }
      // Ears
      ctx.fillStyle = '#c88d59';
      ctx.strokeStyle = '#7d5434';
      ctx.lineWidth = 1.6 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * 19 * s, -12 * s, 7 * s, 4.2 * s, dir * -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Round plush body
      ctx.fillStyle = '#d39a65';
      ctx.beginPath();
      ctx.ellipse(0, 12 * s, 18 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cream belly
      ctx.fillStyle = '#f8ead6';
      ctx.beginPath();
      ctx.ellipse(0, 14 * s, 11 * s, 9.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Blue ribbon collar
      ctx.fillStyle = '#0066cc';
      roundRectPath(ctx, -11 * s, 0 * s, 22 * s, 4.6 * s, 2.3 * s);
      ctx.fill();
      // Head
      ctx.fillStyle = '#d9a16c';
      ctx.beginPath();
      ctx.ellipse(0, -8 * s, 18 * s, 15.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Muzzle
      ctx.fillStyle = '#f9ebd8';
      ctx.beginPath();
      ctx.ellipse(0, -3.2 * s, 9.2 * s, 6.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Nose
      ctx.fillStyle = '#5c3b23';
      ctx.beginPath();
      ctx.ellipse(0, -5.2 * s, 3.2 * s, 2.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, -7 * s, s * 0.92, 'happy', '#3b2618');
      break;
    }

    case 'fz_cat': {
      // Tail peek
      ctx.strokeStyle = '#d97d2f';
      ctx.lineWidth = 6 * s;
      ctx.beginPath();
      ctx.arc(17 * s, 12 * s, 10 * s, -0.5, 1.4);
      ctx.stroke();
      // Ears
      ctx.fillStyle = '#f2a14b';
      ctx.strokeStyle = '#9c5b1e';
      ctx.lineWidth = 1.6 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 18 * s, -12 * s);
        ctx.lineTo(dir * 16 * s, -27 * s);
        ctx.lineTo(dir * 5 * s, -20 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f7c1b8';
        ctx.beginPath();
        ctx.moveTo(dir * 15 * s, -15 * s);
        ctx.lineTo(dir * 14.5 * s, -23 * s);
        ctx.lineTo(dir * 8 * s, -18.5 * s);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f2a14b';
      }
      // Chubby mochi body
      ctx.fillStyle = '#f5ab56';
      ctx.beginPath();
      ctx.ellipse(0, 3 * s, 25 * s, 23 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White belly bib
      ctx.fillStyle = '#fff9f0';
      ctx.beginPath();
      ctx.ellipse(0, 12 * s, 15.5 * s, 12.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Forehead orange tabby stripes
      ctx.strokeStyle = '#c2691f';
      ctx.lineWidth = 2.4 * s;
      for (const ox of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(ox * s, -18 * s);
        ctx.lineTo(ox * s, -12.5 * s);
        ctx.stroke();
      }
      // Little paws
      ctx.fillStyle = '#fff9f0';
      ctx.strokeStyle = '#9c5b1e';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.ellipse(-9 * s, 19 * s, 5 * s, 3.6 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(9 * s, 19 * s, 5 * s, 3.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawCuteFace(ctx, -3 * s, s, 'cat', '#4a2b13');
      break;
    }

    case 'tulip_pillow': {
      // Green leaves at base
      ctx.fillStyle = '#53a86b';
      ctx.strokeStyle = '#2d6e40';
      ctx.lineWidth = 1.6 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * 13 * s, 16 * s, 13 * s, 6.5 * s, dir * -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Side tulip petals
      ctx.fillStyle = '#f17c92';
      ctx.strokeStyle = '#a33c52';
      ctx.lineWidth = 1.6 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * 12 * s, -2 * s, 12.5 * s, 19 * s, dir * -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Center plump petal
      ctx.fillStyle = '#f892a6';
      ctx.beginPath();
      ctx.ellipse(0, -2 * s, 15.5 * s, 21 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Soft highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.ellipse(-5 * s, -10 * s, 3.5 * s, 7 * s, -0.2, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, 1 * s, s * 0.95, 'happy', '#5c2030');
      break;
    }

    case 'dafeng_crab': {
      // Little crab legs
      ctx.strokeStyle = '#b94822';
      ctx.lineWidth = 2.6 * s;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ly = 5 + i * 5.2;
          ctx.beginPath();
          ctx.moveTo(dir * 16 * s, ly * s);
          ctx.lineTo(dir * 25 * s, (ly + 4.5) * s);
          ctx.stroke();
        }
      }
      // Raised plush pincers
      ctx.fillStyle = '#ee7442';
      ctx.strokeStyle = '#9d3917';
      ctx.lineWidth = 1.6 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 14 * s, -6 * s);
        ctx.lineTo(dir * 21 * s, -15 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(dir * 22 * s, -19 * s, 8.2 * s, 0.25 * Math.PI, 1.85 * Math.PI);
        ctx.lineTo(dir * 22 * s, -19 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      // Eye stalks
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 7 * s, -12 * s);
        ctx.lineTo(dir * 9 * s, -20 * s);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dir * 9 * s, -21.5 * s, 4.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1d1d1f';
        ctx.beginPath();
        ctx.arc(dir * 9 * s, -21.5 * s, 2.0 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Round crab shell
      ctx.fillStyle = '#f27c49';
      ctx.beginPath();
      ctx.ellipse(0, 4 * s, 21 * s, 16.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Belly patch
      ctx.fillStyle = '#fde6cd';
      ctx.beginPath();
      ctx.ellipse(0, 8 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Smile on shell
      ctx.fillStyle = 'rgba(244,134,150,0.45)';
      ctx.beginPath();
      ctx.ellipse(-9 * s, 6 * s, 3.2 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(9 * s, 6 * s, 3.2 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6b250e';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(0, 5.5 * s, 4.2 * s, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'red_brick': {
      // Keychain ring on top
      ctx.strokeStyle = '#9aa0a8';
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.arc(0, -22 * s, 5.5 * s, 0, Math.PI * 2);
      ctx.stroke();
      // Plush brick body
      ctx.fillStyle = '#c45b4d';
      ctx.strokeStyle = '#7e3329';
      ctx.lineWidth = 1.8 * s;
      roundRectPath(ctx, -23 * s, -15 * s, 46 * s, 33 * s, 9 * s);
      ctx.fill();
      ctx.stroke();
      // Subtle mortar line texture
      ctx.strokeStyle = 'rgba(255, 240, 232, 0.48)';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-21 * s, -4 * s);
      ctx.lineTo(21 * s, -4 * s);
      ctx.moveTo(-8 * s, -14 * s);
      ctx.lineTo(-8 * s, -4 * s);
      ctx.moveTo(10 * s, -14 * s);
      ctx.lineTo(10 * s, -4 * s);
      ctx.stroke();
      // Tiny badge tag
      ctx.fillStyle = '#f8ebe6';
      roundRectPath(ctx, -12 * s, 10 * s, 24 * s, 5 * s, 2.5 * s);
      ctx.fill();
      drawCuteFace(ctx, 2 * s, s * 0.9, 'happy', '#4a1c16');
      break;
    }

    case 'red_crane': {
      // Black tail plume
      ctx.fillStyle = '#25262b';
      ctx.beginPath();
      ctx.ellipse(16 * s, 10 * s, 11 * s, 7.5 * s, -0.35, 0, Math.PI * 2);
      ctx.fill();
      // White plush body
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b8bec7';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(-1 * s, 10 * s, 19 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Wing curve
      ctx.strokeStyle = '#d4d8df';
      ctx.beginPath();
      ctx.arc(-2 * s, 11 * s, 10 * s, 0.2, Math.PI * 0.9);
      ctx.stroke();
      // Slender plush neck & head
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b8bec7';
      ctx.beginPath();
      ctx.ellipse(-6 * s, -9 * s, 12.5 * s, 13.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Black cheek stripe
      ctx.fillStyle = '#25262b';
      ctx.beginPath();
      ctx.ellipse(-1 * s, -3 * s, 5.5 * s, 7.5 * s, 0.25, 0, Math.PI * 2);
      ctx.fill();
      // Vermilion crown
      ctx.fillStyle = '#e03e3e';
      ctx.beginPath();
      ctx.ellipse(-6 * s, -21 * s, 6.2 * s, 3.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cute yellow beak
      ctx.fillStyle = '#e8b44c';
      ctx.beginPath();
      ctx.moveTo(-17 * s, -10 * s);
      ctx.lineTo(-26 * s, -7.5 * s);
      ctx.lineTo(-17 * s, -5 * s);
      ctx.closePath();
      ctx.fill();
      // Cute eye
      ctx.fillStyle = '#1d1d1f';
      ctx.beginPath();
      ctx.arc(-11 * s, -10.5 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,134,150,0.45)';
      ctx.beginPath();
      ctx.ellipse(-11.5 * s, -6.5 * s, 3 * s, 1.8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'port_lighthouse': {
      // Base white tower body (tapered rounded trapezoid)
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#8b939e';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-12 * s, -12 * s);
      ctx.lineTo(12 * s, -12 * s);
      ctx.lineTo(17 * s, 24 * s);
      ctx.lineTo(-17 * s, 24 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Red stripes
      ctx.fillStyle = '#df4d43';
      ctx.beginPath();
      ctx.moveTo(-13.4 * s, -2 * s);
      ctx.lineTo(13.4 * s, -2 * s);
      ctx.lineTo(15 * s, 8 * s);
      ctx.lineTo(-15 * s, 8 * s);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-16.1 * s, 16 * s);
      ctx.lineTo(16.1 * s, 16 * s);
      ctx.lineTo(17 * s, 24 * s);
      ctx.lineTo(-17 * s, 24 * s);
      ctx.closePath();
      ctx.fill();
      // Lantern glass room
      ctx.fillStyle = '#fff0b3';
      ctx.strokeStyle = '#b38924';
      roundRectPath(ctx, -10 * s, -22 * s, 20 * s, 10 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      // Red dome roof
      ctx.fillStyle = '#df4d43';
      ctx.strokeStyle = '#992b24';
      ctx.beginPath();
      ctx.arc(0, -22 * s, 11 * s, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      drawCuteFace(ctx, 3 * s, s * 0.82, 'happy', '#2a1d1d');
      break;
    }

    case 'fish_noodle': {
      // Milky fish soup & wavy noodles top
      ctx.fillStyle = '#fff9ea';
      ctx.strokeStyle = '#c5b89a';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.ellipse(0, -5 * s, 22 * s, 9.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Half soft-boiled egg
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(9 * s, -7 * s, 6.2 * s, 4.2 * s, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a93b';
      ctx.beginPath();
      ctx.arc(9.5 * s, -7 * s, 2.7 * s, 0, Math.PI * 2);
      ctx.fill();
      // Scallion dots
      ctx.fillStyle = '#4ea85c';
      for (const [gx, gy] of [[-9, -7], [-3, -9], [-6, -4], [1, -6]]) {
        ctx.beginPath();
        ctx.arc(gx * s, gy * s, 1.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Porcelain bowl
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#4276ab';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(0, -4 * s, 23 * s, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Blue rim stripe
      ctx.strokeStyle = '#3b73b5';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(-21.5 * s, -1.5 * s);
      ctx.lineTo(21.5 * s, -1.5 * s);
      ctx.stroke();
      // Bowl foot
      ctx.fillStyle = '#eef4fb';
      ctx.strokeStyle = '#4276ab';
      ctx.lineWidth = 1.6 * s;
      roundRectPath(ctx, -10 * s, 18 * s, 20 * s, 5 * s, 2.5 * s);
      ctx.fill();
      ctx.stroke();
      drawCuteFace(ctx, 7.5 * s, s * 0.85, 'happy', '#234060');
      break;
    }

    case 'river_koi': {
      // Flowing tail fin
      ctx.fillStyle = '#f26a4b';
      ctx.strokeStyle = '#a83c25';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(14 * s, 0);
      ctx.quadraticCurveTo(28 * s, -14 * s, 27 * s, -2 * s);
      ctx.quadraticCurveTo(24 * s, 2 * s, 27 * s, 12 * s);
      ctx.quadraticCurveTo(18 * s, 11 * s, 14 * s, 4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Top & bottom side fins
      ctx.fillStyle = '#ffd5c7';
      ctx.beginPath();
      ctx.ellipse(-2 * s, -17 * s, 8 * s, 4.5 * s, -0.3, 0, Math.PI * 2);
      ctx.ellipse(-2 * s, 16 * s, 7.5 * s, 4 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Plump koi cushion body
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#c45840';
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.ellipse(-3 * s, 0, 21 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vermilion koi patches
      ctx.fillStyle = '#eb5e40';
      ctx.beginPath();
      ctx.ellipse(-10 * s, -7 * s, 9 * s, 6.2 * s, -0.2, 0, Math.PI * 2);
      ctx.ellipse(5 * s, 5 * s, 8 * s, 6 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Cute side face
      ctx.fillStyle = '#1d1d1f';
      ctx.beginPath();
      ctx.arc(-14 * s, -1.5 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-13.3 * s, -2.3 * s, 0.9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,134,150,0.5)';
      ctx.beginPath();
      ctx.ellipse(-14 * s, 3.5 * s, 3.4 * s, 2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#75291a';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(-18 * s, 2.5 * s, 3 * s, -0.2, 1.2);
      ctx.stroke();
      break;
    }

    case 'shinaian_doll': {
      // Scholar robe
      ctx.fillStyle = '#5d84a0';
      ctx.strokeStyle = '#335269';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(0, 14 * s, 17 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // White collar trim
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(-6 * s, 4 * s);
      ctx.lineTo(0, 12 * s);
      ctx.lineTo(6 * s, 4 * s);
      ctx.stroke();
      // Tiny book scroll held in front
      ctx.fillStyle = '#f8f2e2';
      ctx.strokeStyle = '#8b6d43';
      ctx.lineWidth = 1.3 * s;
      roundRectPath(ctx, -7 * s, 11 * s, 14 * s, 10 * s, 2 * s);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#fde6cf';
      ctx.strokeStyle = '#a87d56';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(0, -6 * s, 15.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Scholar square cap
      ctx.fillStyle = '#3b576d';
      ctx.strokeStyle = '#243747';
      roundRectPath(ctx, -15 * s, -24 * s, 30 * s, 11 * s, 3.5 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e5b857';
      ctx.beginPath();
      ctx.arc(0, -18.5 * s, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, -4 * s, s * 0.88, 'happy', '#36271d');
      break;
    }

    case 'chestnut_bag': {
      // Strap loop
      ctx.strokeStyle = '#a4754d';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.arc(0, -19 * s, 7.5 * s, Math.PI, 0);
      ctx.stroke();
      // Chestnut teardrop body
      ctx.fillStyle = '#8f5230';
      ctx.strokeStyle = '#593019';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(0, -22 * s);
      ctx.bezierCurveTo(22 * s, -12 * s, 25 * s, 18 * s, 0, 22 * s);
      ctx.bezierCurveTo(-25 * s, 18 * s, -22 * s, -12 * s, 0, -22 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Roasted golden-cream smile patch at bottom
      ctx.fillStyle = '#f6d794';
      ctx.beginPath();
      ctx.ellipse(0, 12.5 * s, 15 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Glossy chestnut shine
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.beginPath();
      ctx.ellipse(-8 * s, -7 * s, 3.2 * s, 6.2 * s, 0.45, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, 2 * s, s * 0.92, 'wink', '#3d1f0f');
      break;
    }

    case 'golden_milu': {
      // Radiant royal cape behind
      ctx.fillStyle = '#d13a3a';
      ctx.strokeStyle = '#8e2121';
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.moveTo(-14 * s, 2 * s);
      ctx.lineTo(14 * s, 2 * s);
      ctx.lineTo(22 * s, 23 * s);
      ctx.lineTo(-22 * s, 23 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden antlers
      ctx.strokeStyle = '#b57c0f';
      ctx.lineWidth = 3.2 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 9 * s, -17 * s);
        ctx.lineTo(dir * 18 * s, -30 * s);
        ctx.moveTo(dir * 13 * s, -24 * s);
        ctx.lineTo(dir * 10 * s, -29 * s);
        ctx.moveTo(dir * 15 * s, -25 * s);
        ctx.lineTo(dir * 22 * s, -24 * s);
        ctx.stroke();
      }
      // Mini royal crown
      ctx.fillStyle = '#ffd54a';
      ctx.strokeStyle = '#a87408';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(-8 * s, -20 * s);
      ctx.lineTo(-9 * s, -29 * s);
      ctx.lineTo(-3 * s, -25 * s);
      ctx.lineTo(0, -31 * s);
      ctx.lineTo(3 * s, -25 * s);
      ctx.lineTo(9 * s, -29 * s);
      ctx.lineTo(8 * s, -20 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden body
      ctx.fillStyle = '#f2c249';
      ctx.strokeStyle = '#a6740d';
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.ellipse(0, 12 * s, 16 * s, 13.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d4';
      ctx.beginPath();
      ctx.ellipse(0, 14 * s, 9.5 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Golden head
      ctx.fillStyle = '#f7cb56';
      ctx.beginPath();
      ctx.ellipse(0, -7 * s, 17.5 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Muzzle
      ctx.fillStyle = '#fff6da';
      ctx.beginPath();
      ctx.ellipse(0, -2.5 * s, 8.8 * s, 5.8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8c5a08';
      ctx.beginPath();
      ctx.ellipse(0, -4.5 * s, 3.0 * s, 2.0 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      drawCuteFace(ctx, -6.5 * s, s * 0.9, 'happy', '#573704');
      break;
    }

    default:
      ctx.fillStyle = '#d9d9e0';
      ctx.beginPath();
      ctx.arc(0, 0, 22 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
  }

  ctx.restore();
}

function drawNightPrize(ctx, id, x, y, scale = 1, opts = {}) {
  const { locked = false, wobble = 0 } = opts;
  const s = scale;
  ctx.save();
  ctx.translate(x, y);
  if (wobble) ctx.rotate(Math.sin(wobble * 16) * 0.08 * Math.exp(-wobble * 2.4));
  if (locked) ctx.filter = 'grayscale(1) opacity(0.28)';

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft contact shadow on stall table
  ctx.fillStyle = 'rgba(29, 29, 31, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 2 * s, 22 * s, 7.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (id) {
    case 'tin_frog': {
      // Wind-up key
      ctx.strokeStyle = '#88919a';
      ctx.lineWidth = 2.4 * s;
      ctx.beginPath();
      ctx.moveTo(14 * s, -12 * s);
      ctx.lineTo(22 * s, -14 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(24 * s, -14 * s, 3.5 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Back feet
      ctx.fillStyle = '#2d9352';
      ctx.strokeStyle = '#1b5d33';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(-13 * s, -3 * s, 8 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(13 * s, -3 * s, 8 * s, 4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vintage tin dome body
      ctx.fillStyle = '#3cb868';
      ctx.beginPath();
      ctx.ellipse(0, -14 * s, 19 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Yellow belly stripe
      ctx.fillStyle = '#f7df6d';
      ctx.beginPath();
      ctx.ellipse(0, -10 * s, 12 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      // Pop-up frog eyes
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#3cb868';
        ctx.beginPath();
        ctx.arc(dir * 8.5 * s, -26 * s, 6.2 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dir * 8.5 * s, -26 * s, 3.8 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1d1d1f';
        ctx.beginPath();
        ctx.arc(dir * 8.5 * s, -26 * s, 1.9 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Smile
      ctx.strokeStyle = '#1b5d33';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(0, -16 * s, 6 * s, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'marble_jar': {
      // Clear glass bottle body
      ctx.fillStyle = '#eaf6fb';
      ctx.strokeStyle = '#6da6be';
      ctx.lineWidth = 1.8 * s;
      roundRectPath(ctx, -14 * s, -34 * s, 28 * s, 35 * s, 7 * s);
      ctx.fill();
      ctx.stroke();
      // Bottle neck & cork
      roundRectPath(ctx, -8 * s, -43 * s, 16 * s, 10 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c58f58';
      ctx.strokeStyle = '#7d542c';
      roundRectPath(ctx, -7 * s, -48 * s, 14 * s, 7 * s, 2.5 * s);
      ctx.fill();
      ctx.stroke();
      // Colorful glass marbles inside
      const marbles = [
        [-7, -7, '#e85d5d'], [0, -6, '#3a8ee6'], [7, -7, '#43b36d'],
        [-6, -15, '#f2b830'], [2, -14, '#9a6be6'], [7, -16, '#eb789c'],
        [-4, -23, '#38a6b8'], [5, -23, '#f08643'],
      ];
      for (const [mx, my, col] of marbles) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(mx * s, my * s, 4.4 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc((mx - 1.4) * s, (my - 1.4) * s, 1.4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glass shine stripe
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      roundRectPath(ctx, -10.5 * s, -30 * s, 3.2 * s, 26 * s, 1.6 * s);
      ctx.fill();
      break;
    }

    case 'baiju_candy': {
      // Vintage red gift box
      ctx.fillStyle = '#c93832';
      ctx.strokeStyle = '#7e1e1a';
      ctx.lineWidth = 1.8 * s;
      roundRectPath(ctx, -18 * s, -34 * s, 36 * s, 35 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      // Lid edge
      ctx.fillStyle = '#db4740';
      roundRectPath(ctx, -20 * s, -39 * s, 40 * s, 9 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      // Gold vertical ribbon
      ctx.fillStyle = '#efc04d';
      ctx.fillRect(-3.5 * s, -39 * s, 7 * s, 40 * s);
      // Center cream label medallion
      ctx.fillStyle = '#fff7e6';
      ctx.strokeStyle = '#c99322';
      ctx.lineWidth = 1.5 * s;
      roundRectPath(ctx, -12 * s, -25 * s, 24 * s, 16 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      // Stylized character mark
      ctx.fillStyle = '#a32822';
      ctx.font = `700 ${Math.max(8, Math.round(10 * s))}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('白驹', 0, -17 * s);
      break;
    }

    case 'dafeng_blindbox': {
      // Cream & Action Blue collectible cube box
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b9c4d0';
      ctx.lineWidth = 1.8 * s;
      roundRectPath(ctx, -17 * s, -37 * s, 34 * s, 38 * s, 5 * s);
      ctx.fill();
      ctx.stroke();
      // Blue top band
      ctx.fillStyle = '#0066cc';
      roundRectPath(ctx, -17 * s, -37 * s, 34 * s, 11 * s, 5 * s);
      ctx.fill();
      ctx.fillRect(-17 * s, -31 * s, 34 * s, 5 * s);
      // Question badge circle
      ctx.fillStyle = '#eaf3ff';
      ctx.strokeStyle = '#0066cc';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(0, -13 * s, 9.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0066cc';
      ctx.font = `800 ${Math.max(10, Math.round(13 * s))}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, -12.5 * s);
      break;
    }

    case 'lucky_cat': {
      // Cushion base
      ctx.fillStyle = '#d64545';
      ctx.strokeStyle = '#8e2323';
      ctx.lineWidth = 1.5 * s;
      roundRectPath(ctx, -17 * s, -6 * s, 34 * s, 8 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      // Porcelain cat body
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#b5bac2';
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.ellipse(0, -21 * s, 16 * s, 18 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Raised lucky paw
      ctx.beginPath();
      ctx.ellipse(14 * s, -32 * s, 5 * s, 9 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ears
      for (const dir of [-1, 1]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(dir * 12 * s, -35 * s);
        ctx.lineTo(dir * 11 * s, -46 * s);
        ctx.lineTo(dir * 3 * s, -39 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#e86868';
        ctx.beginPath();
        ctx.moveTo(dir * 10.5 * s, -36.5 * s);
        ctx.lineTo(dir * 10 * s, -43 * s);
        ctx.lineTo(dir * 5.2 * s, -38.5 * s);
        ctx.closePath();
        ctx.fill();
      }
      // Red bib & gold bell
      ctx.fillStyle = '#d93d3d';
      ctx.beginPath();
      ctx.arc(0, -20 * s, 11 * s, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.fill();
      ctx.fillStyle = '#f2be38';
      ctx.strokeStyle = '#a3750c';
      ctx.beginPath();
      ctx.arc(0, -18 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Happy squinted eyes
      ctx.strokeStyle = '#252529';
      ctx.lineWidth = 1.8 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(dir * 5.5 * s, -30 * s, 3 * s, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      break;
    }

    case 'gold_milu_statue': {
      // Walnut trophy pedestal
      ctx.fillStyle = '#6f4b32';
      ctx.strokeStyle = '#472d1b';
      ctx.lineWidth = 1.6 * s;
      roundRectPath(ctx, -18 * s, -10 * s, 36 * s, 11 * s, 3 * s);
      ctx.fill();
      ctx.stroke();
      // Plaque
      ctx.fillStyle = '#f2cb57';
      roundRectPath(ctx, -9 * s, -7 * s, 18 * s, 5 * s, 1.5 * s);
      ctx.fill();
      // Golden deer figurine
      ctx.strokeStyle = '#a6740d';
      ctx.fillStyle = '#f4c542';
      ctx.lineWidth = 1.6 * s;
      // Legs
      ctx.beginPath();
      ctx.moveTo(-6 * s, -10 * s);
      ctx.lineTo(-7 * s, -22 * s);
      ctx.moveTo(6 * s, -10 * s);
      ctx.lineTo(7 * s, -22 * s);
      ctx.stroke();
      // Body & neck
      ctx.beginPath();
      ctx.ellipse(0, -24 * s, 11 * s, 7.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -36 * s, 8.5 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Golden antlers
      ctx.strokeStyle = '#c48912';
      ctx.lineWidth = 2.4 * s;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * 4 * s, -42 * s);
        ctx.lineTo(dir * 12 * s, -54 * s);
        ctx.moveTo(dir * 8 * s, -48 * s);
        ctx.lineTo(dir * 14 * s, -47 * s);
        ctx.moveTo(dir * 7 * s, -47 * s);
        ctx.lineTo(dir * 5 * s, -53 * s);
        ctx.stroke();
      }
      // Subtle sparkle star
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(-3 * s, -38 * s, 2.2 * s, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

// =========================================================================
// 5. Game 1: 「大丰限定实景抓娃娃机」 60fps Canvas 2D Physics Claw Machine
// =========================================================================

const CLAW_W = 680;
const CLAW_H = 420;
const CAB_LEFT = 46;
const CAB_RIGHT = CLAW_W - 46;
const CAB_TOP = 36;
const CAB_BOTTOM = CLAW_H - 26;
const RAIL_Y = 66;
const CHUTE_RIGHT_X = 166;
const CHUTE_CENTER_X = (CAB_LEFT + CHUTE_RIGHT_X) * 0.5;
const FLOOR_Y = CAB_BOTTOM - 16;

const clawSim = {
  phase: 'ready', // 'ready' | 'lowering' | 'grabbing' | 'lifting' | 'returning' | 'dropping' | 'celebrate'
  trolleyX: 350,
  trolleyVx: 0,
  cableLen: 36,
  targetCableLen: 36,
  clawOpen: 0.35, // 0 = closed, 1 = wide open
  swingAngle: 0,
  swingVel: 0,
  moveDir: 0, // -1 | 0 | 1
  phaseTimer: 0,
  grabbed: null,
  willSlip: false,
  slipAtCableLen: 0,
  plushies: [],
  confetti: [],
  banner: null, // { type: 'win' | 'slip' | 'miss', plushieId, isNew, duplicateValue, timer }
  tickAccum: 0,
  lastCatchId: null,
  fallingLoose: [],
};

function weightedPickPlushie(excludeSet = null) {
  const pool = ARCADE_PLUSHIES.filter(p => !excludeSet || !excludeSet.has(p.id));
  const list = pool.length ? pool : ARCADE_PLUSHIES;
  let total = 0;
  for (const p of list) total += p.spawnWeight;
  let r = Math.random() * total;
  for (const p of list) {
    r -= p.spawnWeight;
    if (r <= 0) return p;
  }
  return list[list.length - 1];
}

function stockClawCabinet(forceFresh = false) {
  if (!forceFresh && clawSim.plushies.length >= 6) return;
  const items = [];
  const used = new Set();

  // Guarantee at least 1 uncollected plushie if player hasn't completed 12/12
  const missing = ARCADE_PLUSHIES.filter(p => (save.plushies[p.id] || 0) === 0);
  const guaranteed = missing.length
    ? missing[Math.floor(Math.random() * missing.length)]
    : weightedPickPlushie();

  // Back row (5 plushies) + Front row (4 plushies) nestled across play area (x: 205 .. 600)
  const slots = [
    // Back tier
    { x: 222, y: FLOOR_Y - 58, layer: 0 },
    { x: 312, y: FLOOR_Y - 62, layer: 0 },
    { x: 404, y: FLOOR_Y - 59, layer: 0 },
    { x: 496, y: FLOOR_Y - 63, layer: 0 },
    { x: 584, y: FLOOR_Y - 56, layer: 0 },
    // Front tier
    { x: 256, y: FLOOR_Y - 25, layer: 1 },
    { x: 356, y: FLOOR_Y - 24, layer: 1 },
    { x: 454, y: FLOOR_Y - 25, layer: 1 },
    { x: 548, y: FLOOR_Y - 24, layer: 1 },
  ];

  const guaranteeIdx = 1 + Math.floor(Math.random() * (slots.length - 2));

  slots.forEach((slot, idx) => {
    let spec;
    if (idx === guaranteeIdx) {
      spec = guaranteed;
    } else {
      spec = weightedPickPlushie(used.size < 8 ? used : null);
    }
    used.add(spec.id);
    items.push({
      uid: `p_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      id: spec.id,
      x: slot.x + (Math.random() - 0.5) * 14,
      y: slot.y + (Math.random() - 0.5) * 6,
      baseY: slot.y,
      layer: slot.layer,
      radius: 30,
      rot: (Math.random() - 0.5) * 0.24,
      vx: 0,
      vy: 0,
      bobPhase: Math.random() * Math.PI * 2,
    });
  });

  clawSim.plushies = items;
  clawSim.fallingLoose = [];
}

function spawnConfetti(list, x, y, count = 28) {
  const palette = ['#0066cc', '#e8687f', '#f2b830', '#3cb868', '#7a3ec8', '#f08643'];
  for (let i = 0; i < count; i++) {
    const ang = -Math.PI * 0.9 + Math.random() * Math.PI * 0.8;
    const spd = 110 + Math.random() * 210;
    list.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 60,
      size: 4 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 10,
      color: palette[i % palette.length],
      life: 1.0 + Math.random() * 0.65,
      age: 0,
    });
  }
}

function triggerClawDrop() {
  if (clawSim.phase !== 'ready') return;
  refreshDailyAllowances();

  let usedFree = false;
  if (save.freeClawTokens > 0) {
    save.freeClawTokens -= 1;
    usedFree = true;
    persistSave();
  } else {
    const res = spendCoins(CLAW_PLAY_COST, '大丰抓娃娃机');
    if (!res.ok) {
      playArcadeSfx('error');
      notify(`渔币不足，下爪需 ${CLAW_PLAY_COST} 渔币（当前 ${formatNum(res.remaining)} 渔币）`, 2600);
      syncHeaderUI();
      return;
    }
  }

  save.clawStats.attempts += 1;
  persistSave();

  clawSim.phase = 'lowering';
  clawSim.phaseTimer = 0;
  clawSim.grabbed = null;
  clawSim.willSlip = false;
  clawSim.banner = null;
  clawSim.moveDir = 0;

  // Determine vertical landing depth based on plushie below claw
  const clawX = clawSim.trolleyX;
  let bestTarget = null;
  let bestDist = Infinity;
  for (const p of clawSim.plushies) {
    const dx = Math.abs(p.x - clawX);
    if (dx < 46 && (bestTarget === null || p.y < bestTarget.y || (Math.abs(p.y - bestTarget.y) < 12 && dx < bestDist))) {
      bestTarget = p;
      bestDist = dx;
    }
  }

  if (clawX <= CHUTE_RIGHT_X + 18) {
    clawSim.targetCableLen = FLOOR_Y - RAIL_Y - 56;
  } else if (bestTarget) {
    clawSim.targetCableLen = clamp(bestTarget.y - RAIL_Y - 22, 95, FLOOR_Y - RAIL_Y - 40);
  } else {
    clawSim.targetCableLen = FLOOR_Y - RAIL_Y - 40;
  }

  playArcadeSfx('drop');
  syncHeaderUI();
  updateClawControlsUI();
  if (usedFree) {
    notify(`已使用 1 枚每日免费币（今日剩余 ${save.freeClawTokens} 枚）`, 1800);
  }
}

function resolveClawGrab() {
  const headX = clawSim.trolleyX + Math.sin(clawSim.swingAngle) * clawSim.cableLen;
  const headY = RAIL_Y + Math.cos(clawSim.swingAngle) * clawSim.cableLen + 22;

  let best = null;
  let bestScore = Infinity;
  for (const p of clawSim.plushies) {
    const dx = Math.abs(p.x - headX);
    const dy = Math.abs(p.y - headY);
    if (dx <= 34 && dy <= 44) {
      const sc = dx * 1.35 + dy * 0.5;
      if (sc < bestScore) {
        bestScore = sc;
        best = p;
      }
    }
  }

  if (!best) {
    clawSim.grabbed = null;
    clawSim.willSlip = false;
    return;
  }

  const spec = PLUSHIE_BY_ID[best.id];
  const centerDx = Math.abs(best.x - headX);
  // Center alignment gives high success rate (up to ~88%), edge grabs are thrillingly risky!
  const alignFactor = clamp(1 - centerDx / 36, 0.15, 1.0);
  const weightPenalty = (spec?.weight || 1.0) - 0.85; // 0.0 .. 0.35
  const holdProb = clamp(0.32 + alignFactor * 0.62 - weightPenalty * 0.32, 0.22, 0.92);

  // Remove from cabinet pile into claw grip
  const idx = clawSim.plushies.indexOf(best);
  if (idx >= 0) clawSim.plushies.splice(idx, 1);

  clawSim.grabbed = {
    ...best,
    offsetX: clamp((best.x - headX) * 0.35, -8, 8),
    offsetY: 16,
  };
  clawSim.willSlip = Math.random() > holdProb;
  clawSim.slipAtCableLen = 78 + Math.random() * Math.max(40, clawSim.cableLen - 105);
  playArcadeSfx('grab');
}

function finishClawCatch(plushie) {
  const spec = PLUSHIE_BY_ID[plushie.id];
  if (!spec) return;

  const prevOwned = save.plushies[spec.id] || 0;
  save.plushies[spec.id] = prevOwned + 1;
  save.clawStats.catches += 1;
  persistSave();

  const isNew = prevOwned === 0;
  clawSim.lastCatchId = spec.id;
  clawSim.banner = {
    type: 'win',
    plushieId: spec.id,
    name: spec.name,
    rarity: spec.rarity,
    isNew,
    ownedCount: save.plushies[spec.id],
    sellValue: spec.sellValue,
    timer: 5.5,
  };

  spawnConfetti(clawSim.confetti, CHUTE_CENTER_X, FLOOR_Y - 34, spec.rarity === 'legendary' ? 48 : 30);
  playArcadeSfx(spec.rarity === 'legendary' || spec.rarity === 'epic' ? 'legendary' : 'win');
  syncHeaderUI();
  updateClawControlsUI();
}

function stepClawSim(dt) {
  const minX = CHUTE_RIGHT_X + 28;
  const maxX = CAB_RIGHT - 42;

  // Pendulum physics driven by horizontal trolley acceleration
  const prevVx = clawSim.trolleyVx;

  if (clawSim.phase === 'ready') {
    const targetVx = clawSim.moveDir * 230;
    clawSim.trolleyVx = lerp(clawSim.trolleyVx, targetVx, clamp(dt * 12, 0, 1));
    clawSim.trolleyX = clamp(clawSim.trolleyX + clawSim.trolleyVx * dt, minX, maxX);
    if ((clawSim.trolleyX <= minX && clawSim.trolleyVx < 0) || (clawSim.trolleyX >= maxX && clawSim.trolleyVx > 0)) {
      clawSim.trolleyVx = 0;
    }
    if (Math.abs(clawSim.trolleyVx) > 25) {
      clawSim.tickAccum += dt;
      if (clawSim.tickAccum > 0.11) {
        clawSim.tickAccum = 0;
        playArcadeSfx('tick');
      }
    }
    clawSim.clawOpen = lerp(clawSim.clawOpen, 0.34, dt * 8);
    clawSim.cableLen = lerp(clawSim.cableLen, 36, dt * 8);
  } else if (clawSim.phase === 'lowering') {
    clawSim.trolleyVx = lerp(clawSim.trolleyVx, 0, dt * 10);
    clawSim.clawOpen = lerp(clawSim.clawOpen, 0.96, dt * 9);
    clawSim.cableLen += 225 * dt;
    if (clawSim.cableLen >= clawSim.targetCableLen) {
      clawSim.cableLen = clawSim.targetCableLen;
      clawSim.phase = 'grabbing';
      clawSim.phaseTimer = 0;
    }
  } else if (clawSim.phase === 'grabbing') {
    clawSim.phaseTimer += dt;
    clawSim.clawOpen = lerp(clawSim.clawOpen, 0.14, dt * 10);
    if (clawSim.phaseTimer >= 0.38) {
      resolveClawGrab();
      clawSim.phase = 'lifting';
      clawSim.phaseTimer = 0;
    }
  } else if (clawSim.phase === 'lifting') {
    clawSim.clawOpen = lerp(clawSim.clawOpen, clawSim.grabbed ? 0.24 : 0.08, dt * 8);
    const liftSpeed = clawSim.grabbed ? 148 : 205;
    clawSim.cableLen -= liftSpeed * dt;

    // Dramatic mid-air slip if poorly centered
    if (clawSim.grabbed && clawSim.willSlip && clawSim.cableLen <= clawSim.slipAtCableLen) {
      const headX = clawSim.trolleyX + Math.sin(clawSim.swingAngle) * clawSim.cableLen;
      const headY = RAIL_Y + Math.cos(clawSim.swingAngle) * clawSim.cableLen + 20;
      clawSim.fallingLoose.push({
        ...clawSim.grabbed,
        x: headX + clawSim.grabbed.offsetX,
        y: headY + clawSim.grabbed.offsetY,
        vx: clawSim.swingVel * 32 + (Math.random() - 0.5) * 40,
        vy: 15,
        inChute: false,
      });
      clawSim.grabbed = null;
      clawSim.willSlip = false;
      clawSim.swingVel += (Math.random() > 0.5 ? 1 : -1) * 1.6;
      clawSim.banner = {
        type: 'slip',
        text: '差一点点！娃娃从爪尖滑回柜里了，再对准正中央试试！',
        timer: 2.6,
      };
      playArcadeSfx('slip');
    }

    if (clawSim.cableLen <= 38) {
      clawSim.cableLen = 38;
      if (clawSim.grabbed) {
        clawSim.phase = 'returning';
      } else {
        clawSim.phase = 'ready';
        if (!clawSim.banner) {
          clawSim.banner = {
            type: 'miss',
            text: '这回抓空啦，左右微调把爪心对准娃娃头顶！',
            timer: 2.2,
          };
        }
        updateClawControlsUI();
      }
    }
  } else if (clawSim.phase === 'returning') {
    const dx = CHUTE_CENTER_X - clawSim.trolleyX;
    const speed = clamp(dx * 4.2, -195, 195);
    clawSim.trolleyVx = lerp(clawSim.trolleyVx, speed, dt * 8);
    clawSim.trolleyX += clawSim.trolleyVx * dt;
    if (Math.abs(CHUTE_CENTER_X - clawSim.trolleyX) < 4) {
      clawSim.trolleyX = CHUTE_CENTER_X;
      clawSim.trolleyVx = 0;
      clawSim.phase = 'dropping';
      clawSim.phaseTimer = 0;
    }
  } else if (clawSim.phase === 'dropping') {
    clawSim.phaseTimer += dt;
    clawSim.clawOpen = lerp(clawSim.clawOpen, 0.95, dt * 11);
    if (clawSim.grabbed && clawSim.phaseTimer > 0.16) {
      const headX = clawSim.trolleyX + Math.sin(clawSim.swingAngle) * clawSim.cableLen;
      const headY = RAIL_Y + Math.cos(clawSim.swingAngle) * clawSim.cableLen + 22;
      clawSim.fallingLoose.push({
        ...clawSim.grabbed,
        x: headX,
        y: headY + 14,
        vx: (CHUTE_CENTER_X - headX) * 2.5,
        vy: 30,
        inChute: true,
      });
      clawSim.grabbed = null;
    }
    if (clawSim.phaseTimer >= 0.96) {
      clawSim.phase = 'resetting';
      clawSim.phaseTimer = 0;
    }
  } else if (clawSim.phase === 'resetting') {
    const restX = CHUTE_RIGHT_X + 76;
    const dx = restX - clawSim.trolleyX;
    const speed = clamp(dx * 5.0, -210, 210);
    clawSim.trolleyVx = lerp(clawSim.trolleyVx, speed, dt * 9);
    clawSim.trolleyX += clawSim.trolleyVx * dt;
    clawSim.clawOpen = lerp(clawSim.clawOpen, 0.34, dt * 8);
    if (Math.abs(restX - clawSim.trolleyX) < 3) {
      clawSim.trolleyX = restX;
      clawSim.trolleyVx = 0;
      clawSim.phase = 'ready';
      if (clawSim.plushies.length < 5) {
        stockClawCabinet(true);
      }
      updateClawControlsUI();
    }
  }

  // Pendulum update
  const accelX = (clawSim.trolleyVx - prevVx) / Math.max(dt, 0.008);
  const effLen = Math.max(55, clawSim.cableLen + 28);
  const angAcc = (-980 / effLen) * Math.sin(clawSim.swingAngle) - (accelX / effLen) * 0.24 - clawSim.swingVel * 2.7;
  clawSim.swingVel += angAcc * dt;
  clawSim.swingAngle = clamp(clawSim.swingAngle + clawSim.swingVel * dt, -0.45, 0.45);

  // Falling plushies (either slipped back into cabinet or dropping into prize chute)
  for (let i = clawSim.fallingLoose.length - 1; i >= 0; i--) {
    const f = clawSim.fallingLoose[i];
    f.vy += 840 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.rot += f.vx * 0.004 * dt;

    if (f.inChute) {
      f.x = clamp(f.x, CAB_LEFT + 28, CHUTE_RIGHT_X - 28);
      if (f.y >= FLOOR_Y - 12) {
        clawSim.fallingLoose.splice(i, 1);
        finishClawCatch(f);
      }
    } else {
      f.x = clamp(f.x, CHUTE_RIGHT_X + 34, CAB_RIGHT - 34);
      const landY = FLOOR_Y - 26;
      if (f.y >= landY) {
        f.y = landY;
        f.vx *= 0.4;
        f.vy = 0;
        f.baseY = landY;
        f.layer = 1;
        clawSim.plushies.push(f);
        clawSim.fallingLoose.splice(i, 1);
        playArcadeSfx('clatter');
      }
    }
  }

  // Confetti
  for (let i = clawSim.confetti.length - 1; i >= 0; i--) {
    const c = clawSim.confetti[i];
    c.age += dt;
    if (c.age >= c.life) {
      clawSim.confetti.splice(i, 1);
      continue;
    }
    c.vy += 420 * dt;
    c.vx *= 0.985;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vrot * dt;
  }

  // Banner timer
  if (clawSim.banner && clawSim.banner.timer > 0) {
    clawSim.banner.timer -= dt;
    if (clawSim.banner.timer <= 0 && clawSim.banner.type !== 'win') {
      clawSim.banner = null;
    }
  }
}

function renderClawCanvas(canvas) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = CLAW_W;
  const h = CLAW_H;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  // Clean pastel arcade room background (Apple-light cream/sky glass cabinet)
  ctx.fillStyle = '#f5f5f7';
  ctx.fillRect(0, 0, w, h);

  // Outer pastel cabinet frame
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#d8d8de';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 18, 12, w - 36, h - 24, 18);
  ctx.fill();
  ctx.stroke();

  // Top marquee header strip (soft pastel sky blue)
  ctx.fillStyle = '#eaf3ff';
  roundRectPath(ctx, 26, 18, w - 52, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#0066cc';
  ctx.font = '700 12px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DAFENG LIMITED CLAW  ·  大丰限定实景抓娃娃机', w * 0.5, 30.5);

  // Inner glass box
  ctx.fillStyle = '#fbfcfe';
  ctx.strokeStyle = '#e0e3ea';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, CAB_LEFT, CAB_TOP + 10, CAB_RIGHT - CAB_LEFT, CAB_BOTTOM - CAB_TOP - 10, 12);
  ctx.fill();
  ctx.stroke();

  // Subtle pastel grid wallpaper inside cabinet
  ctx.save();
  roundRectPath(ctx, CAB_LEFT, CAB_TOP + 10, CAB_RIGHT - CAB_LEFT, CAB_BOTTOM - CAB_TOP - 10, 12);
  ctx.clip();

  ctx.strokeStyle = 'rgba(0, 102, 204, 0.045)';
  ctx.lineWidth = 1;
  for (let gx = CAB_LEFT + 32; gx < CAB_RIGHT; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, CAB_TOP + 10);
    ctx.lineTo(gx, CAB_BOTTOM);
    ctx.stroke();
  }
  for (let gy = CAB_TOP + 42; gy < CAB_BOTTOM; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(CAB_LEFT, gy);
    ctx.lineTo(CAB_RIGHT, gy);
    ctx.stroke();
  }

  // Cabinet floor platform (right of chute)
  ctx.fillStyle = '#f2f3f7';
  ctx.fillRect(CHUTE_RIGHT_X, FLOOR_Y - 12, CAB_RIGHT - CHUTE_RIGHT_X, CAB_BOTTOM - (FLOOR_Y - 12));
  ctx.strokeStyle = '#dfe2e9';
  ctx.beginPath();
  ctx.moveTo(CHUTE_RIGHT_X, FLOOR_Y - 12);
  ctx.lineTo(CAB_RIGHT, FLOOR_Y - 12);
  ctx.stroke();

  // Prize Chute (left drop well)
  ctx.fillStyle = '#eef4fb';
  ctx.fillRect(CAB_LEFT, FLOOR_Y - 76, CHUTE_RIGHT_X - CAB_LEFT, CAB_BOTTOM - (FLOOR_Y - 76));
  // Glass partition divider
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#c8d6e8';
  ctx.lineWidth = 2;
  roundRectPath(ctx, CHUTE_RIGHT_X - 6, FLOOR_Y - 82, 10, CAB_BOTTOM - (FLOOR_Y - 82) + 2, 4);
  ctx.fill();
  ctx.stroke();
  // Prize chute label
  ctx.fillStyle = '#0066cc';
  ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('出货口', CHUTE_CENTER_X, FLOOR_Y - 42);
  ctx.fillStyle = '#6e6e73';
  ctx.font = '500 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText('PRIZE CHUTE', CHUTE_CENTER_X, FLOOR_Y - 26);

  // Subtle vertical laser/aim guide line when ready
  if (clawSim.phase === 'ready') {
    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = 'rgba(0, 102, 204, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(clawSim.trolleyX, RAIL_Y + 42);
    ctx.lineTo(clawSim.trolleyX, FLOOR_Y - 8);
    ctx.stroke();
    ctx.restore();
  }

  // Draw plushies sorted by layer (back row first, front row second)
  const nowSec = performance.now() * 0.001;
  const sorted = clawSim.plushies.slice().sort((a, b) => a.layer - b.layer);
  for (const p of sorted) {
    const gentleBob = Math.sin(nowSec * 1.6 + p.bobPhase) * 1.1;
    drawPlushie(ctx, p.id, p.x, p.y + gentleBob, p.radius, { rot: p.rot, shadow: true });
    // Subtle rarity dot badge beneath high-tier plushies
    const spec = PLUSHIE_BY_ID[p.id];
    if (spec && (spec.rarity === 'legendary' || spec.rarity === 'epic')) {
      const rm = RARITY_META[spec.rarity];
      ctx.fillStyle = rm.bg;
      ctx.strokeStyle = rm.border;
      ctx.lineWidth = 1;
      roundRectPath(ctx, p.x - 16, p.y + 22, 32, 13, 6.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rm.color;
      ctx.font = '700 9px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rm.label, p.x, p.y + 28.5);
    }
  }

  // Draw falling loose plushies
  for (const f of clawSim.fallingLoose) {
    drawPlushie(ctx, f.id, f.x, f.y, f.radius, { rot: f.rot, shadow: false });
  }

  // Gantry horizontal metal rail
  ctx.fillStyle = '#e5e7ec';
  ctx.fillRect(CAB_LEFT, RAIL_Y - 6, CAB_RIGHT - CAB_LEFT, 8);
  ctx.fillStyle = '#cfd3dc';
  ctx.fillRect(CAB_LEFT, RAIL_Y + 2, CAB_RIGHT - CAB_LEFT, 2);

  // Cable + pendulum claw assembly
  const pivotX = clawSim.trolleyX;
  const pivotY = RAIL_Y + 4;
  const headX = pivotX + Math.sin(clawSim.swingAngle) * clawSim.cableLen;
  const headY = pivotY + Math.cos(clawSim.swingAngle) * clawSim.cableLen;

  // Steel cable
  ctx.strokeStyle = '#6c727e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(headX, headY);
  ctx.stroke();

  // If holding a plushie, draw it cradled inside the 3-prong claw
  if (clawSim.grabbed) {
    ctx.save();
    ctx.translate(headX, headY);
    ctx.rotate(-clawSim.swingAngle * 0.65);
    drawPlushie(ctx, clawSim.grabbed.id, clawSim.grabbed.offsetX, clawSim.grabbed.offsetY + 18, clawSim.grabbed.radius, {
      rot: clawSim.grabbed.rot * 0.4,
    });
    ctx.restore();
  }

  // 3-prong metallic claw head
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(-clawSim.swingAngle * 0.75);

  const openRad = lerp(0.18, 0.72, clawSim.clawOpen);

  // Center back prong
  ctx.strokeStyle = '#9aa1ad';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(0, 26);
  ctx.stroke();

  // Left & Right articulated metallic prongs
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 7, 6);
    ctx.rotate(dir * -openRad);
    ctx.strokeStyle = '#5c6370';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dir * 13, 18);
    ctx.lineTo(dir * 4, 34);
    ctx.stroke();
    // Rubberized grip tip
    ctx.fillStyle = '#0066cc';
    ctx.beginPath();
    ctx.arc(dir * 4, 34, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Claw hub housing
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#5c6370';
  ctx.lineWidth = 2;
  roundRectPath(ctx, -14, -7, 28, 15, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0066cc';
  ctx.beginPath();
  ctx.arc(0, 0.5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Gantry trolley carriage on top rail
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8b93a0';
  ctx.lineWidth = 2;
  roundRectPath(ctx, pivotX - 24, RAIL_Y - 12, 48, 20, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0066cc';
  roundRectPath(ctx, pivotX - 10, RAIL_Y - 5, 20, 6, 3);
  ctx.fill();

  // Subtle glass highlight reflections (flat crisp diagonal bands, no gradients)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.beginPath();
  ctx.moveTo(CAB_LEFT + 28, CAB_TOP + 10);
  ctx.lineTo(CAB_LEFT + 54, CAB_TOP + 10);
  ctx.lineTo(CAB_LEFT + 12, CAB_TOP + 135);
  ctx.lineTo(CAB_LEFT, CAB_TOP + 135);
  ctx.closePath();
  ctx.fill();

  // Confetti burst
  for (const c of clawSim.confetti) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - c.age / c.life, 0, 1);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
    ctx.restore();
  }

  // Non-win transient feedback pill inside canvas
  if (clawSim.banner && clawSim.banner.type !== 'win') {
    const bw = 380;
    const bh = 36;
    const bx = (w - bw) * 0.5;
    const by = CAB_TOP + 22;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = '#d8d8de';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, bx, by, bw, bh, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1d1d1f';
    ctx.font = '600 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clawSim.banner.text, w * 0.5, by + bh * 0.5);
  }

  ctx.restore(); // end clip
  ctx.restore(); // end dpr scale
}

// =========================================================================
// 6. Game 2: 「大华路夜市套圈小摊」 60fps Canvas 2D Perspective Ring Toss
// =========================================================================

const RING_W = 680;
const RING_H = 420;

// World coordinate system on stall table:
// x in [-1.15, 1.15] (left to right), z in [0.0, 3.0] (front edge to back row), y >= 0 (height above table)
function projectStall(wx, wy, wz) {
  const camZ = -1.65;
  const depth = wz - camZ;
  const focal = 450;
  const scale = focal / (depth * 170);
  const sx = RING_W * 0.5 + wx * scale * 255;
  const horizonY = 122;
  const groundY = horizonY + 245 / (depth * 0.58);
  const sy = groundY - wy * scale * 215;
  return { sx, sy, scale };
}

const ringSim = {
  aimX: 0, // -0.95 .. 0.95
  aimDir: 0,
  charging: false,
  chargeVal: 0, // 0 .. 1
  chargeDir: 1,
  dragging: false,
  stands: [],
  flyingRing: null,
  landedRings: [],
  confetti: [],
  feedback: null, // { text, sub, accent, timer }
};

function setupRingStands() {
  const layout = [
    // Row 0 (Front — z = 0.72)
    { prizeId: 'tin_frog', x: -0.62, z: 0.72 },
    { prizeId: 'marble_jar', x: 0.0, z: 0.74 },
    { prizeId: 'tin_frog', x: 0.62, z: 0.72 },
    // Row 1 (Middle — z = 1.48)
    { prizeId: 'baiju_candy', x: -0.66, z: 1.48 },
    { prizeId: 'dafeng_blindbox', x: 0.0, z: 1.50 },
    { prizeId: 'baiju_candy', x: 0.66, z: 1.48 },
    // Row 2 (Back — z = 2.26)
    { prizeId: 'lucky_cat', x: -0.64, z: 2.26 },
    { prizeId: 'gold_milu_statue', x: 0.0, z: 2.30 },
    { prizeId: 'lucky_cat', x: 0.64, z: 2.26 },
  ];

  ringSim.stands = layout.map((s, i) => ({
    uid: `st_${i}`,
    prizeId: s.prizeId,
    x: s.x,
    z: s.z,
    ringed: false,
    respawnTimer: 0,
    wobble: 0,
  }));
}

function buyRingPack() {
  const res = spendCoins(RING_PACK_COST, '大华路夜市套圈');
  if (!res.ok) {
    playArcadeSfx('error');
    notify(`渔币不足，购买 ${RING_PACK_COUNT} 个竹圈需 ${RING_PACK_COST} 渔币（当前 ${formatNum(res.remaining)} 渔币）`, 2600);
    return false;
  }
  save.ringStock = (save.ringStock || 0) + RING_PACK_COUNT;
  persistSave();
  playArcadeSfx('coin');
  notify(`已领取 ${RING_PACK_COUNT} 个手工竹圈（剩余 ${save.ringStock} 圈）`, 2000);
  syncHeaderUI();
  updateRingControlsUI();
  return true;
}

function startRingCharge() {
  if (ringSim.flyingRing) return;
  refreshDailyAllowances();
  if ((save.ringStock || 0) <= 0) {
    if (!buyRingPack()) return;
  }
  if (!ringSim.charging) {
    ringSim.charging = true;
    ringSim.chargeVal = 0.06;
    ringSim.chargeDir = 1;
    playArcadeSfx('tick');
    updateRingControlsUI();
  }
}

function releaseRingThrow() {
  if (!ringSim.charging || ringSim.flyingRing) return;
  ringSim.charging = false;

  if ((save.ringStock || 0) <= 0) {
    updateRingControlsUI();
    return;
  }

  save.ringStock -= 1;
  save.ringStats.throws += 1;
  persistSave();

  // Map chargeVal [0..1] to target landing z in [0.45 .. 2.55]
  const power = clamp(ringSim.chargeVal, 0.05, 1.0);
  const targetZ = lerp(0.45, 2.55, power);
  const startX = ringSim.aimX;
  const startY = 0.42;
  const startZ = -0.35;

  const flightTime = lerp(0.56, 0.92, power);
  const gravity = 4.6;
  const vz = (targetZ - startZ) / flightTime;
  const vy = (0 - startY + 0.5 * gravity * flightTime * flightTime) / flightTime;
  // Subtle natural hand drift for tactile realism
  const vx = (Math.random() - 0.5) * 0.05;

  ringSim.flyingRing = {
    x: startX,
    y: startY,
    z: startZ,
    vx,
    vy,
    vz,
    gravity,
    spin: 0,
    tilt: 0.42,
    bounces: 0,
    resolved: false,
  };

  playArcadeSfx('throw');
  syncHeaderUI();
  updateRingControlsUI();
}

function resolveRingLanding(ring) {
  let hitStand = null;
  let rimStand = null;
  let minDist = Infinity;

  for (const st of ringSim.stands) {
    if (st.ringed) continue;
    const spec = RING_PRIZE_BY_ID[st.prizeId];
    if (!spec) continue;
    const dist = Math.hypot(ring.x - st.x, (ring.z - st.z) * 0.92);
    if (dist <= spec.catchRadius && dist < minDist) {
      hitStand = st;
      minDist = dist;
    } else if (dist <= spec.rimRadius && !rimStand) {
      rimStand = st;
    }
  }

  if (hitStand) {
    const spec = RING_PRIZE_BY_ID[hitStand.prizeId];
    hitStand.ringed = true;
    hitStand.respawnTimer = 4.2;
    hitStand.wobble = 0.01;

    save.ringStats.hits += 1;
    save.ringStats.currentStreak += 1;
    if (save.ringStats.currentStreak > save.ringStats.bestStreak) {
      save.ringStats.bestStreak = save.ringStats.currentStreak;
    }
    const streakBonus = save.ringStats.currentStreak >= 2 ? (save.ringStats.currentStreak - 1) * 15 : 0;
    const totalCoins = spec.coins + streakBonus;
    const gainedPts = spec.points + streakBonus * 2;
    save.ringStats.sessionScore = (save.ringStats.sessionScore || 0) + gainedPts;
    if (save.ringStats.sessionScore > save.ringStats.bestScore) {
      save.ringStats.bestScore = save.ringStats.sessionScore;
    }
    save.ringStats.coinsEarned += totalCoins;
    const firstTrophy = !(save.ringStats.trophies[spec.id] > 0);
    save.ringStats.trophies[spec.id] = (save.ringStats.trophies[spec.id] || 0) + 1;
    persistSave();

    grantCoins(totalCoins, Math.round(totalCoins * 0.15));

    ringSim.landedRings.push({
      x: hitStand.x,
      z: hitStand.z,
      life: 4.1,
      age: 0,
      scored: true,
    });
    if (ringSim.landedRings.length > 8) ringSim.landedRings.shift();

    const p2d = projectStall(hitStand.x, 0.2, hitStand.z);
    spawnConfetti(ringSim.confetti, p2d.sx, p2d.sy, spec.rarity === 'legendary' ? 42 : 24);
    playArcadeSfx(spec.rarity === 'legendary' ? 'legendary' : 'ringHit');

    const streakNote = save.ringStats.currentStreak >= 2 ? ` · ${save.ringStats.currentStreak} 连中 (+${streakBonus})` : '';
    const trophyNote = firstTrophy ? ' · 解锁新夜市奖杯' : '';
    ringSim.feedback = {
      text: `稳稳套中「${spec.name}」 +${totalCoins} 渔币`,
      sub: `${spec.rowLabel}${streakNote}${trophyNote}`,
      accent: '#0066cc',
      timer: 3.4,
    };

    ringSim.flyingRing = null;
    syncHeaderUI();
    updateRingControlsUI();
    return;
  }

  // Rim deflection bounce!
  if (rimStand && ring.bounces === 0) {
    rimStand.wobble = 0.01;
    const dx = ring.x - rimStand.x;
    const dz = ring.z - rimStand.z;
    const len = Math.max(0.01, Math.hypot(dx, dz));
    ring.vx = (dx / len) * 0.72;
    ring.vz = (dz / len) * 0.65;
    ring.vy = 1.05;
    ring.bounces += 1;
    ring.y = 0.04;
    playArcadeSfx('rim');
    return;
  }

  // Table bounce once, then settle
  if (ring.bounces < 1) {
    ring.y = 0.02;
    ring.vy = Math.abs(ring.vy) * 0.28;
    ring.vx *= 0.45;
    ring.vz *= 0.35;
    ring.bounces += 1;
    playArcadeSfx('clatter');
    return;
  }

  // Settled miss
  save.ringStats.currentStreak = 0;
  persistSave();
  ringSim.landedRings.push({
    x: clamp(ring.x, -1.08, 1.08),
    z: clamp(ring.z, 0.25, 2.75),
    life: 5.0,
    age: 0,
    scored: false,
  });
  if (ringSim.landedRings.length > 8) ringSim.landedRings.shift();
  ringSim.flyingRing = null;
  playArcadeSfx('clatter');
  ringSim.feedback = {
    text: '竹圈擦边滑落啦，微调蓄力条再试一圈！',
    sub: '前排轻按 · 中排半格 · 后排大奖需蓄力至高位',
    accent: '#6e6e73',
    timer: 2.3,
  };
  updateRingControlsUI();
}

function stepRingSim(dt) {
  // Aim horizontal motion
  if (ringSim.aimDir !== 0 && !ringSim.flyingRing) {
    ringSim.aimX = clamp(ringSim.aimX + ringSim.aimDir * 1.15 * dt, -0.92, 0.92);
  }

  // Power bar charge oscillation
  if (ringSim.charging) {
    ringSim.chargeVal += ringSim.chargeDir * 0.92 * dt;
    if (ringSim.chargeVal >= 1) {
      ringSim.chargeVal = 1;
      ringSim.chargeDir = -1;
    } else if (ringSim.chargeVal <= 0.05) {
      ringSim.chargeVal = 0.05;
      ringSim.chargeDir = 1;
    }
  }

  // Flying ring 3D parabola
  if (ringSim.flyingRing) {
    const r = ringSim.flyingRing;
    r.vy -= r.gravity * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.z += r.vz * dt;
    r.spin += 7.5 * dt;
    r.tilt = lerp(r.tilt, 0.08, dt * 3.5);

    if (r.y <= 0) {
      resolveRingLanding(r);
    }
  }

  // Stand wobbles & respawns
  for (const st of ringSim.stands) {
    if (st.wobble > 0) {
      st.wobble += dt;
      if (st.wobble > 1.3) st.wobble = 0;
    }
    if (st.ringed) {
      st.respawnTimer -= dt;
      if (st.respawnTimer <= 0) {
        st.ringed = false;
        st.respawnTimer = 0;
      }
    }
  }

  // Landed rings decay
  for (let i = ringSim.landedRings.length - 1; i >= 0; i--) {
    ringSim.landedRings[i].age += dt;
    if (ringSim.landedRings[i].age >= ringSim.landedRings[i].life) {
      ringSim.landedRings.splice(i, 1);
    }
  }

  // Confetti
  for (let i = ringSim.confetti.length - 1; i >= 0; i--) {
    const c = ringSim.confetti[i];
    c.age += dt;
    if (c.age >= c.life) {
      ringSim.confetti.splice(i, 1);
      continue;
    }
    c.vy += 420 * dt;
    c.vx *= 0.985;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vrot * dt;
  }

  if (ringSim.feedback) {
    ringSim.feedback.timer -= dt;
    if (ringSim.feedback.timer <= 0) ringSim.feedback = null;
  }
}

function drawBambooRing(ctx, sx, sy, rx, ry, tilt = 0, highlight = false) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(tilt);

  // Ring drop-edge depth
  ctx.strokeStyle = '#9e6b2f';
  ctx.lineWidth = Math.max(3, rx * 0.22);
  ctx.beginPath();
  ctx.ellipse(0, 2.2, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Main warm bamboo hoop
  ctx.strokeStyle = highlight ? '#0066cc' : '#e0a957';
  ctx.lineWidth = Math.max(2.6, rx * 0.19);
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp inner highlight
  ctx.strokeStyle = highlight ? 'rgba(255,255,255,0.6)' : '#f7d99c';
  ctx.lineWidth = Math.max(1, rx * 0.06);
  ctx.beginPath();
  ctx.ellipse(0, -0.8, rx * 0.96, ry * 0.92, 0, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  ctx.restore();
}

function renderRingCanvas(canvas) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = RING_W;
  const h = RING_H;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
    canvas.width = w * dpr;
    canvas.height = h * dpr;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);

  // Clean sunlit parchment stall backdrop
  ctx.fillStyle = '#f5f5f7';
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  ctx.fillStyle = '#fbfaf7';
  ctx.strokeStyle = '#d8d8de';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 18, 12, w - 36, h - 24, 18);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, 19, 13, w - 38, h - 26, 17);
  ctx.clip();

  // Warm striped night-market canopy awning at top (flat stripes, clean Apple aesthetic)
  const stripeW = 34;
  for (let i = 0; i < Math.ceil(w / stripeW); i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e3554b' : '#ffffff';
    ctx.fillRect(18 + i * stripeW, 12, stripeW, 38);
    ctx.beginPath();
    ctx.arc(18 + i * stripeW + stripeW * 0.5, 50, stripeW * 0.5, 0, Math.PI);
    ctx.fill();
  }
  // Awning title plaque
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, w * 0.5 - 148, 22, 296, 28, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1d1d1f';
  ctx.font = '700 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('大华路夜市套圈小摊 · DAHUA RING TOSS', w * 0.5, 36.5);

  // Soft warm paper lantern dots hung under awning
  for (let lx = 74; lx <= w - 74; lx += 88) {
    ctx.strokeStyle = '#d4c8b8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx, 54);
    ctx.lineTo(lx, 74);
    ctx.stroke();
    ctx.fillStyle = '#fff1c7';
    ctx.strokeStyle = '#dfb057';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(lx, 84, 11, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 3D Perspective Stall Table Surface
  const tl = projectStall(-1.18, 0, 2.75);
  const tr = projectStall(1.18, 0, 2.75);
  const br = projectStall(1.18, 0, 0.15);
  const bl = projectStall(-1.18, 0, 0.15);

  // Table top linen cloth
  ctx.fillStyle = '#f8f4ec';
  ctx.strokeStyle = '#ddd4c5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tl.sx, tl.sy);
  ctx.lineTo(tr.sx, tr.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.lineTo(bl.sx, bl.sy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Table wooden front apron rail
  ctx.fillStyle = '#e7dccb';
  ctx.fillRect(bl.sx, bl.sy, br.sx - bl.sx, h - bl.sy);
  ctx.strokeStyle = '#cfc1ab';
  ctx.beginPath();
  ctx.moveTo(bl.sx, bl.sy);
  ctx.lineTo(br.sx, br.sy);
  ctx.stroke();

  // Subtle row divider strips on table (Back / Mid / Front zones)
  const rowDivZ = [1.10, 1.88];
  ctx.strokeStyle = 'rgba(176, 158, 134, 0.32)';
  ctx.lineWidth = 1.5;
  for (const dz of rowDivZ) {
    const p1 = projectStall(-1.12, 0, dz);
    const p2 = projectStall(1.12, 0, dz);
    ctx.beginPath();
    ctx.moveTo(p1.sx, p1.sy);
    ctx.lineTo(p2.sx, p2.sy);
    ctx.stroke();
  }

  // Row reward tags along right table edge
  const rowLabels = [
    { z: 2.28, txt: '后排 · 190-320币' },
    { z: 1.49, txt: '中排 · 85-110币' },
    { z: 0.72, txt: '前排 · 40-50币' },
  ];
  ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8b7d6b';
  for (const rl of rowLabels) {
    const p = projectStall(1.1, 0, rl.z);
    ctx.fillText(rl.txt, p.sx - 6, p.sy - 2);
  }

  // Aim trajectory preview when not flying
  if (!ringSim.flyingRing) {
    const previewZ = ringSim.charging ? lerp(0.45, 2.55, ringSim.chargeVal) : 1.35;
    const pStart = projectStall(ringSim.aimX, 0.04, 0.2);
    const pEnd = projectStall(ringSim.aimX, 0.01, previewZ);

    ctx.save();
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = ringSim.charging ? 'rgba(0, 102, 204, 0.55)' : 'rgba(0, 102, 204, 0.25)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pStart.sx, pStart.sy);
    ctx.lineTo(pEnd.sx, pEnd.sy);
    ctx.stroke();
    ctx.restore();

    if (ringSim.charging) {
      const rx = 24 * pEnd.scale;
      const ry = 8.5 * pEnd.scale;
      ctx.strokeStyle = '#0066cc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pEnd.sx, pEnd.sy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Sort stands back-to-front (largest z first) for clean perspective painter's order
  const sortedStands = ringSim.stands.slice().sort((a, b) => b.z - a.z);
  for (const st of sortedStands) {
    const p = projectStall(st.x, 0, st.z);
    const spec = RING_PRIZE_BY_ID[st.prizeId];

    // Circular linen coaster / stand spot
    ctx.fillStyle = st.ringed ? '#e8f3ff' : '#efe8dc';
    ctx.strokeStyle = st.ringed ? '#0066cc' : '#d5cab8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy, 26 * p.scale, 9.5 * p.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Draw prize stand
    drawNightPrize(ctx, st.prizeId, p.sx, p.sy, p.scale * 0.96, { wobble: st.wobble });

    // Price / status badge under coaster
    ctx.fillStyle = st.ringed ? '#0066cc' : '#6e6e73';
    ctx.font = `600 ${Math.max(9, Math.round(10.5 * p.scale))}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(st.ringed ? '已套中' : `+${spec.coins}币`, p.sx, p.sy + 15 * p.scale);
  }

  // Landed rings resting on table
  for (const lr of ringSim.landedRings) {
    const p = projectStall(lr.x, 0, lr.z);
    ctx.save();
    ctx.globalAlpha = clamp(1 - Math.max(0, lr.age - (lr.life - 1.0)), 0, 1);
    drawBambooRing(ctx, p.sx, p.sy + 1, 25 * p.scale, 9.5 * p.scale, 0, lr.scored);
    ctx.restore();
  }

  // Player's ready ring at foreground aiming rail (when not mid-flight)
  if (!ringSim.flyingRing) {
    const hand = projectStall(ringSim.aimX, 0.08, 0.14);
    const lift = ringSim.charging ? ringSim.chargeVal * 14 : 0;
    drawBambooRing(ctx, hand.sx, hand.sy + 18 - lift, 32, 11.5, 0, false);
  }

  // Active flying ring in 3D arc + table ground shadow
  if (ringSim.flyingRing) {
    const r = ringSim.flyingRing;
    const shadow = projectStall(r.x, 0, r.z);
    const pos = projectStall(r.x, Math.max(0, r.y), r.z);

    // Shadow on table
    const shadowFade = clamp(0.22 - r.y * 0.1, 0.05, 0.22);
    ctx.fillStyle = `rgba(29, 29, 31, ${shadowFade.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(shadow.sx, shadow.sy, 25 * shadow.scale, 9 * shadow.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flying ring
    const rx = 27 * pos.scale;
    const ry = (9.5 + Math.abs(Math.sin(r.spin)) * 4) * pos.scale;
    drawBambooRing(ctx, pos.sx, pos.sy, rx, ry, Math.sin(r.spin * 0.5) * r.tilt, false);
  }

  // Power gauge bar along left side of stall
  const gx = 38;
  const gy = 114;
  const gw = 16;
  const gh = 220;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#d4d4dc';
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, gx, gy, gw, gh, 8);
  ctx.fill();
  ctx.stroke();

  // Row target markers on power gauge
  const marks = [
    { frac: 0.14, label: '前' },
    { frac: 0.50, label: '中' },
    { frac: 0.86, label: '后' },
  ];
  ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const m of marks) {
    const my = gy + gh - m.frac * gh;
    ctx.strokeStyle = '#c5c7d0';
    ctx.beginPath();
    ctx.moveTo(gx - 2, my);
    ctx.lineTo(gx + gw + 2, my);
    ctx.stroke();
    ctx.fillStyle = '#6e6e73';
    ctx.fillText(m.label, gx + gw + 6, my);
  }

  // Active charge fill
  if (ringSim.charging || ringSim.chargeVal > 0) {
    const fillFrac = ringSim.charging ? ringSim.chargeVal : 0;
    const fh = fillFrac * (gh - 4);
    if (fh > 1) {
      ctx.fillStyle = '#0066cc';
      roundRectPath(ctx, gx + 2, gy + gh - 2 - fh, gw - 4, fh, 6);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#6e6e73';
  ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('力度', gx + gw * 0.5, gy - 12);

  // Confetti
  for (const c of ringSim.confetti) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - c.age / c.life, 0, 1);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
    ctx.restore();
  }

  // Feedback toast pill inside stall
  if (ringSim.feedback) {
    const bw = 390;
    const bh = 46;
    const bx = (w - bw) * 0.5;
    const by = 66;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = ringSim.feedback.accent === '#0066cc' ? '#b8d7fb' : '#dcdce2';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ringSim.feedback.accent;
    ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ringSim.feedback.text, w * 0.5, by + 17);
    ctx.fillStyle = '#6e6e73';
    ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
    ctx.fillText(ringSim.feedback.sub, w * 0.5, by + 33);
  }

  ctx.restore(); // end clip
  ctx.restore(); // end dpr scale
}

// =========================================================================
// 7. Duplicate Plushie Exchange Actions
// =========================================================================

function exchangeOneDuplicate(plushieId) {
  const spec = PLUSHIE_BY_ID[plushieId];
  if (!spec) return false;
  const owned = save.plushies[plushieId] || 0;
  if (owned <= 1) {
    notify('至少保留 1 只公仔在展示柜中哦', 2000);
    return false;
  }
  save.plushies[plushieId] = owned - 1;
  save.clawStats.coinsEarned += spec.sellValue;
  save.clawStats.duplicatesExchanged += 1;
  persistSave();
  grantCoins(spec.sellValue, 8);
  playArcadeSfx('coin');
  notify(`已兑换重复「${spec.name}」，获得 +${spec.sellValue} 渔币`, 2400);

  if (clawSim.banner && clawSim.banner.type === 'win' && clawSim.banner.plushieId === plushieId) {
    clawSim.banner.ownedCount = save.plushies[plushieId];
  }
  syncHeaderUI();
  updateClawControlsUI();
  if (activeTab === 'showcase') renderShowcaseBody();
  return true;
}

function exchangeAllDuplicates() {
  const { dupCount, dupValue } = duplicateSummary();
  if (dupCount <= 0) {
    notify('当前没有可兑换的重复公仔', 2000);
    return 0;
  }
  for (const p of ARCADE_PLUSHIES) {
    if ((save.plushies[p.id] || 0) > 1) {
      save.plushies[p.id] = 1;
    }
  }
  save.clawStats.coinsEarned += dupValue;
  save.clawStats.duplicatesExchanged += dupCount;
  persistSave();
  grantCoins(dupValue, dupCount * 6);
  playArcadeSfx('coin');
  notify(`已一键兑换 ${dupCount} 只重复公仔，获得 +${formatNum(dupValue)} 渔币`, 2800);
  syncHeaderUI();
  if (activeTab === 'showcase') renderShowcaseBody();
  return dupValue;
}

// =========================================================================
// 8. Apple DESIGN.md Light 3-Tab Modal UI & Event Handling
// =========================================================================

function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
#${MODAL_ID} {
  position: fixed;
  inset: 0;
  z-index: 9500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(29, 29, 31, 0.36);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1d1d1f;
}
#${MODAL_ID}[hidden] {
  display: none !important;
}
.dfa-sheet {
  width: min(820px, 100%);
  max-height: min(92vh, 820px);
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.14);
  overflow: hidden;
}
.dfa-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 22px 12px;
  border-bottom: 1px solid #e0e0e0;
  background: #ffffff;
}
.dfa-title-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dfa-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #6e6e73;
}
.dfa-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #1d1d1f;
}
.dfa-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}
.dfa-wallet-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: #f5f5f7;
  border: 1px solid #e0e0e0;
  font-size: 13px;
  font-weight: 600;
  color: #1d1d1f;
  white-space: nowrap;
}
.dfa-wallet-label {
  color: #6e6e73;
  font-weight: 500;
}
.dfa-close {
  width: 34px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid #e0e0e0;
  background: #f5f5f7;
  color: #1d1d1f;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease;
}
.dfa-close:hover {
  background: #e8e8ed;
}
.dfa-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 22px;
  background: #f5f5f7;
  border-bottom: 1px solid #e0e0e0;
  flex-wrap: wrap;
}
.dfa-tabs {
  display: inline-flex;
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background: #e8e8ed;
}
.dfa-tab {
  border: 0;
  background: transparent;
  color: #6e6e73;
  font-size: 13px;
  font-weight: 600;
  padding: 7px 16px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.dfa-tab[aria-selected="true"] {
  background: #ffffff;
  color: #1d1d1f;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.dfa-meta-chips {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #6e6e73;
}
.dfa-chip {
  padding: 4px 10px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  color: #1d1d1f;
  font-weight: 500;
}
.dfa-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 22px 20px;
  background: #ffffff;
}
.dfa-stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.dfa-canvas-box {
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  background: #f5f5f7;
  position: relative;
}
.dfa-canvas {
  display: block;
  width: 100%;
  max-height: 356px;
  height: auto;
  object-fit: contain;
  aspect-ratio: 680 / 420;
  touch-action: none;
  user-select: none;
}
.dfa-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f5f5f7;
  border: 1px solid #e0e0e0;
  flex-wrap: wrap;
}
.dfa-dpad {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.dfa-btn-secondary {
  border: 1px solid #d2d2d7;
  background: #ffffff;
  color: #1d1d1f;
  font-size: 13px;
  font-weight: 600;
  padding: 9px 16px;
  border-radius: 999px;
  cursor: pointer;
  user-select: none;
  transition: background 0.12s ease, border-color 0.12s ease;
}
.dfa-btn-secondary:hover {
  background: #f5f5f7;
  border-color: #b8b8c0;
}
.dfa-btn-secondary:active,
.dfa-btn-secondary.is-pressed {
  background: #e8e8ed;
}
.dfa-btn-secondary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.dfa-btn-primary {
  border: 0;
  background: #0066cc;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 22px;
  border-radius: 999px;
  cursor: pointer;
  user-select: none;
  transition: background 0.14s ease, transform 0.08s ease;
}
.dfa-btn-primary:hover {
  background: #0055b3;
}
.dfa-btn-primary:active,
.dfa-btn-primary.is-pressed {
  transform: scale(0.98);
  background: #004999;
}
.dfa-btn-primary:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.dfa-hint-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12px;
  color: #6e6e73;
  flex-wrap: wrap;
}
.dfa-catch-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 14px;
  background: #f5f5f7;
  border: 1px solid #d5e6fb;
  flex-wrap: wrap;
}
.dfa-catch-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dfa-catch-title {
  font-size: 14px;
  font-weight: 700;
  color: #1d1d1f;
}
.dfa-catch-sub {
  font-size: 12px;
  color: #6e6e73;
}
.dfa-catch-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dfa-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.dfa-section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1d1d1f;
}
.dfa-section-sub {
  font-size: 12px;
  color: #6e6e73;
  margin-top: 2px;
}
.dfa-summary-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}
.dfa-stat-tile {
  padding: 12px 14px;
  border-radius: 12px;
  background: #f5f5f7;
  border: 1px solid #e0e0e0;
}
.dfa-stat-label {
  font-size: 11px;
  color: #6e6e73;
}
.dfa-stat-val {
  font-size: 18px;
  font-weight: 700;
  color: #1d1d1f;
  margin-top: 2px;
}
.dfa-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 22px;
}
.dfa-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
}
.dfa-card.is-locked {
  background: #fafafa;
}
.dfa-card-art {
  width: 100%;
  height: 92px;
  border-radius: 10px;
  background: #f5f5f7;
  border: 1px solid #ececf0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}
.dfa-card-count {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  font-size: 11px;
  font-weight: 700;
  color: #1d1d1f;
}
.dfa-rarity-tag {
  position: absolute;
  top: 6px;
  left: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  border: 1px solid transparent;
}
.dfa-card-name {
  font-size: 13.5px;
  font-weight: 700;
  color: #1d1d1f;
}
.dfa-card-origin {
  font-size: 11px;
  color: #6e6e73;
}
.dfa-card-desc {
  font-size: 11.5px;
  line-height: 1.45;
  color: #6e6e73;
  flex: 1;
}
.dfa-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 6px;
  border-top: 1px solid #efeff3;
  font-size: 11.5px;
  color: #6e6e73;
}
.dfa-mini-btn {
  border: 1px solid #d2d2d7;
  background: #ffffff;
  color: #1d1d1f;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.dfa-mini-btn:hover {
  background: #f5f5f7;
  border-color: #0066cc;
  color: #0066cc;
}
@media (max-width: 700px) {
  .dfa-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dfa-summary-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dfa-controls {
    justify-content: center;
  }
}
`;
  document.head.appendChild(style);
}

function ensureModalRoot() {
  if (typeof document === 'undefined') return null;
  injectStyles();
  if (!backdropEl) {
    backdropEl = document.createElement('div');
    backdropEl.id = MODAL_ID;
    backdropEl.hidden = true;
    backdropEl.addEventListener('click', e => {
      if (e.target === backdropEl) closeArcadeHub();
    });
    document.body.appendChild(backdropEl);
  }
  return backdropEl;
}

function buildModalShell() {
  const el = ensureModalRoot();
  if (!el) return;

  el.innerHTML = `
    <div class="dfa-sheet" role="dialog" aria-modal="true" aria-label="大丰游乐厅">
      <div class="dfa-header">
        <div class="dfa-title-group">
          <span class="dfa-kicker">DAFENG ARCADE &amp; NIGHT MARKET</span>
          <h2 class="dfa-title">大丰电玩与夜市游乐厅</h2>
        </div>
        <div class="dfa-header-right">
          <div class="dfa-wallet-pill">
            <span class="dfa-wallet-label">当前余额</span>
            <span id="dfaCoinVal">${formatNum(getCoins())} 渔币</span>
          </div>
          <button type="button" class="dfa-close" id="dfaCloseBtn" aria-label="关闭游乐厅">&times;</button>
        </div>
      </div>

      <div class="dfa-tabs-bar">
        <div class="dfa-tabs" role="tablist">
          <button type="button" class="dfa-tab" data-tab="claw" role="tab" aria-selected="${activeTab === 'claw'}">限定抓娃娃机</button>
          <button type="button" class="dfa-tab" data-tab="ring" role="tab" aria-selected="${activeTab === 'ring'}">夜市套圈摊</button>
          <button type="button" class="dfa-tab" data-tab="showcase" role="tab" aria-selected="${activeTab === 'showcase'}">战利品展示柜 (<span id="dfaTabDexCount">${uniquePlushieCount()}</span>/${ARCADE_PLUSHIES.length})</button>
        </div>
        <div class="dfa-meta-chips" id="dfaMetaChips"></div>
      </div>

      <div class="dfa-body" id="dfaBody"></div>
    </div>
  `;

  el.querySelector('#dfaCloseBtn')?.addEventListener('click', closeArcadeHub);
  el.querySelectorAll('.dfa-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-tab');
      if (next && next !== activeTab) {
        switchTab(next);
      }
    });
  });

  syncHeaderUI();
  renderActiveTabBody();
}

function syncHeaderUI() {
  if (!backdropEl) return;
  const coinEl = backdropEl.querySelector('#dfaCoinVal');
  if (coinEl) coinEl.textContent = `${formatNum(getCoins())} 渔币`;

  const dexEl = backdropEl.querySelector('#dfaTabDexCount');
  if (dexEl) dexEl.textContent = String(uniquePlushieCount());

  backdropEl.querySelectorAll('.dfa-tab').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.getAttribute('data-tab') === activeTab));
  });

  const chipsEl = backdropEl.querySelector('#dfaMetaChips');
  if (chipsEl) {
    if (activeTab === 'claw') {
      chipsEl.innerHTML = `
        <span class="dfa-chip">今日免费抓取 ${save.freeClawTokens}/${DAILY_FREE_CLAW_TOKENS}</span>
        <span class="dfa-chip">累计抓获 ${save.clawStats.catches} 只</span>
      `;
    } else if (activeTab === 'ring') {
      chipsEl.innerHTML = `
        <span class="dfa-chip">竹圈余量 ${save.ringStock} 圈</span>
        <span class="dfa-chip">连中 ${save.ringStats.currentStreak} · 最高分 ${formatNum(save.ringStats.bestScore)}</span>
      `;
    } else {
      chipsEl.innerHTML = `
        <span class="dfa-chip">公仔 ${uniquePlushieCount()}/${ARCADE_PLUSHIES.length}</span>
        <span class="dfa-chip">夜市奖杯 ${uniqueTrophyCount()}/${RING_TOSS_PRIZES.length}</span>
      `;
    }
  }
}

function switchTab(tab) {
  clawSim.moveDir = 0;
  ringSim.aimDir = 0;
  ringSim.charging = false;
  activeTab = tab === 'ring' || tab === 'showcase' ? tab : 'claw';
  syncHeaderUI();
  renderActiveTabBody();
}

function renderActiveTabBody() {
  if (!backdropEl) return;
  if (activeTab === 'claw') renderClawBody();
  else if (activeTab === 'ring') renderRingBody();
  else renderShowcaseBody();
}

function bindHoldButton(btn, onDown, onUp) {
  if (!btn) return;
  const down = e => {
    e.preventDefault();
    btn.classList.add('is-pressed');
    onDown();
  };
  const up = e => {
    if (e) e.preventDefault();
    btn.classList.remove('is-pressed');
    onUp();
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
}

function renderClawBody() {
  const body = backdropEl?.querySelector('#dfaBody');
  if (!body) return;

  body.innerHTML = `
    <div class="dfa-stage-wrap">
      <div class="dfa-canvas-box">
        <canvas id="dfaClawCanvas" class="dfa-canvas" width="${CLAW_W}" height="${CLAW_H}"></canvas>
      </div>

      <div id="dfaCatchBannerSlot"></div>

      <div class="dfa-controls">
        <div class="dfa-dpad">
          <button type="button" class="dfa-btn-secondary" id="dfaClawLeft">左移 (A / ←)</button>
          <button type="button" class="dfa-btn-secondary" id="dfaClawRight">右移 (D / →)</button>
          <button type="button" class="dfa-btn-secondary" id="dfaClawRestock">换一批娃娃</button>
        </div>
        <button type="button" class="dfa-btn-primary" id="dfaClawDrop"></button>
      </div>

      <div class="dfa-hint-bar">
        <span>操作提示：按住 ← / →（或点击左右按钮）对齐娃娃中心，按 Space 或点击下爪抓取。</span>
        <span>每日免费 3 币 · 重复公仔可在展示柜兑换 35–260 渔币</span>
      </div>
    </div>
  `;

  bindHoldButton(
    body.querySelector('#dfaClawLeft'),
    () => { clawSim.moveDir = -1; },
    () => { if (clawSim.moveDir === -1) clawSim.moveDir = 0; }
  );
  bindHoldButton(
    body.querySelector('#dfaClawRight'),
    () => { clawSim.moveDir = 1; },
    () => { if (clawSim.moveDir === 1) clawSim.moveDir = 0; }
  );

  body.querySelector('#dfaClawDrop')?.addEventListener('click', triggerClawDrop);
  body.querySelector('#dfaClawRestock')?.addEventListener('click', () => {
    if (clawSim.phase !== 'ready') return;
    stockClawCabinet(true);
    playArcadeSfx('tick');
    notify('已为您补满全新一批大丰限定公仔', 1800);
  });

  updateClawControlsUI();
  renderClawCanvas(body.querySelector('#dfaClawCanvas'));
}

function updateClawControlsUI() {
  if (!backdropEl || activeTab !== 'claw') return;
  const dropBtn = backdropEl.querySelector('#dfaClawDrop');
  const restockBtn = backdropEl.querySelector('#dfaClawRestock');
  const busy = clawSim.phase !== 'ready';

  if (dropBtn) {
    dropBtn.disabled = busy;
    if (busy) {
      dropBtn.textContent = '抓爪运行中...';
    } else if (save.freeClawTokens > 0) {
      dropBtn.textContent = `下爪抓取 (今日免费 ${save.freeClawTokens} 币)`;
    } else {
      dropBtn.textContent = `下爪抓取 (-${CLAW_PLAY_COST} 渔币 / 每日免费 3 币)`;
    }
  }
  if (restockBtn) restockBtn.disabled = busy;

  const slot = backdropEl.querySelector('#dfaCatchBannerSlot');
  if (!slot) return;

  const b = clawSim.banner;
  if (b && b.type === 'win') {
    const rm = RARITY_META[b.rarity] || RARITY_META.common;
    const canSwap = (save.plushies[b.plushieId] || 0) > 1;
    slot.innerHTML = `
      <div class="dfa-catch-card">
        <div class="dfa-catch-info">
          <div class="dfa-catch-title">${b.isNew ? '新图鉴解锁：' : '再次抓获：'}${esc(b.name)}（${esc(rm.label)}）</div>
          <div class="dfa-catch-sub">展示柜当前收藏 x${save.plushies[b.plushieId] || 1} · 图鉴进度 ${uniquePlushieCount()}/${ARCADE_PLUSHIES.length}</div>
        </div>
        <div class="dfa-catch-actions">
          ${canSwap ? `<button type="button" class="dfa-btn-secondary" id="dfaQuickExchange">兑换重复 (+${b.sellValue} 渔币)</button>` : ''}
          <button type="button" class="dfa-btn-secondary" id="dfaOpenShowcaseBtn">查看展示柜</button>
        </div>
      </div>
    `;
    slot.querySelector('#dfaQuickExchange')?.addEventListener('click', () => {
      exchangeOneDuplicate(b.plushieId);
    });
    slot.querySelector('#dfaOpenShowcaseBtn')?.addEventListener('click', () => {
      switchTab('showcase');
    });
  } else {
    slot.innerHTML = '';
  }
}

function renderRingBody() {
  const body = backdropEl?.querySelector('#dfaBody');
  if (!body) return;

  body.innerHTML = `
    <div class="dfa-stage-wrap">
      <div class="dfa-canvas-box">
        <canvas id="dfaRingCanvas" class="dfa-canvas" width="${RING_W}" height="${RING_H}"></canvas>
      </div>

      <div class="dfa-controls">
        <div class="dfa-dpad">
          <button type="button" class="dfa-btn-secondary" id="dfaRingLeft">左瞄 (A / ←)</button>
          <button type="button" class="dfa-btn-secondary" id="dfaRingRight">右瞄 (D / →)</button>
          <button type="button" class="dfa-btn-secondary" id="dfaRingBuy">续购 5 圈 (-${RING_PACK_COST} 渔币)</button>
        </div>
        <button type="button" class="dfa-btn-primary" id="dfaRingThrow"></button>
      </div>

      <div class="dfa-hint-bar">
        <span>操作提示：← / → 或在画面上横向拖动瞄准，按住并松开 Space 或「蓄力抛圈」即可抛出竹圈。</span>
        <span>每日赠送 5 圈 · 连续套中触发连击加分</span>
      </div>
    </div>
  `;

  bindHoldButton(
    body.querySelector('#dfaRingLeft'),
    () => { ringSim.aimDir = -1; },
    () => { if (ringSim.aimDir === -1) ringSim.aimDir = 0; }
  );
  bindHoldButton(
    body.querySelector('#dfaRingRight'),
    () => { ringSim.aimDir = 1; },
    () => { if (ringSim.aimDir === 1) ringSim.aimDir = 0; }
  );
  bindHoldButton(
    body.querySelector('#dfaRingThrow'),
    () => { startRingCharge(); },
    () => { releaseRingThrow(); }
  );

  body.querySelector('#dfaRingBuy')?.addEventListener('click', buyRingPack);

  // Direct canvas horizontal drag-to-aim & hold-to-charge support
  const canvas = body.querySelector('#dfaRingCanvas');
  if (canvas) {
    const mapClientX = clientX => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return 0;
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      return clamp(nx * 1.05, -0.92, 0.92);
    };
    canvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      ringSim.dragging = true;
      ringSim.aimX = mapClientX(e.clientX);
      startRingCharge();
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });
    canvas.addEventListener('pointermove', e => {
      if (ringSim.dragging && !ringSim.flyingRing) {
        ringSim.aimX = mapClientX(e.clientX);
      }
    });
    const endDrag = () => {
      if (ringSim.dragging) {
        ringSim.dragging = false;
        releaseRingThrow();
      }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  updateRingControlsUI();
  renderRingCanvas(canvas);
}

function updateRingControlsUI() {
  if (!backdropEl || activeTab !== 'ring') return;
  const btn = backdropEl.querySelector('#dfaRingThrow');
  if (!btn) return;
  const busy = !!ringSim.flyingRing;
  btn.disabled = busy;
  if (busy) {
    btn.textContent = '竹圈飞行中...';
  } else if (ringSim.charging) {
    btn.textContent = '松手抛圈！';
  } else if (save.ringStock > 0) {
    btn.textContent = `按住蓄力抛圈 (余 ${save.ringStock} 圈)`;
  } else {
    btn.textContent = `购 5 圈并开抛 (-${RING_PACK_COST} 渔币)`;
  }
}

function renderShowcaseBody() {
  const body = backdropEl?.querySelector('#dfaBody');
  if (!body) return;

  const { dupCount, dupValue } = duplicateSummary();
  const collected = uniquePlushieCount();
  const trophies = uniqueTrophyCount();

  const plushCardsHtml = ARCADE_PLUSHIES.map(p => {
    const owned = save.plushies[p.id] || 0;
    const unlocked = owned > 0;
    const rm = RARITY_META[p.rarity] || RARITY_META.common;
    return `
      <div class="dfa-card${unlocked ? '' : ' is-locked'}">
        <div class="dfa-card-art">
          <span class="dfa-rarity-tag" style="color:${rm.color};background:${rm.bg};border-color:${rm.border};">${esc(rm.label)}</span>
          ${unlocked ? `<span class="dfa-card-count">x${owned}</span>` : '<span class="dfa-card-count">未收录</span>'}
          <canvas data-plush-art="${esc(p.id)}" data-locked="${unlocked ? '0' : '1'}" width="110" height="84" style="width:110px;height:84px;"></canvas>
        </div>
        <div class="dfa-card-name">${esc(p.name)}</div>
        <div class="dfa-card-origin">出处：${esc(p.origin)}</div>
        <div class="dfa-card-desc">${esc(p.desc)}</div>
        <div class="dfa-card-foot">
          <span>兑换价 ${p.sellValue} 渔币</span>
          ${owned > 1
            ? `<button type="button" class="dfa-mini-btn" data-sell-plush="${esc(p.id)}">换 1 只 (+${p.sellValue})</button>`
            : `<span>${unlocked ? '已入柜珍藏' : '娃娃机获取'}</span>`}
        </div>
      </div>
    `;
  }).join('');

  const trophyCardsHtml = RING_TOSS_PRIZES.map(p => {
    const count = save.ringStats.trophies[p.id] || 0;
    const unlocked = count > 0;
    const rm = RARITY_META[p.rarity] || RARITY_META.common;
    return `
      <div class="dfa-card${unlocked ? '' : ' is-locked'}">
        <div class="dfa-card-art">
          <span class="dfa-rarity-tag" style="color:${rm.color};background:${rm.bg};border-color:${rm.border};">${esc(rm.label)}</span>
          <span class="dfa-card-count">${unlocked ? `套中 ${count} 次` : '待解锁'}</span>
          <canvas data-prize-art="${esc(p.id)}" data-locked="${unlocked ? '0' : '1'}" width="110" height="84" style="width:110px;height:84px;"></canvas>
        </div>
        <div class="dfa-card-name">${esc(p.name)}</div>
        <div class="dfa-card-origin">${esc(p.rowLabel)} · 奖励 +${p.coins} 渔币</div>
        <div class="dfa-card-desc">${esc(p.desc)}</div>
        <div class="dfa-card-foot">
          <span>单次积分 ${p.points}</span>
          <span>${unlocked ? '夜市奖杯已点亮' : '套圈摊获取'}</span>
        </div>
      </div>
    `;
  }).join('');

  body.innerHTML = `
    <div class="dfa-summary-strip">
      <div class="dfa-stat-tile">
        <div class="dfa-stat-label">公仔展示柜</div>
        <div class="dfa-stat-val">${collected} / ${ARCADE_PLUSHIES.length}</div>
      </div>
      <div class="dfa-stat-tile">
        <div class="dfa-stat-label">夜市套圈奖杯</div>
        <div class="dfa-stat-val">${trophies} / ${RING_TOSS_PRIZES.length}</div>
      </div>
      <div class="dfa-stat-tile">
        <div class="dfa-stat-label">套圈最高分 / 连中</div>
        <div class="dfa-stat-val">${formatNum(save.ringStats.bestScore)} · ${save.ringStats.bestStreak}连</div>
      </div>
      <div class="dfa-stat-tile">
        <div class="dfa-stat-label">游乐厅累计赚取</div>
        <div class="dfa-stat-val">${formatNum(save.clawStats.coinsEarned + save.ringStats.coinsEarned)} 币</div>
      </div>
    </div>

    <div class="dfa-section-head">
      <div>
        <h3 class="dfa-section-title">大丰公仔展示柜 (${collected}/${ARCADE_PLUSHIES.length})</h3>
        <div class="dfa-section-sub">集齐 12 款大丰实景限定公仔，多余重复款可随时兑换渔币。</div>
      </div>
      <button type="button" class="dfa-btn-primary" id="dfaExchangeAllBtn"${dupCount === 0 ? ' disabled' : ''}>
        ${dupCount > 0 ? `一键兑换 ${dupCount} 只重复公仔 (+${formatNum(dupValue)} 渔币)` : '暂无重复公仔可兑换'}
      </button>
    </div>

    <div class="dfa-grid">${plushCardsHtml}</div>

    <div class="dfa-section-head">
      <div>
        <h3 class="dfa-section-title">大华路夜市套圈奖杯 (${trophies}/${RING_TOSS_PRIZES.length})</h3>
        <div class="dfa-section-sub">累计投圈 ${save.ringStats.throws} 次 · 命中 ${save.ringStats.hits} 次</div>
      </div>
    </div>

    <div class="dfa-grid">${trophyCardsHtml}</div>
  `;

  // Paint crisp miniature Canvas 2D vector illustrations onto every card
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  body.querySelectorAll('canvas[data-plush-art]').forEach(cv => {
    const id = cv.getAttribute('data-plush-art');
    const locked = cv.getAttribute('data-locked') === '1';
    cv.width = 110 * dpr;
    cv.height = 84 * dpr;
    const ctx = cv.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    drawPlushie(ctx, id, 55, 46, 27, { locked, shadow: false });
    ctx.restore();
  });

  body.querySelectorAll('canvas[data-prize-art]').forEach(cv => {
    const id = cv.getAttribute('data-prize-art');
    const locked = cv.getAttribute('data-locked') === '1';
    cv.width = 110 * dpr;
    cv.height = 84 * dpr;
    const ctx = cv.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);
    drawNightPrize(ctx, id, 55, 68, 1.05, { locked });
    ctx.restore();
  });

  body.querySelector('#dfaExchangeAllBtn')?.addEventListener('click', exchangeAllDuplicates);
  body.querySelectorAll('[data-sell-plush]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pid = btn.getAttribute('data-sell-plush');
      if (pid) exchangeOneDuplicate(pid);
    });
  });
}

// =========================================================================
// 9. Animation Loop & Keyboard Capture
// =========================================================================

function startLoop() {
  if (rafId !== null || typeof requestAnimationFrame !== 'function') return;
  lastFrameTs = performance.now();
  const tick = ts => {
    if (!modalOpen) {
      rafId = null;
      return;
    }
    const dt = clamp((ts - lastFrameTs) * 0.001, 0.001, 0.05);
    lastFrameTs = ts;

    if (activeTab === 'claw') {
      stepClawSim(dt);
      renderClawCanvas(backdropEl?.querySelector('#dfaClawCanvas'));
    } else if (activeTab === 'ring') {
      stepRingSim(dt);
      renderRingCanvas(backdropEl?.querySelector('#dfaRingCanvas'));
    }
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function stopLoop() {
  if (rafId !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId);
  }
  rafId = null;
}

function onKeyDown(e) {
  if (!modalOpen) return;

  if (e.code === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeArcadeHub();
    return;
  }

  if (activeTab === 'claw') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      e.stopPropagation();
      clawSim.moveDir = -1;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      e.stopPropagation();
      clawSim.moveDir = 1;
    } else if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) triggerClawDrop();
    }
  } else if (activeTab === 'ring') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      e.stopPropagation();
      ringSim.aimDir = -1;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      e.stopPropagation();
      ringSim.aimDir = 1;
    } else if (e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) startRingCharge();
    }
  }
}

function onKeyUp(e) {
  if (!modalOpen) return;

  if (activeTab === 'claw') {
    if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && clawSim.moveDir === -1) {
      clawSim.moveDir = 0;
    } else if ((e.code === 'ArrowRight' || e.code === 'KeyD') && clawSim.moveDir === 1) {
      clawSim.moveDir = 0;
    }
  } else if (activeTab === 'ring') {
    if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && ringSim.aimDir === -1) {
      ringSim.aimDir = 0;
    } else if ((e.code === 'ArrowRight' || e.code === 'KeyD') && ringSim.aimDir === 1) {
      ringSim.aimDir = 0;
    } else if (e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      releaseRingThrow();
    }
  }
}

function onWindowBlur() {
  clawSim.moveDir = 0;
  ringSim.aimDir = 0;
  ringSim.charging = false;
  ringSim.dragging = false;
}

// =========================================================================
// 10. Public Exported API
// =========================================================================

export function initDafengArcade(options = {}) {
  deps = { ...deps, ...(options || {}) };
  if (!initialized) {
    initialized = true;
    loadSave();
    stockClawCabinet(true);
    setupRingStands();
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('keyup', onKeyUp, true);
      window.addEventListener('blur', onWindowBlur);
    }
  }
  return dafengArcadeState();
}

export function openArcadeHub(tab = 'claw') {
  if (!initialized) initDafengArcade();
  refreshDailyAllowances();

  if (tab === 'claw' || tab === 'ring' || tab === 'showcase') {
    activeTab = tab;
  } else if (tab === 'prizes' || tab === 'trophies' || tab === 'cabinet') {
    activeTab = 'showcase';
  } else if (tab === 'ringtoss' || tab === 'stall') {
    activeTab = 'ring';
  } else {
    activeTab = 'claw';
  }

  if (clawSim.plushies.length < 5) stockClawCabinet(true);
  if (ringSim.stands.length === 0) setupRingStands();

  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }

  const el = ensureModalRoot();
  if (!el) return dafengArcadeState();

  modalOpen = true;
  el.hidden = false;
  buildModalShell();
  startLoop();

  try { deps.onOpen?.(); } catch {}
  return dafengArcadeState();
}

export function closeArcadeHub() {
  if (!modalOpen) return;
  modalOpen = false;
  clawSim.moveDir = 0;
  ringSim.aimDir = 0;
  ringSim.charging = false;
  ringSim.dragging = false;
  stopLoop();
  if (backdropEl) backdropEl.hidden = true;
  try { deps.onClose?.(); } catch {}
}

export function arcadeModalOpen() {
  return modalOpen;
}

export function dafengArcadeState() {
  refreshDailyAllowances();
  const { dupCount, dupValue } = duplicateSummary();
  return {
    initialized,
    open: modalOpen,
    activeTab,
    freeClawTokens: save.freeClawTokens,
    dailyFreeClawLimit: DAILY_FREE_CLAW_TOKENS,
    clawPlayCost: CLAW_PLAY_COST,
    ringStock: save.ringStock,
    ringPackCost: RING_PACK_COST,
    ringPackCount: RING_PACK_COUNT,
    collectedPlushies: uniquePlushieCount(),
    totalPlushies: ARCADE_PLUSHIES.length,
    duplicatePlushies: dupCount,
    duplicateValue: dupValue,
    unlockedTrophies: uniqueTrophyCount(),
    totalTrophies: RING_TOSS_PRIZES.length,
    plushies: { ...save.plushies },
    clawStats: { ...save.clawStats },
    ringStats: {
      ...save.ringStats,
      trophies: { ...save.ringStats.trophies },
    },
  };
}
