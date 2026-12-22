// Dafeng Roam — Authentic Stardew-Valley-Style Riverbank Fishing System.
// Includes 3D scenic fishing piers/lanterns/ripples, 3D animated rod/catenary line/bobber/splashes/leaping fish,
// 5-phase Stardew fishing loop with exact bar physics + 5 fish AI patterns + treasure chest + combo streak,
// multi-tier procedural WebAudio fanfare, instant fishing milestones, and Apple-light Encyclopedia, Tackle Shop & Hub.
import {T, scene as defaultScene, cam as defaultCam, sim as defaultSim} from './gfx.js';
import {PI, TAU, clamp, mix} from './layout.js';
import {terrainY} from './terrain.js';
import {
  FISHING_SPOTS, FISH_SPECIES, FISH_BY_ID, FISHING_RODS, ROD_BY_ID,
  FISHING_BAITS, BAIT_BY_ID, RARITY_META, STAR_META, WATER_LABEL,
  TIME_LABEL, WEATHER_LABEL, RELIC_ITEMS, levelFromXp,
  isWaterAt, waterSurfaceY, nearestFishingSpot, canFishHere, rollFish, makeFishSvg
} from './fishingSpots.js';
import {FISH_IMAGES, FISH_CREDITS} from './fishImages.asset.js';
import {cityFunState} from './cityFun.js';

const CREDIT_BY_ID = Object.fromEntries(FISH_CREDITS.map(c => [c.id, c]));

const SAVE_KEY = 'df.fishing.v1';
const LIFE_SAVE_KEY = 'df.life.v1';
const LIBRARY_SAVE_KEY = 'df.library.v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- Instant Fishing Milestones ----------
const FISHING_MILESTONES = [
  {
    id: 'first_catch',
    title: '首次起鱼',
    desc: '成功钓起第一条大丰河鱼',
    coins: 80,
    baits: {earthworm: 3},
    rewardText: '+80 渔币 · 红蚯蚓 ×3',
    check: ({save: s}) => (s.stats.totalCaught || 0) >= 1
  },
  {
    id: 'streak_3',
    title: '三连杆手感火热',
    desc: '连续 3 次成功起鱼不断杆',
    coins: 150,
    baits: {wild: 2},
    rewardText: '+150 渔币 · 大丰秘制酒米 ×2',
    check: ({streak}) => streak >= 3
  },
  {
    id: 'first_perfect',
    title: '首次完美捕捞',
    desc: '全程锁鱼不脱靶，达成完美捕捞',
    coins: 160,
    baits: null,
    rewardText: '+160 渔币',
    check: ({perfect}) => !!perfect
  },
  {
    id: 'first_treasure',
    title: '首次开出沉水宝箱',
    desc: '遛鱼途中吸满宝箱并成功起鱼',
    coins: 200,
    baits: {magnet: 2},
    rewardText: '+200 渔币 · 寻宝磁饵 ×2',
    check: ({chestGot}) => !!chestGot
  },
  {
    id: 'dex_5',
    title: '初识百鱼 (图鉴 5 种)',
    desc: '累计解锁 5 种大丰水产图鉴',
    coins: 250,
    baits: null,
    rewardText: '+250 渔币',
    check: ({dexCount}) => dexCount >= 5
  },
  {
    id: 'dex_12',
    title: '河海博物家 (图鉴 12 种)',
    desc: '累计解锁 12 种大丰水产图鉴',
    coins: 600,
    baits: null,
    rewardText: '+600 渔币',
    check: ({dexCount}) => dexCount >= 12
  },
  {
    id: 'dex_26',
    title: '大丰全图鉴宗师 (图鉴 26 种)',
    desc: '集齐全部 26 种大丰河海鱼类图鉴',
    coins: 2000,
    baits: null,
    rewardText: '+2000 渔币',
    check: ({dexCount}) => dexCount >= FISH_SPECIES.length
  },
  {
    id: 'first_legend',
    title: '首条大丰传说鱼王',
    desc: '征服大丰三大传说鱼王之一',
    coins: 888,
    baits: null,
    rewardText: '+888 渔币 · 全城播报',
    announce: true,
    check: ({fish}) => fish?.rarity === 'legendary'
  }
];

function getStreakBonuses(streak) {
  const n = Math.max(0, Math.floor(streak || 0));
  if (n < 2) {
    return {streak: n, active: false, rarePct: 0, coinPct: 0, rareBonus: 0, coinMult: 1, chestBonus: 0, luckBonus: 0};
  }
  const rarePct = Math.min(84, n * 12);
  const coinPct = Math.min(105, n * 15);
  return {
    streak: n,
    active: true,
    rarePct,
    coinPct,
    rareBonus: rarePct / 100,
    coinMult: 1 + coinPct / 100,
    chestBonus: Math.min(0.28, n * 0.05),
    luckBonus: Math.min(0.36, n * 0.06)
  };
}

// ---------- Persistent Player Fishing Profile ----------
function defaultSave() {
  return {
    coins: 60,
    xp: 0,
    rodId: 'bamboo',
    ownedRods: ['bamboo'],
    baitId: 'none',
    baits: {earthworm: 5, wild: 0, magnet: 0},
    dex: {},
    creel: [],
    relics: {},
    milestones: {},
    stats: {totalCaught: 0, perfectCount: 0, chestsOpened: 0, totalEarned: 0, bestStreak: 0}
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
      coins: Number.isFinite(d.coins) ? Math.max(0, Math.round(d.coins)) : base.coins,
      xp: Number.isFinite(d.xp) ? Math.max(0, Math.round(d.xp)) : 0,
      rodId: ROD_BY_ID[d.rodId] ? d.rodId : 'bamboo',
      ownedRods: Array.isArray(d.ownedRods) ? [...new Set(['bamboo', ...d.ownedRods.filter(id => ROD_BY_ID[id])])] : ['bamboo'],
      baitId: BAIT_BY_ID[d.baitId] ? d.baitId : 'none',
      baits: {...base.baits, ...(d.baits && typeof d.baits === 'object' ? d.baits : {})},
      dex: d.dex && typeof d.dex === 'object' ? d.dex : {},
      creel: Array.isArray(d.creel) ? d.creel.slice(-120) : [],
      relics: d.relics && typeof d.relics === 'object' ? d.relics : {},
      milestones: d.milestones && typeof d.milestones === 'object' ? d.milestones : {},
      stats: {...base.stats, ...(d.stats && typeof d.stats === 'object' ? d.stats : {})}
    };
  } catch {
    return base;
  }
}

let save = loadSave();
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

// ---------- Live Cross-System Buff Reader (Food + Library Focus + City Event) ----------
let riverBoilGraceUntil = 0;

function readStorageJson(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function fmtBuffMin(ms) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  return `${m}分`;
}

function getLiveExternalBuffs(spot = activeSpot) {
  const now = Date.now();
  const out = {
    rareBonus: 0,
    chestBonus: 0,
    legendBonus: 0,
    barBonus: 0,
    dampingBonus: 0,
    focusStability: 0,
    luckBonus: 0,
    biteSpeedMult: 1,
    pills: [],
    food: null,
    library: null,
    cityEvent: null
  };

  // 1. Live Food Buff from localStorage['df.life.v1']
  const lifeData = readStorageJson(LIFE_SAVE_KEY);
  const foodBuff = lifeData?.activeBuff;
  if (foodBuff && Number.isFinite(foodBuff.expiresAt) && foodBuff.expiresAt > now) {
    const m = foodBuff.meta && typeof foodBuff.meta === 'object' ? foodBuff.meta : {};
    const fRare = Math.max(0, Number(m.fishingRareBonus) || 0);
    const fChest = Math.max(0, Number(m.fishingChestBonus) || 0);
    const fLegend = Math.max(0, Number(m.fishingLegendBonus) || 0);
    const fBarRaw = Math.max(0, Number(m.fishingBarBonus) || 0);
    const fLuck = Math.max(0, Number(m.luckBonus) || 0);
    const fMood = Math.max(0, Number(m.moodBonus) || 0);

    // Map fishingBarBonus (e.g. 0.12) into real +0.03..+0.055 green capture bar width
    const barAdd = fBarRaw > 0 ? clamp(fBarRaw * 0.35, 0.03, 0.055) : (fMood > 0 ? 0.015 : 0);
    const rareAdd = fRare + fLuck * 0.5 + (fLegend > 0 ? fLegend * 0.4 : 0);
    const chestAdd = fChest + fLuck * 0.35;
    const dampAdd = fBarRaw > 0 ? 0.06 : 0;
    const stabAdd = fBarRaw > 0 ? 0.045 : 0;

    out.rareBonus += rareAdd;
    out.chestBonus += chestAdd;
    out.legendBonus += fLegend;
    out.barBonus += barAdd;
    out.dampingBonus += dampAdd;
    out.focusStability += stabAdd;
    out.luckBonus += fLuck + (fMood > 0 ? 0.05 : 0);

    const effectParts = [];
    if (fRare > 0) effectParts.push(`稀有率+${Math.round(fRare * 100)}%`);
    if (fChest > 0) effectParts.push(`宝箱率+${Math.round(fChest * 100)}%`);
    if (fLegend > 0) effectParts.push(`鱼王感应+${Math.round(fLegend * 100)}%`);
    if (fBarRaw > 0) effectParts.push(`绿条+${Math.round(barAdd * 100)}%`);
    if (fLuck > 0 && effectParts.length < 2) effectParts.push(`好运+${Math.round(fLuck * 100)}%`);
    if (!effectParts.length && foodBuff.summary) effectParts.push(foodBuff.summary);

    const remTxt = fmtBuffMin(foodBuff.expiresAt - now);
    const labelText = `增益：${foodBuff.foodName || foodBuff.label} · ${effectParts.join(' / ')} (${remTxt})`;
    out.food = {
      foodId: foodBuff.foodId,
      foodName: foodBuff.foodName,
      label: foodBuff.label,
      summary: foodBuff.summary,
      remainingMs: foodBuff.expiresAt - now,
      rareAdd,
      chestAdd,
      legendAdd: fLegend,
      barAdd
    };
    out.pills.push({kind: 'food', text: labelText});
  }

  // 2. Live Library Café / Study Focus Buff from localStorage['df.library.v1']
  const libData = readStorageJson(LIBRARY_SAVE_KEY);
  const libBuff = libData?.focusBuff;
  if (libBuff && Number.isFinite(libBuff.expiresAt) && libBuff.expiresAt > now) {
    const lBar = clamp(Number(libBuff.fishingBarBonus) || 0.04, 0.025, 0.055);
    const lRare = Math.max(0, Number(libBuff.fishingRareBonus) || 0.12);
    const lChest = Math.max(0, Number(libBuff.fishingChestBonus) || 0);
    const lDamp = Math.max(0, Number(libBuff.dampingBonus) || 0.07);
    const lStab = Math.max(0, Number(libBuff.focusStability) || 0.06);
    const lLuck = Math.max(0, Number(libBuff.luckBonus) || 0.08);

    out.barBonus += lBar;
    out.rareBonus += lRare;
    out.chestBonus += lChest;
    out.dampingBonus += lDamp;
    out.focusStability += lStab;
    out.luckBonus += lLuck;

    const remTxt = fmtBuffMin(libBuff.expiresAt - now);
    const srcName = libBuff.sourceName ? `·${libBuff.sourceName}` : '';
    const labelText = `增益：${libBuff.label || '书香专注'}${srcName} · 绿条更稳/稀有+${Math.round(lRare * 100)}% (${remTxt})`;
    out.library = {
      label: libBuff.label || '书香专注',
      sourceName: libBuff.sourceName || '海风书咖',
      remainingMs: libBuff.expiresAt - now,
      barAdd: lBar,
      rareAdd: lRare,
      chestAdd: lChest,
      dampingAdd: lDamp
    };
    out.pills.push({kind: 'library', text: labelText});
  }

  // 3. Live City Event riverBoilBonus via cityFunState()
  let ev = null;
  try {
    ev = cityFunState()?.activeEvent || null;
  } catch {}

  if (ev && ev.id === 'river_boil' && (ev.riverBoilBonus || ev.remaining > 0)) {
    if (ev.completed && riverBoilGraceUntil < now) {
      riverBoilGraceUntil = now + 180 * 1000;
    }
  } else if (ev && ev.id !== 'river_boil') {
    riverBoilGraceUntil = 0;
  }

  const boilLive = !!(ev && ev.id === 'river_boil' && (ev.riverBoilBonus || ev.remaining > 0));
  const boilGrace = !boilLive && riverBoilGraceUntil > now;
  if (boilLive || boilGrace) {
    const atErmy = !spot || spot.riverName === '二卯酉河';
    const rbRare = atErmy ? 0.35 : 0.18;
    const rbChest = atErmy ? 0.22 : 0.10;
    const rbLegend = atErmy ? 0.32 : 0.15;
    const rbBar = atErmy ? 0.025 : 0.01;
    const rbBite = atErmy ? 1.28 : 1.14;

    out.rareBonus += rbRare;
    out.chestBonus += rbChest;
    out.legendBonus += rbLegend;
    out.barBonus += rbBar;
    out.luckBonus += atErmy ? 0.20 : 0.10;
    out.biteSpeedMult *= rbBite;

    out.cityEvent = {
      id: 'river_boil',
      title: '二卯酉河鱼群沸腾',
      atErmy,
      rareAdd: rbRare,
      chestAdd: rbChest,
      legendAdd: rbLegend
    };
    out.pills.push({
      kind: 'event',
      text: atErmy
        ? `奇遇：二卯酉河鱼群沸腾 · 稀有+${Math.round(rbRare * 100)}%/宝箱+${Math.round(rbChest * 100)}%`
        : `奇遇：二卯酉河鱼群沸腾 · 全域共鸣稀有+${Math.round(rbRare * 100)}%`
    });
  }

  out.barBonus = clamp(out.barBonus, 0, 0.09);
  out.dampingBonus = clamp(out.dampingBonus, 0, 0.22);
  out.focusStability = clamp(out.focusStability, 0, 0.14);
  return out;
}

const currentRod = () => ROD_BY_ID[save.rodId] || FISHING_RODS[0];
const currentBait = () => {
  const rod = currentRod();
  if (!rod.allowBait) return BAIT_BY_ID.none;
  const b = BAIT_BY_ID[save.baitId] || BAIT_BY_ID.none;
  if (b.id !== 'none' && (save.baits[b.id] || 0) <= 0) return BAIT_BY_ID.none;
  return b;
};
const creelValue = () => save.creel.reduce((sum, item) => sum + (item.value || 0), 0);

// ---------- Multi-Tier Procedural Stardew-Inspired WebAudio Synthesizer ----------
let fishAudioCtx = null;
function playFishSfx(type, detail) {
  if (deps.onFishSound) {
    try {
      const mappedKind =
        type === 'plop' ? 'splash' :
        type === 'reel' ? 'reelTick' :
        type === 'catch' ? (detail && typeof detail === 'object' && detail.perfect ? 'perfect' : 'catch') :
        type;
      const mappedArg =
        type === 'reel' ? (0.8 + (Number(detail) || 0) * 0.55) :
        typeof detail === 'number' ? detail : 1;
      deps.onFishSound(mappedKind, mappedArg);
    } catch {}
  }
  try {
    if (document.hidden) return;
    if (!fishAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      fishAudioCtx = new AC();
    }
    if (fishAudioCtx.state === 'suspended') fishAudioCtx.resume().catch(() => {});
    const ac = fishAudioCtx, t = ac.currentTime;
    const tone = (freq, dur, start = t, vol = 0.08, wave = 'triangle', endFreq = freq) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, start);
      if (endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(start); o.stop(start + dur + 0.02);
    };

    if (type === 'cast') {
      tone(280, 0.24, t, 0.06, 'sine', 640);
    } else if (type === 'maxcast') {
      tone(784, 0.11, t, 0.08, 'triangle', 880);
      tone(1174.66, 0.18, t + 0.065, 0.09, 'sine', 1318.51);
      tone(1567.98, 0.24, t + 0.13, 0.06, 'sine');
    } else if (type === 'plop') {
      tone(420, 0.09, t, 0.09, 'sine', 190);
      tone(580, 0.11, t + 0.06, 0.07, 'sine', 860);
    } else if (type === 'bite') {
      tone(880, 0.11, t, 0.13, 'triangle', 1180);
      tone(1320, 0.16, t + 0.09, 0.14, 'triangle', 1480);
    } else if (type === 'hook') {
      tone(587, 0.09, t, 0.1, 'triangle');
      tone(880, 0.14, t + 0.07, 0.11, 'triangle');
    } else if (type === 'reel') {
      const p = clamp(Number(detail) || 0, 0, 1);
      const climax = p >= 0.75 ? (p - 0.75) * 4 : 0;
      const baseFreq = 520 + p * 260 + climax * 160;
      tone(baseFreq, 0.036, t, 0.026 + climax * 0.016, 'sine', baseFreq * 1.12);
      if (climax > 0.05) {
        tone(baseFreq * 1.5, 0.032, t + 0.008, 0.014 * climax, 'triangle', baseFreq * 1.62);
      }
    } else if (type === 'treasure') {
      // Crisp celebratory double-bell chime
      tone(1046.5, 0.16, t, 0.11, 'triangle');
      tone(2093, 0.12, t, 0.038, 'sine');
      tone(1318.51, 0.24, t + 0.11, 0.12, 'triangle');
      tone(2637.02, 0.18, t + 0.11, 0.045, 'sine');
      tone(1567.98, 0.28, t + 0.21, 0.1, 'sine');
    } else if (type === 'catch') {
      const opts = typeof detail === 'string' ? {rarity: detail} : (detail || {});
      const rarity = opts.rarity || 'common';
      const chordMap = {
        common:    [523.25, 659.25, 783.99],
        uncommon:  [523.25, 659.25, 783.99, 1046.5],
        rare:      [587.33, 739.99, 880, 1174.66, 1479.98],
        epic:      [659.25, 830.61, 987.77, 1318.51, 1661.22, 1975.53],
        legendary: [523.25, 659.25, 783.99, 1046.5, 1174.66, 1318.51, 1567.98, 2093]
      };
      const notes = chordMap[rarity] || chordMap.common;
      const step = rarity === 'legendary' ? 0.068 : rarity === 'epic' ? 0.072 : 0.082;
      if (rarity === 'epic' || rarity === 'legendary') {
        tone(notes[0] * 0.5, 0.62, t, 0.075, 'sine');
        tone(notes[0] * 0.75, 0.55, t + 0.04, 0.05, 'triangle');
      }
      notes.forEach((f, i) => {
        const last = i === notes.length - 1;
        const at = t + i * step;
        tone(f, last ? 0.42 : 0.13, at, last ? 0.115 : 0.095, 'triangle');
        if (rarity !== 'common') {
          tone(f * 2, last ? 0.28 : 0.09, at, 0.025, 'sine');
        }
      });
      // Extra crystalline shimmer for PERFECT catch and/or NEW species!
      const tailAt = t + notes.length * step + 0.03;
      if (opts.perfect) {
        [1567.98, 1975.53, 2349.32, 3135.96].forEach((f, i) => {
          tone(f, 0.22, tailAt + i * 0.045, 0.042, 'sine');
        });
      }
      if (opts.isNewSpecies) {
        const newAt = tailAt + (opts.perfect ? 0.16 : 0);
        tone(1318.51, 0.14, newAt, 0.06, 'triangle');
        tone(1760, 0.24, newAt + 0.075, 0.065, 'sine');
      }
    } else if (type === 'levelup') {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        tone(f, i === 4 ? 0.36 : 0.12, t + i * 0.065, 0.085, 'triangle');
      });
    } else if (type === 'milestone') {
      [880, 1108.73, 1318.51, 1760].forEach((f, i) => {
        tone(f, i === 3 ? 0.32 : 0.11, t + i * 0.06, 0.075, 'sine');
      });
    } else if (type === 'escape') {
      tone(440, 0.14, t, 0.08, 'sine', 330);
      tone(310, 0.22, t + 0.13, 0.07, 'sine', 210);
    } else if (type === 'buy') {
      tone(988, 0.08, t, 0.09, 'triangle');
      tone(1318, 0.16, t + 0.07, 0.1, 'triangle');
    }
  } catch {}
}

