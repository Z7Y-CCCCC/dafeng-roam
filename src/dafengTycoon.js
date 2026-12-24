// Dafeng Roam — 「大丰商业大亨 · 街边商铺盘店与街区改造」
// Players invest unified 渔币 (Fishing / Delivery / Races / Milu Hunt / Guandan) to acquire
// 8 iconic Dafeng street businesses, upgrade decor Lv.1 -> Lv.5 (spawning real 3D Golden VIP
// Shop Archways, Warm Lantern Canopies & Illuminated Owner Plaques in the 3D world), hire
// up to 3 staff per shop for yield + offline automation, unlock District Revitalization
// Milestones, and collect passive revenue with a crisp register chime.
// UI strictly follows Apple DESIGN.md Light rules: #ffffff / #f5f5f7 / #1d1d1f / #6e6e73 /
// 1px solid #e0e0e0 hairlines / single #0066cc Action Blue CTA / zero gradients / zero emojis.

import {T, scene as defaultScene, sim as defaultSim} from './gfx.js';
import {PI, TAU, clamp} from './layout.js';
import {terrainY} from './terrain.js';
import {
  fishingState as defaultFishingState,
  grantFishingReward as defaultGrantFishingReward,
  spendFishingCoins as defaultSpendFishingCoins
} from './fishing.js';

const SAVE_KEY = 'df.tycoon.v1';
const MAX_LEVEL = 5;
const MAX_STAFF = 3;
const PERSIST_INTERVAL_SEC = 8;
const OFFLINE_MIN_SEC = 20;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// =========================================================================
// 1. 8 Real Dafeng Street Businesses, Decor Tiers & District Milestones
// =========================================================================
export const DECOR_TIERS = [
  {level: 1, name: '街坊招牌', mult: 1.0,  visual: '鎏金立柱 + 业主发光铭牌'},
  {level: 2, name: '暖光灯笼廊', mult: 1.45, visual: '木构檐廊 + 随风轻摆暖光灯笼阵'},
  {level: 3, name: '鎏金迎宾门楼', mult: 2.0,  visual: '重檐金饰牌楼 + 暖色迎宾遮阳篷'},
  {level: 4, name: '网红打卡花檐', mult: 2.75, visual: '双侧繁花景盆 + 流光星点灯光带'},
  {level: 5, name: '大丰金字旗舰', mult: 3.8,  visual: '旋转金冠徽章 + 迎宾地毯 + 旗舰灯柱'}
];

// Upgrade cost multipliers relative to shop.buyPrice: index = current level (1 -> 2, 2 -> 3, 3 -> 4, 4 -> 5)
const DECOR_UPGRADE_FACTORS = [0, 0.55, 0.95, 1.45, 2.2];
// Staff hire cost multipliers relative to shop.buyPrice: index = current staff count (0 -> 1, 1 -> 2, 2 -> 3)
const STAFF_HIRE_FACTORS = [0.35, 0.65, 1.05];
// Offline accrual caps & efficiency by staff count (0..3)
const STAFF_OFFLINE_TIERS = [
  {staff: 0, capMin: 30,  efficiency: 0.40, label: '自主经营（离线 30 分钟 · 40% 效率）'},
  {staff: 1, capMin: 120, efficiency: 0.75, label: '店员值守（离线 2 小时 · 75% 效率）'},
  {staff: 2, capMin: 360, efficiency: 0.90, label: '双班运转（离线 6 小时 · 90% 效率）'},
  {staff: 3, capMin: 720, efficiency: 1.00, label: '全自动托管（离线 12 小时 · 100% 满额）'}
];

export const TYCOON_MILESTONES = [
  {
    id: 'm_2',
    reqShops: 2,
    title: '大丰小老板',
    subtitle: '初成街坊口碑，打通老城第一批人气旺铺',
    discountPct: 5,
    revenueBonusPct: 10,
    bonusCoins: 150
  },
  {
    id: 'm_5',
    reqShops: 5,
    title: '人民路商圈合伙人',
    subtitle: '串联河岸夜市与吾悦商圈，带动大丰街区焕新',
    discountPct: 12,
    revenueBonusPct: 25,
    bonusCoins: 500
  },
  {
    id: 'm_8',
    reqShops: 8,
    title: '盐城大丰商业传奇',
    subtitle: '八大标志商铺全线贯通，成就大丰城商界典范',
    discountPct: 20,
    revenueBonusPct: 50,
    bonusCoins: 1888
  }
];

export const TYCOON_SHOPS = [
  {
    id: 'breakfast',
    name: '随缘早餐店',
    district: '幸福东口',
    address: '建业南路 · 幸福东口',
    category: '市井早点',
    buyPrice: 280,
    baseRatePerMin: 18,
    tagline: '清晨蒸笼雾气与酥脆盐城鸡蛋饼，学生与街坊的每日第一站。',
    staffRoles: ['早点面点师', '收银打包员', '热饮磨浆师'],
    arch: {x: 2300.4, z: 279.6, rotY: -0.383, span: 4.1},
    jump: {x: 2302.5, z: 285.4, yaw: -0.383, pitch: 0.06}
  },
  {
    id: 'chestnut',
    name: '海俊板栗老铺',
    district: '大华路',
    address: '大华路 · 恒生老铺街口',
    category: '传统炒货',
    buyPrice: 420,
    baseRatePerMin: 28,
    tagline: '乌黑石英砂铁锅现炒油亮板栗，焦糖暖香飘满整条老街。',
    staffRoles: ['炒栗老师傅', '称重迎宾员', '礼盒包装师'],
    arch: {x: 2123.6, z: 534.6, rotY: -1.19, span: 4.1},
    jump: {x: 2118.4, z: 537.5, yaw: -1.19, pitch: 0.07}
  },
  {
    id: 'bookcafe',
    name: '海风书咖',
    district: '大丰图书馆',
    address: '环湖南路 6 号 · 大丰图书馆广场',
    category: '文创书咖',
    buyPrice: 680,
    baseRatePerMin: 45,
    tagline: '倚靠环湖阅览空间，手冲拿铁搭配大丰海盐文创与静谧书香。',
    staffRoles: ['手冲咖啡师', '选书策展员', '轻食烘焙师'],
    arch: {x: 5755.5, z: 387.5, rotY: 1.57, span: 4.6},
    jump: {x: 5746.5, z: 387.5, yaw: 1.57, pitch: 0.08}
  },
  {
    id: 'tackleshop',
    name: '二卯酉河钓具行',
    district: '人民桥东',
    address: '二卯酉河南岸 · 人民桥东亲水步道',
    category: '休闲钓具',
    buyPrice: 950,
    baseRatePerMin: 64,
    tagline: '全套碳素台钓竿与大丰秘制酒米窝料，河畔钓友的补给大本营。',
    staffRoles: ['调漂技师', '活饵保管员', '河岸钓友向导'],
    arch: {x: 2789.4, z: 874.35, rotY: 1.57, span: 4.3},
    jump: {x: 2782.0, z: 874.35, yaw: 1.57, pitch: 0.07}
  },
  {
    id: 'nightbbq',
    name: '大华路夜市烧烤档',
    district: '大华路商业街',
    address: '大华路商业步行街中段',
    category: '夜宵餐饮',
    buyPrice: 1350,
    baseRatePerMin: 92,
    tagline: '华灯初上炭火飘香，海鲜小串与精酿冰饮点亮大丰最热络的夜晚。',
    staffRoles: ['炭火主烤师', '穿串备料员', '夜市迎宾员'],
    arch: {x: 2783.3, z: 813.0, rotY: 1.57, span: 4.6},
    jump: {x: 2775.2, z: 813.0, yaw: 1.57, pitch: 0.06}
  },
  {
    id: 'toyshop',
    name: '吾悦潮玩集合店',
    district: '吾悦广场',
    address: '大丰吾悦广场 · 南入口连心庭',
    category: '潮流零售',
    buyPrice: 1900,
    baseRatePerMin: 130,
    tagline: '麋鹿限定盲盒与城市联名手办旗舰空间，年轻客流络绎不绝。',
    staffRoles: ['潮玩陈列师', '盲盒直播员', '会员体验店长'],
    arch: {x: 1854.0, z: -930.0, rotY: 0.0, span: 5.0},
    jump: {x: 1854.0, z: -921.5, yaw: 0.0, pitch: 0.08}
  },
  {
    id: 'flowerhouse',
    name: '荷兰花海郁金香工坊',
    district: '荷兰花海',
    address: '新丰荷兰花海 · 风车花田入口广场',
    category: '花艺工坊',
    buyPrice: 2600,
    baseRatePerMin: 185,
    tagline: '北纬 33 度鲜切郁金香与手工香氛花礼，将花海浪漫装进礼盒。',
    staffRoles: ['首席花艺师', '温室培育员', '花礼定制顾问'],
    arch: {x: 528.0, z: -6746.0, rotY: 0.0, span: 5.0},
    jump: {x: 528.0, z: -6737.5, yaw: 0.0, pitch: 0.08}
  },
  {
    id: 'seafood',
    name: '大丰港海鲜大排档',
    district: '大丰港',
    address: '大丰港中央大道 · 深水码头观景广场',
    category: '港湾海鲜',
    buyPrice: 3600,
    baseRatePerMin: 260,
    tagline: '黄海渔船当日直供梭子蟹与大黄鱼，迎着海风款待八方食客。',
    staffRoles: ['海鲜掌勺主厨', '码头直采买手', '观海大堂经理'],
    arch: {x: 33158.0, z: -4905.0, rotY: 0.0, span: 5.2},
    jump: {x: 33158.0, z: -4896.5, yaw: 0.0, pitch: 0.08}
  }
];

const SHOP_BY_ID = Object.fromEntries(TYCOON_SHOPS.map(s => [s.id, s]));

