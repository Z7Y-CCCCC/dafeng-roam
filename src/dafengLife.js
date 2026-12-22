// Dafeng Roam — Authentic Dafeng Cultural Life, 3D Glowing Sky/River Lanterns & 3D Fireworks Show.
// Features:
// 1. 「大丰烟火美食图鉴」: 16 authentic Yancheng/Dafeng delicacies with local stories, stall locations,
//    affordable pricing (first taste free / 渔币 via fishing save or complimentary city stipend),
//    collectible journal persisted in localStorage['df.life.v1'], and live gameplay buff metadata.
// 2. 3D Glowing Wish Sky Lanterns (孔明灯) & Lotus River Lanterns (许愿河灯):
//    Up to 16 simultaneous glowing 3D lanterns with breeze sway, water-surface detection, ripple rings,
//    and smooth fade-out cleanup.
// 3. 「璀璨星空烟花秀」: Synchronized 18-second 3D Fireworks Show with staggered golden-tail rockets,
//    multi-layered spherical 3D particle bursts (coral-gold, sky-cyan, sakura-pink, emerald-pearl,
//    silver-willow cascades), dynamic flash lights, and procedural WebAudio whistle + boom + crackle SFX.
// 4. Strictly LIGHT-FIRST Apple Museum-Gallery 「大丰烟火志」 Modal (zero emojis, pure white #ffffff,
//    #f5f5f7 parchment, #1d1d1f ink, #6e6e73 muted, #e0e0e0 hairlines, #0066cc Action Blue).

import {T, scene as defaultScene, sim as defaultSim} from './gfx.js';
import {wet, sites, withinSchool} from './town.js';
import {terrainY} from './terrain.js';
import {PI, TAU, clamp, groundHeight, pools, inPoly} from './layout.js';
import {isWaterAt, waterSurfaceY} from './fishingSpots.js';
import {fishingState as defaultFishingState, spendFishingCoins as defaultSpendFishingCoins} from './fishing.js';

const SAVE_KEY = 'df.life.v1';
const FISHING_SAVE_KEY = 'df.fishing.v1';
const MAX_LANTERNS = 16;
const MAX_FIREWORK_PARTICLES = 1800;
const MAX_FIREWORK_ROCKETS = 22;
const DEFAULT_BUFF_DURATION_MS = 15 * 60 * 1000; // 15 minutes real time
const LANTERN_BUNDLE_PRICE = 30;
const DELUXE_FIREWORKS_PRICE = 50;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// =========================================================================
// 1. 16 Authentic Yancheng / Dafeng Delicacies + Active Gameplay Buffs
// =========================================================================
export const DAFENG_FOODS = [
  {
    id: 'fish-noodle',
    name: '大丰鱼汤面',
    tag: '奶白鲜香 · 垂钓稀有率提升',
    price: 22,
    stall: '健康东路老面馆 · 人民南路早市',
    areaHint: '恒生农贸市场 / 人民南路',
    jump: {x: 2144.2, z: 541.2, yaw: -0.66, pitch: 0.04},
    desc: '野生鲫鱼与鳝骨小火慢熬数小时，汤色如乳、滴油不腻，浇在手擀碱水细面上，一口鲜掉眉毛，是大丰人清晨最踏实的仪式感。',
    buff: {
      id: 'fish_rare',
      label: '鲜香引鱼',
      summary: '垂钓稀有率 +18%',
      fishingRareBonus: 0.18,
      durationSec: 900
    },
    accent: '#c97a2b'
  },
  {
    id: 'egg-pancake',
    name: '盐城鸡蛋饼',
    tag: '酥脆葱香 · 极速漂移氮气加速',
    price: 15,
    stall: '幸福东口早餐摊 · 丰中南门外',
    areaHint: '随缘早餐店 / 丰中南门',
    jump: {x: 2301.8, z: 282.6, yaw: -0.38, pitch: 0.06},
    desc: '薄面皮在铁鏊上摊开，磕入土鸡蛋撒满嫩香葱与脆油条，刷一层甜面酱卷起，边走边咬热气腾腾，是上学路上最难忘的晨风味道。',
    buff: {
      id: 'drift_nitro',
      label: '满格氮气',
      summary: '漂移氮气加速 +15%',
      nitroBoostMult: 1.15,
      speedMult: 1.06,
      durationSec: 900
    },
    accent: '#d49422'
  },
  {
    id: 'haijun-chestnut',
    name: '海俊糖炒栗子',
    tag: '甜糯暖手 · 跑跳攀爬轻盈',
    price: 20,
    stall: '恒生菜场海俊板栗铺',
    areaHint: '健康东路 · 恒生菜场',
    jump: {x: 2120.7, z: 537.8, yaw: -1.19, pitch: 0.07},
    desc: '大铁锅里乌黑石英砂翻炒着油亮迁西栗子，远远就能闻见焦糖与板栗的甜香。牛皮纸袋揣进兜里暖手，剥开颗颗金黄粉糯。',
    buff: {
      id: 'light_step',
      label: '轻盈步履',
      summary: '跑跳攀爬轻盈 +14%',
      climbSpeedMult: 1.14,
      jumpBoostMult: 1.1,
      durationSec: 900
    },
    accent: '#9b5826'
  },
  {
    id: 'dafeng-crab',
    name: '大丰大闸蟹',
    tag: '黄满膏肥 · 垂钓宝箱率提升',
    price: 45,
    stall: '二卯酉河水产鲜市 · 日月湖蟹庄',
    areaHint: '恒生菜场水产区 / 日月湖',
    jump: {x: 26711.7, z: -2906.8, yaw: -0.4, pitch: 0.06},
    desc: '秋风起、蟹脚痒。大丰河海交汇水土养出的青背白肚大闸蟹，清蒸十五分钟揭盖满室膏香，蘸姜醋一口尝尽里下河丰饶。',
    buff: {
      id: 'chest_luck',
      label: '满膏寻宝',
      summary: '垂钓宝箱率 +22%',
      fishingChestBonus: 0.22,
      durationSec: 900
    },
    accent: '#c84b28'
  },
  {
    id: 'shrimp-paste-noodle',
    name: '大丰麻虾酱拌面',
    tag: '海味鲜醇 · 探索寻宝感应增强',
    price: 18,
    stall: '大华路老字号小馆',
    areaHint: '大华路商业街',
    jump: {x: 2740, z: 816, yaw: -1.5, pitch: 0.05},
    desc: '黄海滩涂鲜活细麻虾捣碎腌酿，起锅炝葱姜熬出绛红油润虾酱，拌入热腾腾的手工阳春面，海风咸鲜瞬间在舌尖化开。',
    buff: {
      id: 'explore_sense',
      label: '街巷感应',
      summary: '探索寻宝感应 +25%',
      exploreSenseMult: 1.25,
      durationSec: 900
    },
    accent: '#b64336'
  },
  {
    id: 'straw-oven-cake',
    name: '草炉烧饼',
    tag: '麦香四溢 · 全城漫步活力满满',
    price: 15,
    stall: '军政巷老灶饼铺 · 飞达东路',
    areaHint: '军政巷 / 城中市场北口',
    jump: {x: 2884.3, z: 568.8, yaw: -1.01, pitch: 0.08},
    desc: '传统泥灶烧松柴稻草，生面坯贴壁炙烤至焦黄鼓起，满面芝麻酥脆掉渣，里层麦香柔韧，萝卜丝或椒盐馅都让人欲罢不能。',
    buff: {
      id: 'stroll_vitality',
      label: '漫步活力',
      summary: '全城漫步移速 +12%',
      walkSpeedMult: 1.12,
      staminaRecoveryMult: 1.2,
      durationSec: 900
    },
    accent: '#b87a30'
  },
  {
    id: 'baiju-candy',
    name: '白驹酥糖',
    tag: '水浒古镇非遗 · 好运加成',
    price: 20,
    stall: '白驹水浒街老字号糖坊',
    areaHint: '中华水浒园 · 白驹古镇',
    jump: {x: -12429, z: 13233, yaw: 0.0, pitch: 0.08},
    desc: '白驹镇百年非遗茶食，炒熟黑芝麻与麦芽糖层层拉叠出千丝酥心，入口即化不粘牙，配一盏清茶最宜听一段施耐庵水浒旧事。',
    buff: {
      id: 'lucky_charm',
      label: '古镇鸿运',
      summary: '全玩法好运 +16%',
      luckBonus: 0.16,
      durationSec: 900
    },
    accent: '#8a6b48'
  },
  {
    id: 'dongsha-soup',
    name: '东沙紫菜虾皮汤',
    tag: '海风清鲜 · 垂钓专注度提升',
    price: 16,
    stall: '大丰港海鲜排档 · 金丰南大街',
    areaHint: '大丰港 / 恒生农贸市场',
    jump: {x: 33158, z: -4905, yaw: 0.0, pitch: 0.08},
    desc: '黄海头水条斑紫菜配晒干金钩虾皮，冲入滚汤滴两滴小磨香油，清澈见底却鲜味绵长，喝完通体舒畅，心静如水。',
    buff: {
      id: 'fishing_focus',
      label: '静水专注',
      summary: '垂钓绿条专注 +12%',
      fishingBarBonus: 0.12,
      durationSec: 900
    },
    accent: '#287a6b'
  },
  {
    id: 'braised-eel',
    name: '红烧野生河鳗',
    tag: '浓油赤酱 · 鱼王出没感应',
    price: 42,
    stall: '二卯酉河老菜馆 · 育红路',
    areaHint: '人民桥畔 / 育红东路',
    jump: {x: 2626.3, z: 858.0, yaw: -1.94, pitch: 0.02},
    desc: '里下河野生青背河鳗切段，配大蒜瓣与冰糖酱油小火收汁，皮糯肉腴胶质满满，是老城饭桌上最压轴的硬菜之一。',
    buff: {
      id: 'legend_sense',
      label: '鱼王感应',
      summary: '鱼王出没感应 +24%',
      fishingLegendBonus: 0.24,
      durationSec: 900
    },
    accent: '#8c3b1f'
  },
  {
    id: 'lotus-balls',
    name: '藕粉圆子',
    tag: '软糯清甜 · 心情愉悦',
    price: 16,
    stall: '名都步行街糖水铺 · 鸿基汇金',
    areaHint: '名都步行街 / 鸿基汇金',
    jump: {x: 2792, z: 724, yaw: -0.8, pitch: 0.08},
    desc: '纯手工滚制藕粉外皮晶莹微褐，包裹桂花猪油糖、核桃与青红丝，咬开软糯弹滑，满口桂香清甜，治愈一整天的疲惫。',
    buff: {
      id: 'joyful_mood',
      label: '桂香舒心',
      summary: '心情愉悦 · 拍照滤镜暖意加成',
      moodBonus: 0.2,
      durationSec: 900
    },
    accent: '#9c6278'
  },
  {
    id: 'eight-bowls',
    name: '盐城八大碗',
    tag: '老城宴席经典 · 全属性小幅加成',
    price: 45,
    stall: '大丰老街宴席酒楼 · 人民南路',
    areaHint: '人民南路 / 盐阜人民商场周边',
    jump: {x: 2602.5, z: 432.4, yaw: -0.75, pitch: 0.12},
    desc: '肉皮杂烩、糯米肉圆、萝卜烧淡菜、红烧肉等八道盐阜传统汤菜齐上桌，热气氤氲间满是逢年过节团圆待客的浓浓乡情。',
    buff: {
      id: 'all_round',
      label: '满席丰年',
      summary: '全属性均衡 +10%',
      fishingRareBonus: 0.1,
      fishingChestBonus: 0.1,
      walkSpeedMult: 1.08,
      luckBonus: 0.1,
      durationSec: 900
    },
    accent: '#a8442a'
  },
  {
    id: 'drunken-snail',
    name: '醉泥螺',
    tag: '黄海海鲜下饭 · 港湾好运',
    price: 26,
    stall: '大丰港海味手信铺 · 中交金街',
    areaHint: '大丰港 / 中交夜市',
    jump: {x: 2501.8, z: 955.3, yaw: -2.9, pitch: 0.04},
    desc: '精选黄海滩涂桃花汛肥美吐沙泥螺，以陈年黄酒、冰糖与花椒醉制，粒粒饱满脆嫩、酒香沁心，配白粥最见滨海风雅。',
    buff: {
      id: 'harbor_luck',
      label: '港湾顺风',
      summary: '港湾垂钓与寻宝好运 +18%',
      luckBonus: 0.18,
      fishingRareBonus: 0.12,
      durationSec: 900
    },
    accent: '#396a8c'
  },
  {
    id: 'night-snails',
    name: '夜市爆炒螺蛳',
    tag: '大华路烟火气 · 夜间漫游加成',
    price: 24,
    stall: '大华路夜市排档 · 中交金街',
    areaHint: '中交夜市 / 大华路',
    jump: {x: 2501.8, z: 955.3, yaw: -2.92, pitch: 0.04},
    desc: '剪尾鲜螺猛火宽油爆香紫苏、干椒与啤酒焖烧，端上桌滋滋作响。夏夜吹着河风嘬一口汤汁，就是大丰最鲜活的市井烟火。',
    buff: {
      id: 'night_roam',
      label: '夜游烟火',
      summary: '夜间漫游视野与活力 +16%',
      nightSpeedMult: 1.16,
      walkSpeedMult: 1.06,
      durationSec: 900
    },
    accent: '#c2522d'
  },
  {
    id: 'hengbei-pear',
    name: '恒北早酥梨',
    tag: '清甜多汁 · 体力恢复',
    price: 15,
    stall: '恒北村梨园鲜果摊 · 农贸市场',
    areaHint: '恒北村梨园风光 / 恒生菜场',
    jump: {x: 5037.5, z: 5928.5, yaw: 0.0, pitch: 0.08},
    desc: '大丰恒北村国家地理标志早酥梨，果皮薄如蝉翼、果肉雪白无渣，轻咬一声脆响，清冽蜜汁瞬间充盈唇齿，暑气全消。',
    buff: {
      id: 'fresh_recovery',
      label: '梨园清润',
      summary: '体力恢复 +25% · 步履轻快',
      staminaRecoveryMult: 1.25,
      walkSpeedMult: 1.05,
      durationSec: 900
    },
    accent: '#639138'
  },
  {
    id: 'crayfish',
    name: '十三香小龙虾',
    tag: '夏夜宵夜之王 · 社交魅力加成',
    price: 38,
    stall: '吾悦灯幕夜市 · 金丰鹿角巷',
    areaHint: '吾悦广场 / 金丰鹿角巷',
    jump: {x: 1931.9, z: -976.1, yaw: -0.11, pitch: 0.09},
    desc: '个头硕大的红壳清水虾配二十余味天然草本十三香卤料焖透，剥开紧实弹牙的虾尾蘸满浓汤，三五好友围坐最添热络欢笑。',
    buff: {
      id: 'social_charm',
      label: '宵夜欢聚',
      summary: '街坊社交好感与魅力 +20%',
      socialCharmBonus: 0.2,
      durationSec: 900
    },
    accent: '#c43627'
  },
  {
    id: 'brown-sugar-ciba',
    name: '红糖糍粑',
    tag: '外酥里糯 · 暖心治愈',
    price: 16,
    stall: '吾悦广场手推小吃车 · 鸿基汇金',
    areaHint: '吾悦广场 / 鸿基汇金广场',
    jump: {x: 1785.7, z: -939.8, yaw: -0.87, pitch: 0.12},
    desc: '手工捶打糯米条炸至外皮金黄微脆，淋上熬得浓稠发亮的古法红糖浆，再撒一把现炒黄豆粉，软糯香甜一口暖到心窝里。',
    buff: {
      id: 'warm_heal',
      label: '暖心治愈',
      summary: '暖心治愈 · 全城漫步舒心加成',
      moodBonus: 0.22,
      staminaRecoveryMult: 1.15,
      durationSec: 900
    },
    accent: '#a65d2a'
  }
];