// ---------- Runtime State ----------
let deps = {};
let initialized = false;
let phase = 'idle'; // 'idle' | 'casting' | 'flying' | 'waiting' | 'bite' | 'reeling' | 'result'
let hubOpen = false;
let hubTab = 'dex';
let dexFilter = 'all';
let activeSpot = null;
let lastPromptCache = null;
let resultAnimId = 0;

// Active Fishing Session Variables
const st = {
  holding: false,
  charging: false,
  castPower: 0,
  castDir: 1,
  cooldown: 0,
  flightT: 0,
  flightDur: 0.44,
  startPos: new T.Vector3(),
  targetPos: new T.Vector3(),
  bobberPos: new T.Vector3(),
  waitTimer: 0,
  biteTimer: 0,
  biteWindow: 1.18,
  encounter: null,
  // Consecutive Catch Combo Streak (session-persistent; resets only on miss/escape)
  streak: 0,
  // Stardew Minigame Physics
  barH: 0.22,
  barPos: 0.04,
  barVel: 0,
  fishPos: 0.45,
  fishVel: 0,
  fishTarget: 0.5,
  fishTimer: 0.6,
  progress: 0.26,
  perfect: true,
  reelElapsed: 0,
  reelTickTimer: 0,
  // Treasure Chest
  chestActive: false,
  chestPos: 0.5,
  chestProgress: 0,
  chestGot: false,
  // Celebratory Floating Banners
  hitBannerT: 0,
  chestBannerT: 0,
  maxCastTagT: 0,
  // Result & Leap
  lastResult: null,
  leapT: 0,
  leapActive: false,
  // Live External Buffs Snapshot during Reeling & HUD Refresh
  activeBarBonus: 0,
  activeDampingBonus: 0,
  activeFocusStability: 0,
  hudRefreshAccum: 0
};

// ---------- 3D Scene Props (17 Curated Piers + Active Fishing Rig) ----------
let spotsGroup = null;
const spotProps = [];
let rigGroup = null;
let rodShaftMesh = null, rodTipMesh = null, rodPivot = null;
let lineMesh = null, linePositions = null;
let bobberGroup = null, bobberRing1 = null, bobberRing2 = null;
let leapFishGroup = null, leapFishBodyMat = null, leapFishFinMat = null, leapFishTail = null, leapFishHalo = null;
const splashDrops = [];

function makeSignTexture(titleText, waterType) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#5c3c22';
  g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#e8d7b4';
  g.fillRect(8, 8, 240, 80);
  g.strokeStyle = '#8b5e34';
  g.lineWidth = 4;
  g.strokeRect(10, 10, 236, 76);
  const badgeCol = waterType === 'port' ? '#246685' : waterType === 'wetland' ? '#367554' : waterType === 'lake' ? '#2c7e8c' : '#2e6b62';
  g.fillStyle = badgeCol;
  g.fillRect(16, 16, 224, 20);
  g.fillStyle = '#fff8e3';
  g.font = 'bold 12px "Microsoft YaHei", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('大丰亲水垂钓台 · ' + (WATER_LABEL[waterType] || '河岸'), 128, 26);
  g.fillStyle = '#332111';
  const shortTitle = titleText.length > 13 ? titleText.slice(0, 13) : titleText;
  g.font = 'bold 21px "Microsoft YaHei", serif';
  g.fillText(shortTitle, 128, 61);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function buildSpotProps(targetScene) {
  if (spotsGroup || !targetScene) return;
  spotsGroup = new T.Group();
  spotsGroup.name = 'fishingSpots';
  spotsGroup.userData.skipMirror = true;

  const woodMat = new T.MeshStandardMaterial({color: 0xa97b4c, roughness: 0.86, metalness: 0.04});
  const darkWoodMat = new T.MeshStandardMaterial({color: 0x6b4a2b, roughness: 0.9, metalness: 0.04});
  const bambooMat = new T.MeshStandardMaterial({color: 0x9aa352, roughness: 0.72, metalness: 0.04});
  const bucketMat = new T.MeshStandardMaterial({color: 0x3b869c, roughness: 0.55, metalness: 0.1});
  const rimMat = new T.MeshStandardMaterial({color: 0xe6e4dc, roughness: 0.45, metalness: 0.2});
  const lanternGlassDay = new T.MeshStandardMaterial({color: 0xfff0c4, emissive: 0xffb347, emissiveIntensity: 0.2, roughness: 0.3});
  const rippleGeo = new T.RingGeometry(0.28, 0.37, 24);
  rippleGeo.rotateX(-PI * 0.5);

  const deckGeo = new T.BoxGeometry(1.92, 0.075, 1.38);
  const slatGeo = new T.BoxGeometry(1.86, 0.025, 0.18);
  const postGeo = new T.CylinderGeometry(0.048, 0.056, 1.26, 7);
  const stickGeo = new T.CylinderGeometry(0.018, 0.022, 0.72, 6);
  const bucketGeo = new T.CylinderGeometry(0.19, 0.15, 0.34, 12);
  const stoolTopGeo = new T.BoxGeometry(0.36, 0.04, 0.28);
  const lanternPostGeo = new T.CylinderGeometry(0.036, 0.044, 1.85, 7);
  const lanternBulbGeo = new T.CylinderGeometry(0.11, 0.095, 0.24, 8);
  const lanternCapGeo = new T.ConeGeometry(0.16, 0.11, 8);
  const signBoardGeo = new T.BoxGeometry(0.84, 0.34, 0.045);

  for (let i = 0; i < FISHING_SPOTS.length; i++) {
    const spot = FISHING_SPOTS[i];
    const g = new T.Group();
    const baseY = terrainY(spot.x, spot.z) + (spot.standY || 0);
    g.position.set(spot.x, baseY, spot.z);
    g.rotation.y = -spot.yaw;

    const deck = new T.Mesh(deckGeo, woodMat);
    deck.position.set(0, 0.04, 0);
    deck.receiveShadow = true;
    g.add(deck);
    for (let s = -2; s <= 2; s++) {
      const slat = new T.Mesh(slatGeo, darkWoodMat);
      slat.position.set(0, 0.082, s * 0.26);
      g.add(slat);
    }

    for (const sx of [-0.24, 0.24]) {
      const stMesh = new T.Mesh(stickGeo, bambooMat);
      stMesh.position.set(sx, 0.34, -0.58);
      stMesh.rotation.x = -0.34;
      stMesh.rotation.z = sx * 0.45;
      g.add(stMesh);
    }

    const bucket = new T.Mesh(bucketGeo, bucketMat);
    bucket.position.set(0.66, 0.25, -0.22);
    g.add(bucket);
    const rim = new T.Mesh(new T.TorusGeometry(0.185, 0.014, 6, 14), rimMat);
    rim.rotation.x = PI * 0.5;
    rim.position.set(0.66, 0.42, -0.22);
    g.add(rim);

    const stool = new T.Mesh(stoolTopGeo, woodMat);
    stool.position.set(0.58, 0.32, 0.28);
    g.add(stool);
    for (const lx of [-0.12, 0.12]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.31, 5), darkWoodMat);
      leg.position.set(0.58 + lx, 0.16, 0.28);
      g.add(leg);
    }

    const signGroup = new T.Group();
    signGroup.position.set(-0.84, 0, 0.22);
    signGroup.rotation.y = 0.26;
    const signPost = new T.Mesh(postGeo, darkWoodMat);
    signPost.position.set(0, 0.63, 0);
    signGroup.add(signPost);
    const signMat = new T.MeshStandardMaterial({map: makeSignTexture(spot.name, spot.waterType), roughness: 0.72});
    const board = new T.Mesh(signBoardGeo, signMat);
    board.position.set(0, 1.18, 0.075);
    signGroup.add(board);
    g.add(signGroup);

    const lPost = new T.Mesh(lanternPostGeo, darkWoodMat);
    lPost.position.set(0.88, 0.94, 0.48);
    g.add(lPost);
    const lArm = new T.Mesh(new T.BoxGeometry(0.28, 0.04, 0.04), darkWoodMat);
    lArm.position.set(0.76, 1.82, 0.48);
    g.add(lArm);
    const lBulb = new T.Mesh(lanternBulbGeo, lanternGlassDay);
    lBulb.position.set(0.66, 1.66, 0.48);
    g.add(lBulb);
    const lCap = new T.Mesh(lanternCapGeo, darkWoodMat);
    lCap.position.set(0.66, 1.82, 0.48);
    g.add(lCap);

    const ripMat1 = new T.MeshBasicMaterial({color: 0xd8f8ff, transparent: true, opacity: 0.48, depthWrite: false, side: T.DoubleSide});
    const ripMat2 = new T.MeshBasicMaterial({color: 0x9fe7ff, transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide});
    const r1 = new T.Mesh(rippleGeo, ripMat1);
    const r2 = new T.Mesh(rippleGeo, ripMat2);
    const wy = terrainY(spot.waterX, spot.waterZ) + spot.waterY + 0.035;
    r1.position.set(spot.waterX, wy, spot.waterZ);
    r2.position.set(spot.waterX, wy + 0.005, spot.waterZ);

    spotsGroup.add(g, r1, r2);
    spotProps.push({spot, group: g, r1, r2, ripMat1, ripMat2, phaseOffset: i * 1.37});
  }

  spotsGroup.userData.lanternMat = lanternGlassDay;
  targetScene.add(spotsGroup);
}

function buildActiveRig(targetScene) {
  if (rigGroup || !targetScene) return;
  rigGroup = new T.Group();
  rigGroup.name = 'fishingActiveRig';
  rigGroup.visible = false;

  rodPivot = new T.Group();
  const corkMat = new T.MeshStandardMaterial({color: 0x9c6e42, roughness: 0.85});
  const reelMat = new T.MeshStandardMaterial({color: 0xd0d6db, roughness: 0.32, metalness: 0.72});
  const shaftMat = new T.MeshStandardMaterial({color: 0xb08949, roughness: 0.42, metalness: 0.18});
  const tipMat = new T.MeshStandardMaterial({color: 0xdfca8a, roughness: 0.38, metalness: 0.15});

  const handle = new T.Mesh(new T.CylinderGeometry(0.02, 0.024, 0.42, 8), corkMat);
  handle.rotation.x = PI * 0.5;
  handle.position.set(0, 0, -0.18);
  rodPivot.add(handle);

  const reel = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.055, 10), reelMat);
  reel.rotation.z = PI * 0.5;
  reel.position.set(0.03, -0.045, -0.35);
  rodPivot.add(reel);

  rodShaftMesh = new T.Mesh(new T.CylinderGeometry(0.009, 0.018, 1.65, 8), shaftMat);
  rodShaftMesh.rotation.x = PI * 0.5;
  rodShaftMesh.position.set(0, 0, -1.16);
  rodPivot.add(rodShaftMesh);

  rodTipMesh = new T.Mesh(new T.CylinderGeometry(0.004, 0.009, 0.92, 7), tipMat);
  rodTipMesh.rotation.x = PI * 0.5;
  rodTipMesh.position.set(0, 0, -2.42);
  rodPivot.add(rodTipMesh);

  rigGroup.add(rodPivot);

  const linePts = 18;
  linePositions = new Float32Array(linePts * 3);
  const lineGeo = new T.BufferGeometry();
  lineGeo.setAttribute('position', new T.BufferAttribute(linePositions, 3));
  const lineMat = new T.LineBasicMaterial({color: 0xeef8ff, transparent: true, opacity: 0.88});
  lineMesh = new T.Line(lineGeo, lineMat);
  lineMesh.frustumCulled = false;
  rigGroup.add(lineMesh);

  bobberGroup = new T.Group();
  const topBall = new T.Mesh(
    new T.SphereGeometry(0.075, 12, 8, 0, TAU, 0, PI * 0.5),
    new T.MeshStandardMaterial({color: 0xe53b35, roughness: 0.3})
  );
  const botBall = new T.Mesh(
    new T.SphereGeometry(0.075, 12, 8, 0, TAU, PI * 0.5, PI * 0.5),
    new T.MeshStandardMaterial({color: 0xfaf7ef, roughness: 0.35})
  );
  const ant = new T.Mesh(
    new T.CylinderGeometry(0.008, 0.011, 0.17, 6),
    new T.MeshStandardMaterial({color: 0xffd74a, emissive: 0xffa800, emissiveIntensity: 0.35})
  );
  ant.position.y = 0.11;
  bobberGroup.add(topBall, botBall, ant);

  const bRingGeo = new T.RingGeometry(0.1, 0.145, 24);
  bRingGeo.rotateX(-PI * 0.5);
  bobberRing1 = new T.Mesh(bRingGeo, new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide}));
  bobberRing2 = new T.Mesh(bRingGeo, new T.MeshBasicMaterial({color: 0xb6eeff, transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide}));
  rigGroup.add(bobberGroup, bobberRing1, bobberRing2);

  // 14 Sparkling Expanding Water-Droplet Splash Particles
  const dropGeo = new T.SphereGeometry(0.042, 7, 6);
  for (let i = 0; i < 14; i++) {
    const dropMat = new T.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xffffff : 0xd8f5ff,
      transparent: true,
      opacity: 0.92
    });
    const m = new T.Mesh(dropGeo, dropMat);
    m.visible = false;
    rigGroup.add(m);
    splashDrops.push({mesh: m, mat: dropMat, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.55, baseScale: 0.8 + (i % 4) * 0.2});
  }

  // Gleaming 3D Stylized Leaping Fish Celebration Mesh
  leapFishGroup = new T.Group();
  leapFishBodyMat = new T.MeshStandardMaterial({
    color: 0xffb84d,
    emissive: 0x3a2406,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.52
  });
  leapFishFinMat = new T.MeshStandardMaterial({
    color: 0xe36b32,
    emissive: 0x241204,
    emissiveIntensity: 0.2,
    roughness: 0.28,
    metalness: 0.35
  });

  const bodyGeo = new T.SphereGeometry(0.15, 14, 10);
  bodyGeo.scale(1.95, 0.92, 0.46);
  const bodyMesh = new T.Mesh(bodyGeo, leapFishBodyMat);
  leapFishGroup.add(bodyMesh);

  // Gleaming silver belly accent
  const bellyGeo = new T.SphereGeometry(0.115, 10, 8);
  bellyGeo.scale(1.7, 0.55, 0.48);
  const bellyMesh = new T.Mesh(bellyGeo, new T.MeshStandardMaterial({color: 0xf7fbff, roughness: 0.22, metalness: 0.4}));
  bellyMesh.position.set(0.02, -0.055, 0);
  leapFishGroup.add(bellyMesh);

  // Dorsal fin
  const dorsalGeo = new T.ConeGeometry(0.085, 0.22, 4);
  dorsalGeo.scale(1.25, 1, 0.25);
  const dorsalMesh = new T.Mesh(dorsalGeo, leapFishFinMat);
  dorsalMesh.position.set(-0.02, 0.145, 0);
  dorsalMesh.rotation.z = 0.28;
  leapFishGroup.add(dorsalMesh);

  // Side pectoral fins
  const pecGeo = new T.ConeGeometry(0.055, 0.14, 4);
  pecGeo.scale(1, 1, 0.25);
  for (const s of [-1, 1]) {
    const pec = new T.Mesh(pecGeo, leapFishFinMat);
    pec.position.set(0.06, -0.04, s * 0.08);
    pec.rotation.set(s * 0.72, 0, -0.78);
    leapFishGroup.add(pec);
  }

  // Animated tail fin group
  leapFishTail = new T.Group();
  leapFishTail.position.set(-0.27, 0, 0);
  const tailGeo = new T.ConeGeometry(0.135, 0.23, 4);
  tailGeo.scale(0.9, 1, 0.22);
  const tailMesh = new T.Mesh(tailGeo, leapFishFinMat);
  tailMesh.rotation.z = -PI * 0.5;
  tailMesh.position.set(-0.08, 0, 0);
  leapFishTail.add(tailMesh);
  leapFishGroup.add(leapFishTail);

  // Eyes
  const eyeWhiteGeo = new T.SphereGeometry(0.026, 8, 8);
  const eyePupilGeo = new T.SphereGeometry(0.014, 6, 6);
  const eyeWhiteMat = new T.MeshBasicMaterial({color: 0xffffff});
  const eyePupilMat = new T.MeshBasicMaterial({color: 0x141d24});
  for (const s of [-1, 1]) {
    const ew = new T.Mesh(eyeWhiteGeo, eyeWhiteMat);
    ew.position.set(0.19, 0.032, s * 0.056);
    const ep = new T.Mesh(eyePupilGeo, eyePupilMat);
    ep.position.set(0.205, 0.032, s * 0.066);
    leapFishGroup.add(ew, ep);
  }

  // Subtle celebratory golden halo ring for epic/legendary fish
  const haloGeo = new T.TorusGeometry(0.32, 0.016, 8, 28);
  leapFishHalo = new T.Mesh(haloGeo, new T.MeshBasicMaterial({color: 0xffcf4d, transparent: true, opacity: 0.72}));
  leapFishHalo.visible = false;
  leapFishGroup.add(leapFishHalo);

  leapFishGroup.visible = false;
  rigGroup.add(leapFishGroup);

  targetScene.add(rigGroup);
}