// =========================================================================
// 2. Module State & Persistent Save (localStorage['df.tycoon.v1'])
// =========================================================================
let deps = {};
let initialized = false;
let hubOpen = false;
let hubTab = 'shops'; // 'shops' | 'district'
let stylesInjected = false;
let modalOverlayEl = null;
let liveModalTimer = null;
let persistAccum = 0;
let animClock = 0;
let lastOfflineBanner = null; // {elapsedSec, earned, activeShops}

let rootGroup = null;
const shopVisuals = new Map(); // shopId -> {group, level, staff, lanterns, crest, glowMats, staffFigures, disposables}

function defaultSave() {
  return {
    version: 1,
    shops: {},
    pendingCoins: 0,
    totalCollected: 0,
    lastTickAt: Date.now(),
    milestonesClaimed: {}
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    if (typeof localStorage === 'undefined') return base;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;

    const cleanShops = {};
    if (parsed.shops && typeof parsed.shops === 'object') {
      for (const shop of TYCOON_SHOPS) {
        const rec = parsed.shops[shop.id];
        if (!rec || typeof rec !== 'object') continue;
        const lvl = clamp(Math.floor(Number(rec.level) || 0), 0, MAX_LEVEL);
        if (lvl <= 0) continue;
        cleanShops[shop.id] = {
          level: lvl,
          staff: clamp(Math.floor(Number(rec.staff) || 0), 0, MAX_STAFF),
          purchasedAt: Number.isFinite(rec.purchasedAt) ? rec.purchasedAt : Date.now(),
          totalInvested: Number.isFinite(rec.totalInvested) && rec.totalInvested >= 0 ? Math.round(rec.totalInvested) : shop.buyPrice,
          totalCollected: Number.isFinite(rec.totalCollected) && rec.totalCollected >= 0 ? rec.totalCollected : 0
        };
      }
    }

    const milestonesClaimed = {};
    if (parsed.milestonesClaimed && typeof parsed.milestonesClaimed === 'object') {
      for (const m of TYCOON_MILESTONES) {
        if (parsed.milestonesClaimed[m.id]) milestonesClaimed[m.id] = true;
      }
    }

    return {
      version: 1,
      shops: cleanShops,
      pendingCoins: Number.isFinite(parsed.pendingCoins) && parsed.pendingCoins >= 0 ? parsed.pendingCoins : 0,
      totalCollected: Number.isFinite(parsed.totalCollected) && parsed.totalCollected >= 0 ? Math.round(parsed.totalCollected) : 0,
      lastTickAt: Number.isFinite(parsed.lastTickAt) && parsed.lastTickAt > 0 ? parsed.lastTickAt : Date.now(),
      milestonesClaimed
    };
  } catch {
    return base;
  }
}

let save = loadSave();

function persist() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      version: 1,
      shops: save.shops,
      pendingCoins: Math.round(save.pendingCoins * 1000) / 1000,
      totalCollected: Math.round(save.totalCollected),
      lastTickAt: save.lastTickAt,
      milestonesClaimed: save.milestonesClaimed
    }));
  } catch {}
}

// =========================================================================
// 3. Economy Math, Milestones & Unified Wallet Integration
// =========================================================================
function readPlayerCoins() {
  try {
    const fn = deps.fishingState || defaultFishingState;
    const st = typeof fn === 'function' ? fn() : null;
    if (st && Number.isFinite(st.coins)) return Math.max(0, Math.round(st.coins));
  } catch {}
  try {
    const raw = localStorage.getItem('df.fishing.v1');
    if (raw) {
      const d = JSON.parse(raw);
      if (Number.isFinite(d?.coins)) return Math.max(0, Math.round(d.coins));
    }
  } catch {}
  return 0;
}

function spendCoins(amount, reason) {
  const fn = deps.spendFishingCoins || defaultSpendFishingCoins;
  if (typeof fn === 'function') {
    return fn(amount, reason);
  }
  return {ok: false, spent: 0, remaining: readPlayerCoins(), needed: amount, reason};
}

function grantCoins(amount) {
  const fn = deps.grantFishingReward || defaultGrantFishingReward;
  if (typeof fn === 'function') {
    return fn({coins: amount});
  }
  return {coinsGranted: 0, totalCoins: readPlayerCoins()};
}

function ownedCount() {
  let n = 0;
  for (const s of TYCOON_SHOPS) {
    if (save.shops[s.id]?.level >= 1) n++;
  }
  return n;
}

function currentMilestone() {
  const count = ownedCount();
  let active = null;
  for (const m of TYCOON_MILESTONES) {
    if (count >= m.reqShops) active = m;
  }
  return active;
}

function nextMilestone() {
  const count = ownedCount();
  for (const m of TYCOON_MILESTONES) {
    if (count < m.reqShops) return m;
  }
  return null;
}

function currentTitle() {
  const m = currentMilestone();
  return m ? m.title : '初入商海';
}

function cityDiscountFrac() {
  const m = currentMilestone();
  return m ? m.discountPct / 100 : 0;
}

function cityRevenueMult() {
  const m = currentMilestone();
  return m ? 1 + m.revenueBonusPct / 100 : 1;
}

function shopRecord(shopId) {
  return save.shops[shopId] || null;
}

function getShopBuyPrice(shop) {
  const disc = cityDiscountFrac();
  return Math.max(1, Math.round(shop.buyPrice * (1 - disc)));
}

function getDecorUpgradeCost(shop, currentLevel) {
  if (currentLevel < 1 || currentLevel >= MAX_LEVEL) return 0;
  const factor = DECOR_UPGRADE_FACTORS[currentLevel] || 1;
  const disc = cityDiscountFrac();
  return Math.max(1, Math.round(shop.buyPrice * factor * (1 - disc)));
}

function getStaffHireCost(shop, currentStaff) {
  if (currentStaff < 0 || currentStaff >= MAX_STAFF) return 0;
  const factor = STAFF_HIRE_FACTORS[currentStaff] || 0.5;
  const disc = cityDiscountFrac();
  return Math.max(1, Math.round(shop.buyPrice * factor * (1 - disc)));
}

function getShopRatePerMin(shop, rec = shopRecord(shop.id)) {
  if (!rec || rec.level < 1) return 0;
  const tier = DECOR_TIERS[clamp(rec.level - 1, 0, DECOR_TIERS.length - 1)];
  const staffMult = 1 + rec.staff * 0.25;
  return shop.baseRatePerMin * tier.mult * staffMult * cityRevenueMult();
}

function getTotalRatePerMin() {
  let sum = 0;
  for (const shop of TYCOON_SHOPS) {
    sum += getShopRatePerMin(shop);
  }
  return sum;
}

function getShopValuation(shop, rec = shopRecord(shop.id)) {
  if (!rec || rec.level < 1) return 0;
  // Market valuation reflects shop tier appreciation + trained team equity
  const tier = DECOR_TIERS[clamp(rec.level - 1, 0, DECOR_TIERS.length - 1)];
  const baseVal = Math.round(shop.buyPrice * (0.9 + tier.mult * 0.48) + rec.staff * shop.buyPrice * 0.38);
  return Math.max(baseVal, rec.totalInvested || shop.buyPrice);
}

function getTotalNetWorth() {
  let sum = 0;
  for (const shop of TYCOON_SHOPS) {
    sum += getShopValuation(shop);
  }
  return sum;
}

function formatCoins(n) {
  const v = Math.floor(Number(n) || 0);
  return v.toLocaleString('zh-CN');
}

function formatRate(n) {
  if (!Number.isFinite(n) || n <= 0) return '0';
  return n >= 100 ? Math.round(n).toLocaleString('zh-CN') : (Math.round(n * 10) / 10).toString();
}