const FOOD_BY_ID = Object.fromEntries(DAFENG_FOODS.map(f => [f.id, f]));

const WISH_PRESETS = [
  '愿大丰晚风常暖，所念皆如愿',
  '前程似锦，常回丰中走走',
  '二卯酉河灯火长明，岁岁平安',
  '愿身旁的人一直平安喜乐',
  '北纬33°的星空替我记住此刻'
];

// =========================================================================
// 2. Persistent State (localStorage['df.life.v1'])
// =========================================================================
function defaultLifeSave() {
  return {
    tasted: {},           // { [foodId]: { count, firstAt, lastAt } }
    activeBuff: null,     // { foodId, foodName, buffId, label, summary, startedAt, expiresAt, meta }
    skyLanternsSent: 0,
    riverLanternsSent: 0,
    fireworksTriggered: 0,
    recentWishes: []      // [{ kind: 'sky'|'river', text, ts }]
  };
}

function loadLifeSave() {
  const base = defaultLifeSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    const loadedBuff = d.activeBuff && typeof d.activeBuff === 'object' && Number.isFinite(d.activeBuff.expiresAt) && d.activeBuff.expiresAt > Date.now()
      ? d.activeBuff
      : null;
    return {
      tasted: d.tasted && typeof d.tasted === 'object' ? d.tasted : {},
      activeBuff: loadedBuff,
      skyLanternsSent: Number.isFinite(d.skyLanternsSent) ? Math.max(0, Math.floor(d.skyLanternsSent)) : 0,
      riverLanternsSent: Number.isFinite(d.riverLanternsSent) ? Math.max(0, Math.floor(d.riverLanternsSent)) : 0,
      fireworksTriggered: Number.isFinite(d.fireworksTriggered) ? Math.max(0, Math.floor(d.fireworksTriggered)) : 0,
      recentWishes: Array.isArray(d.recentWishes) ? d.recentWishes.slice(0, 12) : []
    };
  } catch {
    return base;
  }
}

let lifeSave = loadLifeSave();
function persistLife() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(lifeSave)); } catch {}
}

function getActiveBuff() {
  const b = lifeSave.activeBuff;
  if (!b) return null;
  if (Date.now() > (b.expiresAt || 0)) {
    lifeSave.activeBuff = null;
    persistLife();
    return null;
  }
  return b;
}

// Unified wallet helpers: read & atomically spend real 渔币 synced with fishing.js & localStorage['df.fishing.v1'].
function readPlayerCoins() {
  if (typeof deps.getCoins === 'function') {
    const c = Number(deps.getCoins());
    if (Number.isFinite(c)) return Math.max(0, Math.floor(c));
  }
  if (typeof deps.fishingState === 'function') {
    try {
      const fs = deps.fishingState();
      if (fs && Number.isFinite(fs.coins)) return Math.max(0, Math.floor(fs.coins));
    } catch {}
  }
  try {
    const fs = defaultFishingState();
    if (fs && Number.isFinite(fs.coins)) return Math.max(0, Math.floor(fs.coins));
  } catch {}
  try {
    const raw = localStorage.getItem(FISHING_SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && Number.isFinite(d.coins)) return Math.max(0, Math.floor(d.coins));
    }
  } catch {}
  return 0;
}

function spendPlayerCoins(amount, reason = '') {
  const cost = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  if (cost <= 0) return {ok: true, spent: 0, remaining: readPlayerCoins()};
  if (typeof deps.spendCoins === 'function') {
    try {
      const res = deps.spendCoins(cost, reason);
      const ok = typeof res === 'object' ? !!res.ok : !!res;
      return {ok, spent: ok ? cost : 0, remaining: readPlayerCoins()};
    } catch {
      return {ok: false, spent: 0, remaining: readPlayerCoins()};
    }
  }
  try {
    return defaultSpendFishingCoins(cost, reason);
  } catch {
    try {
      const raw = localStorage.getItem(FISHING_SAVE_KEY);
      const d = raw ? JSON.parse(raw) : {coins: 0};
      const cur = Number.isFinite(d.coins) ? Math.max(0, Math.floor(d.coins)) : 0;
      if (cur < cost) return {ok: false, spent: 0, remaining: cur};
      d.coins = cur - cost;
      localStorage.setItem(FISHING_SAVE_KEY, JSON.stringify(d));
      return {ok: true, spent: cost, remaining: d.coins};
    } catch {
      return {ok: false, spent: 0, remaining: 0};
    }
  }
}

// =========================================================================
// 3. Module Runtime State
// =========================================================================
let deps = {};
let initialized = false;
let stylesInjected = false;
let lifeRootGroup = null;
let targetScene = defaultScene;

// Modal state
let hubOpen = false;
let hubTab = 'food'; // 'food' | 'lanterns'
let modalOverlayEl = null;
let wishDraft = WISH_PRESETS[0];

// 3D Lanterns state (max 16 live lanterns)
const liveLanterns = [];
let sharedLanternGeos = null;

// 3D Fireworks Show state
const fireworksQueue = [];
const liveRockets = [];
let fwShowRemaining = 0;
let fwShowActive = false;
let fwPoints = null;
let fwPositions = null;
let fwColors = null;
let fwSizes = null;
let fwParticlePool = null; // struct-of-arrays for zero GC churn
let fwFlashLight = null;
let fwFlashEnergy = 0;
let fwSpriteTex = null;

// AudioContext (lazily created on user gesture)
let lifeAudioCtx = null;
let lifeNoiseBuf = null;

// =========================================================================
// 4. Procedural WebAudio Synthesizer (Lantern Chime + Realistic Fireworks)
// =========================================================================
function ensureLifeAudio() {
  if (typeof window === 'undefined' || document.hidden) return null;
  try {
    if (!lifeAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      lifeAudioCtx = new AC();
      // Pre-generate 2.2s white noise buffer for firework crackles & booms
      const len = Math.floor(lifeAudioCtx.sampleRate * 2.2);
      lifeNoiseBuf = lifeAudioCtx.createBuffer(1, len, lifeAudioCtx.sampleRate);
      const ch = lifeNoiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (lifeAudioCtx.state === 'suspended') {
      lifeAudioCtx.resume().catch(() => {});
    }
    return lifeAudioCtx;
  } catch {
    return null;
  }
}

function playSoftBell(kind = 'taste') {
  const ac = ensureLifeAudio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const notes =
      kind === 'sky' ? [523.25, 659.25, 783.99, 1046.5] :
      kind === 'river' ? [440, 554.37, 659.25, 880] :
      [587.33, 739.99, 880];
    notes.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = kind === 'river' ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(f, t + i * 0.075);
      g.gain.setValueAtTime(0.0001, t + i * 0.075);
      g.gain.exponentialRampToValueAtTime(0.055, t + i * 0.075 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.075 + 0.42);
      o.connect(g); g.connect(ac.destination);
      o.start(t + i * 0.075);
      o.stop(t + i * 0.075 + 0.45);
    });
  } catch {}
}