function triggerSplash(pos, power = 1.0, golden = false) {
  for (let i = 0; i < splashDrops.length; i++) {
    const d = splashDrops[i];
    const a = (i / splashDrops.length) * TAU + (Math.random() - 0.5) * 0.35;
    const spd = (0.75 + Math.random() * 1.55) * power;
    d.mesh.position.set(pos.x, pos.y + 0.05, pos.z);
    d.vx = Math.cos(a) * spd;
    d.vy = (1.75 + Math.random() * 2.0) * power;
    d.vz = Math.sin(a) * spd;
    d.maxLife = 0.42 + Math.random() * 0.32;
    d.life = d.maxLife;
    d.mat.color.set(golden ? (i % 2 === 0 ? 0xffe48a : 0xffffff) : (i % 3 === 0 ? 0xffffff : 0xcdf2ff));
    d.mat.opacity = 0.94;
    d.mesh.scale.setScalar(0.55 * d.baseScale);
    d.mesh.visible = true;
  }
}

function syncRodColors() {
  if (!rodShaftMesh || !rodTipMesh) return;
  const rod = currentRod();
  rodShaftMesh.material.color.set(rod.color);
  rodTipMesh.material.color.set(rod.tipColor);
}

// ---------- Apple Light Gallery DOM & CSS Overlay ----------
let uiRoot = null, statusBarEl = null, castBoxEl = null, castFillEl = null, castPctEl = null, maxCastTagEl = null;
let biteBadgeEl = null, hitBannerEl = null, chestBannerEl = null;
let reelWrapEl = null, reelStatusEl = null, reelStreakEl = null, reelCanvas = null, reelCtx = null;
let resultCardEl = null, hubModalEl = null;

function injectUI() {
  if (uiRoot || typeof document === 'undefined') return;
  const style = document.createElement('style');
  style.id = 'df-fishing-style';
  style.textContent = `
#df-fish-root{position:fixed;inset:0;pointer-events:none;z-index:42;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",system-ui,sans-serif;user-select:none;-webkit-user-select:none;color:#1d1d1f}
#df-fish-root *{box-sizing:border-box}

/* Top Frosted White Fishing Status Bar */
.df-fish-pill{position:fixed;top:16px;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(0,0,0,.1);color:#1d1d1f;box-shadow:0 8px 28px rgba(0,0,0,.09),0 1px 3px rgba(0,0,0,.04);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);pointer-events:auto;max-width:calc(100vw - 24px);font-size:13px;line-height:1.3}
.df-fish-pill.show{display:flex}
.df-fish-pill b{color:#1d1d1f;font-weight:700}
.df-fish-sep{width:1px;height:14px;background:#e0e0e0}
.df-fish-tag{padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:600;background:#f5f5f7;color:#515154;border:1px solid #e0e0e0}
.df-streak-pill{padding:3px 11px;border-radius:999px;font-size:12px;font-weight:700;background:#fffaf0;color:#8a5600;border:1px solid #e0b34c;letter-spacing:.01em;animation:dfStreakPop .28s cubic-bezier(.2,1.4,.4,1)}
.df-buff-pill{padding:3px 11px;border-radius:999px;font-size:11.5px;font-weight:600;background:#eef5ff;color:#0055b3;border:1px solid #b8d7fa;letter-spacing:.01em;white-space:nowrap}
.df-buff-pill.library{background:#eefaf6;color:#146c54;border-color:#a9dfd0}
.df-buff-pill.event{background:#fff8e6;color:#8a5600;border-color:#e0b34c;font-weight:700}
@keyframes dfStreakPop{0%{transform:scale(.88);opacity:.6}60%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
.df-fish-coin{color:#9a6700;font-weight:700}
.df-fish-btn-sm{padding:5px 12px;border-radius:999px;border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;font-size:12px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s,color .15s}
.df-fish-btn-sm:hover{background:#ebebef;border-color:#d2d2d7}
.df-fish-btn-sm.pri{background:#0066cc;border-color:#0066cc;color:#ffffff}
.df-fish-btn-sm.pri:hover{background:#0055b3;border-color:#0055b3}

/* Cast Power Card (Apple Light) */
.df-fish-cast-anchor{position:fixed;bottom:92px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
.df-max-tag{display:none;padding:5px 14px;border-radius:999px;background:#fffbf0;border:1px solid #d9a02b;color:#855200;font-size:12.5px;font-weight:700;box-shadow:0 8px 22px rgba(180,125,18,.18);letter-spacing:.02em;white-space:nowrap}
.df-max-tag.show{display:block;animation:dfMaxFloat 1.45s cubic-bezier(.16,1,.3,1) forwards}
@keyframes dfMaxFloat{0%{opacity:0;transform:translateY(8px) scale(.92)}18%{opacity:1;transform:translateY(-2px) scale(1.04)}78%{opacity:1;transform:translateY(-6px) scale(1)}100%{opacity:0;transform:translateY(-14px) scale(.98)}}
.df-fish-cast{display:none;flex-direction:column;align-items:center;gap:8px;padding:14px 18px;border-radius:16px;background:rgba(255,255,255,.95);border:1px solid #e0e0e0;box-shadow:0 14px 36px rgba(0,0,0,.11);backdrop-filter:blur(14px);pointer-events:auto;min-width:276px}
.df-fish-cast.show{display:flex}
.df-fish-cast-head{display:flex;justify-content:space-between;align-items:center;width:100%;font-size:13px;color:#1d1d1f;font-weight:700}
.df-fish-cast-pct{font-variant-numeric:tabular-nums;color:#0066cc}
.df-fish-cast-pct.is-max{color:#b07400}
.df-fish-cast-track{position:relative;width:244px;height:14px;border-radius:999px;background:#e8e8ed;border:1px solid #d8d8df;overflow:hidden}
.df-fish-cast-max{position:absolute;right:0;top:0;bottom:0;width:12%;background:rgba(218,162,42,.24);border-left:1.5px dashed #c88d18}
.df-fish-cast-fill{height:100%;width:0%;border-radius:999px;background:#0066cc;transition:none}
.df-fish-cast-fill.is-max{background:#d4941a}
.df-fish-cast-tip{font-size:11.5px;color:#6e6e73}

/* Bite Alert (Clean Crisp Light Accent) */
.df-fish-bite{position:fixed;top:30%;left:50%;transform:translate(-50%,-50%) scale(.7);display:none;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
.df-fish-bite.show{display:flex;animation:dfBitePop .22s cubic-bezier(.2,1.5,.4,1) forwards}
.df-fish-bite-mark{width:62px;height:62px;border-radius:50%;background:#ffffff;border:3px solid #d4941a;color:#b07400;font-size:38px;font-weight:800;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 32px rgba(196,138,18,.28)}
.df-fish-bite-txt{padding:6px 16px;border-radius:999px;background:rgba(255,255,255,.96);border:1px solid #d9a02b;color:#1d1d1f;font-weight:700;font-size:13.5px;letter-spacing:.02em;box-shadow:0 8px 22px rgba(0,0,0,.1)}
@keyframes dfBitePop{0%{transform:translate(-50%,-50%) scale(.6)}70%{transform:translate(-50%,-55%) scale(1.08)}100%{transform:translate(-50%,-50%) scale(1)}}

/* Mid-Fight Celebratory Banners */
.df-fish-hit{position:fixed;top:22%;left:50%;transform:translateX(-50%);display:none;padding:7px 20px;border-radius:999px;background:#ffffff;color:#0066cc;font-weight:800;font-size:16px;letter-spacing:.06em;border:1.5px solid #0066cc;box-shadow:0 12px 28px rgba(0,102,204,.16)}
.df-fish-hit.show{display:block;animation:dfBannerIn .22s ease-out}
.df-fish-chest-banner{position:fixed;top:16%;left:50%;transform:translateX(-50%);display:none;padding:8px 20px;border-radius:999px;background:#fffbf0;color:#855200;font-weight:800;font-size:14.5px;letter-spacing:.02em;border:1.5px solid #d9a02b;box-shadow:0 14px 34px rgba(185,130,20,.22);white-space:nowrap}
.df-fish-chest-banner.show{display:block;animation:dfBannerIn .24s cubic-bezier(.2,1.4,.4,1)}
@keyframes dfBannerIn{from{opacity:0;transform:translate(-50%,6px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}

/* Reeling Column (Crisp White Apple Gallery Frame) */
.df-fish-reel-wrap{position:fixed;top:50%;left:calc(50% + 154px);transform:translate(-50%,-50%);display:none;flex-direction:column;align-items:center;gap:8px;pointer-events:auto;touch-action:none}
.df-fish-reel-wrap.show{display:flex}
@media (max-width:640px){.df-fish-reel-wrap{left:auto;right:14px;transform:translateY(-50%)}}
.df-reel-status{padding:5px 13px;border-radius:999px;background:rgba(255,255,255,.95);border:1px solid #e0e0e0;color:#1d1d1f;font-size:12px;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.08);white-space:nowrap;transition:color .15s,border-color .15s,background .15s}
.df-reel-status.climax{background:#fffbf0;border-color:#d9a02b;color:#8a5600;box-shadow:0 8px 22px rgba(212,148,26,.22)}
.df-reel-status.imminent{background:#eef5ff;border-color:#0066cc;color:#0066cc;box-shadow:0 8px 22px rgba(0,102,204,.18)}
.df-reel-status.warn{background:#fff5f5;border-color:#e5b4b4;color:#a82424}
.df-fish-reel-frame{padding:8px;border-radius:18px;background:#ffffff;border:1px solid #e0e0e0;box-shadow:0 16px 40px rgba(0,0,0,.14),0 2px 6px rgba(0,0,0,.05)}
.df-fish-reel-hint{padding:5px 12px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid #e0e0e0;color:#6e6e73;font-size:11.5px;font-weight:500;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.06)}
.df-reel-streak{display:none;padding:4px 11px;border-radius:999px;background:#fffaf0;border:1px solid #e0b34c;color:#8a5600;font-size:11.5px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(180,125,18,.12)}
.df-reel-streak.show{display:block}

/* Pure White Gallery Catch Showcase Card */
.df-fish-result{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);display:none;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 32px);overflow-y:auto;padding:20px;border-radius:22px;background:#ffffff;border:1px solid #e0e0e0;box-shadow:0 24px 64px rgba(0,0,0,.16),0 4px 14px rgba(0,0,0,.06);color:#1d1d1f;pointer-events:auto}
.df-fish-result.show{display:block;animation:dfCardIn .24s cubic-bezier(.16,1,.3,1)}
@keyframes dfCardIn{from{opacity:0;transform:translate(-50%,-46%) scale(.95)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
.df-res-hero{position:relative;width:100%;aspect-ratio:16/10;border-radius:14px;overflow:hidden;margin-bottom:14px;background:#f5f5f7;border:1px solid var(--rar-col,#e0e0e0)}
.df-res-hero img{width:100%;height:100%;object-fit:cover;display:block}
.df-res-hero-cap{position:absolute;left:10px;bottom:10px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.9);color:#1d1d1f;font-size:10.5px;font-weight:500;backdrop-filter:blur(8px);max-width:calc(100% - 108px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid rgba(0,0,0,.08)}
.df-res-star{position:absolute;top:10px;right:10px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.94);border:1px solid #e0b34c;color:#8a5600;display:flex;align-items:center;gap:4px;font-size:12px;font-weight:800;box-shadow:0 4px 12px rgba(0,0,0,.1);z-index:2}
.df-res-badges{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px}
.df-badge{padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f}
.df-badge-perf{background:#fff8e6;color:#8a5600;border-color:#e0b34c}
.df-badge-new{background:#eef5ff;color:#0066cc;border-color:#b8d7fa}
.df-badge-rec{background:#fff2f2;color:#b82525;border-color:#f2c2c2}
.df-badge-streak{background:#fffaf0;color:#8a5600;border-color:#e0b34c}
.df-res-head-row{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-bottom:12px}
.df-res-name{font-size:22px;font-weight:800;color:#1d1d1f;line-height:1.18;letter-spacing:-.01em}
.df-res-sub{font-size:12px;color:#6e6e73;margin-top:3px}
.df-res-payout{text-align:right;flex:none}
.df-res-payout-lbl{display:block;font-size:11px;color:#6e6e73}
.df-res-payout-val{font-size:19px;font-weight:800;color:#9a6700;font-variant-numeric:tabular-nums;line-height:1.2}
.df-res-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
.df-res-stat{background:#f5f5f7;border:1px solid #e6e6eb;border-radius:12px;padding:8px 10px;text-align:center}
.df-res-stat span{display:block;font-size:11px;color:#6e6e73;margin-bottom:2px}
.df-res-stat b{font-size:14px;color:#1d1d1f;font-variant-numeric:tabular-nums}

/* Smooth XP Progress Bar + Level Up Flash */
.df-xp-wrap{background:#f5f5f7;border:1px solid #e6e6eb;border-radius:12px;padding:9px 12px;margin-bottom:11px}
.df-xp-wrap.leveled{background:#fffbf0;border-color:#e0b34c;animation:dfLvlFlash .75s ease-out}
@keyframes dfLvlFlash{0%{box-shadow:0 0 0 0 rgba(212,148,26,.45)}60%{box-shadow:0 0 0 8px rgba(212,148,26,0)}100%{box-shadow:none}}
.df-xp-head{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;gap:8px}
.df-xp-lvl{font-weight:700;color:#1d1d1f;display:flex;align-items:center;gap:6px}
.df-xp-up-tag{padding:2px 8px;border-radius:999px;background:#d4941a;color:#ffffff;font-size:11px;font-weight:700}
.df-xp-meta{color:#6e6e73;font-variant-numeric:tabular-nums;font-size:11.5px}
.df-xp-track{height:7px;border-radius:999px;background:#e2e2e7;overflow:hidden}
.df-xp-fill{height:100%;border-radius:999px;background:#0066cc;width:0%;transition:width .72s cubic-bezier(.16,1,.3,1)}
.df-xp-wrap.leveled .df-xp-fill{background:#d4941a}

.df-res-milestone{background:#fffbf0;border:1px solid #e0b34c;border-radius:12px;padding:10px 12px;margin-bottom:10px}
.df-res-ms-kicker{font-size:11px;font-weight:700;color:#9a6700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px}
.df-res-ms-item{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;color:#1d1d1f;padding:2px 0}
.df-res-ms-item b{color:#1d1d1f}
.df-res-ms-rew{color:#9a6700;font-weight:700;font-size:12px;white-space:nowrap}

.df-res-chest{background:#fffaf0;border:1px solid #e0b34c;border-radius:12px;padding:9px 12px;margin-bottom:10px;font-size:12.5px;color:#5c3c00;line-height:1.45}
.df-res-lore{font-size:12.5px;line-height:1.55;color:#515154;background:#f5f5f7;padding:9px 12px;border-radius:12px;border:1px solid #ebebef;margin-bottom:13px}

.df-res-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.df-btn{padding:10px 14px;border-radius:999px;border:1px solid transparent;font-size:13px;font-weight:600;cursor:pointer;transition:background .15s,border-color .15s,opacity .15s;text-align:center;white-space:nowrap}
.df-btn-pri{background:#0066cc;color:#ffffff}
.df-btn-pri:hover{background:#0055b3}
.df-btn-gold{background:#fffaf0;color:#8a5600;border-color:#e0b34c}
.df-btn-gold:hover{background:#fff3d6;border-color:#d19b28}
.df-btn-sec{background:#f5f5f7;color:#1d1d1f;border-color:#e0e0e0}
.df-btn-sec:hover{background:#ebebef}
.df-btn:disabled{opacity:.52;cursor:default}

/* Apple Light Fishing Hub Modal */
.df-hub-backdrop{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(29,29,31,.36);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:auto;padding:16px}
.df-hub-backdrop.show{display:flex}
.df-hub{width:min(900px,100%);max-height:min(86vh,740px);display:flex;flex-direction:column;border-radius:22px;background:#ffffff;border:1px solid #e0e0e0;box-shadow:0 28px 72px rgba(0,0,0,.18);color:#1d1d1f;overflow:hidden}
.df-hub-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px 20px;background:#ffffff;border-bottom:1px solid #e0e0e0}
.df-hub-title{font-size:18px;font-weight:800;color:#1d1d1f;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.df-hub-sub{font-size:12.5px;font-weight:500;color:#6e6e73}
.df-hub-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px}
.df-coin-pill{padding:5px 12px;border-radius:999px;background:#fffaf0;border:1px solid #e0b34c;color:#8a5600;font-weight:700;font-variant-numeric:tabular-nums}
.df-lvl-pill{padding:5px 12px;border-radius:999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#1d1d1f;font-weight:600;font-variant-numeric:tabular-nums}
.df-hub-close{width:32px;height:32px;border-radius:50%;border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;font-size:18px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}
.df-hub-close:hover{background:#e8e8ed}
.df-hub-tabs{display:flex;gap:6px;padding:10px 20px;background:#f5f5f7;border-bottom:1px solid #e0e0e0;flex-wrap:wrap}
.df-tab{padding:7px 15px;border-radius:999px;border:1px solid transparent;background:transparent;color:#6e6e73;font-weight:600;font-size:13px;cursor:pointer;transition:background .15s,color .15s}
.df-tab:hover{color:#1d1d1f;background:rgba(0,0,0,.04)}
.df-tab.active{background:#ffffff;border-color:#e0e0e0;color:#0066cc;box-shadow:0 2px 6px rgba(0,0,0,.05)}
.df-hub-body{padding:18px 20px;overflow-y:auto;flex:1;background:#f5f5f7}
.df-creel-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:11px 15px;border-radius:14px;background:#ffffff;border:1px solid #e0b34c;margin-bottom:14px;font-size:13px;color:#1d1d1f}
.df-filters{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:13px}
.df-fbtn{padding:5px 12px;border-radius:999px;border:1px solid #e0e0e0;background:#ffffff;color:#515154;font-size:12px;font-weight:600;cursor:pointer}
.df-fbtn.active{background:#0066cc;color:#ffffff;border-color:#0066cc}
.df-dex-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(272px,1fr));gap:11px}
.df-dex-card{display:flex;gap:12px;padding:11px;border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;box-shadow:0 2px 8px rgba(0,0,0,.03);transition:transform .14s,box-shadow .14s}
.df-dex-card:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(0,0,0,.07)}
.df-dex-card.locked{background:#f9f9fb;border-style:dashed;border-color:#d2d2d7;box-shadow:none}
.df-dex-ic{width:96px;height:62px;flex:none;border-radius:10px;background:#ececf0;border:1px solid var(--rar-col,#e0e0e0);overflow:hidden;position:relative;display:flex;align-items:center;justify-content:center}
.df-dex-ic img{width:100%;height:100%;object-fit:cover;display:block}
.df-dex-card.locked .df-dex-ic{background:#e8e8ed;border-color:#d2d2d7}
.df-dex-card.locked .df-dex-ic img{filter:grayscale(1) brightness(.32) contrast(1.2);opacity:.38}
.df-dex-q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:800;color:#6e6e73;pointer-events:none}
.df-dex-credits{margin-top:14px;padding:10px 13px;border-radius:12px;background:#ffffff;border:1px solid #e0e0e0;font-size:11.5px;color:#6e6e73;line-height:1.5}
.df-shop-sec{margin-bottom:20px}
.df-shop-sec h3{margin:0 0 10px;font-size:14.5px;font-weight:700;color:#1d1d1f;display:flex;align-items:center;gap:8px}
.df-rod-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(254px,1fr));gap:11px}
.df-rod-card{padding:14px;border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;display:flex;flex-direction:column;gap:8px}
.df-rod-card.equipped{border-color:#0066cc;box-shadow:0 0 0 1px rgba(0,102,204,.22)}
.df-stat-bar{height:5px;border-radius:999px;background:#e8e8ed;overflow:hidden;margin-top:4px}
.df-stat-bar i{display:block;height:100%;background:#0066cc;border-radius:999px}
.df-spot-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(256px,1fr));gap:11px}
.df-spot-card{padding:13px 14px;border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;display:flex;flex-direction:column;justify-content:space-between;gap:9px}
.df-ms-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(264px,1fr));gap:11px}
.df-ms-card{padding:13px 14px;border-radius:14px;background:#ffffff;border:1px solid #e0e0e0;display:flex;flex-direction:column;gap:6px}
.df-ms-card.done{background:#fffdf6;border-color:#e0b34c}
`;
  document.head.appendChild(style);

  uiRoot = document.createElement('div');
  uiRoot.id = 'df-fish-root';
  uiRoot.innerHTML = `
    <div class="df-fish-pill" id="dfFishPill"></div>
    <div class="df-fish-cast-anchor">
      <div class="df-max-tag" id="dfMaxTag">MAX 完美抛竿 · 稀有加成</div>
      <div class="df-fish-cast" id="dfFishCast">
        <div class="df-fish-cast-head"><span>蓄力抛竿</span><span class="df-fish-cast-pct" id="dfCastPct">按住空格 / 左键</span></div>
        <div class="df-fish-cast-track"><div class="df-fish-cast-max"></div><div class="df-fish-cast-fill" id="dfCastFill"></div></div>
        <div class="df-fish-cast-tip">金色 MAX 区抛竿提升稀有率、宝箱率与星级品质</div>
      </div>
    </div>
    <div class="df-fish-bite" id="dfFishBite">
      <div class="df-fish-bite-mark">!</div>
      <div class="df-fish-bite-txt">上钩了！按 空格 / 左键 提竿</div>
    </div>
    <div class="df-fish-hit" id="dfFishHit">HIT! 成功提竿</div>
    <div class="df-fish-chest-banner" id="dfFishChestBanner">宝箱已到手！起鱼即可开启</div>
    <div class="df-fish-reel-wrap" id="dfFishReelWrap">
      <div class="df-reel-status" id="dfReelStatus">收线中…</div>
      <div class="df-fish-reel-frame"><canvas id="dfFishCanvas" width="114" height="352"></canvas></div>
      <div class="df-reel-streak" id="dfReelStreak"></div>
      <div class="df-fish-reel-hint">按住 空格 / 鼠标 上升 · 松开下落</div>
    </div>
    <div class="df-fish-result" id="dfFishResult"></div>
    <div class="df-hub-backdrop" id="dfFishHub"></div>
  `;
  document.body.appendChild(uiRoot);

  statusBarEl = uiRoot.querySelector('#dfFishPill');
  maxCastTagEl = uiRoot.querySelector('#dfMaxTag');
  castBoxEl = uiRoot.querySelector('#dfFishCast');
  castFillEl = uiRoot.querySelector('#dfCastFill');
  castPctEl = uiRoot.querySelector('#dfCastPct');
  biteBadgeEl = uiRoot.querySelector('#dfFishBite');
  hitBannerEl = uiRoot.querySelector('#dfFishHit');
  chestBannerEl = uiRoot.querySelector('#dfFishChestBanner');
  reelWrapEl = uiRoot.querySelector('#dfFishReelWrap');
  reelStatusEl = uiRoot.querySelector('#dfReelStatus');
  reelStreakEl = uiRoot.querySelector('#dfReelStreak');
  reelCanvas = uiRoot.querySelector('#dfFishCanvas');
  reelCtx = reelCanvas.getContext('2d');
  resultCardEl = uiRoot.querySelector('#dfFishResult');
  hubModalEl = uiRoot.querySelector('#dfFishHub');

  for (const el of [castBoxEl, reelWrapEl]) {
    el.addEventListener('pointerdown', e => {
      e.stopPropagation();
      handleFishingPointer(true);
    });
    el.addEventListener('pointerup', e => {
      e.stopPropagation();
      handleFishingPointer(false);
    });
    el.addEventListener('pointercancel', () => handleFishingPointer(false));
  }

  hubModalEl.addEventListener('click', e => {
    if (e.target === hubModalEl) closeHub();
  });
}