function formatDurationZh(sec) {
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s} 秒`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} 分钟`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h} 小时 ${rm} 分` : `${h} 小时`;
}

// =========================================================================
// 4. Offline & Real-Time Revenue Accrual
// =========================================================================
function applyOfflineAccrual() {
  const now = Date.now();
  const elapsedSec = Math.max(0, (now - (save.lastTickAt || now)) / 1000);
  save.lastTickAt = now;

  if (elapsedSec < OFFLINE_MIN_SEC || ownedCount() === 0) {
    persist();
    return null;
  }

  let earned = 0;
  let activeShops = 0;
  for (const shop of TYCOON_SHOPS) {
    const rec = save.shops[shop.id];
    if (!rec || rec.level < 1) continue;
    activeShops++;
    const policy = STAFF_OFFLINE_TIERS[clamp(rec.staff, 0, MAX_STAFF)];
    const effectiveSec = Math.min(elapsedSec, policy.capMin * 60);
    const ratePerSec = getShopRatePerMin(shop, rec) / 60;
    earned += ratePerSec * effectiveSec * policy.efficiency;
  }

  if (earned >= 0.5) {
    save.pendingCoins += earned;
    persist();
    lastOfflineBanner = {
      elapsedSec: Math.round(elapsedSec),
      earned: Math.floor(earned),
      activeShops
    };
    return lastOfflineBanner;
  }

  persist();
  return null;
}

function accrueRealtime(dt) {
  const ratePerMin = getTotalRatePerMin();
  if (ratePerMin <= 0) {
    save.lastTickAt = Date.now();
    return;
  }
  save.pendingCoins += (ratePerMin / 60) * dt;
  save.lastTickAt = Date.now();
  persistAccum += dt;
  if (persistAccum >= PERSIST_INTERVAL_SEC) {
    persistAccum = 0;
    persist();
  }
}

// =========================================================================
// 5. Crisp Procedural WebAudio SFX (Register Chime, Upgrade, Milestone)
// =========================================================================
let audioCtx = null;

function soundAllowed() {
  if (typeof deps.soundEnabled === 'function') {
    try { return !!deps.soundEnabled(); } catch { return true; }
  }
  return true;
}

function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try { audioCtx = new Ctor(); } catch { return null; }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    try { audioCtx.resume(); } catch {}
  }
  return audioCtx;
}

function playTone(ctx, {freq, start, dur, vol = 0.08, type = 'sine', endFreq = null}) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function playRegisterChime(kind = 'collect') {
  if (!soundAllowed()) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.01;

  if (kind === 'collect') {
    // Classic crisp cash register bell: mechanical drawer click + bright dual metallic bell harmonics
    playTone(ctx, {freq: 420, endFreq: 210, start: t0, dur: 0.045, vol: 0.055, type: 'triangle'});
    playTone(ctx, {freq: 1567.98, start: t0 + 0.05, dur: 0.34, vol: 0.085, type: 'sine'});      // G6
    playTone(ctx, {freq: 3135.96, start: t0 + 0.05, dur: 0.24, vol: 0.032, type: 'sine'});      // G7 overtone
    playTone(ctx, {freq: 2093.0,  start: t0 + 0.13, dur: 0.44, vol: 0.09,  type: 'sine'});      // C7
    playTone(ctx, {freq: 4186.0,  start: t0 + 0.13, dur: 0.28, vol: 0.028, type: 'sine'});      // C8 sparkle
    return;
  }

  if (kind === 'buy' || kind === 'upgrade') {
    // Warm ascending triad chime
    const notes = kind === 'buy' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      playTone(ctx, {freq: f, start: t0 + idx * 0.075, dur: 0.32, vol: 0.075, type: 'triangle'});
      playTone(ctx, {freq: f * 2, start: t0 + idx * 0.075, dur: 0.2, vol: 0.022, type: 'sine'});
    });
    return;
  }

  if (kind === 'hire') {
    playTone(ctx, {freq: 659.25, start: t0, dur: 0.18, vol: 0.065, type: 'sine'});
    playTone(ctx, {freq: 987.77, start: t0 + 0.08, dur: 0.28, vol: 0.075, type: 'sine'});
    return;
  }

  if (kind === 'milestone') {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    chord.forEach((f, idx) => {
      playTone(ctx, {freq: f, start: t0 + idx * 0.065, dur: 0.48, vol: 0.07, type: 'sine'});
    });
  }
}

// =========================================================================
// 6. 3D World Installations: Golden VIP Shop Archway, Warm Lantern Canopy
//    & Illuminated Owner Plaque outside every owned Dafeng business!
// =========================================================================
let sharedGlowTexture = null;

function getGlowSpriteTexture() {
  if (sharedGlowTexture || typeof document === 'undefined') return sharedGlowTexture;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255, 240, 195, 0.95)');
    g.addColorStop(0.38, 'rgba(255, 185, 86, 0.55)');
    g.addColorStop(0.75, 'rgba(255, 145, 50, 0.16)');
    g.addColorStop(1, 'rgba(255, 145, 50, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  sharedGlowTexture = new T.CanvasTexture(c);
  sharedGlowTexture.needsUpdate = true;
  return sharedGlowTexture;
}

function makeOwnerPlaqueTexture(shop, level, staff) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm ivory / champagne lacquer plaque backdrop with gilded frame
  ctx.fillStyle = level >= 4 ? '#2d1c12' : '#fcf8ef';
  ctx.fillRect(0, 0, 512, 176);

  // Outer & inner hairline gold border
  ctx.strokeStyle = level >= 3 ? '#d8a642' : '#c69948';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 160);
  ctx.strokeStyle = level >= 3 ? '#f2d382' : '#dec07d';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 476, 140);

  // Corner ornamental squares
  ctx.fillStyle = '#d8a642';
  for (const [cx, cy] of [[18, 18], [486, 18], [18, 150], [486, 150]]) {
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
  }

  // Shop name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = level >= 4 ? '#fbe7b2' : '#1d1d1f';
  ctx.font = '700 44px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  ctx.fillText(shop.name, 256, 70);

  // Subtitle: Tier + Owner badge
  const tier = DECOR_TIERS[clamp(level - 1, 0, DECOR_TIERS.length - 1)];
  ctx.fillStyle = level >= 4 ? '#e7c16c' : '#8a6220';
  ctx.font = '600 22px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  ctx.fillText(`业主尊享 · LV.${level} ${tier.name} · 员工 ${staff}/${MAX_STAFF}`, 256, 126);

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ensureSceneRoot() {
  const sc = deps.scene || defaultScene;
  if (!sc) return null;
  if (!rootGroup) {
    rootGroup = new T.Group();
    rootGroup.name = 'dafengTycoonWorld';
    sc.add(rootGroup);
  } else if (rootGroup.parent !== sc) {
    sc.add(rootGroup);
  }
  return rootGroup;
}

function disposeShopVisual(shopId) {
  const entry = shopVisuals.get(shopId);
  if (!entry) return;
  if (entry.group && entry.group.parent) {
    entry.group.parent.remove(entry.group);
  }
  for (const obj of entry.disposables || []) {
    try { obj.dispose?.(); } catch {}
  }
  shopVisuals.delete(shopId);
}

function buildShopArchway(shop, rec) {
  const parent = ensureSceneRoot();
  if (!parent || !rec || rec.level < 1) return;

  disposeShopVisual(shop.id);

  const {level, staff} = rec;
  const {x, z, rotY = 0, span = 4.4} = shop.arch;
  const halfSpan = span * 0.5;
  const pillarH = 3.55 + Math.min(level - 1, 3) * 0.22;
  const groundY = terrainY(x, z);

  const group = new T.Group();
  group.name = `tycoon-arch-${shop.id}`;
  group.position.set(x, groundY, z);
  group.rotation.y = rotY;

  const disposables = [];
  const lanterns = [];
  const glowMats = [];
  const staffFigures = [];
  let crest = null;

  const trackGeo = g => { disposables.push(g); return g; };
  const trackMat = m => { disposables.push(m); return m; };
  const trackTex = tx => { if (tx) disposables.push(tx); return tx; };

  // Palette materials (refined warm architectural limestone, champagne gold, lacquer wood)
  const stoneMat = trackMat(new T.MeshStandardMaterial({color: 0xf4efe4, roughness: 0.72, metalness: 0.05}));
  const woodMat = trackMat(new T.MeshStandardMaterial({color: level >= 4 ? 0x5c2e1c : 0x7c4a2b, roughness: 0.58, metalness: 0.08}));
  const goldMat = trackMat(new T.MeshStandardMaterial({
    color: 0xe3b857,
    emissive: 0x5c3c08,
    emissiveIntensity: 0.22 + level * 0.07,
    roughness: 0.26,
    metalness: 0.78
  }));
  const canopyMat = trackMat(new T.MeshStandardMaterial({color: 0xfff8ea, roughness: 0.78, metalness: 0.04, side: T.DoubleSide}));

  // --- Lv.1+: Stone Plinths + Twin Gilded Pillars + Main Lintel + Illuminated Owner Plaque ---
  const plinthGeo = trackGeo(new T.BoxGeometry(0.56, 0.34, 0.56));
  const pillarGeo = trackGeo(new T.CylinderGeometry(0.13, 0.15, pillarH, 12));
  const collarGeo = trackGeo(new T.CylinderGeometry(0.19, 0.19, 0.12, 12));

  for (const side of [-1, 1]) {
    const px = side * halfSpan;
    const plinth = new T.Mesh(plinthGeo, stoneMat);
    plinth.position.set(px, 0.17, 0);
    group.add(plinth);

    const pillar = new T.Mesh(pillarGeo, level >= 3 ? goldMat : woodMat);
    pillar.position.set(px, 0.34 + pillarH * 0.5, 0);
    group.add(pillar);

    for (const cy of [0.42, 0.34 + pillarH - 0.08]) {
      const collar = new T.Mesh(collarGeo, goldMat);
      collar.position.set(px, cy, 0);
      group.add(collar);
    }
  }

  // Primary horizontal lintel beam
  const beamY = 0.34 + pillarH;
  const beamGeo = trackGeo(new T.BoxGeometry(span + 0.85, 0.26, 0.34));
  const beam = new T.Mesh(beamGeo, woodMat);
  beam.position.set(0, beamY, 0);
  group.add(beam);

  const goldTrimGeo = trackGeo(new T.BoxGeometry(span + 0.94, 0.06, 0.38));
  const trimBot = new T.Mesh(goldTrimGeo, goldMat);
  trimBot.position.set(0, beamY - 0.13, 0);
  group.add(trimBot);
  const trimTop = new T.Mesh(goldTrimGeo, goldMat);
  trimTop.position.set(0, beamY + 0.14, 0);
  group.add(trimTop);

  // Illuminated Owner Plaque (front + back readable)
  const plaqueW = Math.min(3.3, span - 0.7);
  const plaqueH = 0.96;
  const plaqueBoxGeo = trackGeo(new T.BoxGeometry(plaqueW + 0.14, plaqueH + 0.14, 0.16));
  const plaqueFrame = new T.Mesh(plaqueBoxGeo, goldMat);
  plaqueFrame.position.set(0, beamY + plaqueH * 0.5 + 0.22, 0);
  group.add(plaqueFrame);

  const plaqueTex = trackTex(makeOwnerPlaqueTexture(shop, level, staff));
  const plaqueFaceMat = trackMat(new T.MeshStandardMaterial({
    map: plaqueTex,
    emissive: 0xffe4b0,
    emissiveMap: plaqueTex,
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.08
  }));
  glowMats.push({mat: plaqueFaceMat, day: 0.36, dusk: 0.65, night: 0.92});

  const faceGeo = trackGeo(new T.PlaneGeometry(plaqueW, plaqueH));
  const faceFront = new T.Mesh(faceGeo, plaqueFaceMat);
  faceFront.position.set(0, beamY + plaqueH * 0.5 + 0.22, 0.085);
  group.add(faceFront);

  const faceBack = new T.Mesh(faceGeo, plaqueFaceMat);
  faceBack.position.set(0, beamY + plaqueH * 0.5 + 0.22, -0.085);
  faceBack.rotation.y = PI;
  group.add(faceBack);

  // --- Lv.2+: Warm Lantern Canopy (Pergola Ribs + Hanging Glowing Lanterns) ---
  if (level >= 2) {
    const canopyDepth = 1.65 + (level >= 3 ? 0.35 : 0);
    const ribGeo = trackGeo(new T.BoxGeometry(0.08, 0.09, canopyDepth));
    const ribCount = 7;
    for (let i = 0; i < ribCount; i++) {
      const rx = -halfSpan + (span * i) / (ribCount - 1);
      const rib = new T.Mesh(ribGeo, woodMat);
      rib.position.set(rx, beamY + 0.16, 0);
      group.add(rib);
    }

    const lanternCount = level >= 4 ? 6 : 4;
    const cordGeo = trackGeo(new T.CylinderGeometry(0.012, 0.012, 0.28, 6));
    const bodyGeo = trackGeo(new T.SphereGeometry(0.18, 12, 10));
    const capGeo = trackGeo(new T.CylinderGeometry(0.09, 0.11, 0.06, 10));
    const tasselGeo = trackGeo(new T.CylinderGeometry(0.015, 0.04, 0.18, 6));
    const lanternMat = trackMat(new T.MeshStandardMaterial({
      color: 0xffa640,
      emissive: 0xff8c24,
      emissiveIntensity: 0.72,
      roughness: 0.42
    }));
    glowMats.push({mat: lanternMat, day: 0.58, dusk: 1.05, night: 1.48});

    const glowTex = getGlowSpriteTexture();
    const haloMat = glowTex ? trackMat(new T.SpriteMaterial({
      map: glowTex,
      color: 0xffd080,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: T.AdditiveBlending
    })) : null;

    for (let i = 0; i < lanternCount; i++) {
      const frac = (i + 0.5) / lanternCount;
      const lx = -halfSpan + 0.35 + (span - 0.7) * frac;
      const lz = (i % 2 === 0 ? 1 : -1) * 0.24;
      const pivot = new T.Group();
      pivot.position.set(lx, beamY - 0.12, lz);

      const cord = new T.Mesh(cordGeo, goldMat);
      cord.position.y = -0.14;
      pivot.add(cord);

      const capTop = new T.Mesh(capGeo, goldMat);
      capTop.position.y = -0.28;
      pivot.add(capTop);

      const bulb = new T.Mesh(bodyGeo, lanternMat);
      bulb.scale.set(1.0, 1.28, 1.0);
      bulb.position.y = -0.47;
      pivot.add(bulb);

      const capBot = new T.Mesh(capGeo, goldMat);
      capBot.position.y = -0.66;
      pivot.add(capBot);

      const tassel = new T.Mesh(tasselGeo, goldMat);
      tassel.position.y = -0.78;
      pivot.add(tassel);

      if (haloMat) {
        const halo = new T.Sprite(haloMat);
        halo.position.y = -0.47;
        halo.scale.set(1.05, 1.05, 1);
        pivot.add(halo);
      }

      group.add(pivot);
      lanterns.push({pivot, phase: i * 1.17 + shop.buyPrice * 0.01});
    }
  }

  // --- Lv.3+: Double-Tiered Golden VIP Archway Roof & Warm Awning Canopy ---
  if (level >= 3) {
    const roofW = span + 1.35;
    const roofY = beamY + plaqueH + 0.45;
    const roofSlopeGeo = trackGeo(new T.BoxGeometry(roofW, 0.1, 1.12));

    const roofFront = new T.Mesh(roofSlopeGeo, canopyMat);
    roofFront.position.set(0, roofY, 0.46);
    roofFront.rotation.x = 0.26;
    group.add(roofFront);

    const roofBack = new T.Mesh(roofSlopeGeo, canopyMat);
    roofBack.position.set(0, roofY, -0.46);
    roofBack.rotation.x = -0.26;
    group.add(roofBack);

    const ridgeGeo = trackGeo(new T.BoxGeometry(roofW + 0.24, 0.14, 0.18));
    const ridge = new T.Mesh(ridgeGeo, goldMat);
    ridge.position.set(0, roofY + 0.16, 0);
    group.add(ridge);

    // Upturned gilded finial spheres at eaves corners
    const finialGeo = trackGeo(new T.SphereGeometry(0.11, 10, 8));
    for (const sx of [-1, 1]) {
      const f = new T.Mesh(finialGeo, goldMat);
      f.position.set(sx * (roofW * 0.5 + 0.1), roofY + 0.24, 0);
      group.add(f);
    }
  }

  // --- Lv.4+: Festive Corner Planter Pillars & Warm Fairy-Light Rings ---
  if (level >= 4) {
    const urnGeo = trackGeo(new T.CylinderGeometry(0.32, 0.22, 0.56, 10));
    const shrubGeo = trackGeo(new T.DodecahedronGeometry(0.34, 1));
    const blossomGeo = trackGeo(new T.SphereGeometry(0.08, 8, 6));
    const leafMat = trackMat(new T.MeshStandardMaterial({color: 0x3b7d54, roughness: 0.78}));
    const bloomMat = trackMat(new T.MeshStandardMaterial({
      color: 0xffd26a,
      emissive: 0xffb338,
      emissiveIntensity: 0.45,
      roughness: 0.4
    }));
    glowMats.push({mat: bloomMat, day: 0.35, dusk: 0.75, night: 1.1});

    for (const sx of [-1, 1]) {
      const ux = sx * (halfSpan + 0.68);
      const urn = new T.Mesh(urnGeo, stoneMat);
      urn.position.set(ux, 0.28, 0.28);
      group.add(urn);

      const shrub = new T.Mesh(shrubGeo, leafMat);
      shrub.position.set(ux, 0.74, 0.28);
      group.add(shrub);

      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * TAU;
        const bl = new T.Mesh(blossomGeo, bloomMat);
        bl.position.set(ux + Math.cos(ang) * 0.24, 0.8 + (k % 2) * 0.12, 0.28 + Math.sin(ang) * 0.24);
        group.add(bl);
      }
    }
  }

  // --- Lv.5: Flagship Rotating Golden Crest Emblem + VIP Welcome Carpet + Beacon Globes ---
  if (level >= 5) {
    const roofTopY = beamY + plaqueH + 0.78;
    const crestGroup = new T.Group();
    crestGroup.position.set(0, roofTopY + 0.42, 0);

    const ringGeo = trackGeo(new T.TorusGeometry(0.42, 0.05, 10, 24));
    const ring = new T.Mesh(ringGeo, goldMat);
    crestGroup.add(ring);

    const gemGeo = trackGeo(new T.OctahedronGeometry(0.24, 0));
    const gemMat = trackMat(new T.MeshStandardMaterial({
      color: 0xffe48f,
      emissive: 0xffb732,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.65
    }));
    glowMats.push({mat: gemMat, day: 0.65, dusk: 1.15, night: 1.6});
    const gem = new T.Mesh(gemGeo, gemMat);
    crestGroup.add(gem);

    const pedGeo = trackGeo(new T.CylinderGeometry(0.08, 0.14, 0.34, 8));
    const ped = new T.Mesh(pedGeo, goldMat);
    ped.position.set(0, roofTopY + 0.04, 0);
    group.add(ped);

    group.add(crestGroup);
    crest = crestGroup;

    // VIP warm crimson-gold welcome carpet strip
    const carpetGeo = trackGeo(new T.PlaneGeometry(span - 1.1, 2.8));
    const carpetMat = trackMat(new T.MeshStandardMaterial({color: 0x9b2824, roughness: 0.85}));
    const carpet = new T.Mesh(carpetGeo, carpetMat);
    carpet.rotation.x = -PI * 0.5;
    carpet.position.set(0, 0.03, 0.4);
    group.add(carpet);

    const borderGeo = trackGeo(new T.PlaneGeometry(0.1, 2.8));
    for (const sx of [-1, 1]) {
      const border = new T.Mesh(borderGeo, goldMat);
      border.rotation.x = -PI * 0.5;
      border.position.set(sx * ((span - 1.1) * 0.5 - 0.06), 0.035, 0.4);
      group.add(border);
    }
  }

  // --- Hired Staff Visuals (1..3 stylized welcoming team figures beside the shop archway) ---
  if (staff > 0) {
    const bodyGeo = trackGeo(new T.CylinderGeometry(0.14, 0.19, 0.82, 10));
    const headGeo = trackGeo(new T.SphereGeometry(0.14, 10, 8));
    const apronGeo = trackGeo(new T.BoxGeometry(0.24, 0.42, 0.06));
    const skinMat = trackMat(new T.MeshStandardMaterial({color: 0xf4d2b4, roughness: 0.72}));
    const coatColors = [0x1f5f9e, 0x2e7a5d, 0x9c5a2c];
    const apronMat = trackMat(new T.MeshStandardMaterial({color: 0xffffff, roughness: 0.8}));

    const slots = [
      {x: -halfSpan + 0.55, z: 0.55, yaw: 0.22},
      {x: halfSpan - 0.55, z: 0.55, yaw: -0.22},
      {x: -halfSpan - 0.55, z: -0.45, yaw: 0.45}
    ];

    for (let i = 0; i < Math.min(staff, MAX_STAFF); i++) {
      const slot = slots[i];
      const fig = new T.Group();
      fig.position.set(slot.x, 0, slot.z);
      fig.rotation.y = slot.yaw;

      const coatMat = trackMat(new T.MeshStandardMaterial({color: coatColors[i % coatColors.length], roughness: 0.65}));
      const torso = new T.Mesh(bodyGeo, coatMat);
      torso.position.y = 0.72;
      fig.add(torso);

      const apron = new T.Mesh(apronGeo, apronMat);
      apron.position.set(0, 0.64, 0.15);
      fig.add(apron);

      const head = new T.Mesh(headGeo, skinMat);
      head.position.y = 1.28;
      fig.add(head);

      group.add(fig);
      staffFigures.push({fig, baseY: 0, phase: i * 2.1 + shop.buyPrice * 0.02});
    }
  }

  parent.add(group);
  shopVisuals.set(shop.id, {
    shop,
    group,
    level,
    staff,
    lanterns,
    crest,
    glowMats,
    staffFigures,
    disposables
  });
  deps.dirty?.();
}

function syncAllShopVisuals() {
  for (const shop of TYCOON_SHOPS) {
    const rec = save.shops[shop.id];
    const existing = shopVisuals.get(shop.id);
    if (!rec || rec.level < 1) {
      if (existing) disposeShopVisual(shop.id);
      continue;
    }
    if (!existing || existing.level !== rec.level || existing.staff !== rec.staff) {
      buildShopArchway(shop, rec);
    }
  }
}

function updateShopVisuals(dt, p, simObj) {
  if (shopVisuals.size === 0) return;
  animClock += dt;

  const isNight = !!(simObj?.night || simObj?.phase === 2);
  const isDusk = !!(simObj?.sunset || simObj?.phase === 1);
  const px = p?.x ?? 0;
  const pz = p?.z ?? 0;
  let anyAnimated = false;

  for (const entry of shopVisuals.values()) {
    const dx = entry.shop.arch.x - px;
    const dz = entry.shop.arch.z - pz;
    const distSq = dx * dx + dz * dz;

    const visible = distSq <= 420 * 420;
    entry.group.visible = visible;
    if (!visible) continue;

    // Adjust night/dusk emissive intensity smoothly
    for (const gm of entry.glowMats) {
      gm.mat.emissiveIntensity = isNight ? gm.night : isDusk ? gm.dusk : gm.day;
    }

    // Animate lanterns, Lv.5 rotating crest, and welcoming staff when nearby
    if (distSq <= 150 * 150) {
      anyAnimated = true;
      for (const l of entry.lanterns) {
        l.pivot.rotation.z = Math.sin(animClock * 1.85 + l.phase) * 0.09;
        l.pivot.rotation.x = Math.cos(animClock * 1.42 + l.phase * 1.3) * 0.05;
      }
      if (entry.crest) {
        entry.crest.rotation.y += dt * 0.95;
        entry.crest.position.y += Math.sin(animClock * 2.2) * 0.0008;
      }
      for (const sf of entry.staffFigures) {
        sf.fig.position.y = sf.baseY + Math.abs(Math.sin(animClock * 2.1 + sf.phase)) * 0.035;
      }
    }
  }

  if (anyAnimated) {
    deps.dirty?.();
  }
}

// =========================================================================
// 7. Tycoon Actions: Buy, Upgrade Decor, Hire Staff, Milestones, Collect
// =========================================================================
function checkAndGrantMilestones() {
  const count = ownedCount();
  const unlockedNow = [];

  for (const m of TYCOON_MILESTONES) {
    if (count >= m.reqShops && !save.milestonesClaimed[m.id]) {
      save.milestonesClaimed[m.id] = true;
      grantCoins(m.bonusCoins);
      unlockedNow.push(m);
    }
  }

  if (unlockedNow.length > 0) {
    persist();
    playRegisterChime('milestone');
    const top = unlockedNow[unlockedNow.length - 1];
    deps.toast?.(
      `街区改造里程碑达成：晋升「${top.title}」！获赠 +${top.bonusCoins} 渔币，永久全城折扣 -${top.discountPct}%、营收 +${top.revenueBonusPct}%`,
      4200
    );
  }
  return unlockedNow;
}

export function buyTycoonShop(shopId) {
  const shop = SHOP_BY_ID[shopId];
  if (!shop) return {ok: false, reason: 'not_found'};
  if (save.shops[shopId]?.level >= 1) return {ok: false, reason: 'already_owned'};

  const cost = getShopBuyPrice(shop);
  const spend = spendCoins(cost, `tycoon:buy:${shop.id}`);
  if (!spend.ok) {
    deps.toast?.(`渔币不足，无法盘下「${shop.name}」（需 ${formatCoins(cost)} 渔币，当前 ${formatCoins(spend.remaining)} 渔币）`, 2800);
    return {ok: false, reason: 'insufficient_coins', cost, coins: spend.remaining};
  }

  save.shops[shop.id] = {
    level: 1,
    staff: 0,
    purchasedAt: Date.now(),
    totalInvested: cost,
    totalCollected: 0
  };
  save.lastTickAt = Date.now();
  persist();

  buildShopArchway(shop, save.shops[shop.id]);
  playRegisterChime('buy');
  deps.toast?.(`恭喜盘下「${shop.name}」！门前已落成 3D 业主鎏金招牌，开始自动创收。`, 3400);

  checkAndGrantMilestones();
  if (hubOpen) renderHub();
  return {ok: true, shop, cost, remainingCoins: readPlayerCoins()};
}

export function upgradeTycoonShop(shopId) {
  const shop = SHOP_BY_ID[shopId];
  if (!shop) return {ok: false, reason: 'not_found'};
  const rec = save.shops[shopId];
  if (!rec || rec.level < 1) return {ok: false, reason: 'not_owned'};
  if (rec.level >= MAX_LEVEL) return {ok: false, reason: 'max_level'};

  const cost = getDecorUpgradeCost(shop, rec.level);
  const spend = spendCoins(cost, `tycoon:upgrade:${shop.id}:lv${rec.level + 1}`);
  if (!spend.ok) {
    deps.toast?.(`渔币不足，升级装潢需 ${formatCoins(cost)} 渔币（当前 ${formatCoins(spend.remaining)} 渔币）`, 2800);
    return {ok: false, reason: 'insufficient_coins', cost, coins: spend.remaining};
  }

  rec.level += 1;
  rec.totalInvested = (rec.totalInvested || shop.buyPrice) + cost;
  save.lastTickAt = Date.now();
  persist();

  buildShopArchway(shop, rec);
  playRegisterChime('upgrade');
  const tier = DECOR_TIERS[rec.level - 1];
  deps.toast?.(`「${shop.name}」装潢升至 Lv.${rec.level} · ${tier.name}！3D 实景已焕新：${tier.visual}`, 3400);

  if (hubOpen) renderHub();
  return {ok: true, shop, level: rec.level, cost, remainingCoins: readPlayerCoins()};
}

export function hireTycoonStaff(shopId) {
  const shop = SHOP_BY_ID[shopId];
  if (!shop) return {ok: false, reason: 'not_found'};
  const rec = save.shops[shopId];
  if (!rec || rec.level < 1) return {ok: false, reason: 'not_owned'};
  if (rec.staff >= MAX_STAFF) return {ok: false, reason: 'max_staff'};

  const cost = getStaffHireCost(shop, rec.staff);
  const spend = spendCoins(cost, `tycoon:hire:${shop.id}:s${rec.staff + 1}`);
  if (!spend.ok) {
    deps.toast?.(`渔币不足，招募店员需 ${formatCoins(cost)} 渔币（当前 ${formatCoins(spend.remaining)} 渔币）`, 2800);
    return {ok: false, reason: 'insufficient_coins', cost, coins: spend.remaining};
  }

  const roleName = shop.staffRoles[rec.staff] || '店面专员';
  rec.staff += 1;
  rec.totalInvested = (rec.totalInvested || shop.buyPrice) + cost;
  save.lastTickAt = Date.now();
  persist();

  buildShopArchway(shop, rec);
  playRegisterChime('hire');
  const policy = STAFF_OFFLINE_TIERS[rec.staff];
  deps.toast?.(`「${shop.name}」新招募【${roleName}】到岗！营收 +25%，${policy.label}`, 3400);

  if (hubOpen) renderHub();
  return {ok: true, shop, staff: rec.staff, roleName, cost, remainingCoins: readPlayerCoins()};
}

export function collectAllRevenue() {
  const amount = Math.floor(save.pendingCoins);
  if (amount <= 0) {
    deps.toast?.('当前暂无待收取的商铺营收，请稍候片刻再收款。', 2200);
    return {ok: false, collected: 0, totalCoins: readPlayerCoins(), remainingPending: save.pendingCoins};
  }

  // Attribute collected revenue proportionally across owned shops for analytics
  const totalRate = getTotalRatePerMin();
  if (totalRate > 0) {
    for (const shop of TYCOON_SHOPS) {
      const rec = save.shops[shop.id];
      if (!rec || rec.level < 1) continue;
      const share = getShopRatePerMin(shop, rec) / totalRate;
      rec.totalCollected = (rec.totalCollected || 0) + amount * share;
    }
  }

  save.pendingCoins = Math.max(0, save.pendingCoins - amount);
  save.totalCollected = (save.totalCollected || 0) + amount;
  save.lastTickAt = Date.now();
  lastOfflineBanner = null;
  persist();

  const res = grantCoins(amount);
  playRegisterChime('collect');
  deps.toast?.(`已收取全部商铺营收 +${formatCoins(amount)} 渔币，存入钱包（当前共 ${formatCoins(res.totalCoins)} 渔币）`, 3000);

  if (hubOpen) renderHub();
  return {
    ok: true,
    collected: amount,
    totalCoins: res.totalCoins,
    remainingPending: save.pendingCoins
  };
}

// =========================================================================
// 8. Apple-Light 「大丰商界版图」 Modal (Strictly Light-First, Zero Emojis)
// =========================================================================
const SVG_STORE = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/></svg>`;
const SVG_CHART = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><rect x="6" y="11" width="3" height="8" rx="0.8"/><rect x="11" y="7" width="3" height="12" rx="0.8"/><rect x="16" y="4" width="3" height="15" rx="0.8"/></svg>`;
const SVG_COIN = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9"/><path d="M9.5 10h5"/><path d="M9.5 14h5"/></svg>`;
const SVG_PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>`;
const SVG_UP = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>`;
const SVG_USER = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`;
const SVG_CHECK = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`;
const SVG_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;