function playFireworkWhistle(panVal = 0) {
  const ac = ensureLifeAudio();
  if (!ac) return;
  try {
    const t = ac.currentTime;
    const dur = 0.55 + Math.random() * 0.35;
    const o = ac.createOscillator();
    const g = ac.createGain();
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1400, t);
    f.Q.value = 3.2;

    o.type = 'sine';
    const startF = 760 + Math.random() * 240;
    const peakF = 1850 + Math.random() * 680;
    o.frequency.setValueAtTime(startF, t);
    o.frequency.exponentialRampToValueAtTime(peakF, t + dur * 0.78);
    o.frequency.exponentialRampToValueAtTime(peakF * 0.72, t + dur);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.032, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = clamp(panVal, -0.85, 0.85);
      o.connect(f); f.connect(g); g.connect(pan); pan.connect(ac.destination);
    } else {
      o.connect(f); f.connect(g); g.connect(ac.destination);
    }
    o.start(t);
    o.stop(t + dur + 0.03);

    // Subtle propellant whoosh
    if (lifeNoiseBuf) {
      const src = ac.createBufferSource();
      src.buffer = lifeNoiseBuf;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(950, t);
      bp.frequency.exponentialRampToValueAtTime(2400, t + dur);
      bp.Q.value = 1.6;
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.0001, t);
      ng.gain.exponentialRampToValueAtTime(0.025, t + 0.05);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(ng);
      if (pan) ng.connect(pan); else ng.connect(ac.destination);
      src.start(t);
      src.stop(t + dur + 0.03);
    }
  } catch {}
}

function playFireworkBoom(intensity = 1, panVal = 0, withCrackle = true) {
  const ac = ensureLifeAudio();
  if (!ac || !lifeNoiseBuf) return;
  try {
    const t = ac.currentTime;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) {
      pan.pan.value = clamp(panVal, -0.85, 0.85);
      pan.connect(ac.destination);
    }
    const out = pan || ac.destination;

    // 1. Deep muffled sub-bass thump
    const sub = ac.createOscillator();
    const subG = ac.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118 + Math.random() * 24, t);
    sub.frequency.exponentialRampToValueAtTime(34, t + 0.42);
    subG.gain.setValueAtTime(0.0001, t);
    subG.gain.exponentialRampToValueAtTime(0.2 * intensity, t + 0.012);
    subG.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
    sub.connect(subG); subG.connect(out);
    sub.start(t); sub.stop(t + 0.6);

    // 2. Muffled airburst cannon rumble (lowpass filtered noise)
    const boomSrc = ac.createBufferSource();
    boomSrc.buffer = lifeNoiseBuf;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, t);
    lp.frequency.exponentialRampToValueAtTime(135, t + 0.85);
    const boomG = ac.createGain();
    boomG.gain.setValueAtTime(0.0001, t);
    boomG.gain.exponentialRampToValueAtTime(0.22 * intensity, t + 0.018);
    boomG.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
    boomSrc.connect(lp); lp.connect(boomG); boomG.connect(out);
    boomSrc.start(t, Math.random() * 0.4);
    boomSrc.stop(t + 0.95);

    // 3. Sparkling crackling cascade after burst
    if (withCrackle) {
      const cracks = 6 + Math.floor(Math.random() * 6);
      for (let i = 0; i < cracks; i++) {
        const delay = 0.14 + Math.random() * 0.72;
        const cSrc = ac.createBufferSource();
        cSrc.buffer = lifeNoiseBuf;
        const hp = ac.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 3200 + Math.random() * 3400;
        hp.Q.value = 2.4;
        const cg = ac.createGain();
        const cVol = (0.032 + Math.random() * 0.038) * intensity;
        cg.gain.setValueAtTime(0.0001, t + delay);
        cg.gain.exponentialRampToValueAtTime(cVol, t + delay + 0.004);
        cg.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.045 + Math.random() * 0.03);
        cSrc.connect(hp); hp.connect(cg); cg.connect(out);
        cSrc.start(t + delay, Math.random() * 1.2);
        cSrc.stop(t + delay + 0.09);
      }
    }
  } catch {}
}

// =========================================================================
// 5. 3D Scene Helpers, Glowing Textures & Shared Geometries
// =========================================================================
function getPlayerPose() {
  const p = deps.p || {x: 12.1, z: 16.7, h: 0, yaw: -0.158, pitch: 0.055};
  return {
    x: Number.isFinite(p.x) ? p.x : 0,
    z: Number.isFinite(p.z) ? p.z : 0,
    h: Number.isFinite(p.h) ? p.h : 0,
    yaw: Number.isFinite(p.yaw) ? p.yaw : 0,
    pitch: Number.isFinite(p.pitch) ? p.pitch : 0
  };
}

function makeRadialGlowTexture(innerHex, midHex, outerRgba = 'rgba(255,140,40,0)') {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0, innerHex);
  gr.addColorStop(0.32, midHex);
  gr.addColorStop(0.7, midHex.replace('1)', '0.28)').replace('0.9)', '0.28)'));
  gr.addColorStop(1, outerRgba);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSkyLanternPaperTexture(wishText = '') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#c85028');
  gr.addColorStop(0.38, '#f08a38');
  gr.addColorStop(0.74, '#ffcf74');
  gr.addColorStop(1, '#fff4cc');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);

  // Subtle paper ribs
  g.strokeStyle = 'rgba(130,42,16,0.22)';
  g.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const x = i * 64;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  for (let y = 32; y < 240; y += 44) {
    g.strokeStyle = 'rgba(160,65,24,0.12)';
    g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
  }

  // Subtle calligraphy wish motif on lantern face
  const cleanWish = String(wishText || '平安喜乐').trim().slice(0, 8);
  if (cleanWish) {
    g.fillStyle = 'rgba(116,32,12,0.72)';
    g.font = 'bold 20px "STKaiti", "KaiTi", "Songti SC", serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const chars = Array.from(cleanWish);
    const col1 = chars.slice(0, 4);
    const col2 = chars.slice(4, 8);
    col1.forEach((ch, idx) => g.fillText(ch, 128, 66 + idx * 28));
    if (col2.length) col2.forEach((ch, idx) => g.fillText(ch, 64, 66 + idx * 28));
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ensureSceneRoot() {
  if (lifeRootGroup) return;
  targetScene = deps.scene || defaultScene;
  if (!targetScene) return;
  lifeRootGroup = new T.Group();
  lifeRootGroup.name = 'dafengLifeRoot';
  targetScene.add(lifeRootGroup);

  // Shared lantern geometries
  sharedLanternGeos = {
    // Classic tapering sky lantern silhouette (wide rounded dome narrowing to open base)
    skyBody: new T.CylinderGeometry(0.46, 0.28, 0.96, 12, 4, true),
    skyCap: new T.SphereGeometry(0.46, 12, 8, 0, TAU, 0, PI * 0.48),
    skyRim: new T.TorusGeometry(0.28, 0.014, 6, 16),
    skyWire: new T.BoxGeometry(0.54, 0.012, 0.012),
    skyFlame: new T.SphereGeometry(0.085, 8, 6),
    // Lotus river lantern geometries
    lotusPad: new T.CylinderGeometry(0.34, 0.31, 0.045, 14),
    lotusPetal: new T.ConeGeometry(0.115, 0.34, 5),
    lotusCore: new T.CylinderGeometry(0.055, 0.065, 0.14, 8),
    lotusFlame: new T.ConeGeometry(0.045, 0.12, 7),
    rippleRing: new T.RingGeometry(0.32, 0.42, 24)
  };
  sharedLanternGeos.rippleRing.rotateX(-PI * 0.5);

  // Shared sprite glow texture for lanterns & fireworks
  fwSpriteTex = makeRadialGlowTexture('rgba(255,255,255,1)', 'rgba(255,220,150,0.9)', 'rgba(255,120,40,0)');

  // Pre-allocated 3D Fireworks Particle System (Points + Additive Blending)
  fwPositions = new Float32Array(MAX_FIREWORK_PARTICLES * 3);
  fwColors = new Float32Array(MAX_FIREWORK_PARTICLES * 3);
  fwSizes = new Float32Array(MAX_FIREWORK_PARTICLES);
  fwParticlePool = {
    alive: new Uint8Array(MAX_FIREWORK_PARTICLES),
    x: new Float32Array(MAX_FIREWORK_PARTICLES),
    y: new Float32Array(MAX_FIREWORK_PARTICLES),
    z: new Float32Array(MAX_FIREWORK_PARTICLES),
    vx: new Float32Array(MAX_FIREWORK_PARTICLES),
    vy: new Float32Array(MAX_FIREWORK_PARTICLES),
    vz: new Float32Array(MAX_FIREWORK_PARTICLES),
    r: new Float32Array(MAX_FIREWORK_PARTICLES),
    g: new Float32Array(MAX_FIREWORK_PARTICLES),
    b: new Float32Array(MAX_FIREWORK_PARTICLES),
    age: new Float32Array(MAX_FIREWORK_PARTICLES),
    life: new Float32Array(MAX_FIREWORK_PARTICLES),
    drag: new Float32Array(MAX_FIREWORK_PARTICLES),
    grav: new Float32Array(MAX_FIREWORK_PARTICLES),
    twinkle: new Float32Array(MAX_FIREWORK_PARTICLES),
    cursor: 0,
    activeCount: 0
  };
  // Park all inactive particles far beneath the world
  for (let i = 0; i < MAX_FIREWORK_PARTICLES; i++) {
    fwPositions[i * 3 + 1] = -9999;
  }

  const fwGeo = new T.BufferGeometry();
  fwGeo.setAttribute('position', new T.BufferAttribute(fwPositions, 3));
  fwGeo.setAttribute('color', new T.BufferAttribute(fwColors, 3));
  const fwMat = new T.PointsMaterial({
    size: 1.55,
    map: fwSpriteTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.96,
    blending: T.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  fwPoints = new T.Points(fwGeo, fwMat);
  fwPoints.name = 'dafengFireworksPoints';
  fwPoints.frustumCulled = false;
  fwPoints.visible = false;
  lifeRootGroup.add(fwPoints);

  // Dynamic sky flash point light during firework bursts
  fwFlashLight = new T.PointLight(0xffcf88, 0, 160, 1.4);
  fwFlashLight.visible = false;
  lifeRootGroup.add(fwFlashLight);
}

// =========================================================================
// 6. 3D Glowing Wish Sky Lanterns (孔明灯) & Lotus River Lanterns (许愿河灯)
// =========================================================================
function findNearestWaterPoint(px, pz, yaw) {
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  // First check forward cone (2m to 48m ahead)
  for (let dist = 2.5; dist <= 48; dist += 2.2) {
    for (const angOff of [0, -0.28, 0.28, -0.62, 0.62]) {
      const a = yaw + angOff;
      const wx = px + Math.sin(a) * dist;
      const wz = pz - Math.cos(a) * dist;
      if (isWaterAt(wx, wz, 0) || wet(wx, wz, 0)) {
        return {found: true, x: wx, z: wz, waterY: waterSurfaceY(wx, wz)};
      }
    }
  }
  // Spiral search within 85m radius for nearest river/canal/lake
  for (let r = 6; r <= 86; r += 6) {
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * TAU;
      const wx = px + Math.cos(a) * r;
      const wz = pz + Math.sin(a) * r;
      if (isWaterAt(wx, wz, 0) || wet(wx, wz, 0)) {
        return {found: true, x: wx, z: wz, waterY: waterSurfaceY(wx, wz)};
      }
    }
  }
  // Campus pool fallback check
  if (withinSchool(px, pz)) {
    for (const poly of pools) {
      if (inPoly(px + fx * 6, pz + fz * 6, poly)) {
        return {found: true, x: px + fx * 6, z: pz + fz * 6, waterY: 0.087};
      }
    }
  }
  // Inland fallback: gently hover 4.5m ahead of player
  return {
    found: false,
    x: px + fx * 4.5,
    z: pz + fz * 4.5,
    waterY: Math.max(0, groundHeight(px + fx * 4.5, pz + fz * 4.5, 0)) + 0.55
  };
}

function disposeLanternItem(item) {
  if (!item) return;
  if (item.group && lifeRootGroup) lifeRootGroup.remove(item.group);
  for (const m of item.materials || []) {
    if (m.map && m.map !== fwSpriteTex) m.map.dispose?.();
    m.dispose?.();
  }
}

function enforceLanternCap() {
  while (liveLanterns.length >= MAX_LANTERNS) {
    const oldest = liveLanterns.shift();
    disposeLanternItem(oldest);
  }
}

export function launchLanternBundle(wishText = '', count = 5) {
  const coins = readPlayerCoins();
  if (coins < LANTERN_BUNDLE_PRICE) {
    deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（需要 ${LANTERN_BUNDLE_PRICE} 渔币，当前 ${coins} 渔币）`, 3000);
    return {ok: false, reason: 'insufficient_coins', cost: LANTERN_BUNDLE_PRICE, coins};
  }
  const spend = spendPlayerCoins(LANTERN_BUNDLE_PRICE, 'lantern_bundle');
  if (!spend.ok) {
    deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（需要 ${LANTERN_BUNDLE_PRICE} 渔币，当前 ${spend.remaining} 渔币）`, 3000);
    return {ok: false, reason: 'insufficient_coins', cost: LANTERN_BUNDLE_PRICE, coins: spend.remaining};
  }
  const n = clamp(Math.round(count) || 5, 2, 8);
  const cleanWish = String(wishText || wishDraft || WISH_PRESETS[0]).trim().slice(0, 32) || WISH_PRESETS[0];
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      launchSkyLantern(cleanWish, {silent: true});
    }, i * 160);
  }
  playSoftBell('sky');
  deps.toast?.(`消耗 ${LANTERN_BUNDLE_PRICE} 渔币 · 剩余 ${spend.remaining} 渔币 · 五连祈福孔明灯阵已升空！`, 3200);
  if (hubOpen) renderHub();
  return {ok: true, cost: LANTERN_BUNDLE_PRICE, remaining: spend.remaining, count: n};
}