function streakBadgeText(streak) {
  const sb = getStreakBonuses(streak);
  if (!sb.active) return '';
  return `连杆 ×${sb.streak} · 稀有率 +${sb.rarePct}% · 渔币 +${sb.coinPct}%`;
}

function updateStatusBar() {
  if (!statusBarEl) return;
  if (phase === 'idle') {
    statusBarEl.classList.remove('show');
    return;
  }
  const rod = currentRod();
  const bait = currentBait();
  const lvl = levelFromXp(save.xp).level;
  const phaseNum = deps.getPhase ? deps.getPhase() : (defaultSim.phase || 0);
  const weather = deps.getWeather ? deps.getWeather() : 'clear';
  const bonusTag = weather === 'rain' ? '雨天活跃' : phaseNum === 2 ? '夜钓灵鱼' : phaseNum === 1 ? '黄昏加权' : (WATER_LABEL[activeSpot?.waterType] || '河畔');
  const baitTxt = rod.allowBait
    ? (bait.id === 'none' ? '未装饵' : `${bait.name} ×${save.baits[bait.id] || 0}`)
    : '无饵槽';
  const sText = streakBadgeText(st.streak);
  const extBuffs = getLiveExternalBuffs(activeSpot);
  const buffPillsHtml = extBuffs.pills
    .map(p => `<span class="df-buff-pill ${p.kind === 'event' ? 'event' : p.kind === 'library' ? 'library' : ''}">${esc(p.text)}</span>`)
    .join('');

  statusBarEl.innerHTML = `
    <span><b>${esc(activeSpot?.name || '大丰河畔')}</b></span>
    <span class="df-fish-tag">${esc(bonusTag)}</span>
    ${sText ? `<span class="df-streak-pill">${esc(sText)}</span>` : ''}
    ${buffPillsHtml}
    <span class="df-fish-sep"></span>
    <span>${esc(rod.name)} · ${esc(baitTxt)}</span>
    <span>Lv.${lvl} · <span class="df-fish-coin">${save.coins} 渔币</span></span>
    <button class="df-fish-btn-sm pri" data-act="hub">图鉴与商店 (B)</button>
    <button class="df-fish-btn-sm" data-act="exit">收竿 (Esc)</button>
  `;
  statusBarEl.querySelector('[data-act="hub"]').onclick = () => openFishingHub('dex');
  statusBarEl.querySelector('[data-act="exit"]').onclick = () => stopFishing();
  statusBarEl.classList.add('show');

  if (reelStreakEl) {
    if (sText) {
      reelStreakEl.textContent = sText;
      reelStreakEl.classList.add('show');
    } else {
      reelStreakEl.classList.remove('show');
    }
  }
}

function syncPhaseUI() {
  if (!uiRoot) return;
  updateStatusBar();
  castBoxEl.classList.toggle('show', phase === 'casting');
  biteBadgeEl.classList.toggle('show', phase === 'bite');
  reelWrapEl.classList.toggle('show', phase === 'reeling');
  resultCardEl.classList.toggle('show', phase === 'result');
  if (phase !== 'casting') {
    castFillEl.style.width = '0%';
    castFillEl.classList.remove('is-max');
    castPctEl.classList.remove('is-max');
  }
  if (phase === 'casting') {
    const isMax = st.charging && st.castPower >= 0.9;
    castPctEl.textContent = st.charging
      ? (isMax ? 'MAX 满力' : `${Math.round(st.castPower * 100)}%`)
      : '按住空格 / 左键';
    castPctEl.classList.toggle('is-max', isMax);
    castFillEl.classList.toggle('is-max', isMax);
  }
}

function showMaxCastTag() {
  if (!maxCastTagEl) return;
  st.maxCastTagT = 1.45;
  maxCastTagEl.classList.remove('show');
  void maxCastTagEl.offsetWidth;
  maxCastTagEl.classList.add('show');
}

function showChestBanner() {
  if (!chestBannerEl) return;
  st.chestBannerT = 2.15;
  chestBannerEl.classList.remove('show');
  void chestBannerEl.offsetWidth;
  chestBannerEl.classList.add('show');
}

function updateReelLiveStatus(catching, onChest) {
  if (!reelStatusEl) return;
  let text = '拉回绿区';
  let cls = 'df-reel-status warn';
  if (st.progress >= 0.88) {
    text = '即将起鱼！';
    cls = 'df-reel-status imminent';
  } else if (st.progress >= 0.75) {
    text = '稳住，快上岸了！';
    cls = 'df-reel-status climax';
  } else if (onChest && st.chestActive && !st.chestGot) {
    text = `吸取宝箱 ${Math.round(st.chestProgress * 100)}%`;
    cls = 'df-reel-status climax';
  } else if (catching && st.perfect) {
    text = '完美锁鱼中';
    cls = 'df-reel-status';
  } else if (catching) {
    text = '稳步收线中';
    cls = 'df-reel-status';
  }
  if (reelStatusEl.textContent !== text) reelStatusEl.textContent = text;
  if (reelStatusEl.className !== cls) reelStatusEl.className = cls;
}

// ---------- Stardew Valley Vertical Minigame Canvas Renderer ----------
function drawReelCanvas() {
  if (!reelCtx) return;
  const g = reelCtx;
  const W = reelCanvas.width, H = reelCanvas.height;
  g.clearRect(0, 0, W, H);

  const trackX = 12, trackY = 12, trackW = 54, trackH = H - 24;
  const progX = 76, progY = 12, progW = 24, progH = H - 24;

  // Clean sunlit aqua water column
  const wGrad = g.createLinearGradient(0, trackY, 0, trackY + trackH);
  wGrad.addColorStop(0, '#5ad0ee');
  wGrad.addColorStop(0.45, '#1f92c2');
  wGrad.addColorStop(1, '#105886');
  g.fillStyle = wGrad;
  g.fillRect(trackX, trackY, trackW, trackH);

  // Subtle depth lines
  g.strokeStyle = 'rgba(255,255,255,0.16)';
  g.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const ly = trackY + (trackH * i) / 6;
    g.beginPath(); g.moveTo(trackX, ly); g.lineTo(trackX + trackW, ly); g.stroke();
  }

  // Crisp light-mode slate hairline border around water track
  g.strokeStyle = '#c8cfd6';
  g.lineWidth = 2;
  g.strokeRect(trackX - 0.5, trackY - 0.5, trackW + 1, trackH + 1);

  const catching = st.fishPos >= st.barPos - 0.025 && st.fishPos <= st.barPos + st.barH + 0.025;

  // Green Capture Bar
  const barPxH = st.barH * trackH;
  const barPxY = trackY + trackH - (st.barPos + st.barH) * trackH;
  const shakeX = catching ? 0 : Math.sin(st.reelElapsed * 55) * 1.4;
  const bGrad = g.createLinearGradient(trackX, 0, trackX + trackW, 0);
  if (catching) {
    bGrad.addColorStop(0, '#44d962');
    bGrad.addColorStop(0.5, '#88ff78');
    bGrad.addColorStop(1, '#36c454');
  } else {
    bGrad.addColorStop(0, 'rgba(148,186,92,0.72)');
    bGrad.addColorStop(0.5, 'rgba(184,209,112,0.78)');
    bGrad.addColorStop(1, 'rgba(128,163,76,0.72)');
  }
  g.fillStyle = bGrad;
  g.fillRect(trackX + 3 + shakeX, barPxY, trackW - 6, barPxH);
  g.strokeStyle = catching ? '#edffe2' : '#536b32';
  g.lineWidth = 1.8;
  g.strokeRect(trackX + 3 + shakeX, barPxY, trackW - 6, barPxH);
  if (st.activeBarBonus > 0.005) {
    // Subtle luminous focus rim showing active food/library green-bar boost
    g.strokeStyle = 'rgba(0, 140, 255, 0.72)';
    g.lineWidth = 1.5;
    g.strokeRect(trackX + 1.5 + shakeX, barPxY - 1.5, trackW - 3, barPxH + 3);
  }

  // Treasure Chest inside water column
  if (st.chestActive && !st.chestGot) {
    const cy = trackY + trackH - st.chestPos * trackH;
    const cx = trackX + trackW * 0.5;
    g.save();
    g.fillStyle = 'rgba(255,215,75,0.34)';
    g.beginPath(); g.arc(cx, cy, 15, 0, TAU); g.fill();
    g.fillStyle = '#8c531e';
    g.fillRect(cx - 11, cy - 8, 22, 16);
    g.strokeStyle = '#ffda63';
    g.lineWidth = 2;
    g.strokeRect(cx - 11, cy - 8, 22, 16);
    g.fillStyle = '#ffe57a';
    g.fillRect(cx - 11, cy - 2, 22, 3);
    g.fillRect(cx - 3, cy - 4, 6, 7);
    g.fillStyle = '#24160a';
    g.fillRect(cx - 13, cy + 10, 26, 5);
    g.fillStyle = '#ffd54a';
    g.fillRect(cx - 12, cy + 11, 24 * clamp(st.chestProgress, 0, 1), 3);
    g.restore();
  } else if (st.chestGot) {
    g.fillStyle = '#fff5cc';
    g.font = 'bold 11px sans-serif';
    g.textAlign = 'center';
    g.fillText('宝箱✓', trackX + trackW * 0.5, trackY + 13);
  }

  // Fish sprite inside water column
  const fy = trackY + trackH - st.fishPos * trackH;
  const fx = trackX + trackW * 0.5;
  const fish = st.encounter?.fish;
  const isLegend = fish?.rarity === 'legendary';
  g.save();
  g.translate(fx, fy);
  const tilt = clamp(-st.fishVel * 0.35, -0.42, 0.42);
  g.rotate(tilt);
  g.fillStyle = isLegend ? '#ff9f2e' : (fish?.accent || '#2f6587');
  g.beginPath();
  g.moveTo(-10, 0); g.lineTo(-19, -7); g.lineTo(-19, 7); g.closePath(); g.fill();
  g.fillStyle = isLegend ? '#ffe066' : (fish?.color || '#4cb5e6');
  g.beginPath();
  g.ellipse(0, 0, 13, 8.5, 0, 0, TAU); g.fill();
  g.strokeStyle = isLegend ? '#a84708' : '#18374a';
  g.lineWidth = 1.6; g.stroke();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(6.5, -2, 2.5, 0, TAU); g.fill();
  g.fillStyle = '#141d24';
  g.beginPath(); g.arc(7.3, -2, 1.2, 0, TAU); g.fill();
  if (isLegend) {
    g.fillStyle = '#ffd847';
    g.strokeStyle = '#7d3a08';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-6, -9); g.lineTo(-4, -15); g.lineTo(0, -11); g.lineTo(4, -15); g.lineTo(6, -9);
    g.closePath(); g.fill(); g.stroke();
  }
  g.restore();

  // Right-side vertical catch progress meter with 75%->100% climax glow
  const p = clamp(st.progress, 0, 1);
  const pH = p * progH;
  const climax = p >= 0.75 ? clamp((p - 0.75) / 0.25, 0, 1) : 0;

  g.fillStyle = '#ebebf0';
  g.fillRect(progX, progY, progW, progH);

  g.save();
  if (climax > 0) {
    const pulse = 0.65 + Math.sin(st.reelElapsed * 14) * 0.35;
    g.shadowColor = p >= 0.88 ? 'rgba(0,102,204,0.55)' : 'rgba(218,160,34,0.6)';
    g.shadowBlur = 8 + climax * 10 * pulse;
  }
  const r = p < 0.5 ? 232 : Math.round(mix(232, 46, (p - 0.5) * 2));
  const gr = p < 0.5 ? Math.round(mix(72, 198, p * 2)) : Math.round(mix(198, 212, (p - 0.5) * 2));
  const b = p < 0.5 ? 58 : Math.round(mix(58, 112, (p - 0.5) * 2));
  g.fillStyle = p >= 0.9 ? '#0077ed' : `rgb(${r},${gr},${b})`;
  g.fillRect(progX + 2, progY + progH - pH, progW - 4, pH);
  g.restore();

  // Specular highlight strip + climax rising shimmer
  g.fillStyle = `rgba(255,255,255,${0.32 + climax * 0.25})`;
  g.fillRect(progX + 4, progY + progH - pH, 4, pH);
  if (climax > 0 && pH > 16) {
    const sweepY = progY + progH - ((st.reelElapsed * 1.8) % 1) * pH;
    g.fillStyle = `rgba(255,255,255,${0.38 * climax})`;
    g.fillRect(progX + 2, sweepY - 6, progW - 4, 12);
  }

  g.strokeStyle = climax > 0 ? (p >= 0.88 ? '#0066cc' : '#d4941a') : '#c8cfd6';
  g.lineWidth = 2;
  g.strokeRect(progX - 0.5, progY - 0.5, progW + 1, progH + 1);

  if (st.perfect) {
    g.fillStyle = '#c48a12';
    g.font = 'bold 11px sans-serif';
    g.textAlign = 'center';
    g.fillText('★', progX + progW * 0.5, progY + 12);
  }
}