function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'df-tycoon-styles';
  style.textContent = `
    .dft-backdrop {
      position: fixed;
      inset: 0;
      z-index: 66;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      background: rgba(245, 245, 247, 0.58);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .dft-backdrop * { box-sizing: border-box; }
    .dft-modal {
      width: min(980px, 100%);
      max-height: min(88vh, 820px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden;
    }
    .dft-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 18px 24px 14px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .dft-title-wrap { min-width: 0; }
    .dft-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6e6e73;
      margin-bottom: 2px;
    }
    .dft-title {
      margin: 0;
      font-size: 22px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      line-height: 1.25;
    }
    .dft-head-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .dft-chip {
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
    .dft-chip span { color: #6e6e73; font-weight: 400; }
    .dft-chip.title-chip {
      background: #ffffff;
      border-color: #0066cc;
      color: #0066cc;
      font-weight: 600;
    }
    .dft-close {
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
    .dft-close:hover { background: #ebebef; border-color: #cfcfd4; }

    /* Live Summary Hero Strip */
    .dft-summary-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
      gap: 12px;
      padding: 14px 24px;
      background: #f5f5f7;
      border-bottom: 1px solid #e0e0e0;
      align-items: center;
      flex-shrink: 0;
    }
    .dft-kpi {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 14px;
      padding: 11px 14px;
      min-width: 0;
    }
    .dft-kpi-label {
      font-size: 11.5px;
      color: #6e6e73;
      margin-bottom: 3px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .dft-kpi-val {
      font-size: 19px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
    }
    .dft-kpi-val small {
      font-size: 12px;
      font-weight: 500;
      color: #6e6e73;
      margin-left: 3px;
    }
    .dft-kpi-val.accent { color: #0066cc; }

    .dft-collect-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      height: 46px;
      padding: 0 22px;
      border-radius: 999px;
      border: 1px solid #0066cc;
      background: #0066cc;
      color: #ffffff;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, opacity 0.15s ease;
    }
    .dft-collect-btn:hover:not(:disabled) { background: #0055b0; border-color: #0055b0; }
    .dft-collect-btn:disabled {
      background: #ffffff;
      border-color: #e0e0e0;
      color: #6e6e73;
      cursor: not-allowed;
    }

    /* Segmented Tabs Bar */
    .dft-tabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 24px;
      background: #ffffff;
      border-bottom: 1px solid #e0e0e0;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .dft-segmented {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      gap: 3px;
    }
    .dft-tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      background: transparent;
      color: #6e6e73;
      font-size: 13px;
      font-weight: 500;
      padding: 7px 16px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .dft-tab-btn.active {
      background: #ffffff;
      color: #0066cc;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .dft-tab-note {
      font-size: 12.5px;
      color: #6e6e73;
    }
    .dft-tab-note strong { color: #1d1d1f; font-weight: 600; }

    .dft-body {
      padding: 18px 24px 24px;
      overflow-y: auto;
      background: #ffffff;
      flex: 1 1 auto;
    }

    /* Offline Notice Banner */
    .dft-offline-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 16px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #0066cc;
      margin-bottom: 16px;
      font-size: 13px;
      color: #1d1d1f;
      flex-wrap: wrap;
    }
    .dft-offline-banner strong { color: #0066cc; font-weight: 600; }

    /* Shop Cards Grid */
    .dft-shop-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .dft-shop-card {
      display: flex;
      flex-direction: column;
      gap: 11px;
      padding: 16px;
      border-radius: 16px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      transition: border-color 0.16s ease;
    }
    .dft-shop-card.owned {
      background: #f5f5f7;
      border-color: #d2d2d7;
    }
    .dft-shop-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .dft-shop-title-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .dft-shop-name {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.01em;
    }
    .dft-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #6e6e73;
    }
    .dft-badge.owned {
      border-color: #0066cc;
      color: #0066cc;
      background: #ffffff;
    }
    .dft-shop-loc {
      font-size: 12px;
      color: #6e6e73;
      margin-top: 2px;
    }
    .dft-shop-rate {
      text-align: right;
      flex-shrink: 0;
    }
    .dft-shop-rate-val {
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
    }
    .dft-shop-rate-sub {
      font-size: 11px;
      color: #6e6e73;
    }
    .dft-shop-desc {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.5;
      color: #6e6e73;
    }

    /* Progress Dots for Decor Lv & Staff */
    .dft-meta-bars {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
    }
    .dft-meta-item { min-width: 0; }
    .dft-meta-head {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #6e6e73;
      margin-bottom: 5px;
    }
    .dft-meta-head strong { color: #1d1d1f; font-weight: 600; }
    .dft-pips {
      display: flex;
      gap: 4px;
    }
    .dft-pip {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: #e0e0e0;
    }
    .dft-pip.on { background: #0066cc; }

    .dft-visual-note {
      font-size: 11.5px;
      color: #6e6e73;
      padding: 7px 10px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
    }
    .dft-visual-note strong { color: #1d1d1f; font-weight: 500; }

    .dft-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: auto;
    }
    .dft-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 8px 13px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .dft-btn:hover:not(:disabled) { background: #f5f5f7; border-color: #c8c8cd; }
    .dft-btn.primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
      font-weight: 600;
    }
    .dft-btn.primary:hover:not(:disabled) { background: #0055b0; border-color: #0055b0; }
    .dft-btn:disabled {
      opacity: 0.52;
      cursor: not-allowed;
    }
    .dft-btn.grow { flex: 1 1 auto; }

    /* Tab 2: District Milestones & Revenue Breakdown */
    .dft-section-title {
      margin: 0 0 10px;
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dft-section-sub {
      margin: -4px 0 14px;
      font-size: 12.5px;
      color: #6e6e73;
    }
    .dft-milestone-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 22px;
    }
    .dft-ms-card {
      padding: 15px;
      border-radius: 16px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .dft-ms-card.done {
      background: #ffffff;
      border-color: #0066cc;
    }
    .dft-ms-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .dft-ms-req {
      font-size: 11.5px;
      font-weight: 600;
      color: #6e6e73;
    }
    .dft-ms-card.done .dft-ms-req { color: #0066cc; }
    .dft-ms-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dft-ms-desc {
      margin: 0;
      font-size: 12px;
      line-height: 1.45;
      color: #6e6e73;
    }
    .dft-ms-perks {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-top: 8px;
      border-top: 1px solid #e0e0e0;
      font-size: 12px;
      color: #1d1d1f;
    }

    .dft-ledger-box {
      border-radius: 16px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      padding: 16px;
    }
    .dft-ledger-row {
      display: grid;
      grid-template-columns: minmax(150px, 1.3fr) minmax(120px, 1.4fr) auto auto;
      gap: 12px;
      align-items: center;
      padding: 10px 12px;
      border-radius: 12px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      margin-bottom: 8px;
    }
    .dft-ledger-row:last-child { margin-bottom: 0; }
    .dft-ledger-name {
      font-size: 13.5px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dft-ledger-sub {
      font-size: 11.5px;
      color: #6e6e73;
      margin-top: 2px;
    }
    .dft-bar-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      overflow: hidden;
    }
    .dft-bar-fill {
      height: 100%;
      background: #0066cc;
      border-radius: 999px;
    }
    .dft-ledger-rate {
      font-size: 13px;
      font-weight: 600;
      color: #1d1d1f;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .dft-empty-box {
      padding: 26px 18px;
      text-align: center;
      border-radius: 14px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      color: #6e6e73;
      font-size: 13px;
    }

    @media (max-width: 780px) {
      .dft-backdrop { padding: 10px; }
      .dft-head, .dft-summary-strip, .dft-tabs-bar, .dft-body { padding-left: 16px; padding-right: 16px; }
      .dft-summary-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .dft-collect-btn { grid-column: 1 / -1; width: 100%; }
      .dft-shop-grid, .dft-milestone-grid { grid-template-columns: 1fr; }
      .dft-ledger-row { grid-template-columns: 1fr auto; }
      .dft-bar-track { display: none; }
    }
  `;
  document.head.appendChild(style);
}