export function launchSkyLantern(wishText = '', opts = {}) {
  ensureSceneRoot();
  if (!lifeRootGroup || !sharedLanternGeos) return null;
  enforceLanternCap();

  const pose = getPlayerPose();
  const cleanWish = String(wishText || wishDraft || WISH_PRESETS[0]).trim().slice(0, 32) || WISH_PRESETS[0];
  const fx = Math.sin(pose.yaw), fz = -Math.cos(pose.yaw);
  const rx = Math.cos(pose.yaw), rz = Math.sin(pose.yaw);
  const jitterSide = (Math.random() - 0.5) * 1.4;
  const startX = pose.x + fx * 3.4 + rx * jitterSide;
  const startZ = pose.z + fz * 3.4 + rz * jitterSide;
  const startY = terrainY(startX, startZ) + Math.max(pose.h, 0) + 1.55;

  const group = new T.Group();
  group.position.set(startX, startY, startZ);

  const paperTex = makeSkyLanternPaperTexture(cleanWish);
  const paperMat = new T.MeshStandardMaterial({
    map: paperTex,
    color: 0xffd28c,
    emissive: 0xff8c28,
    emissiveIntensity: 1.45,
    roughness: 0.72,
    metalness: 0.0,
    transparent: true,
    opacity: 0.94,
    side: T.DoubleSide
  });
  const capMat = new T.MeshStandardMaterial({
    color: 0xd65d28,
    emissive: 0xff6e20,
    emissiveIntensity: 1.1,
    roughness: 0.78,
    transparent: true,
    opacity: 0.94,
    side: T.DoubleSide
  });
  const rimMat = new T.MeshBasicMaterial({color: 0x5c361a, transparent: true, opacity: 0.9});
  const flameMat = new T.MeshBasicMaterial({color: 0xfff8cf, transparent: true, opacity: 0.98});
  const haloMat = new T.SpriteMaterial({
    map: fwSpriteTex,
    color: 0xffa642,
    transparent: true,
    opacity: 0.65,
    blending: T.AdditiveBlending,
    depthWrite: false
  });

  const body = new T.Mesh(sharedLanternGeos.skyBody, paperMat);
  body.position.y = 0.48;
  const cap = new T.Mesh(sharedLanternGeos.skyCap, capMat);
  cap.position.y = 0.94;
  cap.scale.set(1, 0.52, 1);
  const rim = new T.Mesh(sharedLanternGeos.skyRim, rimMat);
  rim.rotation.x = PI * 0.5;
  const w1 = new T.Mesh(sharedLanternGeos.skyWire, rimMat);
  const w2 = new T.Mesh(sharedLanternGeos.skyWire, rimMat);
  w2.rotation.y = PI * 0.5;
  const flame = new T.Mesh(sharedLanternGeos.skyFlame, flameMat);
  flame.position.y = 0.14;
  flame.scale.set(0.85, 1.4, 0.85);
  const halo = new T.Sprite(haloMat);
  halo.position.y = 0.42;
  halo.scale.set(2.35, 2.35, 1);

  group.add(body, cap, rim, w1, w2, flame, halo);
  lifeRootGroup.add(group);

  const windAngle = pose.yaw + (Math.random() - 0.5) * 0.9;
  const lantern = {
    kind: 'sky',
    wish: cleanWish,
    group,
    flame,
    halo,
    materials: [paperMat, capMat, rimMat, flameMat, haloMat],
    baseX: startX,
    baseY: startY,
    baseZ: startZ,
    riseSpeed: 2.35 + Math.random() * 0.85,
    maxRise: 105 + Math.random() * 12,
    driftX: Math.sin(windAngle) * (0.9 + Math.random() * 0.65),
    driftZ: -Math.cos(windAngle) * (0.9 + Math.random() * 0.65),
    age: 0,
    life: 44 + Math.random() * 10,
    phase: Math.random() * TAU
  };
  liveLanterns.push(lantern);

  lifeSave.skyLanternsSent++;
  lifeSave.recentWishes.unshift({kind: 'sky', text: cleanWish, ts: Date.now()});
  lifeSave.recentWishes = lifeSave.recentWishes.slice(0, 12);
  persistLife();

  if (!opts?.silent) {
    playSoftBell('sky');
    deps.toast?.(`孔明灯已放飞：「${cleanWish}」`, 2400);
  }
  deps.dirty?.();
  if (hubOpen && hubTab === 'lanterns') renderHub();
  return lantern;
}

export function launchRiverLantern(wishText = '') {
  ensureSceneRoot();
  if (!lifeRootGroup || !sharedLanternGeos) return null;
  enforceLanternCap();

  const pose = getPlayerPose();
  const cleanWish = String(wishText || wishDraft || WISH_PRESETS[2]).trim().slice(0, 32) || WISH_PRESETS[2];
  const waterTarget = findNearestWaterPoint(pose.x, pose.z, pose.yaw);
  const startX = waterTarget.x + (Math.random() - 0.5) * 0.9;
  const startZ = waterTarget.z + (Math.random() - 0.5) * 0.9;
  const baseY = terrainY(startX, startZ) + waterTarget.waterY + (waterTarget.found ? 0.05 : 0.12);

  const group = new T.Group();
  group.position.set(startX, baseY, startZ);

  const padMat = new T.MeshStandardMaterial({
    color: 0x3b7a4a,
    roughness: 0.72,
    transparent: true,
    opacity: 0.96
  });
  const outerPetalMat = new T.MeshStandardMaterial({
    color: 0xffb3c6,
    emissive: 0xff6d91,
    emissiveIntensity: 0.85,
    roughness: 0.52,
    transparent: true,
    opacity: 0.94,
    side: T.DoubleSide
  });
  const innerPetalMat = new T.MeshStandardMaterial({
    color: 0xffe4ec,
    emissive: 0xff9f68,
    emissiveIntensity: 1.05,
    roughness: 0.45,
    transparent: true,
    opacity: 0.95,
    side: T.DoubleSide
  });
  const coreMat = new T.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffc45e,
    emissiveIntensity: 1.2,
    transparent: true,
    opacity: 0.96
  });
  const flameMat = new T.MeshBasicMaterial({color: 0xfff8cc, transparent: true, opacity: 0.98});
  const haloMat = new T.SpriteMaterial({
    map: fwSpriteTex,
    color: 0xffb56b,
    transparent: true,
    opacity: 0.62,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const rippleMat = new T.MeshBasicMaterial({
    color: 0xffe4b8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: T.DoubleSide
  });

  const pad = new T.Mesh(sharedLanternGeos.lotusPad, padMat);
  group.add(pad);

  // Outer 8 lotus petals
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const pMesh = new T.Mesh(sharedLanternGeos.lotusPetal, outerPetalMat);
    pMesh.position.set(Math.cos(a) * 0.18, 0.11, Math.sin(a) * 0.18);
    pMesh.rotation.order = 'YXZ';
    pMesh.rotation.y = -a + PI * 0.5;
    pMesh.rotation.x = 0.72;
    pMesh.scale.set(1.05, 0.92, 0.45);
    group.add(pMesh);
  }
  // Inner 6 lotus petals
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.25;
    const pMesh = new T.Mesh(sharedLanternGeos.lotusPetal, innerPetalMat);
    pMesh.position.set(Math.cos(a) * 0.11, 0.14, Math.sin(a) * 0.11);
    pMesh.rotation.order = 'YXZ';
    pMesh.rotation.y = -a + PI * 0.5;
    pMesh.rotation.x = 0.44;
    pMesh.scale.set(0.82, 0.78, 0.42);
    group.add(pMesh);
  }

  const core = new T.Mesh(sharedLanternGeos.lotusCore, coreMat);
  core.position.y = 0.09;
  const flame = new T.Mesh(sharedLanternGeos.lotusFlame, flameMat);
  flame.position.y = 0.22;
  const halo = new T.Sprite(haloMat);
  halo.position.y = 0.24;
  halo.scale.set(1.55, 1.55, 1);
  const ripple = new T.Mesh(sharedLanternGeos.rippleRing, rippleMat);
  ripple.position.y = 0.025;

  group.add(core, flame, halo, ripple);
  lifeRootGroup.add(group);

  const driftAngle = pose.yaw + (Math.random() - 0.5) * 0.7;
  const lantern = {
    kind: 'river',
    wish: cleanWish,
    onWater: waterTarget.found,
    group,
    flame,
    halo,
    ripple,
    rippleMat,
    materials: [padMat, outerPetalMat, innerPetalMat, coreMat, flameMat, haloMat, rippleMat],
    baseX: startX,
    baseY,
    baseZ: startZ,
    waterYOffset: waterTarget.waterY + (waterTarget.found ? 0.05 : 0.12),
    driftX: Math.sin(driftAngle) * (waterTarget.found ? 0.52 : 0.26),
    driftZ: -Math.cos(driftAngle) * (waterTarget.found ? 0.52 : 0.26),
    age: 0,
    life: 52 + Math.random() * 10,
    phase: Math.random() * TAU
  };
  liveLanterns.push(lantern);

  lifeSave.riverLanternsSent++;
  lifeSave.recentWishes.unshift({kind: 'river', text: cleanWish, ts: Date.now()});
  lifeSave.recentWishes = lifeSave.recentWishes.slice(0, 12);
  persistLife();

  playSoftBell('river');
  deps.toast?.(
    waterTarget.found
      ? `许愿莲花河灯已入水漂流：「${cleanWish}」`
      : `附近暂无河道，河灯已在身前暖光悬停：「${cleanWish}」`,
    2600
  );
  deps.dirty?.();
  if (hubOpen && hubTab === 'lanterns') renderHub();
  return lantern;
}