// ---------- Real Fish Photo Helper ----------
function fishPhotoHtml(fish, {silhouette = false, size = 56, alt = ''} = {}) {
  const src = FISH_IMAGES[fish.id];
  if (src) {
    const label = alt || (silhouette ? '未解锁鱼种剪影' : fish.name);
    const credit = !silhouette && CREDIT_BY_ID[fish.id] ? ` title="${esc(CREDIT_BY_ID[fish.id].title)} (${esc(CREDIT_BY_ID[fish.id].license)})"` : '';
    return `<img src="${src}" alt="${esc(label)}" loading="lazy" decoding="async"${credit}>`;
  }
  return makeFishSvg(fish, {silhouette, size});
}

// ---------- Apple-Light Joyful Catch Showcase Card ----------
function cancelResultAnim() {
  if (resultAnimId) {
    cancelAnimationFrame(resultAnimId);
    resultAnimId = 0;
  }
}

function renderResultCard({animate = true} = {}) {
  cancelResultAnim();
  if (!resultCardEl || !st.lastResult) return;
  const r = st.lastResult;
  const fish = r.fish;
  const rMeta = RARITY_META[fish.rarity];
  const sMeta = STAR_META[r.star] || STAR_META[0];
  const lvlInfo = levelFromXp(save.xp);
  const credit = CREDIT_BY_ID[fish.id];

  const starRepeat = r.star > 0 ? '★'.repeat(r.star) : '';
  const rareBorder = fish.rarity === 'legendary' ? '#d9a02b' : fish.rarity === 'epic' ? '#a06cd5' : fish.rarity === 'rare' ? '#0066cc' : '#e0e0e0';
  const rarePillStyle =
    fish.rarity === 'legendary' ? 'background:#fff8e6;color:#8a5600;border-color:#e0b34c' :
    fish.rarity === 'epic' ? 'background:#f7f2ff;color:#6b3fa0;border-color:#d8c4f2' :
    fish.rarity === 'rare' ? 'background:#eef5ff;color:#0066cc;border-color:#b8d7fa' :
    'background:#f5f5f7;color:#515154;border-color:#e0e0e0';

  const milestoneHtml = r.unlockedMilestones && r.unlockedMilestones.length > 0
    ? `<div class="df-res-milestone">
        <div class="df-res-ms-kicker">达成垂钓里程碑 · 奖励已立即入账</div>
        ${r.unlockedMilestones.map(m => `
          <div class="df-res-ms-item">
            <span><b>${esc(m.title)}</b> · ${esc(m.desc)}</span>
            <span class="df-res-ms-rew">${esc(m.rewardText)}</span>
          </div>`).join('')}
      </div>`
    : '';

  const chestHtml = r.chestLoot
    ? `<div class="df-res-chest"><b>沉水宝箱战利品：</b>+${r.chestLoot.coins} 渔币${r.chestLoot.baitText ? ' · ' + esc(r.chestLoot.baitText) : ''}${r.chestLoot.relic ? ' · 河畔古玩「' + esc(r.chestLoot.relic.name) + '」' : ''}</div>`
    : '';

  const sellLabel = r.sold ? '已售出' : `立即出售 (+${r.value} 渔币)`;
  const displayCoins = r.totalHeadlineCoins || r.value;
  const startCoins = animate ? 0 : displayCoins;
  const initialXpPct = animate ? Math.round((r.prevXpProgress || 0) * 100) : Math.round(lvlInfo.progress * 100);
  const targetXpPct = Math.round(lvlInfo.progress * 100);

  resultCardEl.innerHTML = `
    <div class="df-res-hero" style="--rar-col:${rareBorder}">
      ${fishPhotoHtml(fish, {size: 96, alt: fish.name})}
      ${credit ? `<div class="df-res-hero-cap">${esc(fish.latinOrAlias)} · ${esc(credit.license)}</div>` : ''}
      ${r.star > 0 ? `<div class="df-res-star" title="${sMeta.label}">${starRepeat} ${sMeta.label}</div>` : ''}
    </div>
    <div class="df-res-badges">
      <span class="df-badge" style="${rarePillStyle}">${rMeta.label}</span>
      ${r.perfect ? `<span class="df-badge df-badge-perf">完美捕捞</span>` : ''}
      ${r.isNewSpecies ? `<span class="df-badge df-badge-new">新图鉴</span>` : ''}
      ${r.isNewRecord && !r.isNewSpecies ? `<span class="df-badge df-badge-rec">新纪录</span>` : ''}
      ${r.streak >= 2 ? `<span class="df-badge df-badge-streak">连杆 ×${r.streak} · 渔币 +${r.streakCoinPct}%</span>` : ''}
    </div>
    <div class="df-res-head-row">
      <div style="min-width:0">
        <div class="df-res-name">${esc(fish.name)}</div>
        <div class="df-res-sub">${esc(fish.latinOrAlias)}</div>
      </div>
      <div class="df-res-payout">
        <span class="df-res-payout-lbl">${r.instantBonusCoins > 0 ? '本次总收益估值' : '本次渔获估值'}</span>
        <div class="df-res-payout-val" id="dfCoinTick">+${startCoins} 渔币</div>
      </div>
    </div>
    <div class="df-res-stats">
      <div class="df-res-stat"><span>体长</span><b>${r.lengthCm} cm</b></div>
      <div class="df-res-stat"><span>单鱼售价</span><b>${r.value} 渔币</b></div>
      <div class="df-res-stat"><span>获得经验</span><b>+${r.xpGain} XP</b></div>
    </div>
    <div class="df-xp-wrap ${r.leveledUp ? 'leveled' : ''}">
      <div class="df-xp-head">
        <span class="df-xp-lvl">垂钓 Lv.${lvlInfo.level}${r.leveledUp ? `<span class="df-xp-up-tag">垂钓升级 Lv.${lvlInfo.level}</span>` : ''}</span>
        <span class="df-xp-meta">${lvlInfo.nextReq ? `${save.xp} / ${lvlInfo.nextReq} XP` : '已满级 MAX'}</span>
      </div>
      <div class="df-xp-track"><div class="df-xp-fill" id="dfXpFill" style="width:${initialXpPct}%"></div></div>
    </div>
    ${milestoneHtml}
    ${chestHtml}
    <div class="df-res-lore">${esc(fish.lore)}</div>
    <div class="df-res-actions">
      <button class="df-btn df-btn-pri" data-act="again">继续抛竿 (Space)</button>
      <button class="df-btn df-btn-gold" data-act="sell" ${r.sold ? 'disabled' : ''}>${sellLabel}</button>
      <button class="df-btn df-btn-sec" data-act="hub">图鉴与商店 (B)</button>
      <button class="df-btn df-btn-sec" data-act="exit">收竿 (Esc)</button>
    </div>
  `;

  resultCardEl.querySelector('[data-act="again"]').onclick = () => enterCastingPhase();
  resultCardEl.querySelector('[data-act="sell"]').onclick = () => {
    if (r.sold) return;
    const idx = save.creel.findIndex(item => item.uid === r.uid);
    if (idx >= 0) save.creel.splice(idx, 1);
    save.coins += r.value;
    save.stats.totalEarned += r.value;
    r.sold = true;
    persist();
    playFishSfx('buy');
    deps.toast?.(`售出 ${fish.name}，获得 +${r.value} 渔币！`, 1500);
    renderResultCard({animate: false});
    updateStatusBar();
  };
  resultCardEl.querySelector('[data-act="hub"]').onclick = () => openFishingHub('dex');
  resultCardEl.querySelector('[data-act="exit"]').onclick = () => stopFishing();

  // Animate coin counter tick-up & XP bar fill smoothly
  if (animate) {
    const coinEl = resultCardEl.querySelector('#dfCoinTick');
    const xpEl = resultCardEl.querySelector('#dfXpFill');
    const durMs = 680;
    const t0 = performance.now();
    const stepAnim = now => {
      if (phase !== 'result') { resultAnimId = 0; return; }
      const u = clamp((now - t0) / durMs, 0, 1);
      const eased = 1 - Math.pow(1 - u, 3);
      if (coinEl) {
        coinEl.textContent = `+${Math.round(displayCoins * eased)} 渔币`;
      }
      if (u < 1) {
        resultAnimId = requestAnimationFrame(stepAnim);
      } else {
        resultAnimId = 0;
      }
    };
    resultAnimId = requestAnimationFrame(stepAnim);

    if (xpEl) {
      requestAnimationFrame(() => {
        if (r.leveledUp) {
          xpEl.style.width = '100%';
          setTimeout(() => {
            if (phase === 'result' && xpEl.isConnected) {
              xpEl.style.transition = 'none';
              xpEl.style.width = '0%';
              void xpEl.offsetWidth;
              xpEl.style.transition = 'width .68s cubic-bezier(.16,1,.3,1)';
              xpEl.style.width = `${targetXpPct}%`;
            }
          }, 360);
        } else {
          xpEl.style.width = `${targetXpPct}%`;
        }
      });
    }
  }
}