function renderPips(count, max) {
  let out = '<div class="dft-pips">';
  for (let i = 1; i <= max; i++) {
    out += `<span class="dft-pip${i <= count ? ' on' : ''}"></span>`;
  }
  out += '</div>';
  return out;
}

function renderShopsTab(coins) {
  const discPct = Math.round(cityDiscountFrac() * 100);
  const offlineHtml = lastOfflineBanner ? `
    <div class="dft-offline-banner">
      <div>离线 <strong>${esc(formatDurationZh(lastOfflineBanner.elapsedSec))}</strong> 期间，旗下 ${lastOfflineBanner.activeShops} 家商铺自动营业，累计入账 <strong>+${formatCoins(lastOfflineBanner.earned)} 渔币</strong>（已计入待收取营收）。</div>
      <button type="button" class="dft-btn primary" data-act="collect">立即收取</button>
    </div>
  ` : '';

  const cardsHtml = TYCOON_SHOPS.map(shop => {
    const rec = save.shops[shop.id];
    const owned = !!(rec && rec.level >= 1);

    if (!owned) {
      const price = getShopBuyPrice(shop);
      const canAfford = coins >= price;
      const discTag = discPct > 0 ? `（含 -${discPct}% 称号折扣）` : '';
      return `
        <article class="dft-shop-card">
          <div class="dft-shop-top">
            <div>
              <div class="dft-shop-title-row">
                <h3 class="dft-shop-name">${esc(shop.name)}</h3>
                <span class="dft-badge">${esc(shop.category)}</span>
              </div>
              <div class="dft-shop-loc">${esc(shop.district)} · ${esc(shop.address)}</div>
            </div>
            <div class="dft-shop-rate">
              <div class="dft-shop-rate-val">${formatRate(shop.baseRatePerMin * cityRevenueMult())} 渔币/分</div>
              <div class="dft-shop-rate-sub">初始预估营收</div>
            </div>
          </div>
          <p class="dft-shop-desc">${esc(shop.tagline)}</p>
          <div class="dft-visual-note">购入后将在实景门前立起 <strong>3D 鎏金业主招牌</strong>，可逐级升级灯笼廊、迎宾牌楼与旗舰金冠。</div>
          <div class="dft-actions">
            <button type="button" class="dft-btn primary grow" data-act="buy" data-id="${shop.id}" ${canAfford ? '' : 'disabled'}>
              ${SVG_STORE}<span>购入商铺 · ${formatCoins(price)} 渔币${esc(discTag)}</span>
            </button>
            <button type="button" class="dft-btn" data-act="inspect" data-id="${shop.id}">
              ${SVG_PIN}<span>传送踩点</span>
            </button>
          </div>
        </article>
      `;
    }

    const tier = DECOR_TIERS[clamp(rec.level - 1, 0, DECOR_TIERS.length - 1)];
    const nextTier = rec.level < MAX_LEVEL ? DECOR_TIERS[rec.level] : null;
    const rate = getShopRatePerMin(shop, rec);
    const upCost = getDecorUpgradeCost(shop, rec.level);
    const hireCost = getStaffHireCost(shop, rec.staff);
    const nextRole = rec.staff < MAX_STAFF ? (shop.staffRoles[rec.staff] || '专职店员') : null;
    const offlinePolicy = STAFF_OFFLINE_TIERS[clamp(rec.staff, 0, MAX_STAFF)];

    const upBtnHtml = nextTier
      ? `<button type="button" class="dft-btn primary grow" data-act="upgrade" data-id="${shop.id}" ${coins >= upCost ? '' : 'disabled'}>${SVG_UP}<span>升级 Lv.${rec.level + 1} · ${formatCoins(upCost)}</span></button>`
      : `<button type="button" class="dft-btn grow" disabled>${SVG_CHECK}<span>装潢已满级</span></button>`;

    const hireBtnHtml = nextRole
      ? `<button type="button" class="dft-btn grow" data-act="hire" data-id="${shop.id}" ${coins >= hireCost ? '' : 'disabled'}>${SVG_USER}<span>招${esc(nextRole)} · ${formatCoins(hireCost)}</span></button>`
      : `<button type="button" class="dft-btn grow" disabled>${SVG_CHECK}<span>团队满编 (3/3)</span></button>`;

    return `
      <article class="dft-shop-card owned">
        <div class="dft-shop-top">
          <div>
            <div class="dft-shop-title-row">
              <h3 class="dft-shop-name">${esc(shop.name)}</h3>
              <span class="dft-badge owned">Lv.${rec.level} · ${esc(tier.name)}</span>
            </div>
            <div class="dft-shop-loc">${esc(shop.district)} · 估值 ${formatCoins(getShopValuation(shop, rec))} 渔币</div>
          </div>
          <div class="dft-shop-rate">
            <div class="dft-shop-rate-val">${formatRate(rate)} 渔币/分</div>
            <div class="dft-shop-rate-sub">实时营收速率</div>
          </div>
        </div>
        <div class="dft-meta-bars">
          <div class="dft-meta-item">
            <div class="dft-meta-head"><span>装潢等级</span><strong>Lv.${rec.level} / ${MAX_LEVEL}</strong></div>
            ${renderPips(rec.level, MAX_LEVEL)}
          </div>
          <div class="dft-meta-item">
            <div class="dft-meta-head"><span>在岗员工</span><strong>${rec.staff} / ${MAX_STAFF} 人</strong></div>
            ${renderPips(rec.staff, MAX_STAFF)}
          </div>
        </div>
        <div class="dft-visual-note">
          实景改造：<strong>${esc(tier.visual)}</strong><br>
          挂机机制：${esc(offlinePolicy.label)}
        </div>
        <div class="dft-actions">
          ${upBtnHtml}
          ${hireBtnHtml}
          <button type="button" class="dft-btn" data-act="inspect" data-id="${shop.id}">
            ${SVG_PIN}<span>传送视察</span>
          </button>
        </div>
      </article>
    `;
  }).join('');

  return `${offlineHtml}<div class="dft-shop-grid">${cardsHtml}</div>`;
}