function updateLanterns(dt, simObj) {
  if (liveLanterns.length === 0) return;
  const isNight = !!(simObj?.night || simObj?.phase === 2);
  const isDusk = !!(simObj?.sunset || simObj?.phase === 1);
  const glowBoost = isNight ? 1.35 : isDusk ? 1.15 : 0.92;

  for (let i = liveLanterns.length - 1; i >= 0; i--) {
    const l = liveLanterns[i];
    l.age += dt;
    const t = l.age;

    if (l.age >= l.life || (l.kind === 'sky' && (l.group.position.y - l.baseY) > l.maxRise)) {
      disposeLanternItem(l);
      liveLanterns.splice(i, 1);
      continue;
    }

    const fadeStart = l.life - 4.5;
    const fade = l.age > fadeStart ? clamp(1 - (l.age - fadeStart) / 4.5, 0, 1) : clamp(l.age / 0.6, 0, 1);
    const flicker = 0.88 + Math.sin(t * 14.5 + l.phase) * 0.08 + Math.sin(t * 23.1 + l.phase * 1.7) * 0.04;

    if (l.kind === 'sky') {
      const swayX = Math.sin(t * 1.15 + l.phase) * 0.85;
      const swayZ = Math.cos(t * 0.92 + l.phase * 1.3) * 0.85;
      const nx = l.baseX + l.driftX * t + swayX;
      const nz = l.baseZ + l.driftZ * t + swayZ;
      const ny = l.baseY + l.riseSpeed * t + Math.sin(t * 1.8 + l.phase) * 0.25;
      l.group.position.set(nx, ny, nz);
      l.group.rotation.z = Math.sin(t * 1.3 + l.phase) * 0.095;
      l.group.rotation.x = Math.cos(t * 1.05 + l.phase) * 0.075;
      l.group.rotation.y += dt * 0.18;
      if (l.halo) {
        const hs = (2.15 + flicker * 0.35) * glowBoost;
        l.halo.scale.set(hs, hs, 1);
      }
    } else {
      const stepX = l.driftX * dt;
      const stepZ = l.driftZ * dt;
      const candX = l.group.position.x + stepX;
      const candZ = l.group.position.z + stepZ;
      // Keep river lanterns within water when launched on water
      if (l.onWater && (isWaterAt(candX, candZ, 0) || wet(candX, candZ, 0))) {
        l.group.position.x = candX;
        l.group.position.z = candZ;
      } else if (l.onWater) {
        // Gently deflect along the current if approaching shore
        l.driftX = -l.driftX * 0.65 + (Math.random() - 0.5) * 0.2;
        l.driftZ = -l.driftZ * 0.65 + (Math.random() - 0.5) * 0.2;
      } else {
        l.group.position.x = l.baseX + Math.sin(t * 0.7 + l.phase) * 0.6;
        l.group.position.z = l.baseZ + Math.cos(t * 0.6 + l.phase) * 0.6;
      }
      const bob = Math.sin(t * 2.3 + l.phase) * (l.onWater ? 0.035 : 0.09);
      const gy = terrainY(l.group.position.x, l.group.position.z) + l.waterYOffset;
      l.group.position.y = gy + bob;
      l.group.rotation.y += dt * 0.24;
      l.group.rotation.z = Math.sin(t * 1.9 + l.phase) * 0.06;

      if (l.ripple && l.rippleMat) {
        const cyc = (t * 0.62 + l.phase) % 1;
        const sc = 0.85 + cyc * 2.4;
        l.ripple.scale.set(sc, sc, 1);
        l.rippleMat.opacity = (1 - cyc) * 0.42 * fade;
      }
      if (l.halo) {
        const hs = (1.42 + flicker * 0.24) * glowBoost;
        l.halo.scale.set(hs, hs, 1);
      }
    }

    if (l.flame) {
      l.flame.scale.set(0.85 * flicker, (1.28 + (flicker - 0.88) * 1.4), 0.85 * flicker);
    }
    for (const m of l.materials) {
      if (m === l.rippleMat) continue;
      if (m.isSpriteMaterial) {
        m.opacity = clamp(0.62 * glowBoost * flicker * fade, 0, 0.92);
      } else {
        m.opacity = clamp(0.95 * fade, 0, 0.98);
      }
    }
  }
}

// =========================================================================
// 7. 3D Spectacular Dafeng Fireworks Show (「璀璨星空烟花秀」)
// =========================================================================
const FIREWORK_PALETTES = [
  {name: 'coral-gold',    core: [1.0, 0.92, 0.62], mid: [1.0, 0.48, 0.32], tip: [1.0, 0.78, 0.28], style: 'peony'},
  {name: 'sky-cyan',      core: [0.92, 0.98, 1.0], mid: [0.22, 0.78, 1.0], tip: [0.55, 0.95, 1.0], style: 'ring'},
  {name: 'sakura-pink',   core: [1.0, 0.94, 0.96], mid: [1.0, 0.46, 0.68], tip: [1.0, 0.76, 0.88], style: 'chrysanthemum'},
  {name: 'emerald-pearl', core: [0.92, 1.0, 0.94], mid: [0.22, 0.92, 0.64], tip: [0.76, 1.0, 0.82], style: 'double'},
  {name: 'silver-willow', core: [1.0, 0.97, 0.88], mid: [0.92, 0.88, 0.72], tip: [0.85, 0.92, 1.0], style: 'willow'}
];

function spawnFwParticle(x, y, z, vx, vy, vz, r, g, b, life, drag = 0.96, grav = 4.2, twinkle = 0) {
  if (!fwParticlePool) return;
  const pool = fwParticlePool;
  let idx = -1;
  for (let n = 0; n < MAX_FIREWORK_PARTICLES; n++) {
    const k = (pool.cursor + n) % MAX_FIREWORK_PARTICLES;
    if (!pool.alive[k]) {
      idx = k;
      pool.cursor = (k + 1) % MAX_FIREWORK_PARTICLES;
      break;
    }
  }
  if (idx < 0) {
    idx = pool.cursor;
    pool.cursor = (idx + 1) % MAX_FIREWORK_PARTICLES;
  } else {
    pool.activeCount++;
  }
  pool.alive[idx] = 1;
  pool.x[idx] = x; pool.y[idx] = y; pool.z[idx] = z;
  pool.vx[idx] = vx; pool.vy[idx] = vy; pool.vz[idx] = vz;
  pool.r[idx] = r; pool.g[idx] = g; pool.b[idx] = b;
  pool.age[idx] = 0;
  pool.life[idx] = life;
  pool.drag[idx] = drag;
  pool.grav[idx] = grav;
  pool.twinkle[idx] = twinkle;
}

function burstFireworkRocket(rocket) {
  const {x, y, z, palette, scale, pan} = rocket;
  const count = Math.round((palette.style === 'willow' ? 120 : 140) * scale);

  // Bright flash light at burst apex
  if (fwFlashLight) {
    fwFlashLight.position.set(x, y, z);
    fwFlashLight.color.setRGB(palette.mid[0], palette.mid[1], palette.mid[2]);
    fwFlashLight.visible = true;
    fwFlashEnergy = Math.max(fwFlashEnergy, 1.0);
  }

  // Layer 1: Inner luminous core sparks
  const coreCount = Math.round(count * 0.28);
  for (let i = 0; i < coreCount; i++) {
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * TAU;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const spd = (5 + Math.random() * 7.5) * scale;
    spawnFwParticle(
      x, y, z,
      s * Math.cos(phi) * spd, u * spd + 1.2, s * Math.sin(phi) * spd,
      palette.core[0], palette.core[1], palette.core[2],
      1.1 + Math.random() * 0.7, 0.94, 4.8, 0.4
    );
  }

  // Layer 2: Primary spherical / double-shell / ring / willow burst
  const mainCount = count - coreCount;
  const ringTilt = (Math.random() - 0.5) * 0.7;
  const cosTilt = Math.cos(ringTilt), sinTilt = Math.sin(ringTilt);

  for (let i = 0; i < mainCount; i++) {
    let dx, dy, dz;
    if (palette.style === 'ring' && i < mainCount * 0.55) {
      const phi = (i / (mainCount * 0.55)) * TAU + (Math.random() - 0.5) * 0.08;
      const rx = Math.cos(phi);
      const rz = Math.sin(phi);
      dx = rx;
      dy = rz * sinTilt;
      dz = rz * cosTilt;
    } else {
      // Fibonacci-jittered sphere for lush even firework shell
      const u = ((i + Math.random()) / mainCount) * 2 - 1;
      const phi = i * 2.399963 + Math.random() * 0.35;
      const s = Math.sqrt(Math.max(0, 1 - u * u));
      dx = s * Math.cos(phi);
      dy = u;
      dz = s * Math.sin(phi);
    }

    const isOuterShell = palette.style === 'double' && (i % 2 === 0);
    const spd = (isOuterShell ? (17 + Math.random() * 4.5) : (11.5 + Math.random() * 6.5)) * scale;
    const col = (i % 3 === 0) ? palette.tip : palette.mid;
    const isWillow = palette.style === 'willow';
    const life = isWillow ? (2.5 + Math.random() * 1.1) : (1.55 + Math.random() * 0.95);
    const drag = isWillow ? 0.925 : 0.955;
    const grav = isWillow ? 6.8 : 4.5;
    const twinkle = (palette.style === 'chrysanthemum' || isWillow || i % 4 === 0) ? 1.0 : 0.25;

    spawnFwParticle(
      x, y, z,
      dx * spd, dy * spd + (isWillow ? 2.5 : 1.0), dz * spd,
      col[0], col[1], col[2],
      life, drag, grav, twinkle
    );
  }

  playFireworkBoom(clamp(scale, 0.75, 1.35), pan, true);
}