// ---------- Apple-Light Encyclopedia, Tackle Shop, Milestones & Fast-Travel Hub ----------
function renderHub() {
  if (!hubModalEl) return;
  if (!hubOpen) {
    hubModalEl.classList.remove('show');
    return;
  }
  const lvlInfo = levelFromXp(save.xp);
  const dexCount = Object.keys(save.dex).length;
  const msDone = FISHING_MILESTONES.filter(m => !!save.milestones[m.id]).length;
  const cVal = creelValue();
  const extBuffs = getLiveExternalBuffs(activeSpot);

  let bodyHtml = '';
  if (extBuffs.pills.length > 0) {
    bodyHtml += `
      <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:9px 13px;border-radius:12px;background:#ffffff;border:1px solid #d2e4fa;margin-bottom:12px;font-size:12px">
        <b style="color:#0055b3;font-size:12px">当前生效联动增益</b>
        ${extBuffs.pills.map(p => `<span class="df-buff-pill ${p.kind === 'event' ? 'event' : p.kind === 'library' ? 'library' : ''}">${esc(p.text)}</span>`).join('')}
      </div>`;
  }
  if (save.creel.length > 0 && (hubTab === 'dex' || hubTab === 'shop')) {
    bodyHtml += `
      <div class="df-creel-bar">
        <span>鱼护中共有 <b>${save.creel.length}</b> 条渔获，预计可售 <b style="color:#9a6700">${cVal} 渔币</b></span>
        <button class="df-btn df-btn-gold" style="padding:7px 15px;font-size:12.5px" data-act="sellAll">一键出售全部渔获 (+${cVal})</button>
      </div>`;
  }

  if (hubTab === 'dex') {
    const filters = [
      ['all', `全部 (${FISH_SPECIES.length})`],
      ['common', '普通'], ['uncommon', '精良'], ['rare', '稀有'], ['epic', '史诗'], ['legendary', '传说鱼王']
    ];
    bodyHtml += `<div class="df-filters">${filters.map(([k, l]) =>
      `<button class="df-fbtn ${dexFilter === k ? 'active' : ''}" data-filter="${k}">${l}</button>`
    ).join('')}</div><div class="df-dex-grid">`;

    for (const f of FISH_SPECIES) {
      if (dexFilter !== 'all' && f.rarity !== dexFilter) continue;
      const rec = save.dex[f.id];
      const rMeta = RARITY_META[f.rarity];
      const watersStr = f.waters.map(w => WATER_LABEL[w] || w).join(' / ');
      const timesStr = f.times.map(t => TIME_LABEL[t] || t).join('·');
      const rareColor = f.rarity === 'legendary' ? '#d9a02b' : f.rarity === 'epic' ? '#8c5ad0' : f.rarity === 'rare' ? '#0066cc' : '#d2d2d7';
      if (rec) {
        const sMeta = STAR_META[rec.bestStar || 0];
        bodyHtml += `
          <div class="df-dex-card" style="--rar-col:${rareColor}">
            <div class="df-dex-ic">${fishPhotoHtml(f, {size: 56})}</div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <b style="font-size:14.5px;color:#1d1d1f">${esc(f.name)}</b>
                <span class="df-badge" style="font-size:10.5px;padding:2px 7px;border-color:${rareColor};color:${f.rarity === 'legendary' ? '#8a5600' : f.rarity === 'rare' ? '#0066cc' : '#515154'}">${rMeta.label}</span>
                ${rec.bestStar > 0 ? `<span style="color:#b07400;font-weight:700;font-size:11.5px">★ ${sMeta.label}</span>` : ''}
              </div>
              <div style="font-size:11.5px;color:#6e6e73;margin:4px 0">已钓 ${rec.count} 次 · 最长 <b style="color:#1d1d1f">${rec.maxCm} cm</b> · 难度 ${f.difficulty}</div>
              <div style="font-size:11.5px;color:#515154;line-height:1.45">${esc(f.lore)}</div>
            </div>
          </div>`;
      } else {
        bodyHtml += `
          <div class="df-dex-card locked">
            <div class="df-dex-ic">${fishPhotoHtml(f, {silhouette: true, size: 56})}<span class="df-dex-q">?</span></div>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px">
                <b style="font-size:14px;color:#6e6e73">未解锁鱼种</b>
                <span class="df-badge" style="font-size:10.5px;padding:2px 7px">${rMeta.label}</span>
              </div>
              <div style="font-size:11.5px;color:#6e6e73;margin-top:4px">水域：${esc(watersStr)}</div>
              <div style="font-size:11.5px;color:#6e6e73">时段：${esc(timesStr)}${f.weathers.includes('rain') ? ' · 雨天加权' : ''}</div>
            </div>
          </div>`;
      }
    }
    bodyHtml += `</div><div class="df-dex-credits">图鉴实景与博物插画来源：Wikimedia Commons 开源/公有领域/CC 协议摄影与科学绘本（共收录 ${FISH_CREDITS.length} 种，悬停已解锁鱼种照片可查看作者与许可信息）。</div>`;
  } else if (hubTab === 'shop') {
    bodyHtml += `<div class="df-shop-sec"><h3>五级进阶鱼竿</h3><div class="df-rod-list">`;
    for (const rod of FISHING_RODS) {
      const owned = save.ownedRods.includes(rod.id);
      const equipped = save.rodId === rod.id;
      const canLvl = lvlInfo.level >= rod.reqLevel;
      const canBuy = !owned && canLvl && save.coins >= rod.price;
      let btnHtml = '';
      if (equipped) btnHtml = `<button class="df-btn df-btn-sec" disabled>当前装备中</button>`;
      else if (owned) btnHtml = `<button class="df-btn df-btn-pri" data-equip-rod="${rod.id}">装备此竿</button>`;
      else if (!canLvl) btnHtml = `<button class="df-btn df-btn-sec" disabled>需垂钓 Lv.${rod.reqLevel} (${rod.price} 渔币)</button>`;
      else btnHtml = `<button class="df-btn df-btn-gold" data-buy-rod="${rod.id}" ${canBuy ? '' : 'style="opacity:.62"'}>购买 (${rod.price} 渔币)</button>`;

      bodyHtml += `
        <div class="df-rod-card ${equipped ? 'equipped' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="font-size:15px;display:flex;align-items:center;gap:7px;color:#1d1d1f">
              <span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${rod.color};border:2px solid ${rod.tipColor}"></span>
              ${esc(rod.name)}
            </b>
            <span class="df-badge">T${rod.tier}</span>
          </div>
          <div style="font-size:12px;color:#515154;line-height:1.48">${esc(rod.desc)}</div>
          <div style="font-size:11.5px;color:#6e6e73">
            绿条宽度 ${Math.round(rod.barHeight * 100)}% · 咬钩 ×${rod.biteSpeed.toFixed(2)} · 稀有 +${Math.round(rod.rareBonus * 100)}%
            <div class="df-stat-bar"><i style="width:${Math.round((rod.barHeight / 0.36) * 100)}%"></i></div>
          </div>
          ${btnHtml}
        </div>`;
    }
    bodyHtml += `</div></div>`;

    const rod = currentRod();
    bodyHtml += `<div class="df-shop-sec"><h3>精选鱼饵 ${rod.allowBait ? '' : '<span style="font-size:12px;color:#6e6e73;font-weight:500">（当前竹节竿无饵槽，升至玻璃钢竿解锁）</span>'}</h3><div class="df-rod-list">`;
    for (const bait of FISHING_BAITS) {
      const qty = bait.id === 'none' ? '无限' : (save.baits[bait.id] || 0);
      const eq = save.baitId === bait.id && (bait.id === 'none' || rod.allowBait);
      bodyHtml += `
        <div class="df-rod-card ${eq ? 'equipped' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <b style="font-size:14.5px;color:#1d1d1f">${esc(bait.name)}</b>
            <span style="font-size:12px;color:#6e6e73">持有：<b style="color:#1d1d1f">${qty}</b></span>
          </div>
          <div style="font-size:12px;color:#515154;line-height:1.45">${esc(bait.desc)}</div>
          <div style="display:flex;gap:7px;margin-top:auto">
            ${bait.price > 0 ? `<button class="df-btn df-btn-gold" style="flex:1;padding:7px 10px;font-size:12px" data-buy-bait="${bait.id}">购 ${bait.pack} 份 (${bait.price})</button>` : ''}
            <button class="df-btn ${eq ? 'df-btn-sec' : 'df-btn-pri'}" style="flex:1;padding:7px 10px;font-size:12px" data-equip-bait="${bait.id}" ${eq ? 'disabled' : ''}>${eq ? '使用中' : '装备'}</button>
          </div>
        </div>`;
    }
    bodyHtml += `</div></div>`;

    const ownedRelics = RELIC_ITEMS.filter(it => (save.relics[it.id] || 0) > 0);
    if (ownedRelics.length) {
      bodyHtml += `<div class="df-shop-sec"><h3>河畔宝箱古玩收藏</h3><div class="df-spot-grid">` +
        ownedRelics.map(it => `
          <div class="df-spot-card">
            <div><b style="color:#1d1d1f">${esc(it.name)}</b> <span style="font-size:12px;color:#9a6700;font-weight:700">×${save.relics[it.id]}</span></div>
            <div style="font-size:12px;color:#515154;line-height:1.45">${esc(it.desc)}</div>
          </div>`).join('') + `</div></div>`;
    }
  } else if (hubTab === 'milestones') {
    bodyHtml += `<div class="df-ms-grid">`;
    for (const m of FISHING_MILESTONES) {
      const done = !!save.milestones[m.id];
      bodyHtml += `
        <div class="df-ms-card ${done ? 'done' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <b style="font-size:14.5px;color:#1d1d1f">${esc(m.title)}</b>
            <span class="df-badge ${done ? 'df-badge-perf' : ''}">${done ? '已达成' : '未解锁'}</span>
          </div>
          <div style="font-size:12px;color:#515154;line-height:1.45">${esc(m.desc)}</div>
          <div style="font-size:12px;color:#9a6700;font-weight:700;margin-top:auto">奖励：${esc(m.rewardText)}</div>
        </div>`;
    }
    bodyHtml += `</div>`;
  } else {
    const player = deps.p;
    bodyHtml += `<div class="df-spot-grid">`;
    for (const s of FISHING_SPOTS) {
      const distTxt = player ? (() => {
        const d = Math.hypot(player.x - s.x, player.z - s.z);
        return d >= 1000 ? `${(d / 1000).toFixed(1)} km` : `${Math.round(d)} m`;
      })() : '';
      bodyHtml += `
        <div class="df-spot-card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px">
              <span class="df-badge">${WATER_LABEL[s.waterType] || '河岸'} · ${esc(s.region)}</span>
              <span style="font-size:11.5px;color:#6e6e73">${distTxt}</span>
            </div>
            <b style="font-size:14.5px;display:block;margin-bottom:3px;color:#1d1d1f">${esc(s.name)}</b>
            <div style="font-size:12px;color:#515154;line-height:1.45">${esc(s.subtitle)}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px">
            <span style="font-size:11.5px;color:#9a6700;font-weight:600">稀有幸运 +${Math.round((s.luckBonus || 0) * 100)}%</span>
            <button class="df-btn df-btn-pri" style="padding:6px 14px;font-size:12px" data-tp-spot="${s.id}">前往钓点</button>
          </div>
        </div>`;
    }
    bodyHtml += `</div>`;
  }

  hubModalEl.innerHTML = `
    <div class="df-hub" role="dialog" aria-label="大丰垂钓图鉴与渔具店">
      <div class="df-hub-head">
        <div class="df-hub-title">大丰垂钓手账 <span class="df-hub-sub">图鉴 ${dexCount}/${FISH_SPECIES.length} · 完美 ${save.stats.perfectCount} 次 · 最高连杆 ×${save.stats.bestStreak || 0}</span></div>
        <div class="df-hub-meta">
          <span class="df-lvl-pill">垂钓 Lv.${lvlInfo.level}${lvlInfo.nextReq ? ` (${save.xp}/${lvlInfo.nextReq})` : ' MAX'}</span>
          <span class="df-coin-pill">${save.coins} 渔币</span>
          <button class="df-hub-close" data-act="close" aria-label="关闭">×</button>
        </div>
      </div>
      <div class="df-hub-tabs">
        <button class="df-tab ${hubTab === 'dex' ? 'active' : ''}" data-tab="dex">渔获图鉴 (${dexCount}/${FISH_SPECIES.length})</button>
        <button class="df-tab ${hubTab === 'shop' ? 'active' : ''}" data-tab="shop">渔具商店</button>
        <button class="df-tab ${hubTab === 'milestones' ? 'active' : ''}" data-tab="milestones">垂钓里程碑 (${msDone}/${FISHING_MILESTONES.length})</button>
        <button class="df-tab ${hubTab === 'spots' ? 'active' : ''}" data-tab="spots">大丰钓点 (${FISHING_SPOTS.length})</button>
      </div>
      <div class="df-hub-body">${bodyHtml}</div>
    </div>
  `;

  hubModalEl.querySelector('[data-act="close"]').onclick = closeHub;
  hubModalEl.querySelectorAll('[data-tab]').forEach(btn => {
    btn.onclick = () => { hubTab = btn.dataset.tab; renderHub(); };
  });
  hubModalEl.querySelectorAll('[data-filter]').forEach(btn => {
    btn.onclick = () => { dexFilter = btn.dataset.filter; renderHub(); };
  });
  hubModalEl.querySelector('[data-act="sellAll"]')?.addEventListener('click', () => {
    const val = creelValue();
    const count = save.creel.length;
    if (!count) return;
    save.creel = [];
    save.coins += val;
    save.stats.totalEarned += val;
    persist();
    playFishSfx('buy');
    deps.toast?.(`已售出全部 ${count} 条渔获，入账 +${val} 渔币！`, 1800);
    updateStatusBar();
    renderHub();
  });
  hubModalEl.querySelectorAll('[data-buy-rod]').forEach(btn => {
    btn.onclick = () => {
      const rod = ROD_BY_ID[btn.dataset.buyRod];
      if (!rod) return;
      if (save.coins < rod.price) {
        deps.toast?.(`渔币不足，还差 ${rod.price - save.coins} 渔币（可先出售鱼护渔获）`, 1800);
        return;
      }
      save.coins -= rod.price;
      if (!save.ownedRods.includes(rod.id)) save.ownedRods.push(rod.id);
      save.rodId = rod.id;
      persist();
      syncRodColors();
      playFishSfx('buy');
      deps.toast?.(`购入并装备「${rod.name}」！`, 1800);
      updateStatusBar();
      renderHub();
    };
  });
  hubModalEl.querySelectorAll('[data-equip-rod]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.equipRod;
      if (!save.ownedRods.includes(id)) return;
      save.rodId = id;
      persist();
      syncRodColors();
      playFishSfx('hook');
      deps.toast?.(`已切换鱼竿：${ROD_BY_ID[id].name}`, 1300);
      updateStatusBar();
      renderHub();
    };
  });
  hubModalEl.querySelectorAll('[data-buy-bait]').forEach(btn => {
    btn.onclick = () => {
      const b = BAIT_BY_ID[btn.dataset.buyBait];
      if (!b) return;
      if (save.coins < b.price) {
        deps.toast?.(`渔币不足，还差 ${b.price - save.coins} 渔币`, 1500);
        return;
      }
      save.coins -= b.price;
      save.baits[b.id] = (save.baits[b.id] || 0) + b.pack;
      if (currentRod().allowBait) save.baitId = b.id;
      persist();
      playFishSfx('buy');
      deps.toast?.(`购入 ${b.name} ×${b.pack}`, 1400);
      updateStatusBar();
      renderHub();
    };
  });
  hubModalEl.querySelectorAll('[data-equip-bait]').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.equipBait;
      if (id !== 'none' && !currentRod().allowBait) {
        deps.toast?.('竹节练习竿无饵槽，升级玻璃钢溪流竿即可装饵！', 1800);
        return;
      }
      if (id !== 'none' && (save.baits[id] || 0) <= 0) {
        deps.toast?.('该鱼饵库存为 0，请先购买补给', 1500);
        return;
      }
      save.baitId = id;
      persist();
      playFishSfx('hook');
      updateStatusBar();
      renderHub();
    };
  });
  hubModalEl.querySelectorAll('[data-tp-spot]').forEach(btn => {
    btn.onclick = () => {
      const spot = FISHING_SPOTS.find(s => s.id === btn.dataset.tpSpot);
      if (!spot) return;
      stopFishing();
      closeHub();
      if (deps.teleportTo) {
        deps.teleportTo({x: spot.x, z: spot.z, yaw: spot.yaw, pitch: -0.1, name: spot.name, level: spot.standY || 0});
      } else if (deps.p) {
        deps.p.x = spot.x; deps.p.z = spot.z; deps.p.yaw = spot.yaw; deps.p.pitch = -0.1;
      }
      deps.toast?.(`已抵达「${spot.name}」，按 E 即可抛竿垂钓！`, 2100);
    };
  });

  hubModalEl.classList.add('show');
}

function closeHub() {
  hubOpen = false;
  if (hubModalEl) hubModalEl.classList.remove('show');
}

// ---------- Fishing State Machine Transitions ----------
function computeWaterLanding(power) {
  const sp = activeSpot;
  if (!sp) return new T.Vector3();
  const fx = Math.sin(sp.yaw), fz = -Math.cos(sp.yaw);
  const desired = mix(Math.max(2.6, (sp.castDist || 5.4) - 1.5), Math.min(11.5, (sp.castDist || 5.4) + 3.6), power);
  let bestDist = sp.castDist || 5.2;
  for (let d = desired; d >= 2.2; d -= 0.45) {
    const wx = sp.x + fx * d, wz = sp.z + fz * d;
    if (isWaterAt(wx, wz, 0)) { bestDist = d; break; }
  }
  const wx = sp.x + fx * bestDist, wz = sp.z + fz * bestDist;
  const wy = terrainY(wx, wz) + waterSurfaceY(wx, wz);
  return new T.Vector3(wx, wy, wz);
}

function enterCastingPhase() {
  cancelResultAnim();
  phase = 'casting';
  st.charging = false;
  st.holding = false;
  st.castPower = 0;
  st.castDir = 1;
  st.cooldown = 0.22;
  st.encounter = null;
  st.leapActive = false;
  st.chestBannerT = 0;
  if (chestBannerEl) chestBannerEl.classList.remove('show');
  if (leapFishGroup) leapFishGroup.visible = false;
  if (bobberGroup) bobberGroup.visible = false;
  if (bobberRing1) bobberRing1.visible = false;
  if (bobberRing2) bobberRing2.visible = false;
  syncRodColors();
  syncPhaseUI();
}

function launchCast() {
  const power = clamp(st.castPower, 0.08, 1);
  st.castPower = power;
  st.charging = false;
  phase = 'flying';
  st.flightT = 0;
  st.flightDur = 0.36 + power * 0.14;
  st.targetPos.copy(computeWaterLanding(power));
  st.startPos.copy(getRodTipWorldPos());
  st.bobberPos.copy(st.startPos);
  if (bobberGroup) bobberGroup.visible = true;
  playFishSfx('cast');
  if (power >= 0.9) {
    playFishSfx('maxcast');
    showMaxCastTag();
  }
  syncPhaseUI();
}

function enterWaitingPhase() {
  phase = 'waiting';
  const rod = currentRod();
  const bait = currentBait();
  const extBuffs = getLiveExternalBuffs(activeSpot);
  const baseWait = 2.2 + Math.random() * 4.3;
  st.waitTimer = clamp(baseWait / (rod.biteSpeed * bait.biteMult * extBuffs.biteSpeedMult), 0.95, 6.8);
  st.bobberPos.copy(st.targetPos);
  triggerSplash(st.bobberPos, 0.76);
  playFishSfx('plop');
  syncPhaseUI();
}

function enterBitePhase() {
  phase = 'bite';
  const phaseNum = deps.getPhase ? deps.getPhase() : (defaultSim.phase || 0);
  const weather = deps.getWeather ? deps.getWeather() : 'clear';
  const lvl = levelFromXp(save.xp).level;
  const rod = currentRod();
  const sb = getStreakBonuses(st.streak);
  const extBuffs = getLiveExternalBuffs(activeSpot);

  const canUnlockLegendViaBuff = extBuffs.legendBonus >= 0.2 && (rod.tier >= 3 || rod.maxRarity === 'legendary');
  const effectiveMaxRarity = canUnlockLegendViaBuff ? 'legendary' : rod.maxRarity;
  const boostedRod = {
    ...rod,
    maxRarity: effectiveMaxRarity,
    rareBonus: (rod.rareBonus || 0) + sb.rareBonus + extBuffs.rareBonus,
    treasureChance: clamp((rod.treasureChance || 0.16) + sb.chestBonus + extBuffs.chestBonus, 0.05, 0.9),
    luck: (rod.luck || 0) + sb.luckBonus + extBuffs.luckBonus,
    damping: (rod.damping || 0) + extBuffs.dampingBonus
  };

  st.encounter = rollFish(activeSpot, boostedRod, currentBait(), {
    phase: phaseNum, weather, castPower: st.castPower, level: lvl
  });

  // Apply real fishingLegendBonus (e.g. 红烧野生河鳗 / 二卯酉河鱼群沸腾) for legendary boss attraction!
  if (
    extBuffs.legendBonus > 0 &&
    boostedRod.maxRarity === 'legendary' &&
    st.encounter?.fish?.rarity !== 'legendary'
  ) {
    const waterType = activeSpot?.waterType || 'canal';
    const nativeLegends = FISH_SPECIES.filter(f => f.rarity === 'legendary' && f.waters.includes(waterType));
    if (nativeLegends.length > 0) {
      const attractChance = clamp(extBuffs.legendBonus * (st.castPower >= 0.9 ? 0.34 : 0.2), 0, 0.24);
      if (Math.random() < attractChance) {
        let pickLegend = nativeLegends[Math.floor(Math.random() * nativeLegends.length)];
        if (activeSpot?.riverName === '二卯酉河') {
          const koi = nativeLegends.find(f => f.id === 'legend_ermy_koi');
          if (koi) pickLegend = koi;
        } else if (activeSpot?.remoteId === 'port' || activeSpot?.riverName === '疏港运河') {
          const bass = nativeLegends.find(f => f.id === 'legend_tide_bass');
          if (bass) pickLegend = bass;
        } else if (activeSpot?.remoteId === 'milu' || activeSpot?.remoteId === 'daymoon') {
          const turtle = nativeLegends.find(f => f.id === 'legend_wetland_turtle');
          if (turtle) pickLegend = turtle;
        }
        const sizeT = clamp(Math.random() * 0.72 + st.castPower * 0.2 + (boostedRod.luck || 0) * 0.14, 0, 1);
        const lengthCm = +(pickLegend.minCm + (pickLegend.maxCm - pickLegend.minCm) * sizeT).toFixed(1);
        st.encounter = {
          ...st.encounter,
          fish: pickLegend,
          lengthCm,
          baseStar: Math.max(st.encounter.baseStar || 0, 1)
        };
      }
    }
  }

  st.biteTimer = st.biteWindow;
  triggerSplash(st.bobberPos, 1.38);
  playFishSfx('bite');
  syncPhaseUI();
}