function renderDistrictTab() {
  const count = ownedCount();
  const totalRate = getTotalRatePerMin();
  const msCardsHtml = TYCOON_MILESTONES.map(m => {
    const done = count >= m.reqShops;
    return `
      <article class="dft-ms-card${done ? ' done' : ''}">
        <div class="dft-ms-top">
          <span class="dft-ms-req">${done ? '已达成' : `需拥有 ${m.reqShops} 家商铺 (${count}/${m.reqShops})`}</span>
          ${done ? `<span class="dft-badge owned">${SVG_CHECK} 生效中</span>` : `<span class="dft-badge">未解锁</span>`}
        </div>
        <h3 class="dft-ms-title">${esc(m.title)}</h3>
        <p class="dft-ms-desc">${esc(m.subtitle)}</p>
        <div class="dft-ms-perks">
          <div>全城盘店与升级永久享 <strong>-${m.discountPct}% 折扣</strong></div>
          <div>全城商铺被动营收永久 <strong>+${m.revenueBonusPct}% 加成</strong></div>
          <div>达成即奖 <strong>+${formatCoins(m.bonusCoins)} 渔币</strong> 街区焕新补贴</div>
        </div>
      </article>
    `;
  }).join('');

  const ownedShops = TYCOON_SHOPS
    .map(shop => ({shop, rec: save.shops[shop.id], rate: getShopRatePerMin(shop)}))
    .filter(item => item.rec && item.rec.level >= 1)
    .sort((a, b) => b.rate - a.rate);

  const ledgerHtml = ownedShops.length > 0 ? ownedShops.map(({shop, rec, rate}) => {
    const sharePct = totalRate > 0 ? Math.max(6, Math.round((rate / totalRate) * 100)) : 0;
    const tier = DECOR_TIERS[clamp(rec.level - 1, 0, DECOR_TIERS.length - 1)];
    const offlinePolicy = STAFF_OFFLINE_TIERS[clamp(rec.staff, 0, MAX_STAFF)];
    return `
      <div class="dft-ledger-row">
        <div>
          <div class="dft-ledger-name">${esc(shop.name)} · Lv.${rec.level} ${esc(tier.name)}</div>
          <div class="dft-ledger-sub">${esc(shop.district)} · 员工 ${rec.staff}/${MAX_STAFF} · ${esc(offlinePolicy.label)}</div>
        </div>
        <div class="dft-bar-track" aria-hidden="true">
          <div class="dft-bar-fill" style="width:${sharePct}%"></div>
        </div>
        <div class="dft-ledger-rate">${formatRate(rate)} 渔币/分</div>
        <button type="button" class="dft-btn" data-act="inspect" data-id="${shop.id}">${SVG_PIN}<span>视察</span></button>
      </div>
    `;
  }).join('') : `
    <div class="dft-empty-box">
      尚未购入任何大丰商铺。切换到「我的商铺」盘下第一家街边旺铺（如幸福东口随缘早餐店），即可开启全城街区改造与被动创收。
    </div>
  `;

  return `
    <h3 class="dft-section-title">街区改造里程碑</h3>
    <p class="dft-section-sub">扩充大丰商业版图至 2 / 5 / 8 家商铺，解锁专属商界称号、全城永久折扣与被动营收倍增。</p>
    <div class="dft-milestone-grid">${msCardsHtml}</div>

    <h3 class="dft-section-title">商铺营收明细与实景巡查</h3>
    <p class="dft-section-sub">累计已收取营收 ${formatCoins(save.totalCollected)} 渔币 · 旗下 ${ownedShops.length} 家实景门楼均已在大丰 3D 城中落成。</p>
    <div class="dft-ledger-box">${ledgerHtml}</div>
  `;
}