export function triggerFireworksShow(opts = {}) {
  ensureSceneRoot();
  if (!lifeRootGroup) return false;

  const {switchToNight = false, deluxe = false} = opts || {};
  const duration = Number.isFinite(opts?.duration) ? opts.duration : (deluxe ? 28 : 18);

  let spendRes = null;
  if (deluxe) {
    const coins = readPlayerCoins();
    if (coins < DELUXE_FIREWORKS_PRICE) {
      deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（豪华烟花盛典需 ${DELUXE_FIREWORKS_PRICE} 渔币，当前 ${coins} 渔币）`, 3000);
      return false;
    }
    spendRes = spendPlayerCoins(DELUXE_FIREWORKS_PRICE, 'deluxe_fireworks');
    if (!spendRes.ok) {
      deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（需要 ${DELUXE_FIREWORKS_PRICE} 渔币，当前 ${spendRes.remaining} 渔币）`, 3000);
      return false;
    }
  }

  if (switchToNight) {
    try {
      if (typeof deps.applyTimePreset === 'function') deps.applyTimePreset(3);
      else if (typeof deps.setPhase === 'function') deps.setPhase(2);
      else if (typeof deps.setNight === 'function') deps.setNight();
    } catch {}
  }

  const pose = getPlayerPose();
  const fx = Math.sin(pose.yaw), fz = -Math.cos(pose.yaw);
  const rx = Math.cos(pose.yaw), rz = Math.sin(pose.yaw);

  // Standard 18s (13 rockets, 3-rocket finale) or Deluxe 28s (22 rockets, 5-rocket golden finale)
  const rocketCount = deluxe ? 22 : 13;
  const finaleCount = deluxe ? 5 : 3;
  const baseDist = 62;
  const startTime = 0.05;

  for (let i = 0; i < rocketCount; i++) {
    const isFinale = i >= rocketCount - finaleCount;
    const delay = isFinale
      ? (duration - 3.8 + (i - (rocketCount - finaleCount)) * 0.2)
      : (startTime + (i / (rocketCount - finaleCount)) * (duration - 5.4) + (Math.random() - 0.5) * 0.35);

    const spreadSide = isFinale
      ? ((i - (rocketCount - Math.ceil(finaleCount / 2))) * 18)
      : ((Math.random() - 0.5) * (deluxe ? 72 : 58));
    const distFwd = baseDist + (Math.random() - 0.5) * 26;
    const launchX = pose.x + fx * distFwd + rx * spreadSide;
    const launchZ = pose.z + fz * distFwd + rz * spreadSide;
    const groundY = terrainY(launchX, launchZ) + Math.max(0, groundHeight(launchX, launchZ, 0));
    const apexH = isFinale ? (58 + Math.random() * 14) : (42 + Math.random() * 20);
    const palette = FIREWORK_PALETTES[i % FIREWORK_PALETTES.length];

    fireworksQueue.push({
      delay: Math.max(0.02, delay),
      x: launchX,
      y: groundY + 1.5,
      z: launchZ,
      targetY: groundY + apexH,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 34 + Math.random() * 9,
      vz: (Math.random() - 0.5) * 3.5,
      palette,
      scale: isFinale ? (deluxe ? 1.38 : 1.25) : (0.88 + Math.random() * (deluxe ? 0.36 : 0.28)),
      pan: clamp(spreadSide / 36, -0.8, 0.8),
      trailAcc: 0
    });
  }

  fwShowRemaining = Math.max(fwShowRemaining, duration + 2.5);
  fwShowActive = true;
  if (fwPoints) fwPoints.visible = true;

  lifeSave.fireworksTriggered++;
  persistLife();

  const fwMsg = deluxe && spendRes
    ? `消耗 ${DELUXE_FIREWORKS_PRICE} 渔币 · 剩余 ${spendRes.remaining} 渔币 · 28 秒豪华星空烟花盛典绽放！按 P 拍合影`
    : switchToNight
      ? '已切换星夜 · 「大丰璀璨星空烟花秀」正式绽放！按 P 可拍烟花合影'
      : '「大丰璀璨星空烟花秀」正式绽放！抬头仰望夜空，按 P 可拍合影';
  deps.toast?.(fwMsg, 3600);
  deps.dirty?.();
  if (hubOpen && hubTab === 'lanterns') renderHub();
  return true;
}

function updateFireworks(dt) {
  if (!fwShowActive && fireworksQueue.length === 0 && liveRockets.length === 0 && (!fwParticlePool || fwParticlePool.activeCount === 0)) {
    return;
  }

  if (fwShowRemaining > 0) {
    fwShowRemaining = Math.max(0, fwShowRemaining - dt);
  }

  // Advance launch queue
  for (let i = fireworksQueue.length - 1; i >= 0; i--) {
    const q = fireworksQueue[i];
    q.delay -= dt;
    if (q.delay <= 0) {
      fireworksQueue.splice(i, 1);
      if (liveRockets.length < MAX_FIREWORK_ROCKETS) {
        liveRockets.push(q);
        playFireworkWhistle(q.pan);
      }
    }
  }

  // Advance flying rockets + spawn golden sparkling tails
  for (let i = liveRockets.length - 1; i >= 0; i--) {
    const r = liveRockets[i];
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.z += r.vz * dt;
    r.vy -= 9.2 * dt;

    r.trailAcc += dt;
    while (r.trailAcc >= 0.016) {
      r.trailAcc -= 0.016;
      spawnFwParticle(
        r.x + (Math.random() - 0.5) * 0.35,
        r.y,
        r.z + (Math.random() - 0.5) * 0.35,
        (Math.random() - 0.5) * 2.0,
        -2.5 - Math.random() * 2.5,
        (Math.random() - 0.5) * 2.0,
        1.0, 0.84 + Math.random() * 0.14, 0.42,
        0.42 + Math.random() * 0.25, 0.92, 3.2, 0.3
      );
    }

    if (r.y >= r.targetY || r.vy <= 4.5) {
      burstFireworkRocket(r);
      liveRockets.splice(i, 1);
    }
  }

  // Advance burst particles
  const pool = fwParticlePool;
  if (pool && fwPoints) {
    let aliveNow = 0;
    const dragPow = Math.pow(0.96, dt * 60);
    for (let i = 0; i < MAX_FIREWORK_PARTICLES; i++) {
      if (!pool.alive[i]) continue;
      pool.age[i] += dt;
      if (pool.age[i] >= pool.life[i]) {
        pool.alive[i] = 0;
        fwPositions[i * 3 + 1] = -9999;
        fwColors[i * 3] = 0;
        fwColors[i * 3 + 1] = 0;
        fwColors[i * 3 + 2] = 0;
        continue;
      }
      aliveNow++;
      const dFactor = pool.drag[i] === 0.96 ? dragPow : Math.pow(pool.drag[i], dt * 60);
      pool.vx[i] *= dFactor;
      pool.vy[i] = pool.vy[i] * dFactor - pool.grav[i] * dt;
      pool.vz[i] *= dFactor;
      pool.x[i] += pool.vx[i] * dt;
      pool.y[i] += pool.vy[i] * dt;
      pool.z[i] += pool.vz[i] * dt;

      const u = pool.age[i] / pool.life[i];
      let alpha = 1 - u * u;
      if (pool.twinkle[i] > 0.1 && u > 0.35) {
        const flick = 0.52 + 0.48 * Math.sin(pool.age[i] * 36 + i * 1.7);
        alpha *= (1 - pool.twinkle[i] * 0.55) + pool.twinkle[i] * 0.55 * flick;
      }

      const o = i * 3;
      fwPositions[o] = pool.x[i];
      fwPositions[o + 1] = pool.y[i];
      fwPositions[o + 2] = pool.z[i];
      fwColors[o] = pool.r[i] * alpha;
      fwColors[o + 1] = pool.g[i] * alpha;
      fwColors[o + 2] = pool.b[i] * alpha;
    }
    pool.activeCount = aliveNow;
    fwPoints.geometry.attributes.position.needsUpdate = true;
    fwPoints.geometry.attributes.color.needsUpdate = true;
    fwPoints.visible = aliveNow > 0;
  }

  // Decay dynamic sky flash light
  if (fwFlashLight && fwFlashEnergy > 0) {
    fwFlashEnergy = Math.max(0, fwFlashEnergy - dt * 3.4);
    fwFlashLight.intensity = fwFlashEnergy * 6.5;
    if (fwFlashEnergy <= 0.005) {
      fwFlashLight.intensity = 0;
      fwFlashLight.visible = false;
    }
  }

  if (fwShowRemaining <= 0 && fireworksQueue.length === 0 && liveRockets.length === 0 && (!pool || pool.activeCount === 0)) {
    fwShowActive = false;
  }
}