function enterReelingPhase() {
  phase = 'reeling';
  const rod = currentRod();
  const lvl = levelFromXp(save.xp).level;
  const extBuffs = getLiveExternalBuffs(activeSpot);
  st.activeBarBonus = extBuffs.barBonus;
  st.activeDampingBonus = extBuffs.dampingBonus;
  st.activeFocusStability = extBuffs.focusStability;
  st.barH = clamp(rod.barHeight + (lvl - 1) * 0.008 + extBuffs.barBonus, 0.17, 0.46);
  st.barPos = 0.04;
  st.barVel = 0;
  st.fishPos = 0.25 + Math.random() * 0.45;
  st.fishVel = 0;
  st.fishTarget = clamp(st.fishPos + (Math.random() - 0.5) * 0.4, 0.08, 0.92);
  st.fishTimer = 0.45;
  st.progress = 0.26;
  st.perfect = true;
  st.reelElapsed = 0;
  st.reelTickTimer = 0;
  st.chestActive = false;
  st.chestProgress = 0;
  st.chestGot = false;
  st.chestBannerT = 0;
  st.chestPos = st.fishPos > 0.5 ? (0.16 + Math.random() * 0.28) : (0.56 + Math.random() * 0.28);
  st.hitBannerT = 0.65;
  if (hitBannerEl) hitBannerEl.classList.add('show');
  if (chestBannerEl) chestBannerEl.classList.remove('show');
  playFishSfx('hook');
  triggerSplash(st.bobberPos, 1.05);
  syncPhaseUI();
  updateReelLiveStatus(true, false);
  drawReelCanvas();
}

function consumeOneBait() {
  const rod = currentRod();
  if (!rod.allowBait || save.baitId === 'none') return;
  if ((save.baits[save.baitId] || 0) > 0) {
    save.baits[save.baitId]--;
    if (save.baits[save.baitId] <= 0) {
      deps.toast?.(`${BAIT_BY_ID[save.baitId].name} 已用完，已切换为空钩`, 1600);
      save.baitId = 'none';
    }
  }
}

function evaluateMilestones(ctx) {
  const unlocked = [];
  let bonusCoins = 0;
  for (const m of FISHING_MILESTONES) {
    if (save.milestones[m.id]) continue;
    if (m.check(ctx)) {
      save.milestones[m.id] = Date.now();
      if (m.coins > 0) {
        save.coins += m.coins;
        save.stats.totalEarned += m.coins;
        bonusCoins += m.coins;
      }
      if (m.baits) {
        for (const [bid, amt] of Object.entries(m.baits)) {
          if (BAIT_BY_ID[bid] && amt > 0) {
            save.baits[bid] = (save.baits[bid] || 0) + amt;
          }
        }
      }
      unlocked.push(m);
      if (m.announce) {
        deps.toast?.(`大丰全城喜报！钓起传说鱼王「${ctx.fish.name}」，奖励 +${m.coins} 渔币！`, 3400);
      }
    }
  }
  return {unlocked, bonusCoins};
}

function completeCatch() {
  const enc = st.encounter;
  const fish = enc.fish;
  const rod = currentRod();
  consumeOneBait();

  // Increment Consecutive Catch Streak!
  st.streak += 1;
  save.stats.bestStreak = Math.max(save.stats.bestStreak || 0, st.streak);
  const sb = getStreakBonuses(st.streak);

  // Star quality (0..3)
  let star = enc.baseStar;
  if (st.perfect) star = Math.min(3, star + 1);
  if (star === 2 && rod.iridiumCrit && Math.random() < rod.iridiumCrit) star = 3;
  if (star === 0 && st.castPower >= 0.92) star = 1;

  const sMeta = STAR_META[star];
  const value = Math.round(fish.basePrice * sMeta.mult * sb.coinMult);

  // XP & level-up check
  const prevLvlInfo = levelFromXp(save.xp);
  const prevLvl = prevLvlInfo.level;
  const prevXpProgress = prevLvlInfo.progress;
  const prevRec = save.dex[fish.id];
  const isNewSpecies = !prevRec;
  const isNewRecord = !prevRec || enc.lengthCm > prevRec.maxCm;
  let xpGain = fish.xp;
  if (st.perfect) xpGain = Math.round(xpGain * 2.4);
  if (st.chestGot) xpGain += 25;
  if (isNewSpecies) xpGain += 35;
  if (sb.active) xpGain = Math.round(xpGain * (1 + Math.min(0.5, st.streak * 0.08)));

  save.xp += xpGain;
  const newLvl = levelFromXp(save.xp).level;
  const leveledUp = newLvl > prevLvl;

  // Update Dex & Stats
  save.dex[fish.id] = {
    count: (prevRec?.count || 0) + 1,
    maxCm: Math.max(prevRec?.maxCm || 0, enc.lengthCm),
    bestStar: Math.max(prevRec?.bestStar || 0, star)
  };
  save.stats.totalCaught++;
  if (st.perfect) save.stats.perfectCount++;

  // Put caught fish in creel
  const uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  save.creel.push({uid, fishId: fish.id, lengthCm: enc.lengthCm, star, value});

  // Treasure Chest Loot
  let chestLoot = null;
  let chestCoins = 0;
  if (st.chestGot) {
    save.stats.chestsOpened++;
    const mult = rod.doubleTreasure ? 2 : 1;
    const bonusCoins = Math.round((48 + Math.random() * 145) * mult);
    chestCoins = bonusCoins;
    save.coins += bonusCoins;
    save.stats.totalEarned += bonusCoins;
    const baitKind = Math.random() < 0.6 ? 'wild' : 'magnet';
    const baitAmt = (2 + Math.floor(Math.random() * 3)) * mult;
    save.baits[baitKind] = (save.baits[baitKind] || 0) + baitAmt;
    let relic = null;
    if (Math.random() < 0.58) {
      relic = RELIC_ITEMS[Math.floor(Math.random() * RELIC_ITEMS.length)];
      save.relics[relic.id] = (save.relics[relic.id] || 0) + 1;
    }
    chestLoot = {
      coins: bonusCoins,
      baitText: `${BAIT_BY_ID[baitKind].name} ×${baitAmt}`,
      relic
    };
  }

  // Evaluate Instant Fishing Milestones
  const dexCount = Object.keys(save.dex).length;
  const {unlocked: unlockedMilestones, bonusCoins: milestoneCoins} = evaluateMilestones({
    save,
    fish,
    streak: st.streak,
    perfect: st.perfect,
    chestGot: st.chestGot,
    dexCount
  });

  persist();

  const instantBonusCoins = chestCoins + milestoneCoins;
  st.lastResult = {
    uid,
    fish,
    lengthCm: enc.lengthCm,
    star,
    value,
    xpGain,
    prevXpProgress,
    leveledUp,
    perfect: st.perfect,
    isNewSpecies,
    isNewRecord,
    streak: st.streak,
    streakCoinPct: sb.coinPct,
    streakRarePct: sb.rarePct,
    chestLoot,
    unlockedMilestones,
    instantBonusCoins,
    totalHeadlineCoins: value + instantBonusCoins,
    sold: false
  };

  phase = 'result';
  st.holding = false;
  st.leapActive = true;
  st.leapT = 0;
  st.chestBannerT = 0;
  if (chestBannerEl) chestBannerEl.classList.remove('show');
  if (hitBannerEl) hitBannerEl.classList.remove('show');

  // Launch gleaming 3D leaping fish + celebratory splash burst
  if (leapFishGroup && leapFishBodyMat && leapFishFinMat) {
    leapFishBodyMat.color.set(fish.color);
    leapFishFinMat.color.set(fish.accent || fish.color);
    const isHigh = fish.rarity === 'epic' || fish.rarity === 'legendary';
    leapFishBodyMat.emissive.set(isHigh ? fish.color : '#1b2630');
    leapFishBodyMat.emissiveIntensity = fish.rarity === 'legendary' ? 0.55 : isHigh ? 0.34 : 0.16;
    const scaleFactor = clamp(0.85 + (enc.lengthCm / 110) * 0.75, 0.85, 1.65);
    leapFishGroup.scale.setScalar(scaleFactor);
    if (leapFishHalo) {
      leapFishHalo.visible = isHigh || st.perfect;
      leapFishHalo.material.color.set(fish.rarity === 'legendary' ? 0xffcf4d : st.perfect ? 0x5ab0ff : 0xc48aff);
    }
    leapFishGroup.visible = true;
  }

  triggerSplash(st.bobberPos, 1.65, fish.rarity === 'legendary' || st.perfect);
  playFishSfx('catch', {rarity: fish.rarity, perfect: st.perfect, isNewSpecies});
  if (leveledUp) {
    setTimeout(() => playFishSfx('levelup'), 320);
    deps.toast?.(`垂钓升级！达到 Lv.${newLvl}，绿条宽度与手感提升！`, 2600);
  } else if (unlockedMilestones.length > 0) {
    setTimeout(() => playFishSfx('milestone'), 280);
  }

  renderResultCard({animate: true});
  syncPhaseUI();
}

function handleEscape() {
  const fish = st.encounter?.fish;
  const lostStreak = st.streak >= 2 ? st.streak : 0;
  st.streak = 0;
  consumeOneBait();
  persist();
  playFishSfx('escape');
  deps.toast?.(
    lostStreak
      ? `${fish?.name || '大鱼'} 挣脱游走了（×${lostStreak} 连杆中断），调整节奏再来一竿！`
      : `${fish?.name || '大鱼'} 挣脱鱼线游走了… 再试一竿！`,
    1800
  );
  enterCastingPhase();
  st.cooldown = 0.52;
}

// ---------- 3D Rod, Catenary Line & Bobber Kinematics ----------
function getRodTipWorldPos() {
  if (!rodPivot || !rodTipMesh) return new T.Vector3();
  rodPivot.updateMatrixWorld(true);
  const localTip = new T.Vector3(0, 0, -2.86);
  return localTip.applyMatrix4(rodPivot.matrixWorld);
}

function updateActiveRig3D(dt, p, simObj) {
  if (!rigGroup) return;
  if (phase === 'idle' || !p) {
    rigGroup.visible = false;
    return;
  }
  rigGroup.visible = true;

  const t = simObj?.time || performance.now() * 0.001;
  const yaw = activeSpot ? activeSpot.yaw : p.yaw;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = Math.sin(yaw);
  const baseY = terrainY(p.x, p.z) + (p.h || 0);

  rodPivot.position.set(p.x + rx * 0.34 + fx * 0.36, baseY + 1.24, p.z + rz * 0.34 + fz * 0.36);
  let pitchAng = 0.24;
  let swayYaw = 0;
  let tipBend = 0;

  if (phase === 'casting') {
    pitchAng = 0.28 + (st.charging ? st.castPower * 0.58 : Math.sin(t * 2.2) * 0.03);
    tipBend = st.charging ? -st.castPower * 0.16 : 0;
  } else if (phase === 'flying') {
    pitchAng = mix(0.84, 0.12, Math.min(1, st.flightT * 2.4));
    tipBend = 0.18 * (1 - st.flightT);
  } else if (phase === 'waiting') {
    pitchAng = 0.18 + Math.sin(t * 1.6) * 0.025;
  } else if (phase === 'bite') {
    pitchAng = 0.05 + Math.sin(t * 36) * 0.07;
    tipBend = 0.22;
  } else if (phase === 'reeling') {
    const tug = Math.sin(t * 22) * 0.045;
    pitchAng = 0.22 + (st.holding ? 0.16 : -0.04) + tug;
    swayYaw = (st.fishPos - 0.5) * 0.22;
    tipBend = 0.26 + Math.abs(st.fishVel) * 0.18;
  } else if (phase === 'result') {
    pitchAng = 0.58;
  }

  rodPivot.rotation.order = 'YXZ';
  rodPivot.rotation.set(pitchAng, -yaw + swayYaw, 0);
  rodTipMesh.rotation.x = PI * 0.5 - tipBend;
  rodTipMesh.position.y = -tipBend * 0.36;

  const showBobber = phase === 'flying' || phase === 'waiting' || phase === 'bite' || phase === 'reeling';
  bobberGroup.visible = showBobber;
  lineMesh.visible = showBobber;

  if (showBobber) {
    const tipPos = getRodTipWorldPos();
    if (phase === 'flying') {
      const u = clamp(st.flightT, 0, 1);
      const arcH = Math.sin(u * PI) * (1.35 + st.castPower * 1.2);
      st.bobberPos.lerpVectors(st.startPos, st.targetPos, u);
      st.bobberPos.y += arcH;
      bobberRing1.visible = false;
      bobberRing2.visible = false;
    } else {
      let bobY = st.targetPos.y;
      let offX = 0, offZ = 0;
      if (phase === 'waiting') {
        bobY += Math.sin(t * 3.1) * 0.024;
      } else if (phase === 'bite') {
        bobY -= 0.07 + Math.abs(Math.sin(t * 28)) * 0.07;
        offX = Math.sin(t * 35) * 0.06;
      } else if (phase === 'reeling') {
        const pull = (st.fishPos - 0.5) * 1.1;
        offX = rx * pull + Math.sin(t * 16) * 0.08;
        offZ = rz * pull + Math.cos(t * 14) * 0.08;
        bobY -= 0.03 + Math.abs(Math.sin(t * 18)) * 0.04;
      }
      st.bobberPos.set(st.targetPos.x + offX, bobY, st.targetPos.z + offZ);
      bobberRing1.visible = true;
      bobberRing2.visible = true;
      const rSpeed = phase === 'reeling' || phase === 'bite' ? 1.85 : 0.65;
      const r1 = (t * rSpeed) % 1, r2 = (t * rSpeed + 0.5) % 1;
      bobberRing1.position.set(st.bobberPos.x, st.targetPos.y + 0.025, st.bobberPos.z);
      bobberRing1.scale.setScalar(0.8 + r1 * 4.2);
      bobberRing1.material.opacity = (1 - r1) * 0.58;
      bobberRing2.position.set(st.bobberPos.x, st.targetPos.y + 0.025, st.bobberPos.z);
      bobberRing2.scale.setScalar(0.8 + r2 * 4.2);
      bobberRing2.material.opacity = (1 - r2) * 0.45;
    }

    bobberGroup.position.copy(st.bobberPos);

    const segs = linePositions.length / 3 - 1;
    const slack = phase === 'waiting' ? 0.55 : phase === 'flying' ? 0.25 : 0.07;
    const vib = phase === 'reeling' ? Math.sin(t * 48) * 0.025 : 0;
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const sag = Math.sin(u * PI) * slack;
      linePositions[i * 3] = mix(tipPos.x, st.bobberPos.x, u) + rx * vib * Math.sin(u * PI);
      linePositions[i * 3 + 1] = mix(tipPos.y, st.bobberPos.y + 0.14, u) - sag;
      linePositions[i * 3 + 2] = mix(tipPos.z, st.bobberPos.z, u) + rz * vib * Math.sin(u * PI);
    }
    lineMesh.geometry.attributes.position.needsUpdate = true;
  } else {
    bobberRing1.visible = false;
    bobberRing2.visible = false;
  }

  // Update 14 sparkling expanding water droplets
  for (const d of splashDrops) {
    if (d.life <= 0) continue;
    d.life -= dt;
    if (d.life <= 0) { d.mesh.visible = false; continue; }
    const u = 1 - d.life / d.maxLife;
    d.vy -= 8.4 * dt;
    d.mesh.position.x += d.vx * dt;
    d.mesh.position.y += d.vy * dt;
    d.mesh.position.z += d.vz * dt;
    // Expand early then gracefully taper as it fades
    const expand = u < 0.35 ? mix(0.65, 1.35, u / 0.35) : mix(1.35, 0.28, (u - 0.35) / 0.65);
    d.mesh.scale.setScalar(expand * d.baseScale);
    d.mat.opacity = Math.max(0, (1 - u * u) * 0.92);
  }

  // Update gleaming 3D leaping caught fish arc
  if (st.leapActive && leapFishGroup) {
    st.leapT += dt * 1.25;
    if (st.leapT >= 1) {
      st.leapActive = false;
      leapFishGroup.visible = false;
    } else {
      const u = st.leapT;
      const endX = p.x + fx * 1.15, endZ = p.z + fz * 1.15, endY = baseY + 1.42;
      leapFishGroup.position.set(
        mix(st.targetPos.x, endX, u),
        mix(st.targetPos.y + 0.12, endY, u) + Math.sin(u * PI) * 2.35,
        mix(st.targetPos.z, endZ, u)
      );
      // Graceful arc nose pitch + joyful mid-air twist & tail wag
      const arcSlope = Math.cos(u * PI) * 0.95;
      leapFishGroup.rotation.set(Math.sin(u * PI * 4) * 0.35, -yaw + PI * 0.5, arcSlope);
      if (leapFishTail) leapFishTail.rotation.y = Math.sin(u * PI * 14) * 0.52;
      if (leapFishHalo && leapFishHalo.visible) {
        leapFishHalo.rotation.y = u * TAU * 2;
        leapFishHalo.rotation.x = u * PI;
      }
    }
  }
}