function updateLiveHeaderValues() {
  if (!hubOpen || !modalOverlayEl) return;
  const pendingInt = Math.floor(save.pendingCoins);
  const coins = readPlayerCoins();
  const pendingEl = modalOverlayEl.querySelector('[data-live="pending"]');
  if (pendingEl) pendingEl.innerHTML = `${formatCoins(pendingInt)}<small>渔币</small>`;
  const coinsEl = modalOverlayEl.querySelector('[data-live="coins"]');
  if (coinsEl) coinsEl.textContent = formatCoins(coins);
  const btnEl = modalOverlayEl.querySelector('[data-live="collect-btn"]');
  if (btnEl) {
    btnEl.disabled = pendingInt <= 0;
    const labelEl = btnEl.querySelector('[data-live="collect-label"]');
    if (labelEl) {
      labelEl.textContent = pendingInt > 0 ? `收取全部营收 (+${formatCoins(pendingInt)})` : '收取全部营收';
    }
  }
}

function renderHub() {
  if (!hubOpen || typeof document === 'undefined') return;
  injectStyles();

  const prevBody = modalOverlayEl?.querySelector('.dft-body');
  const prevScroll = prevBody ? prevBody.scrollTop : 0;

  if (!modalOverlayEl) {
    modalOverlayEl = document.createElement('div');
    modalOverlayEl.className = 'dft-backdrop';
    modalOverlayEl.addEventListener('click', e => {
      if (e.target === modalOverlayEl) closeTycoonHub();
    });
    modalOverlayEl.addEventListener('click', onModalActionClick);
    document.body.appendChild(modalOverlayEl);
  }

  const coins = readPlayerCoins();
  const count = ownedCount();
  const pendingInt = Math.floor(save.pendingCoins);
  const totalRate = getTotalRatePerMin();
  const netWorth = getTotalNetWorth();
  const title = currentTitle();
  const nextMs = nextMilestone();
  const bonusPct = Math.round((cityRevenueMult() - 1) * 100);

  const tabNoteHtml = nextMs
    ? `距离「<strong>${esc(nextMs.title)}</strong>」还差 <strong>${nextMs.reqShops - count}</strong> 家商铺`
    : `已登顶「<strong>${esc(title)}</strong>」· 全城营收 +${bonusPct}%`;

  modalOverlayEl.innerHTML = `
    <div class="dft-modal" role="dialog" aria-modal="true" aria-label="大丰商界版图">
      <header class="dft-head">
        <div class="dft-title-wrap">
          <div class="dft-kicker">Dafeng Commercial Tycoon</div>
          <h2 class="dft-title">大丰商界版图</h2>
        </div>
        <div class="dft-head-right">
          <div class="dft-chip title-chip">${esc(title)}</div>
          <div class="dft-chip"><span>渔币</span> <b data-live="coins">${formatCoins(coins)}</b></div>
          <div class="dft-chip"><span>已拥有</span> ${count}/${TYCOON_SHOPS.length}</div>
          <button type="button" class="dft-close" data-act="close" aria-label="关闭">${SVG_CLOSE}</button>
        </div>
      </header>

      <section class="dft-summary-strip" aria-label="实时营收总览">
        <div class="dft-kpi">
          <div class="dft-kpi-label">待收取营收</div>
          <div class="dft-kpi-val accent" data-live="pending">${formatCoins(pendingInt)}<small>渔币</small></div>
        </div>
        <div class="dft-kpi">
          <div class="dft-kpi-label">每分钟总营收${bonusPct > 0 ? ` (含 +${bonusPct}%)` : ''}</div>
          <div class="dft-kpi-val">${formatRate(totalRate)}<small>渔币/分</small></div>
        </div>
        <div class="dft-kpi">
          <div class="dft-kpi-label">商业总资产估值</div>
          <div class="dft-kpi-val">${formatCoins(netWorth)}<small>渔币</small></div>
        </div>
        <button type="button" class="dft-collect-btn" data-act="collect" data-live="collect-btn" ${pendingInt > 0 ? '' : 'disabled'}>
          ${SVG_COIN}<span data-live="collect-label">${pendingInt > 0 ? `收取全部营收 (+${formatCoins(pendingInt)})` : '收取全部营收'}</span>
        </button>
      </section>

      <div class="dft-tabs-bar">
        <div class="dft-segmented" role="tablist">
          <button type="button" role="tab" aria-selected="${hubTab === 'shops'}" class="dft-tab-btn${hubTab === 'shops' ? ' active' : ''}" data-act="tab" data-tab="shops">${SVG_STORE}<span>我的商铺 (${count}/${TYCOON_SHOPS.length})</span></button>
          <button type="button" role="tab" aria-selected="${hubTab === 'district'}" class="dft-tab-btn${hubTab === 'district' ? ' active' : ''}" data-act="tab" data-tab="district">${SVG_CHART}<span>街区改造与营收</span></button>
        </div>
        <div class="dft-tab-note">${tabNoteHtml}</div>
      </div>

      <div class="dft-body">
        ${hubTab === 'shops' ? renderShopsTab(coins) : renderDistrictTab()}
      </div>
    </div>
  `;

  const nextBody = modalOverlayEl.querySelector('.dft-body');
  if (nextBody && prevScroll > 0) nextBody.scrollTop = prevScroll;
}