// =========================================================================
// 8. Culinary Tasting & Active Buff Logic
// =========================================================================
export function tasteFood(foodId) {
  const food = FOOD_BY_ID[foodId];
  if (!food) return {ok: false, reason: 'not_found'};

  const prev = lifeSave.tasted[foodId];
  const isFirstTaste = !prev || (prev.count || 0) === 0;
  const cost = isFirstTaste ? 0 : food.price;
  let remainingCoins = readPlayerCoins();

  if (cost > 0) {
    if (remainingCoins < cost) {
      deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（需要 ${cost} 渔币，当前 ${remainingCoins} 渔币）`, 3000);
      return {ok: false, reason: 'insufficient_coins', cost, coins: remainingCoins};
    }
    const spend = spendPlayerCoins(cost, 'food:' + food.id);
    if (!spend.ok) {
      deps.toast?.(`渔币不足，去二卯酉河钓鱼或寻宝赚渔币吧（需要 ${cost} 渔币，当前 ${spend.remaining} 渔币）`, 3000);
      return {ok: false, reason: 'insufficient_coins', cost, coins: spend.remaining};
    }
    remainingCoins = spend.remaining;
  }

  const now = Date.now();
  lifeSave.tasted[foodId] = {
    count: (prev?.count || 0) + 1,
    firstAt: prev?.firstAt || now,
    lastAt: now
  };

  const durationMs = (food.buff.durationSec || 900) * 1000 || DEFAULT_BUFF_DURATION_MS;
  const durationMin = Math.round(durationMs / 60000);
  lifeSave.activeBuff = {
    foodId: food.id,
    foodName: food.name,
    buffId: food.buff.id,
    label: food.buff.label,
    summary: food.buff.summary,
    startedAt: now,
    expiresAt: now + durationMs,
    meta: {...food.buff}
  };
  persistLife();

  playSoftBell('taste');
  const tastedCount = Object.keys(lifeSave.tasted).length;
  const note = isFirstTaste
    ? `首次免费品尝「${food.name}」· 已收录手账 (${tastedCount}/${DAFENG_FOODS.length}) · 获得 ${durationMin} 分钟【${food.buff.label} · ${food.buff.summary}】！`
    : `消耗 ${cost} 渔币 · 剩余 ${remainingCoins} 渔币 · 获得 ${durationMin} 分钟【${food.buff.label} · ${food.buff.summary}】！`;
  deps.toast?.(note, 3400);
  if (hubOpen) renderHub();
  return {ok: true, food, isFirstTaste, cost, remainingCoins, activeBuff: lifeSave.activeBuff, tastedCount};
}

// =========================================================================
// 9. Apple-Light 「大丰烟火志」 Modal (Strictly Light-First, Zero Emojis)
// =========================================================================
const SVG_BOWL = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16a8 8 0 0 1-16 0Z"/><path d="M8 19h8"/><path d="M9 7c0-1.2 1-1.8 1-3"/><path d="M14 7c0-1.2 1-1.8 1-3"/></svg>`;
const SVG_LANTERN = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7a5 5 0 0 1 10 0l-1.5 9h-7L7 7Z"/><path d="M9 16h6"/><path d="M12 19v2"/><path d="M12 2v2"/></svg>`;
const SVG_SPARK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4"/><path d="M12 17v4"/><path d="M3 12h4"/><path d="M17 12h4"/><path d="M5.6 5.6l2.8 2.8"/><path d="M15.6 15.6l2.8 2.8"/><path d="M18.4 5.6l-2.8 2.8"/><path d="M8.4 15.6l-2.8 2.8"/></svg>`;
const SVG_WAVE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M12 5c2.2 2.2 3.2 4.2 3.2 5.8a3.2 3.2 0 0 1-6.4 0C8.8 9.2 9.8 7.2 12 5Z"/></svg>`;
const SVG_PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>`;
const SVG_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const SVG_CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`;

function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'df-life-styles';
  style.textContent = `
    .dfl-backdrop {
      position: fixed;
      inset: 0;
      z-index: 64;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(245, 245, 247, 0.56);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .dfl-backdrop * { box-sizing: border-box; }
    .dfl-modal {
      width: min(920px, 100%);
      max-height: min(86vh, 780px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden;
    }
    .dfl-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 24px 16px;
      background: rgba(255, 255, 255, 0.88);
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }
    .dfl-title-wrap { min-width: 0; }
    .dfl-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6e6e73;
      margin-bottom: 2px;
    }
    .dfl-title {
      margin: 0;
      font-size: 22px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      line-height: 1.25;
    }
    .dfl-head-right {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    .dfl-stat-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 12.5px;
      font-weight: 500;
      color: #1d1d1f;
      white-space: nowrap;
    }
    .dfl-stat-chip span { color: #6e6e73; font-weight: 400; }
    .dfl-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      color: #1d1d1f;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .dfl-close:hover { background: #ebebef; border-color: #cfcfd4; }

    .dfl-tabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 24px;
      background: #f5f5f7;
      border-bottom: 1px solid #e0e0e0;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .dfl-segmented {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: #e8e8ed;
      gap: 3px;
    }
    .dfl-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      background: transparent;
      color: #515154;
      font-size: 13px;
      font-weight: 500;
      padding: 7px 16px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
    }
    .dfl-tab-btn.active {
      background: #ffffff;
      color: #0066cc;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .dfl-buff-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 13px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #0066cc;
      font-size: 12px;
      color: #1d1d1f;
    }
    .dfl-buff-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #0066cc;
      flex-shrink: 0;
    }
    .dfl-buff-pill strong { color: #0066cc; font-weight: 600; }
    .dfl-buff-pill.idle { border-color: #e0e0e0; color: #6e6e73; }
    .dfl-buff-pill.idle .dfl-buff-dot { background: #b5b5ba; }

    .dfl-body {
      padding: 20px 24px 24px;
      overflow-y: auto;
      background: #ffffff;
      flex: 1 1 auto;
    }

    /* Culinary Grid */
    .dfl-food-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 18px;
      border-radius: 14px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .dfl-banner-text h3 {
      margin: 0 0 3px;
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfl-banner-text p {
      margin: 0;
      font-size: 12.5px;
      color: #6e6e73;
    }
    .dfl-progress-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 180px;
    }
    .dfl-progress-track {
      flex: 1;
      height: 6px;
      border-radius: 999px;
      background: #e0e0e5;
      overflow: hidden;
    }
    .dfl-progress-fill {
      height: 100%;
      border-radius: 999px;
      background: #0066cc;
      transition: width 0.25s ease;
    }
    .dfl-progress-num {
      font-size: 12.5px;
      font-weight: 600;
      color: #1d1d1f;
      white-space: nowrap;
    }

    .dfl-food-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
    .dfl-food-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 15px 16px;
      border-radius: 16px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .dfl-food-card:hover {
      border-color: #c5c5cc;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04);
    }
    .dfl-food-card.active-buff {
      border-color: #0066cc;
      box-shadow: 0 0 0 1px #0066cc;
    }
    .dfl-food-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .dfl-food-name {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.01em;
    }
    .dfl-food-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      padding: 3px 9px;
      border-radius: 999px;
      white-space: nowrap;
      flex-shrink: 0;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      color: #6e6e73;
    }
    .dfl-food-badge.tasted {
      background: #f0f6ff;
      border-color: #c2dcf7;
      color: #0066cc;
    }
    .dfl-food-badge.active {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }
    .dfl-food-tag {
      font-size: 12px;
      font-weight: 500;
      color: #0066cc;
      margin-bottom: 8px;
    }
    .dfl-food-desc {
      margin: 0 0 10px;
      font-size: 12.5px;
      line-height: 1.55;
      color: #515154;
    }
    .dfl-food-stall {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 11.5px;
      color: #6e6e73;
      margin-bottom: 12px;
    }
    .dfl-food-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid #f0f0f2;
    }
    .dfl-price-note {
      font-size: 12px;
      color: #6e6e73;
      font-weight: 500;
    }
    .dfl-price-note.free { color: #0066cc; font-weight: 600; }
    .dfl-btn-row {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    /* Buttons */
    .dfl-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 14px;
      cursor: pointer;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
      white-space: nowrap;
    }
    .dfl-btn:hover { background: #f5f5f7; border-color: #b8b8bf; }
    .dfl-btn.primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
      font-weight: 600;
    }
    .dfl-btn.primary:hover { background: #0055b3; border-color: #0055b3; }
    .dfl-btn.subtle {
      background: #f5f5f7;
      border-color: #e0e0e0;
      color: #1d1d1f;
    }
    .dfl-btn.subtle:hover { background: #ebebef; }

    /* Lanterns & Fireworks Tab */
    .dfl-two-col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 16px;
    }
    .dfl-panel-card {
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .dfl-card-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #6e6e73;
    }
    .dfl-card-title {
      margin: 2px 0 4px;
      font-size: 18px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.015em;
    }
    .dfl-card-sub {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: #6e6e73;
    }
    .dfl-input-label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: #1d1d1f;
      margin-bottom: 6px;
    }
    .dfl-input {
      width: 100%;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 13.5px;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .dfl-input:focus {
      border-color: #0066cc;
      box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.12);
    }
    .dfl-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .dfl-preset-chip {
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #515154;
      font-size: 11.5px;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
      transition: border-color 0.14s ease, color 0.14s ease;
    }
    .dfl-preset-chip:hover { border-color: #0066cc; color: #0066cc; }
    .dfl-action-stack {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .dfl-action-stack .dfl-btn {
      padding: 10px 18px;
      font-size: 13px;
    }
    .dfl-metrics-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .dfl-metric {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 10px 12px;
    }
    .dfl-metric-val {
      font-size: 17px;
      font-weight: 600;
      color: #1d1d1f;
      line-height: 1.2;
    }
    .dfl-metric-lbl {
      font-size: 11px;
      color: #6e6e73;
      margin-top: 2px;
    }
    .dfl-wishes-list {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 12px;
      padding: 10px 14px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .dfl-wish-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-size: 12.5px;
      color: #1d1d1f;
      padding-bottom: 6px;
      border-bottom: 1px solid #f2f2f5;
    }
    .dfl-wish-row:last-child { padding-bottom: 0; border-bottom: none; }
    .dfl-wish-kind {
      font-size: 11px;
      font-weight: 600;
      color: #0066cc;
      background: #f0f6ff;
      padding: 2px 8px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .dfl-spot-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 2px;
    }
    @media (max-width: 640px) {
      .dfl-backdrop { padding: 10px; }
      .dfl-head { padding: 16px; }
      .dfl-tabs-bar { padding: 10px 16px; }
      .dfl-body { padding: 14px 16px 18px; }
      .dfl-food-grid { grid-template-columns: 1fr; }
      .dfl-two-col { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(style);
}

function fmtRemaining(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}分${String(s).padStart(2, '0')}秒`;
}

function renderFoodTab(buff) {
  const tastedCount = Object.keys(lifeSave.tasted).length;
  const pct = Math.round((tastedCount / DAFENG_FOODS.length) * 100);
  const canTeleport = typeof deps.teleportTo === 'function' || typeof deps.requestJump === 'function';
  const coins = readPlayerCoins();

  const cardsHtml = DAFENG_FOODS.map(f => {
    const rec = lifeSave.tasted[f.id];
    const isTasted = !!(rec && rec.count > 0);
    const isActive = buff && buff.foodId === f.id;
    const badgeHtml = isActive
      ? `<span class="dfl-food-badge active">${SVG_CHECK} 增益生效中</span>`
      : isTasted
        ? `<span class="dfl-food-badge tasted">${SVG_CHECK} 已尝 ×${rec.count}</span>`
        : `<span class="dfl-food-badge">待寻味</span>`;

    const canAfford = !isTasted || coins >= f.price;
    const priceText = isTasted ? (canAfford ? `${f.price} 渔币 · 15分钟增益` : `${f.price} 渔币 · 余额不足`) : '首次免费品尝 · 15分钟增益';
    const priceCls = isTasted ? 'dfl-price-note' : 'dfl-price-note free';
    const btnLabel = isActive ? `续杯 (${f.price}渔币)` : isTasted ? `再尝 (${f.price}渔币)` : '免费品尝';

    return `
      <article class="dfl-food-card${isActive ? ' active-buff' : ''}">
        <div>
          <div class="dfl-food-top">
            <h4 class="dfl-food-name">${esc(f.name)}</h4>
            ${badgeHtml}
          </div>
          <div class="dfl-food-tag">${esc(f.tag)}</div>
          <p class="dfl-food-desc">${esc(f.desc)}</p>
          <div class="dfl-food-stall">${SVG_PIN}<span>${esc(f.stall)}</span></div>
        </div>
        <div class="dfl-food-actions">
          <span class="${priceCls}">${esc(priceText)}</span>
          <div class="dfl-btn-row">
            ${canTeleport ? `<button type="button" class="dfl-btn subtle" data-act="go-food" data-id="${esc(f.id)}">去寻味</button>` : ''}
            <button type="button" class="dfl-btn primary" data-act="taste" data-id="${esc(f.id)}">${esc(btnLabel)}</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="dfl-food-banner">
      <div class="dfl-banner-text">
        <h3>大丰美食手账</h3>
        <p>收录 16 道地道盐城大丰风味，首次免费尝鲜、续杯消耗渔币，均激活 15 分钟全城垂钓与漫游实时增益</p>
      </div>
      <div class="dfl-progress-wrap">
        <div class="dfl-progress-track"><div class="dfl-progress-fill" style="width:${pct}%"></div></div>
        <span class="dfl-progress-num">${tastedCount} / ${DAFENG_FOODS.length}</span>
      </div>
    </div>
    <div class="dfl-food-grid">${cardsHtml}</div>
  `;
}

function renderLanternsTab() {
  const canTeleport = typeof deps.teleportTo === 'function' || typeof deps.requestJump === 'function';
  const presetHtml = WISH_PRESETS.map(p =>
    `<button type="button" class="dfl-preset-chip" data-act="preset" data-val="${esc(p)}">${esc(p)}</button>`
  ).join('');

  const wishesHtml = lifeSave.recentWishes.length > 0
    ? `<div class="dfl-wishes-list">
        ${lifeSave.recentWishes.slice(0, 5).map(w => `
          <div class="dfl-wish-row">
            <span>${esc(w.text)}</span>
            <span class="dfl-wish-kind">${w.kind === 'sky' ? '孔明灯' : '许愿河灯'}</span>
          </div>
        `).join('')}
      </div>`
    : `<div class="dfl-wishes-list"><div class="dfl-wish-row" style="color:#6e6e73">暂未放飞心愿，写下一句话送进大丰的夜风与河水吧。</div></div>`;

  const spotsHtml = canTeleport ? `
    <div>
      <span class="dfl-input-label">推荐观景机位（一键直达）</span>
      <div class="dfl-spot-row">
        <button type="button" class="dfl-btn subtle" data-act="spot" data-spot="fz">丰中明德广场</button>
        <button type="button" class="dfl-btn subtle" data-act="spot" data-spot="ermy">二卯酉河人民桥</button>
        <button type="button" class="dfl-btn subtle" data-act="spot" data-spot="daymoon">日月湖畔</button>
      </div>
    </div>
  ` : '';

  return `
    <div class="dfl-two-col">
      <section class="dfl-panel-card">
        <div>
          <div class="dfl-card-kicker">3D Wish Lanterns</div>
          <h3 class="dfl-card-title">孔明灯与许愿河灯</h3>
          <p class="dfl-card-sub">在身前放飞一盏暖光孔明灯随海风升至百米高空，或将莲花河灯轻放入最近的河湖水面顺流漂远。</p>
        </div>
        <div>
          <label class="dfl-input-label" for="dfl-wish-input">写下一句心愿（将印于灯面）</label>
          <input id="dfl-wish-input" class="dfl-input" type="text" maxlength="32" value="${esc(wishDraft)}" placeholder="写下你想留给大丰的一句心愿">
        </div>
        <div class="dfl-presets">${presetHtml}</div>
        <div class="dfl-action-stack">
          <button type="button" class="dfl-btn primary" data-act="sky">${SVG_LANTERN}<span>放飞 3D 孔明灯</span></button>
          <button type="button" class="dfl-btn" data-act="river">${SVG_WAVE}<span>放一盏莲花河灯</span></button>
          <button type="button" class="dfl-btn subtle" data-act="sky-bundle">${SVG_LANTERN}<span>五连祈福灯阵 (${LANTERN_BUNDLE_PRICE} 渔币)</span></button>
        </div>
        <div class="dfl-metrics-row">
          <div class="dfl-metric">
            <div class="dfl-metric-val">${liveLanterns.length} / ${MAX_LANTERNS}</div>
            <div class="dfl-metric-lbl">当前在场灯盏</div>
          </div>
          <div class="dfl-metric">
            <div class="dfl-metric-val">${lifeSave.skyLanternsSent}</div>
            <div class="dfl-metric-lbl">累计放飞天灯</div>
          </div>
          <div class="dfl-metric">
            <div class="dfl-metric-val">${lifeSave.riverLanternsSent}</div>
            <div class="dfl-metric-lbl">累计漂流河灯</div>
          </div>
        </div>
        ${wishesHtml}
      </section>

      <section class="dfl-panel-card">
        <div>
          <div class="dfl-card-kicker">3D Night Fireworks Show</div>
          <h3 class="dfl-card-title">璀璨星空烟花秀</h3>
          <p class="dfl-card-sub">在当前视线正前方夜空开启长达 18 秒的同步 3D 烟花盛典，涵盖珊瑚金、晴空青、樱花粉、翡翠珠与银柳瀑布五重礼花弹与实景声效。</p>
        </div>
        <div class="dfl-action-stack">
          <button type="button" class="dfl-btn primary" data-act="fw-night">${SVG_SPARK}<span>切换夜景 + 放烟花</span></button>
          <button type="button" class="dfl-btn" data-act="fw-now">${SVG_SPARK}<span>就地开启 3D 烟花秀</span></button>
          <button type="button" class="dfl-btn subtle" data-act="fw-deluxe">${SVG_SPARK}<span>28 秒豪华盛典 (${DELUXE_FIREWORKS_PRICE} 渔币)</span></button>
        </div>
        <div class="dfl-metrics-row">
          <div class="dfl-metric">
            <div class="dfl-metric-val">${fwShowActive ? '绽放中' : '待命'}</div>
            <div class="dfl-metric-lbl">烟花秀状态</div>
          </div>
          <div class="dfl-metric">
            <div class="dfl-metric-val">18s</div>
            <div class="dfl-metric-lbl">单场同步时长</div>
          </div>
          <div class="dfl-metric">
            <div class="dfl-metric-val">${lifeSave.fireworksTriggered}</div>
            <div class="dfl-metric-lbl">已点亮场次</div>
          </div>
        </div>
        ${spotsHtml}
        <p class="dfl-card-sub" style="margin-top:auto">小贴士：点击放飞或开启烟花后会自动收起弹窗，方便抬头赏景，随时按 <b>P</b> 键定格星空烟花合影。</p>
      </section>
    </div>
  `;
}

function renderHub() {
  if (!hubOpen || typeof document === 'undefined') return;
  injectStyles();
  if (!modalOverlayEl) {
    modalOverlayEl = document.createElement('div');
    modalOverlayEl.className = 'dfl-backdrop';
    modalOverlayEl.addEventListener('click', e => {
      if (e.target === modalOverlayEl) closeLifeHub();
    });
    modalOverlayEl.addEventListener('input', e => {
      if (e.target && e.target.id === 'dfl-wish-input') {
        wishDraft = e.target.value;
      }
    });
    modalOverlayEl.addEventListener('click', onModalActionClick);
    document.body.appendChild(modalOverlayEl);
  }

  const buff = getActiveBuff();
  const coins = readPlayerCoins();
  const tastedCount = Object.keys(lifeSave.tasted).length;
  const buffHtml = buff
    ? `<div class="dfl-buff-pill"><span class="dfl-buff-dot"></span><strong>${esc(buff.label)}</strong><span>${esc(buff.summary)} · ${fmtRemaining(buff.expiresAt - Date.now())}</span></div>`
    : `<div class="dfl-buff-pill idle"><span class="dfl-buff-dot"></span><span>当前暂无美食增益 · 选一道大丰风味激活</span></div>`;

  modalOverlayEl.innerHTML = `
    <div class="dfl-modal" role="dialog" aria-modal="true" aria-label="大丰烟火志">
      <header class="dfl-head">
        <div class="dfl-title-wrap">
          <div class="dfl-kicker">Dafeng Cultural Life</div>
          <h2 class="dfl-title">大丰烟火志</h2>
        </div>
        <div class="dfl-head-right">
          <div class="dfl-stat-chip"><span>渔币</span> ${coins}</div>
          <div class="dfl-stat-chip"><span>手账</span> ${tastedCount}/${DAFENG_FOODS.length}</div>
          <button type="button" class="dfl-close" data-act="close" aria-label="关闭">${SVG_CLOSE}</button>
        </div>
      </header>
      <div class="dfl-tabs-bar">
        <div class="dfl-segmented" role="tablist">
          <button type="button" role="tab" aria-selected="${hubTab === 'food'}" class="dfl-tab-btn${hubTab === 'food' ? ' active' : ''}" data-act="tab" data-tab="food">${SVG_BOWL}<span>地道寻味 (${tastedCount}/${DAFENG_FOODS.length})</span></button>
          <button type="button" role="tab" aria-selected="${hubTab === 'lanterns'}" class="dfl-tab-btn${hubTab === 'lanterns' ? ' active' : ''}" data-act="tab" data-tab="lanterns">${SVG_LANTERN}<span>河灯与烟花</span></button>
        </div>
        ${buffHtml}
      </div>
      <div class="dfl-body">
        ${hubTab === 'food' ? renderFoodTab(buff) : renderLanternsTab()}
      </div>
    </div>
  `;
}

function jumpToLocation(target) {
  const fn = deps.teleportTo || deps.requestJump;
  if (typeof fn !== 'function' || !target) return;
  closeLifeHub();
  try { fn(target); } catch {}
}

function onModalActionClick(e) {
  const btn = e.target?.closest?.('[data-act]');
  if (!btn) return;
  const act = btn.getAttribute('data-act');

  if (act === 'close') {
    closeLifeHub();
    return;
  }
  if (act === 'tab') {
    const next = btn.getAttribute('data-tab');
    if (next === 'food' || next === 'lanterns') {
      hubTab = next;
      renderHub();
    }
    return;
  }
  if (act === 'taste') {
    const id = btn.getAttribute('data-id');
    tasteFood(id);
    return;
  }
  if (act === 'go-food') {
    const f = FOOD_BY_ID[btn.getAttribute('data-id')];
    if (f?.jump) {
      deps.toast?.(`前往寻味点：${f.name}（${f.areaHint}）`, 2200);
      jumpToLocation(f.jump);
    }
    return;
  }
  if (act === 'preset') {
    wishDraft = btn.getAttribute('data-val') || WISH_PRESETS[0];
    const inp = modalOverlayEl?.querySelector('#dfl-wish-input');
    if (inp) inp.value = wishDraft;
    return;
  }
  if (act === 'sky') {
    const inp = modalOverlayEl?.querySelector('#dfl-wish-input');
    if (inp) wishDraft = inp.value;
    closeLifeHub();
    launchSkyLantern(wishDraft);
    return;
  }
  if (act === 'sky-bundle') {
    const inp = modalOverlayEl?.querySelector('#dfl-wish-input');
    if (inp) wishDraft = inp.value;
    const res = launchLanternBundle(wishDraft, 5);
    if (res?.ok) closeLifeHub();
    return;
  }
  if (act === 'river') {
    const inp = modalOverlayEl?.querySelector('#dfl-wish-input');
    if (inp) wishDraft = inp.value;
    closeLifeHub();
    launchRiverLantern(wishDraft);
    return;
  }
  if (act === 'fw-night') {
    closeLifeHub();
    triggerFireworksShow({switchToNight: true});
    return;
  }
  if (act === 'fw-now') {
    closeLifeHub();
    triggerFireworksShow({switchToNight: false});
    return;
  }
  if (act === 'fw-deluxe') {
    const ok = triggerFireworksShow({switchToNight: true, deluxe: true, duration: 28});
    if (ok) closeLifeHub();
    return;
  }
  if (act === 'spot') {
    const id = btn.getAttribute('data-spot');
    const spotMap = {
      fz: {x: -9, z: -54, yaw: 0.135, pitch: 0.22},
      ermy: {x: 2626.34, z: 858, yaw: -1.947, pitch: 0.18},
      daymoon: sites?.daymoon?.jump || {x: 26711.7, z: -2906.8, yaw: -0.35, pitch: 0.18}
    };
    const dest = spotMap[id];
    if (dest) {
      deps.toast?.('已抵达推荐观景机位，随时可放灯或开启烟花秀', 2200);
      jumpToLocation(dest);
    }
  }
}

function onGlobalKeyDown(e) {
  if (!hubOpen) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeLifeHub();
  }
}

// =========================================================================
// 10. Public Exported API
// =========================================================================
export function initDafengLife(options = {}) {
  deps = {...deps, ...(options || {})};
  ensureSceneRoot();
  if (!initialized) {
    initialized = true;
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onGlobalKeyDown, true);
    }
  }
  return dafengLifeState();
}

export function dafengLifeFrame(dt, p, sim) {
  if (!initialized) initDafengLife({p, scene: defaultScene});
  if (p) deps.p = p;
  const stepDt = clamp(Number(dt) || 0, 0, 0.1);
  if (stepDt <= 0) return;

  const simObj = sim || defaultSim;
  updateLanterns(stepDt, simObj);
  updateFireworks(stepDt);

  if (liveLanterns.length > 0 || fwShowActive) {
    deps.dirty?.();
  }
}

export function openLifeHub(tab = 'food') {
  if (!initialized) initDafengLife({scene: defaultScene});
  if (tab === 'food' || tab === 'lanterns') hubTab = tab;
  else if (tab === 'fireworks' || tab === 'wish') hubTab = 'lanterns';
  hubOpen = true;
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  try { deps.onOpen?.(); } catch {}
  renderHub();
}

export function closeLifeHub() {
  if (!hubOpen) return;
  hubOpen = false;
  if (modalOverlayEl) {
    modalOverlayEl.remove();
    modalOverlayEl = null;
  }
  try { deps.onClose?.(); } catch {}
}

export function lifeModalOpen() {
  return hubOpen;
}

export function dafengLifeState() {
  const buff = getActiveBuff();
  const tastedIds = Object.keys(lifeSave.tasted);
  return {
    initialized,
    modalOpen: hubOpen,
    tab: hubTab,
    foodsTotal: DAFENG_FOODS.length,
    foodsTasted: tastedIds.length,
    tastedIds,
    activeBuff: buff ? {...buff, remainingMs: Math.max(0, (buff.expiresAt || 0) - Date.now())} : null,
    liveLanternCount: liveLanterns.length,
    liveSkyLanterns: liveLanterns.filter(l => l.kind === 'sky').length,
    liveRiverLanterns: liveLanterns.filter(l => l.kind === 'river').length,
    skyLanternsSent: lifeSave.skyLanternsSent,
    riverLanternsSent: lifeSave.riverLanternsSent,
    fireworksActive: fwShowActive,
    fireworksRemaining: Number(fwShowRemaining.toFixed(2)),
    fireworksTriggered: lifeSave.fireworksTriggered,
    recentWishes: lifeSave.recentWishes.slice(0, 6)
  };
}