// ---------- Stardew Fish AI + Bar Physics Step ----------
function stepReeling(dt) {
  const fish = st.encounter.fish;
  const rod = currentRod();
  const D = clamp(fish.difficulty / 100, 0.15, 0.98);
  st.reelElapsed += dt;

  if (st.hitBannerT > 0) {
    st.hitBannerT -= dt;
    if (st.hitBannerT <= 0 && hitBannerEl) hitBannerEl.classList.remove('show');
  }
  if (st.chestBannerT > 0) {
    st.chestBannerT -= dt;
    if (st.chestBannerT <= 0 && chestBannerEl) chestBannerEl.classList.remove('show');
  }

  // 1. Green Capture Bar Physics (boosted by food & library focus stability + damping!)
  const accel = st.holding ? 2.55 : -2.25;
  st.barVel = clamp(st.barVel + accel * dt, -1.55, 1.55);
  if (st.activeFocusStability > 0) {
    // Smooth micro-stabilization from 「书香专注」 / 「静水专注」
    const dampPer60 = clamp(1 - st.activeFocusStability * 0.28, 0.94, 0.995);
    st.barVel *= Math.pow(dampPer60, dt * 60);
  }
  st.barPos += st.barVel * dt;
  const maxBar = 1 - st.barH;
  if (st.barPos < 0) {
    st.barPos = 0;
    const bounce = Math.max(0.05, 0.42 - (rod.damping || 0) - (st.activeDampingBonus || 0));
    st.barVel = st.barVel < -0.14 ? -st.barVel * bounce : 0;
  } else if (st.barPos > maxBar) {
    st.barPos = maxBar;
    if (st.barVel > 0) st.barVel = 0;
  }

  // 2. Fish AI Movement
  st.fishTimer -= dt;
  if (st.fishTimer <= 0) {
    const beh = fish.behavior || 'mixed';
    const span = 0.24 + D * 0.62;
    if (beh === 'smooth') {
      st.fishTarget = clamp(st.fishPos + (Math.random() - 0.5) * span * 1.1, 0.08, 0.92);
      st.fishTimer = 0.85 + Math.random() * 0.95;
    } else if (beh === 'mixed') {
      st.fishTarget = clamp(0.08 + Math.random() * 0.84, 0.08, 0.92);
      st.fishTimer = (0.5 + Math.random() * 0.85) * (1.15 - D * 0.45);
    } else if (beh === 'sinker') {
      const dive = Math.random() < 0.62;
      st.fishTarget = dive ? (0.05 + Math.random() * 0.30) : (0.35 + Math.random() * 0.52);
      st.fishTimer = (0.45 + Math.random() * 0.78) * (1.12 - D * 0.4);
    } else if (beh === 'floater') {
      const rise = Math.random() < 0.62;
      st.fishTarget = rise ? (0.64 + Math.random() * 0.31) : (0.14 + Math.random() * 0.48);
      st.fishTimer = (0.45 + Math.random() * 0.78) * (1.12 - D * 0.4);
    } else {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const jump = (0.22 + Math.random() * 0.48) * (0.65 + D * 0.55);
      st.fishTarget = clamp(st.fishPos + dir * jump, 0.06, 0.94);
      st.fishTimer = (0.28 + Math.random() * 0.55) * (1.1 - D * 0.45);
    }
    if (fish.legendBurst && Math.random() < 0.32) {
      st.fishVel += (st.fishTarget > st.fishPos ? 1 : -1) * (0.75 + D * 0.45);
    }
  }

  const springK = fish.behavior === 'smooth' ? (5.5 + D * 6) : fish.behavior === 'dart' ? (12 + D * 16) : (8.5 + D * 11.5);
  const dampK = fish.behavior === 'smooth' ? 4.8 : fish.behavior === 'dart' ? 3.4 : 4.1;
  let fishAccel = (st.fishTarget - st.fishPos) * springK - st.fishVel * dampK;
  if (fish.behavior === 'sinker') fishAccel -= 0.34 * D;
  if (fish.behavior === 'floater') fishAccel += 0.34 * D;
  const maxFishV = 0.52 + D * 1.42;
  st.fishVel = clamp(st.fishVel + fishAccel * dt, -maxFishV, maxFishV);
  st.fishPos += st.fishVel * dt;
  if (st.fishPos < 0.04) { st.fishPos = 0.04; st.fishVel = Math.abs(st.fishVel) * 0.35; }
  else if (st.fishPos > 0.96) { st.fishPos = 0.96; st.fishVel = -Math.abs(st.fishVel) * 0.35; }

  // 3. Treasure Chest Spawn & Mid-Fight Celebratory Capture
  if (st.encounter.treasure && !st.chestActive && !st.chestGot && st.reelElapsed > 0.85) {
    st.chestActive = true;
  }
  const onChest = st.chestActive && !st.chestGot &&
    st.chestPos >= st.barPos - 0.02 && st.chestPos <= st.barPos + st.barH + 0.02;
  if (st.chestActive && !st.chestGot) {
    if (onChest) {
      st.chestProgress += 0.42 * dt;
      if (st.chestProgress >= 1) {
        st.chestProgress = 1;
        st.chestGot = true;
        playFishSfx('treasure');
        showChestBanner();
        triggerSplash(st.bobberPos, 1.15, true);
      }
    } else {
      st.chestProgress = Math.max(0, st.chestProgress - 0.075 * dt);
    }
  }

  // 4. Catch Progress Meter with Climax Tick Escalation
  const catching = st.fishPos >= st.barPos - 0.025 && st.fishPos <= st.barPos + st.barH + 0.025;
  if (catching) {
    st.progress = Math.min(1, st.progress + 0.258 * dt);
    st.reelTickTimer -= dt;
    if (st.reelTickTimer <= 0) {
      playFishSfx('reel', st.progress);
      st.reelTickTimer = st.progress >= 0.75 ? mix(0.105, 0.072, (st.progress - 0.75) / 0.25) : 0.11;
    }
    if (Math.random() < dt * (st.progress >= 0.75 ? 3.2 : 2.2)) triggerSplash(st.bobberPos, 0.52);
  } else {
    if (st.reelElapsed > 0.38) st.perfect = false;
    const stabilityRelief = 1 - clamp((st.activeFocusStability || 0) * 1.15, 0, 0.16);
    const drain = (onChest ? 0.095 : 0.215) * stabilityRelief;
    st.progress = Math.max(0, st.progress - drain * dt);
  }

  updateReelLiveStatus(catching, onChest);
  drawReelCanvas();

  if (st.progress >= 1) completeCatch();
  else if (st.progress <= 0) handleEscape();
}

// ---------- Public API ----------
export function initFishing(options = {}) {
  deps = options || {};
  const sc = deps.scene || defaultScene;
  injectUI();
  buildSpotProps(sc);
  buildActiveRig(sc);
  syncRodColors();
  initialized = true;
}

export function fishingFrame(dt, p, simObj) {
  if (!initialized) initFishing({p, scene: defaultScene, cam: defaultCam});
  const dtC = clamp(dt || 0.016, 0, 0.05);
  const s = simObj || defaultSim;
  const t = s.time || performance.now() * 0.001;

  // 1. Update 3D Spot Props
  if (spotsGroup && p) {
    const nightBoost = s.night ? 2.1 : s.sunset ? 1.15 : 0.18;
    const lMat = spotsGroup.userData.lanternMat;
    if (lMat) lMat.emissiveIntensity = nightBoost;

    for (const item of spotProps) {
      const dx = item.spot.x - p.x, dz = item.spot.z - p.z;
      const d2s = dx * dx + dz * dz;
      const vis = d2s < 165 * 165;
      item.group.visible = vis;
      const rVis = d2s < 95 * 95;
      item.r1.visible = rVis;
      item.r2.visible = rVis;
      if (rVis) {
        const u1 = (t * 0.42 + item.phaseOffset) % 1;
        const u2 = (t * 0.42 + item.phaseOffset + 0.5) % 1;
        item.r1.scale.setScalar(0.75 + u1 * 3.4);
        item.ripMat1.opacity = (1 - u1) * 0.44;
        item.r2.scale.setScalar(0.75 + u2 * 3.4);
        item.ripMat2.opacity = (1 - u2) * 0.34;
      }
    }
  }

  // Floating MAX cast tag fade timer
  if (st.maxCastTagT > 0) {
    st.maxCastTagT -= dtC;
    if (st.maxCastTagT <= 0 && maxCastTagEl) maxCastTagEl.classList.remove('show');
  }

  // 2. Step Active Fishing State Machine
  if (phase !== 'idle') {
    if (st.cooldown > 0) st.cooldown = Math.max(0, st.cooldown - dtC);
    st.hudRefreshAccum += dtC;
    if (st.hudRefreshAccum >= 1.5) {
      st.hudRefreshAccum = 0;
      updateStatusBar();
    }

    if (p && activeSpot) {
      const diff = Math.atan2(Math.sin(activeSpot.yaw - p.yaw), Math.cos(activeSpot.yaw - p.yaw));
      p.yaw += diff * Math.min(1, dtC * 8);
      p.pitch += (-0.12 - p.pitch) * Math.min(1, dtC * 6);
    }

    if (phase === 'casting' && st.charging) {
      st.castPower += st.castDir * dtC * 1.18;
      if (st.castPower >= 1) { st.castPower = 1; st.castDir = -1; }
      else if (st.castPower <= 0.05) { st.castPower = 0.05; st.castDir = 1; }
      const isMax = st.castPower >= 0.9;
      if (castFillEl) {
        castFillEl.style.width = `${Math.round(st.castPower * 100)}%`;
        castFillEl.classList.toggle('is-max', isMax);
      }
      if (castPctEl) {
        castPctEl.textContent = isMax ? 'MAX 满力' : `${Math.round(st.castPower * 100)}%`;
        castPctEl.classList.toggle('is-max', isMax);
      }
    } else if (phase === 'flying') {
      st.flightT += dtC / st.flightDur;
      if (st.flightT >= 1) enterWaitingPhase();
    } else if (phase === 'waiting') {
      st.waitTimer -= dtC;
      if (st.waitTimer <= 0) enterBitePhase();
    } else if (phase === 'bite') {
      st.biteTimer -= dtC;
      if (st.biteTimer <= 0) {
        const lostStreak = st.streak >= 2 ? st.streak : 0;
        st.streak = 0;
        playFishSfx('escape');
        deps.toast?.(
          lostStreak
            ? `错过了咬钩时机（×${lostStreak} 连杆中断），再抛一竿吧`
            : '错过了咬钩时机！鱼儿游走了，再抛一竿吧',
          1700
        );
        enterCastingPhase();
      }
    } else if (phase === 'reeling') {
      stepReeling(dtC);
    }
  }

  // 3. Update 3D Active Rod, Line, Bobber, Splashes & Leaping Fish
  updateActiveRig3D(dtC, p, s);
}

export function fishingPrompt(p) {
  if (!p || phase !== 'idle' || hubOpen) return null;
  const near = nearestFishingSpot(p.x, p.z, 4.2);
  if (near) {
    lastPromptCache = {label: `垂钓 · ${near.name}`, spot: near};
    return lastPromptCache;
  }
  const wild = canFishHere(p.x, p.z, p.yaw);
  if (wild) {
    lastPromptCache = {label: `在${wild.riverName}垂钓`, spot: wild};
    return lastPromptCache;
  }
  lastPromptCache = null;
  return null;
}

export function startFishing(p) {
  if (!initialized) initFishing({p, scene: defaultScene, cam: defaultCam});
  if (!p) return false;
  const spot = canFishHere(p.x, p.z, p.yaw);
  if (!spot) {
    deps.toast?.('请面向河岸或湖边水面，或前往垂钓台再抛竿', 1800);
    return false;
  }
  closeHub();
  activeSpot = spot;
  if (spot.curated && Math.hypot(p.x - spot.x, p.z - spot.z) < 4.5) {
    p.x = spot.x;
    p.z = spot.z;
  }
  if (document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  enterCastingPhase();
  deps.toast?.(`已来到「${spot.name}」，按住空格或左键蓄力抛竿！`, 1900);
  return true;
}

export function stopFishing() {
  cancelResultAnim();
  phase = 'idle';
  activeSpot = null;
  st.holding = false;
  st.charging = false;
  st.encounter = null;
  st.leapActive = false;
  st.chestBannerT = 0;
  st.maxCastTagT = 0;
  if (hitBannerEl) hitBannerEl.classList.remove('show');
  if (chestBannerEl) chestBannerEl.classList.remove('show');
  if (maxCastTagEl) maxCastTagEl.classList.remove('show');
  if (rigGroup) rigGroup.visible = false;
  syncPhaseUI();
}

export function fishingActive() {
  return phase !== 'idle' || hubOpen;
}

export function openFishingHub(tab = 'dex') {
  if (!initialized) initFishing({scene: defaultScene, cam: defaultCam});
  if (['dex', 'shop', 'milestones', 'spots'].includes(tab)) hubTab = tab;
  hubOpen = true;
  st.holding = false;
  st.charging = false;
  if (document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  renderHub();
}

export function fishingState() {
  const lvl = levelFromXp(save.xp);
  const sb = getStreakBonuses(st.streak);
  const extBuffs = getLiveExternalBuffs(activeSpot);
  return {
    active: fishingActive(),
    phase,
    hubOpen,
    spot: activeSpot ? {id: activeSpot.id, name: activeSpot.name, waterType: activeSpot.waterType} : null,
    coins: save.coins,
    level: lvl.level,
    xp: save.xp,
    nextXp: lvl.nextReq,
    streak: st.streak,
    streakBonus: sb,
    activeBuffs: extBuffs,
    rod: currentRod(),
    bait: currentBait(),
    dexCount: Object.keys(save.dex).length,
    dexTotal: FISH_SPECIES.length,
    creelCount: save.creel.length,
    creelValue: creelValue(),
    spotsCount: FISHING_SPOTS.length,
    milestonesUnlocked: Object.keys(save.milestones || {}).length,
    milestonesTotal: FISHING_MILESTONES.length,
    stats: {...save.stats}
  };
}

export function handleFishingPointer(down) {
  if (hubOpen) return true;
  if (phase === 'idle') return false;

  if (phase === 'casting') {
    if (down) {
      if (st.cooldown > 0) return true;
      st.charging = true;
      st.castPower = 0.08;
      st.castDir = 1;
    } else if (st.charging) {
      launchCast();
    }
    return true;
  }

  if (phase === 'waiting') {
    if (down) {
      deps.toast?.('提前收竿，重新蓄力吧', 1100);
      enterCastingPhase();
    }
    return true;
  }

  if (phase === 'bite') {
    if (down) enterReelingPhase();
    return true;
  }

  if (phase === 'reeling') {
    st.holding = !!down;
    return true;
  }

  if (phase === 'result') {
    return true;
  }

  return true;
}

export function handleFishingKey(e, down) {
  if (!fishingActive()) return false;
  const code = e?.code || '';

  if (hubOpen) {
    if (down && (code === 'Escape' || code === 'KeyB')) {
      e.preventDefault?.();
      closeHub();
      return true;
    }
    return true;
  }

  if (code === 'Escape' || (down && code === 'KeyE' && phase !== 'reeling')) {
    if (down) {
      e.preventDefault?.();
      stopFishing();
    }
    return true;
  }

  if (code === 'KeyB' && down && phase !== 'reeling') {
    e.preventDefault?.();
    openFishingHub('dex');
    return true;
  }

  if (code === 'Space') {
    e.preventDefault?.();
    if (e.repeat && phase !== 'reeling') return true;
    if (phase === 'result') {
      if (down) enterCastingPhase();
      return true;
    }
    return handleFishingPointer(down);
  }

  if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(code)) {
    return true;
  }

  return false;
}

export function grantFishingReward({coins = 0, baits = null, xp = 0} = {}) {
  const prevLvl = levelFromXp(save.xp).level;
  const coinsGranted = Number.isFinite(coins) && coins > 0 ? Math.round(coins) : 0;
  const xpGranted = Number.isFinite(xp) && xp > 0 ? Math.round(xp) : 0;
  const baitsGranted = {};

  if (coinsGranted > 0) {
    save.coins += coinsGranted;
    save.stats.totalEarned += coinsGranted;
  }
  if (xpGranted > 0) {
    save.xp += xpGranted;
  }
  if (baits && typeof baits === 'object') {
    for (const [id, rawAmt] of Object.entries(baits)) {
      if (id === 'none' || !BAIT_BY_ID[id]) continue;
      const amt = Number.isFinite(rawAmt) && rawAmt > 0 ? Math.round(rawAmt) : 0;
      if (amt > 0) {
        save.baits[id] = (save.baits[id] || 0) + amt;
        baitsGranted[id] = amt;
      }
    }
  }

  persist();

  const newLvl = levelFromXp(save.xp).level;
  const leveledUp = newLvl > prevLvl;
  if (coinsGranted > 0 || xpGranted > 0 || Object.keys(baitsGranted).length > 0) {
    playFishSfx('buy');
    updateStatusBar();
    if (hubOpen) renderHub();
    if (leveledUp) {
      deps.toast?.(`垂钓升级！达到 Lv.${newLvl}，绿条宽度与手感提升！`, 2600);
    }
  }

  return {
    coinsGranted,
    baitsGranted,
    xpGranted,
    leveledUp,
    level: newLvl,
    totalCoins: save.coins,
    totalXp: save.xp
  };
}

export function spendFishingCoins(amount, reason = '') {
  const cost = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  if (cost <= 0) {
    return {ok: true, spent: 0, remaining: save.coins, reason};
  }
  if (save.coins < cost) {
    return {ok: false, spent: 0, remaining: save.coins, needed: cost, reason};
  }
  save.coins -= cost;
  persist();
  updateStatusBar();
  if (hubOpen) renderHub();
  return {ok: true, spent: cost, remaining: save.coins, reason};
}

export {FISHING_SPOTS, FISH_SPECIES, FISHING_RODS, FISHING_BAITS, FISH_IMAGES, FISH_CREDITS};