function jumpToShop(shop) {
  const fn = deps.teleportTo || deps.requestJump;
  if (typeof fn !== 'function' || !shop?.jump) return;
  closeTycoonHub();
  const owned = !!(save.shops[shop.id]?.level >= 1);
  deps.toast?.(
    owned
      ? `正在前往视察旗下商铺「${shop.name}」（${shop.district}）`
      : `正在前往「${shop.name}」现场踩点（${shop.district}）`,
    2400
  );
  try { fn(shop.jump); } catch {}
}

function onModalActionClick(e) {
  const btn = e.target?.closest?.('[data-act]');
  if (!btn) return;
  const act = btn.getAttribute('data-act');

  if (act === 'close') {
    closeTycoonHub();
    return;
  }
  if (act === 'tab') {
    const next = btn.getAttribute('data-tab');
    if (next === 'shops' || next === 'district') {
      hubTab = next;
      renderHub();
    }
    return;
  }
  if (act === 'collect') {
    collectAllRevenue();
    return;
  }
  if (act === 'buy') {
    buyTycoonShop(btn.getAttribute('data-id'));
    return;
  }
  if (act === 'upgrade') {
    upgradeTycoonShop(btn.getAttribute('data-id'));
    return;
  }
  if (act === 'hire') {
    hireTycoonStaff(btn.getAttribute('data-id'));
    return;
  }
  if (act === 'inspect') {
    const shop = SHOP_BY_ID[btn.getAttribute('data-id')];
    if (shop) jumpToShop(shop);
  }
}

function onGlobalKeyDown(e) {
  if (!hubOpen) return;
  if (e.code === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeTycoonHub();
  }
}

// =========================================================================
// 9. Public Exported API
// =========================================================================
export function initDafengTycoon(options = {}) {
  deps = {...deps, ...(options || {})};
  ensureSceneRoot();

  if (!initialized) {
    initialized = true;
    const offline = applyOfflineAccrual();
    syncAllShopVisuals();

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onGlobalKeyDown, true);
      window.addEventListener('beforeunload', () => {
        save.lastTickAt = Date.now();
        persist();
      });
    }

    if (offline && offline.earned > 0) {
      deps.toast?.(
        `离线 ${formatDurationZh(offline.elapsedSec)} 期间，商铺自动创收 +${formatCoins(offline.earned)} 渔币，可在「大丰商界版图」一键收取！`,
        4200
      );
    }
  } else {
    syncAllShopVisuals();
  }

  return dafengTycoonState();
}

export function dafengTycoonFrame(dt, p, sim) {
  if (!initialized) initDafengTycoon({p, scene: defaultScene});
  if (p) deps.p = p;

  const stepDt = clamp(Number(dt) || 0, 0, 0.25);
  if (stepDt <= 0) return;

  accrueRealtime(stepDt);
  updateShopVisuals(stepDt, p, sim || defaultSim);
}

export function openTycoonHub(tab = 'shops') {
  if (!initialized) initDafengTycoon({scene: defaultScene});
  if (tab === 'shops' || tab === 'district') {
    hubTab = tab;
  } else if (tab === 'revenue' || tab === 'milestones' || tab === 'stats') {
    hubTab = 'district';
  }
  hubOpen = true;

  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  try { deps.onOpen?.(); } catch {}
  renderHub();

  if (liveModalTimer) clearInterval(liveModalTimer);
  if (typeof setInterval === 'function') {
    liveModalTimer = setInterval(updateLiveHeaderValues, 450);
  }
  return dafengTycoonState();
}

export function closeTycoonHub() {
  if (!hubOpen) return;
  hubOpen = false;
  if (liveModalTimer) {
    clearInterval(liveModalTimer);
    liveModalTimer = null;
  }
  if (modalOverlayEl && modalOverlayEl.parentNode) {
    modalOverlayEl.parentNode.removeChild(modalOverlayEl);
  }
  modalOverlayEl = null;
  try { deps.onClose?.(); } catch {}
}

export function tycoonModalOpen() {
  return hubOpen;
}

export function dafengTycoonState() {
  const count = ownedCount();
  const activeMs = currentMilestone();
  const nextMs = nextMilestone();
  return {
    initialized,
    hubOpen,
    hubTab,
    ownedCount: count,
    totalShops: TYCOON_SHOPS.length,
    title: currentTitle(),
    discountPct: activeMs ? activeMs.discountPct : 0,
    revenueBonusPct: activeMs ? activeMs.revenueBonusPct : 0,
    nextMilestone: nextMs ? {id: nextMs.id, title: nextMs.title, reqShops: nextMs.reqShops} : null,
    pendingCoins: Math.floor(save.pendingCoins),
    pendingExact: save.pendingCoins,
    ratePerMin: Math.round(getTotalRatePerMin() * 100) / 100,
    netWorth: getTotalNetWorth(),
    totalCollected: Math.round(save.totalCollected),
    lastOfflineBanner: lastOfflineBanner ? {...lastOfflineBanner} : null,
    shops: TYCOON_SHOPS.map(shop => {
      const rec = save.shops[shop.id];
      const owned = !!(rec && rec.level >= 1);
      return {
        id: shop.id,
        name: shop.name,
        district: shop.district,
        owned,
        level: owned ? rec.level : 0,
        staff: owned ? rec.staff : 0,
        buyPrice: getShopBuyPrice(shop),
        upgradeCost: owned ? getDecorUpgradeCost(shop, rec.level) : 0,
        hireCost: owned ? getStaffHireCost(shop, rec.staff) : 0,
        ratePerMin: Math.round(getShopRatePerMin(shop, rec) * 100) / 100,
        valuation: getShopValuation(shop, rec)
      };
    })
  };
}
