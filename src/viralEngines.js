// Dafeng Roam — 5 Viral Nostalgia & Social-Sharing Engines:
// 1. 「时光胶囊坐标链接」 (#capsule=...) — URL-safe base64 location+atmosphere+note capsule
// 2. 「大丰城市护照 / 漫游成绩单长图」 — 2x HiDPI 780x1260 vertical editorial passport PNG
// 3. 「丰中青春黑板报」 + Campus Bell & Evening Glow Cue — 1200x800 chalk-dust keepsake PNG
// 4. 「自由漫游录像机」 — Live 3D canvas MediaRecorder (up to 30s) + instant preview & save
// 5. 「今天怎么逛大丰？」轻入场快选卡 — Test-safe, 1-click skip, 4 modern-Dafeng moods
// 100% self-contained CSS + DOM + Canvas 2D + MediaRecorder + WebAudio, zero external requests.

import {clamp, points, area} from './layout.js';
import {withinSchool, siteAt} from './town.js';
import {paintMark} from './landmarkMarks.js';
import {FISHING_SPOTS, FISH_BY_ID} from './fishingSpots.js';
import {fishingState as defaultFishingState} from './fishing.js';
import {npcState as defaultNpcState} from './npcs.js';
import {weatherNames, weatherState as defaultWeatherState, selectWeather as defaultSelectWeather} from './weather.js';
import {names as seasonNames, selectSeason as defaultSelectSeason} from './seasons.js';
import {chime as defaultChime} from './audio.js';
import {PASSPORT_THEME_IMAGES, PASSPORT_THEMES} from './kawaiiThemes.asset.js';
import {drawQR} from './qrCode.js';

const PASSPORT_LS_KEY = 'df.passport.v1';
const PASSPORT_THEME_LS_KEY = 'df.passport.theme.v1';
const FISHING_LS_KEY = 'df.fishing.v1';
const MOOD_SESSION_KEY = 'df.moodSeen';
const MAX_RECORD_SEC = 30;

const PHASE_NAMES = ['晴朗白天', '橘海黄昏', '星夜灯火'];
const VALID_WEATHERS = new Set(Object.keys(weatherNames || {clear: '晴', overcast: '阴', rain: '小雨', mist: '薄雾', snow: '小雪'}));

// =========================================================================
// 16 Iconic Dafeng Passport Landmarks (verified coordinates from district/east/remote)
// =========================================================================
const PASSPORT_STAMPS = [
  {id: 'fz', name: '丰中校园', sub: '大丰高级中学', mark: 'fz', ink: '#175d4f', check: (x, z, sid) => sid === 'fz' || withinSchool(x, z) || Math.hypot(x, z) < 110},
  {id: 'renmin-bridge', name: '人民桥', sub: '人民南路斜拱', mark: 'water', ink: '#1e5b86', x: 2642, z: 850, r: 105},
  {id: 'ermy-river', name: '二卯酉河', sub: '城中滨河绿道', mark: 'water', ink: '#1b6d7c', check: (x, z) => x > 1420 && x < 3750 && z > 780 && z < 975},
  {id: 'wy', name: '吾悦广场', sub: '连心庭商圈', mark: 'wy', ink: '#b53c2e', x: 1854, z: -941, r: 240, siteId: 'wy'},
  {id: 'hongji', name: '鸿基汇金', sub: '步行购物公园', mark: 'hs', ink: '#9e532b', x: 2792, z: 724, r: 145},
  {id: 'lib', name: '大丰图书馆', sub: '环湖南路阅览馆', mark: 'lib', ink: '#254a68', x: 5778, z: 390, r: 180, siteId: 'lib'},
  {id: 'museum', name: '大丰博物馆', sub: '盐城海盐文脉', mark: 'hall', ink: '#7d4d2c', x: 5700, z: 412, r: 115},
  {id: 'hh', name: '荷兰花海', sub: '新丰郁金香风车', mark: 'hh', ink: '#c43e61', x: 528, z: -6760, r: 520, siteId: 'hh'},
  {id: 'port', name: '大丰港', sub: '黄海深水港区', mark: 'port', ink: '#20516e', x: 33158, z: -4905, r: 780, siteId: 'port'},
  {id: 'milu', name: '中华麋鹿园', sub: '黄海湿地鹿影', mark: 'milu', ink: '#2f6d46', x: 33850, z: 27181, r: 2700, siteId: 'milu'},
  {id: 'water-margin', name: '中华水浒园', sub: '白驹镇施耐庵故里', mark: 'water-margin', ink: '#8b3e2f', x: -12429, z: 13233, r: 380, siteId: 'water-margin'},
  {id: 'daymoon', name: '日月湖', sub: '大丰港城湖畔', mark: 'daymoon', ink: '#1e6e8a', x: 26712, z: -2907, r: 840, siteId: 'daymoon'},
  {id: 'yx', name: '银杏湖公园', sub: '环湖亲水步道', mark: 'yx', ink: '#b3791e', x: 1470, z: 1631, r: 270, siteId: 'yx'},
  {id: 'sa', name: '施耐庵公园', sub: '滨水园林绿意', mark: 'sa', ink: '#2b6a57', x: 3221, z: 38, r: 230, siteId: 'sa'},
  {id: 'sd', name: '东方湿地公园', sub: '东郊自然芦荡', mark: 'sd', ink: '#1d7668', x: 4228, z: -812, r: 340, siteId: 'sd'},
  {id: 'zhiqing', name: '上海知青馆', sub: '海丰岁月纪念馆', mark: 'zhiqing', ink: '#8e4535', x: 16301, z: -3961, r: 340, siteId: 'zhiqing'}
];

const CHALK_COLORS = [
  {id: 'white', name: '经典粉笔白', hex: '#f4f2ea'},
  {id: 'cream', name: '暖杏奶白', hex: '#fae8bf'},
  {id: 'pink', name: '晚霞樱花粉', hex: '#f7b7c6'},
  {id: 'sky', name: '晴空粉笔蓝', hex: '#9edcf5'},
  {id: 'yellow', name: '明德柠檬黄', hex: '#f8e07c'}
];

const CHALK_TEMPLATES = [
  '高三( )班到此一游 · 愿大家前程似锦',
  '又回到丰中南门，晚风还是那么温柔',
  '致十年前认真听讲的自己：\n别紧张，后来的一切都很好',
  '下课铃一响，操场和湖畔的风就吹过来了',
  '明德广场的树影没变，老同学什么时候回大丰聚聚？',
  '青春不散场，北纬33°的晴空永远替我们存着'
];

const CAPSULE_TAGS = ['丰中校友', '大丰土著', '回乡游子', '城市漫游家', '二卯酉河钓友'];
const CAPSULE_PRESETS = [
  '把此刻大丰的晚风和晴空封进胶囊，点开链接就能站在我身旁。',
  '又回到了熟悉的地方，连空气里都是小城的松弛感。',
  '丰中南门的阳光还是老样子，有空回来走走吧！',
  '我在大丰发现了这个宝藏机位，送你一张电子时空机票。'
];

// =========================================================================
// Module State
// =========================================================================
let deps = {};
let initialized = false;
let stylesInjected = false;
let activeModal = null; // 'capsule' | 'passport' | 'chalkboard' | 'recorder' | 'mood' | null
let activeModalEl = null;
let arrivalCardEl = null;
let activeArrivalCapsule = null;
let bellBannerEl = null;
let bellBannerTimer = null;
let objUrls = [];

// Tracking state for viralFrame
let lastTrackX = null;
let lastTrackZ = null;
let wasClimbing = false;
let dirtyPersistTimer = 0;
let passportDirty = false;
let stampScanAccum = 0;

// Campus bell state
let wasInClassroom = false;
let lastClassBellTs = -999999;
let lastEveningBellTs = -999999;
let bellChimeCount = 0;
let bellAudioCtx = null;

// Recorder state
let mediaRecorder = null;
let recordStream = null;
let recordChunks = [];
let recordMime = 'video/webm';
let recordStartedAt = 0;
let recordElapsed = 0;
let recordTimerId = null;
let recordPillEl = null;
let recordPlaceName = '大丰城区';
let isRecordingNow = false;

// Chalkboard state
const chalkState = {
  message: CHALK_TEMPLATES[0],
  signature: '丰中校友 · 大丰漫游',
  color: '#f4f2ea',
  decor: 'classic' // 'classic' | 'plane' | 'ginkgo'
};

// Passport persistent store
let passport = loadPassport();

// Hand-Drawn Kawaii Stationery Passport Theme, Image Cache & Custom Background State
const passportThemeImgCache = new Map();
let passportThemePreloadPromise = null;
let passportThemeId = loadPassportThemeId();
let passportCustomBgImg = null;
let passportCustomBgName = '';
let passportBgSoftness = 0.65; // 0.15 .. 0.85 softness slider (higher = softer cream wash, lower = richer wallpaper)
let passportIncludeQr = false;

// Cached procedural textures
let paperGrainTile = null;
let slateTextureCanvas = null;

// =========================================================================
// Utility Helpers
// =========================================================================
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
const round3 = n => Math.round((Number(n) || 0) * 1000) / 1000;

function isInspectMode() {
  try {
    return typeof location !== 'undefined' && String(location.search || '').includes('inspect=1');
  } catch {
    return false;
  }
}

function notifyToast(text, ms = 2000) {
  if (typeof deps.toast === 'function') {
    deps.toast(text, ms);
    return;
  }
  try {
    const el = document.getElementById('toast');
    if (el) {
      el.textContent = text;
      el.classList.add('show');
      clearTimeout(notifyToast._tid);
      notifyToast._tid = setTimeout(() => el.classList.remove('show'), ms);
    }
  } catch {}
}

function trackUrl(url) {
  if (url) objUrls.push(url);
  return url;
}

function revokeTrackedUrls() {
  for (const u of objUrls) {
    try { URL.revokeObjectURL(u); } catch {}
  }
  objUrls.length = 0;
}

function formatDateDots(ts = Date.now()) {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
}

function formatTimeMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function safeFilePart(s) {
  return String(s || 'dafeng').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 18) || 'dafeng';
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rr);
  } else {
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}

function wrapLines(ctx, text, maxWidth, maxLines = 4, preserveBreaks = false) {
  const raw = String(text ?? '');
  const paragraphs = preserveBreaks ? raw.split(/\r?\n/) : [raw.replace(/\s+/g, ' ').trim()];
  const out = [];
  for (const para of paragraphs) {
    if (out.length >= maxLines) break;
    const trimmed = para.trim();
    if (!trimmed) {
      if (preserveBreaks && out.length > 0 && out.length < maxLines) out.push('');
      continue;
    }
    const chars = Array.from(trimmed);
    let line = '';
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        if (out.length >= maxLines) {
          let last = out[out.length - 1];
          while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
          out[out.length - 1] = last + '…';
          return out;
        }
        line = ch;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out.slice(0, maxLines);
}

async function copyTextToClipboard(text) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand?.('copy');
    ta.remove();
    return !!ok;
  } catch {
    return false;
  }
}

async function copyCanvasImage(canvas, filename, successMsg) {
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png', 0.96));
  if (!blob) {
    notifyToast('图片生成失败，请重试', 1500);
    return false;
  }
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([new ClipboardItem({'image/png': blob})]);
      notifyToast(successMsg || '高清图片已复制！可直接粘贴到微信 / 小红书 / QQ', 2200);
      return true;
    }
  } catch {}
  downloadBlob(blob, filename);
  notifyToast('当前浏览器限制剪贴板写图，已自动为你保存高清 PNG', 2200);
  return true;
}

function downloadBlob(blob, filename) {
  if (!blob) return false;
  const url = trackUrl(URL.createObjectURL(blob));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  return true;
}

function resolvePlace(x, z) {
  if (typeof deps.locality === 'function') {
    try {
      const name = deps.locality(x, z);
      if (name) return name;
    } catch {}
  }
  if (withinSchool(x, z)) return `丰中 · ${area(x, z)}`;
  const site = siteAt(x, z, 2);
  if (site?.name) return site.name;
  const domLoc = typeof document !== 'undefined' ? document.getElementById('location')?.textContent?.trim() : '';
  return domLoc || '大丰城区';
}

function getCurrentPlayer() {
  return deps.p || {x: 12.1, z: 16.7, h: 0, yaw: -0.158, pitch: 0.055};
}

function getCurrentSim() {
  return deps.sim || {phase: 0, season: 1};
}

function getWeatherObj() {
  try {
    if (typeof deps.weatherState === 'function') return deps.weatherState() || {id: 'clear', name: '晴'};
    return defaultWeatherState() || {id: 'clear', name: '晴'};
  } catch {
    return {id: 'clear', name: '晴'};
  }
}

function getNpcSummary() {
  try {
    const fn = typeof deps.npcState === 'function' ? deps.npcState : defaultNpcState;
    const s = fn?.() || {};
    return {
      total: Number(s.total) || 16,
      metCount: Number(s.metCount) || 0,
      badgeCount: Number(s.badgeCount) || 0,
      questDoneCount: Number(s.questDoneCount) || 0
    };
  } catch {
    return {total: 16, metCount: 0, badgeCount: 0, questDoneCount: 0};
  }
}

function getFishingSummary() {
  let dexCount = 0;
  let dexTotal = 26;
  let totalCaught = 0;
  let perfectCount = 0;
  let biggestFish = null;

  try {
    const fn = typeof deps.fishingState === 'function' ? deps.fishingState : defaultFishingState;
    const s = fn?.();
    if (s) {
      dexCount = Number(s.dexCount) || 0;
      dexTotal = Number(s.dexTotal) || 26;
      totalCaught = Number(s.stats?.totalCaught) || 0;
      perfectCount = Number(s.stats?.perfectCount) || 0;
    }
  } catch {}

  // Read exact per-species maxCm from persistent fishing save for biggest fish trophy
  try {
    const raw = localStorage.getItem(FISHING_LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const dex = parsed?.dex;
      if (dex && typeof dex === 'object') {
        const ids = Object.keys(dex);
        if (ids.length > dexCount) dexCount = ids.length;
        for (const id of ids) {
          const rec = dex[id];
          const cm = Number(rec?.maxCm) || 0;
          if (cm > 0 && (!biggestFish || cm > biggestFish.lengthCm)) {
            const sp = FISH_BY_ID?.[id];
            biggestFish = {
              id,
              name: sp?.name || id,
              lengthCm: Math.round(cm * 10) / 10,
              rarity: sp?.rarity || 'common'
            };
          }
        }
      }
      if (!totalCaught && parsed?.stats?.totalCaught) {
        totalCaught = Number(parsed.stats.totalCaught) || 0;
      }
    }
  } catch {}

  return {dexCount, dexTotal, totalCaught, perfectCount, biggestFish};
}

// =========================================================================
// Passport Persistence (localStorage['df.passport.v1'])
// =========================================================================
function defaultPassport() {
  const now = Date.now();
  return {
    v: 1,
    travelerName: '大丰漫游家',
    serial: 'DF3320-' + String(now).slice(-6),
    firstVisitTs: now,
    distanceM: 0,
    stamps: {fz: {ts: now, visits: 1}},
    maxJetpackAlt: 0,
    climbCount: 0,
    capsulesCreated: 0,
    chalkboardsSaved: 0
  };
}

function loadPassport() {
  const base = defaultPassport();
  try {
    const raw = localStorage.getItem(PASSPORT_LS_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    return {
      v: 1,
      travelerName: typeof d.travelerName === 'string' && d.travelerName.trim() ? d.travelerName.slice(0, 18) : base.travelerName,
      serial: typeof d.serial === 'string' && d.serial ? d.serial : base.serial,
      firstVisitTs: Number.isFinite(d.firstVisitTs) ? d.firstVisitTs : base.firstVisitTs,
      distanceM: Number.isFinite(d.distanceM) && d.distanceM >= 0 ? d.distanceM : 0,
      stamps: d.stamps && typeof d.stamps === 'object' ? d.stamps : base.stamps,
      maxJetpackAlt: Number.isFinite(d.maxJetpackAlt) && d.maxJetpackAlt >= 0 ? d.maxJetpackAlt : 0,
      climbCount: Number.isFinite(d.climbCount) && d.climbCount >= 0 ? Math.floor(d.climbCount) : 0,
      capsulesCreated: Number.isFinite(d.capsulesCreated) && d.capsulesCreated >= 0 ? Math.floor(d.capsulesCreated) : 0,
      chalkboardsSaved: Number.isFinite(d.chalkboardsSaved) && d.chalkboardsSaved >= 0 ? Math.floor(d.chalkboardsSaved) : 0
    };
  } catch {
    return base;
  }
}

function savePassport() {
  passportDirty = false;
  try {
    localStorage.setItem(PASSPORT_LS_KEY, JSON.stringify(passport));
  } catch {}
}

function loadPassportThemeId() {
  const fallback = PASSPORT_THEMES[0]?.id || 'trio_apples';
  try {
    const saved = localStorage.getItem(PASSPORT_THEME_LS_KEY);
    if (saved && PASSPORT_THEMES.some(t => t.id === saved)) return saved;
  } catch {}
  return fallback;
}

function savePassportThemeId(id) {
  passportThemeId = id;
  try {
    localStorage.setItem(PASSPORT_THEME_LS_KEY, id);
  } catch {}
}

function getActivePassportTheme() {
  return PASSPORT_THEMES.find(t => t.id === passportThemeId) || PASSPORT_THEMES[0];
}

function preloadPassportThemeImages() {
  if (passportThemePreloadPromise) return passportThemePreloadPromise;
  if (typeof Image === 'undefined') {
    passportThemePreloadPromise = Promise.resolve(passportThemeImgCache);
    return passportThemePreloadPromise;
  }
  const entries = Object.entries(PASSPORT_THEME_IMAGES || {});
  passportThemePreloadPromise = Promise.all(entries.map(([key, src]) => new Promise(resolve => {
    const existing = passportThemeImgCache.get(key);
    if (existing && existing.complete && existing.naturalWidth > 0) {
      resolve(existing);
      return;
    }
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      passportThemeImgCache.set(key, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
    passportThemeImgCache.set(key, img);
  }))).then(() => passportThemeImgCache);
  return passportThemePreloadPromise;
}

function getPassportThemeImg(id) {
  const img = passportThemeImgCache.get(id);
  return img && img.complete && img.naturalWidth > 0 ? img : null;
}

function computePersona(stats) {
  const {distanceKm, visitedIds, visitedCount, metCount, fishDexCount, totalCaught, maxJetpackAlt, climbCount} = stats;
  if (fishDexCount >= 5 || totalCaught >= 6) {
    return {
      title: '二卯酉河钓皇',
      tagline: '竿起风生水波亮，连大丰鱼群都认得你的浮漂',
      badge: 'ANGLER ROYAL',
      accent: '#1f7a8c'
    };
  }
  if (maxJetpackAlt >= 40) {
    return {
      title: '大丰天际飞行员',
      tagline: '背上火箭背包掠过北纬33°，全城晴空皆是跑道',
      badge: 'SKY PILOT',
      accent: '#d65a31'
    };
  }
  if (metCount >= 5) {
    return {
      title: '大丰百事通',
      tagline: '走街串巷听遍烟火故事，小城人情味全装进口袋',
      badge: 'LOCAL INSIDER',
      accent: '#28725e'
    };
  }
  if (climbCount >= 4) {
    return {
      title: '人民路街角跑酷王',
      tagline: '翻墙登顶如履平地，大丰街角屋檐被你摸得透彻',
      badge: 'ROOFTOP RUNNER',
      accent: '#9c4c38'
    };
  }
  if (visitedCount >= 7) {
    return {
      title: '盐城宝藏全图鉴行者',
      tagline: '从城区老街到黄海湿地，把大丰走成自己的后花园',
      badge: 'CITY EXPLORER',
      accent: '#235c50'
    };
  }
  if (visitedIds.includes('fz') && visitedCount <= 2 && distanceKm < 1.2) {
    return {
      title: '丰中资深校友',
      tagline: '一踏回南门林荫道，青春晚风与铃声立刻自动播放',
      badge: 'FZ ALUMNI',
      accent: '#185c4e'
    };
  }
  return {
    title: '33°N 浪漫漫游家',
    tagline: '不赶路、不打卡特种兵，只收藏大丰海风与慢时光',
    badge: 'COASTAL ROAMER',
    accent: '#1f645c'
  };
}

function aggregatePassportMetrics() {
  const npc = getNpcSummary();
  const fish = getFishingSummary();
  const visitedIds = PASSPORT_STAMPS.filter(s => !!passport.stamps[s.id]).map(s => s.id);
  const distanceKm = Math.round((passport.distanceM / 1000) * 100) / 100;
  const maxJetpackAlt = Math.round(passport.maxJetpackAlt);
  const metrics = {
    travelerName: passport.travelerName || '大丰漫游家',
    serial: passport.serial,
    firstVisitTs: passport.firstVisitTs,
    distanceM: Math.round(passport.distanceM),
    distanceKm,
    visitedIds,
    visitedCount: visitedIds.length,
    totalStamps: PASSPORT_STAMPS.length,
    metCount: npc.metCount,
    npcTotal: npc.total,
    badgeCount: npc.badgeCount,
    questDoneCount: npc.questDoneCount,
    fishDexCount: fish.dexCount,
    fishDexTotal: fish.dexTotal,
    totalCaught: fish.totalCaught,
    biggestFish: fish.biggestFish,
    maxJetpackAlt,
    climbCount: passport.climbCount,
    capsulesCreated: passport.capsulesCreated,
    chalkboardsSaved: passport.chalkboardsSaved
  };
  metrics.persona = computePersona(metrics);
  return metrics;
}

// =========================================================================
// Procedural Canvas Textures (Linen Paper & Dusty Classroom Slate)
// =========================================================================
function getPaperGrainTile() {
  if (paperGrainTile) return paperGrainTile;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const g = c.getContext('2d');
  const im = g.createImageData(160, 160);
  const d = im.data;
  let seed = 33201204;
  for (let i = 0; i < d.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const n = (seed >>> 24) - 128;
    d[i] = 148 + n * 0.28;
    d[i + 1] = 138 + n * 0.28;
    d[i + 2] = 122 + n * 0.26;
    d[i + 3] = Math.abs(n) > 48 ? 13 : 5;
  }
  g.putImageData(im, 0, 0);
  paperGrainTile = c;
  return c;
}

function getSlateTexture(w, h) {
  if (slateTextureCanvas && slateTextureCanvas.width === w && slateTextureCanvas.height === h) {
    return slateTextureCanvas;
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Rich matte classroom green-slate radial gradient
  const grad = ctx.createRadialGradient(w * 0.48, h * 0.44, w * 0.08, w * 0.5, h * 0.5, w * 0.72);
  grad.addColorStop(0, '#214d3c');
  grad.addColorStop(0.55, '#183d2f');
  grad.addColorStop(1, '#112c22');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft horizontal & diagonal chalkboard eraser smudges
  let seed = 19560901;
  const nextR = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  ctx.save();
  for (let i = 0; i < 42; i++) {
    const sx = nextR() * w;
    const sy = nextR() * h;
    const sw = 120 + nextR() * 280;
    const sh = 24 + nextR() * 68;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate((nextR() - 0.5) * 0.24);
    const rg = ctx.createRadialGradient(0, 0, 4, 0, 0, sw * 0.55);
    rg.addColorStop(0, `rgba(235, 240, 232, ${0.02 + nextR() * 0.036})`);
    rg.addColorStop(1, 'rgba(235, 240, 232, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);
    ctx.restore();
  }

  // Fine chalk dust speckles across the board
  for (let i = 0; i < 1600; i++) {
    const px = nextR() * w;
    const py = nextR() * h;
    const r = 0.5 + nextR() * 1.4;
    ctx.fillStyle = `rgba(244, 246, 238, ${0.025 + nextR() * 0.065})`;
    ctx.fillRect(px, py, r, r);
  }
  ctx.restore();

  slateTextureCanvas = c;
  return c;
}

// =========================================================================
// Shared Modal Infrastructure & Self-Contained Styles
// =========================================================================
function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  if (document.getElementById('dfViralEnginesStyles')) {
    stylesInjected = true;
    return;
  }
  const style = document.createElement('style');
  style.id = 'dfViralEnginesStyles';
  style.textContent = `
.dfv-backdrop{
  position:fixed;inset:0;z-index:840;
  display:flex;align-items:center;justify-content:center;padding:16px;
  background:rgba(245,245,247,.72);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  color:#1d1d1f;animation:dfvFadeIn .18s ease-out;
}
.dfv-backdrop,.dfv-backdrop *{box-sizing:border-box}
@keyframes dfvFadeIn{from{opacity:0}to{opacity:1}}
@keyframes dfvPopIn{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
@keyframes dfvPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.82)}}

.dfv-modal{
  width:min(960px,96vw);max-height:92dvh;
  display:flex;flex-direction:column;overflow:hidden;
  border-radius:18px;border:1px solid #e0e0e0;
  background:#ffffff;color:#1d1d1f;
  box-shadow:none;
  animation:dfvPopIn .2s cubic-bezier(.2,.8,.2,1);
}
.dfv-modal.compact{width:min(560px,94vw)}
.dfv-modal.mood{width:min(680px,94vw)}
.dfv-modal.recorder{width:min(640px,94vw)}

.dfv-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:16px 20px 16px 24px;border-bottom:1px solid #f0f0f0;
  background:#ffffff;flex:none;
}
.dfv-head-left{display:flex;align-items:center;gap:10px;min-width:0}
.dfv-head-left h2{margin:0;font-size:18px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;white-space:nowrap}
.dfv-pill{
  padding:4px 11px;border-radius:9999px;font-size:12px;font-weight:400;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px;
}
.dfv-pill.gold{background:#f5f5f7;border-color:#e0e0e0;color:#6e6e73}
.dfv-close{
  width:32px;height:32px;border-radius:9999px;border:1px solid #e0e0e0;
  background:#fafafc;color:#6e6e73;font-size:18px;line-height:1;
  display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none;
  transition:background .15s,border-color .15s,color .15s;
}
.dfv-close:hover{background:#f5f5f7;border-color:#d2d2d7;color:#1d1d1f}
.dfv-close:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

.dfv-split{
  display:grid;grid-template-columns:minmax(0,1.08fr) minmax(320px,.95fr);
  flex:1;min-height:0;overflow:hidden;
}
.dfv-preview-pane{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;
  padding:22px 24px;min-height:0;min-width:0;
  background:#f5f5f7;
}
.dfv-preview-pane.framed{
  border-radius:14px;border:1px solid #e0e0e0;padding:16px;
}
.dfv-stage{flex:1;width:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:8px}
.dfv-stage canvas,.dfv-stage video{
  max-width:100%;max-height:100%;width:auto;height:auto;display:block;
  border-radius:12px;box-shadow:3px 5px 30px rgba(0,0,0,.18);
}
.dfv-spec{font-size:12px;color:#6e6e73;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center}
.dfv-spec b{color:#1d1d1f;font-weight:600}

.dfv-side{
  display:flex;flex-direction:column;min-height:0;overflow:hidden;
  border-left:1px solid #e0e0e0;background:#ffffff;
}
.dfv-scroll{
  flex:1;min-height:0;overflow-y:auto;padding:20px 24px;
  display:grid;gap:16px;align-content:start;background:transparent;
}
.dfv-scroll::-webkit-scrollbar{width:6px}
.dfv-scroll::-webkit-scrollbar-thumb{background:rgba(0,0,0,.16);border-radius:9999px}

.dfv-sec{display:grid;gap:8px}
.dfv-sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em}
.dfv-sec-head small{font-size:12px;font-weight:400;color:#6e6e73}

.dfv-input,.dfv-textarea{
  width:100%;border-radius:11px;border:1px solid #d2d2d7;
  background:#ffffff;color:#1d1d1f;font:400 14px/1.55 inherit;
  padding:9px 13px;outline:none;user-select:text;-webkit-user-select:text;
  transition:border-color .15s;
}
.dfv-input{height:40px}
.dfv-textarea{resize:none;min-height:84px}
.dfv-input::placeholder,.dfv-textarea::placeholder{color:#86868b}
.dfv-input:focus,.dfv-textarea:focus{border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.14)}

.dfv-chips{display:flex;flex-wrap:wrap;gap:8px}
.dfv-chip{
  height:32px;padding:0 13px;border-radius:9999px;font-size:13px;font-weight:400;
  color:#1d1d1f;background:#ffffff;border:1px solid #d2d2d7;
  cursor:pointer;transition:background .15s,border-color .15s,color .15s;
}
.dfv-chip:hover{background:#fafafc;border-color:#86868b}
.dfv-chip[aria-pressed=true]{background:#ffffff;border:2px solid #0066cc;color:#0066cc;font-weight:600;padding:0 12px}
.dfv-chip:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

.dfv-swatches{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dfv-swatch{
  display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 12px 0 8px;
  border-radius:9999px;background:#ffffff;border:1px solid #d2d2d7;
  color:#1d1d1f;font-size:13px;font-weight:400;cursor:pointer;transition:border-color .15s,background .15s,color .15s;
}
.dfv-swatch:hover{background:#fafafc;border-color:#86868b}
.dfv-swatch i{width:15px;height:15px;border-radius:50%;display:block;border:1px solid rgba(0,0,0,.18)}
.dfv-swatch[aria-pressed=true]{background:#ffffff;border:2px solid #0066cc;color:#0066cc;font-weight:600;padding:0 11px 0 7px}
.dfv-swatch:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

.dfv-foot{
  flex:none;padding:14px 20px 16px;border-top:1px solid #f0f0f0;
  background:#ffffff;display:grid;gap:9px;
}
.dfv-btn-row{display:flex;gap:10px;flex-wrap:wrap}
.dfv-btn-row .dfv-btn{flex:1;min-width:128px}
.dfv-btn{
  height:40px;padding:0 18px;border-radius:9999px;font-size:14px;font-weight:400;
  border:1px solid #d2d2d7;background:#fafafc;color:#1d1d1f;
  cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  white-space:nowrap;box-shadow:none;transition:background .15s,border-color .15s,color .15s,opacity .1s;
}
.dfv-btn:hover{background:#f5f5f7;border-color:#86868b}
.dfv-btn:active{opacity:.86}
.dfv-btn:focus-visible{outline:2px solid #0071e3;outline-offset:2px}
.dfv-btn.primary{background:#0066cc;border-color:#0066cc;color:#ffffff;font-weight:600;box-shadow:none}
.dfv-btn.primary:hover{background:#0055b3;border-color:#0055b3}
.dfv-btn.teal{background:#ffffff;border-color:#d2d2d7;color:#0066cc;font-weight:600}
.dfv-btn.teal:hover{background:#fafafc;border-color:#0066cc}
.dfv-btn.sub{height:36px;font-size:13px;font-weight:400;background:#ffffff;border-color:#d2d2d7;color:#6e6e73}
.dfv-btn.sub:hover{background:#f5f5f7;border-color:#86868b;color:#1d1d1f}

.dfv-url-preview{
  font:400 12px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#6e6e73;
  background:#f5f5f7;border:1px solid #e0e0e0;
  border-radius:11px;padding:10px 12px;word-break:break-all;max-height:68px;overflow:hidden;
}

/* Live QR Card (Apple Light Surface, Zero Emojis) */
.dfv-qr-card{
  display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:14px;
  background:#f5f5f7;border:1px solid #e0e0e0;
}
.dfv-qr-frame{
  flex:none;padding:6px;border-radius:10px;background:#ffffff;border:1px solid #e0e0e0;
  display:flex;align-items:center;justify-content:center;
}
.dfv-qr-canvas{width:124px;height:124px;display:block;image-rendering:pixelated}
.dfv-qr-info{display:grid;gap:6px;min-width:0;align-content:center}
.dfv-qr-info strong{font-size:13.5px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em}
.dfv-qr-info p{margin:0;font-size:12px;line-height:1.5;color:#6e6e73}
.dfv-qr-save{
  justify-self:start;height:28px;padding:0 12px;border-radius:9999px;
  border:1px solid #d2d2d7;background:#ffffff;color:#0066cc;
  font-size:12px;font-weight:500;cursor:pointer;transition:background .15s,border-color .15s,color .15s;
}
.dfv-qr-save:hover{background:#fafafc;border-color:#0066cc;color:#0055b3}
.dfv-qr-save:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

/* Apple Light Toggle Row & Switch (#ffffff/#f5f5f7, #1d1d1f ink, #0066cc Action Blue) */
.dfv-toggle-row{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:10px 12px;border-radius:12px;background:#ffffff;border:1px solid #e0e0e0;
  cursor:pointer;transition:border-color .15s,background .15s;
}
.dfv-toggle-row:hover{background:#f5f5f7;border-color:#d2d2d7}
.dfv-toggle-meta{display:grid;gap:2px;min-width:0}
.dfv-toggle-meta strong{font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em}
.dfv-toggle-meta small{font-size:11.5px;font-weight:400;color:#6e6e73}
.dfv-switch{
  position:relative;width:40px;height:24px;border-radius:9999px;border:0;padding:0;
  background:#d2d2d7;cursor:pointer;flex:none;transition:background .16s ease;
}
.dfv-switch::after{
  content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;
  background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.18);transition:transform .16s ease;
}
.dfv-switch[aria-checked=true]{background:#0066cc}
.dfv-switch[aria-checked=true]::after{transform:translateX(16px)}
.dfv-switch:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

.dfv-kpi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dfv-kpi{
  padding:11px 13px;border-radius:14px;
  background:#f5f5f7;border:1px solid #e0e0e0;
  display:grid;gap:2px;
}
.dfv-kpi small{font-size:11px;color:#6e6e73}
.dfv-kpi strong{font-size:16px;color:#1d1d1f;font-weight:600;letter-spacing:-0.015em}
.dfv-kpi span{font-size:11.5px;color:#0066cc}

/* Floating Time Capsule Arrival Card (Apple Frosted Light Glass) */
.dfv-arrival{
  position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:760;
  width:min(460px,calc(100vw - 32px));
  border-radius:18px;padding:18px 20px;
  background:rgba(255,255,255,.84);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid rgba(0,0,0,.08);
  box-shadow:none;
  color:#1d1d1f;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  animation:dfvPopIn .24s cubic-bezier(.2,.85,.25,1);
}
.dfv-arrival,.dfv-arrival *{box-sizing:border-box}
.dfv-arrival-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
.dfv-arrival-badge{
  display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;
  font-size:11.5px;font-weight:600;
}
.dfv-arrival-x{
  width:28px;height:28px;border-radius:9999px;border:1px solid #e0e0e0;background:#fafafc;
  color:#6e6e73;font-size:16px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
  transition:background .15s,color .15s;
}
.dfv-arrival-x:hover{background:#f5f5f7;color:#1d1d1f}
.dfv-arrival h3{margin:0 0 8px;font-size:16px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f}
.dfv-arrival-note{
  margin:0 0 11px;padding:11px 14px;border-radius:12px;
  background:#f5f5f7;border:1px solid #e0e0e0;border-left:3px solid #0066cc;
  font:400 14px/1.6 inherit;color:#1d1d1f;
  white-space:pre-wrap;word-break:break-word;
}
.dfv-arrival-meta{font-size:12px;color:#6e6e73;margin-bottom:13px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dfv-arrival-actions{display:flex;gap:8px;flex-wrap:wrap}
.dfv-arrival-btn{
  flex:1;min-width:110px;height:36px;padding:0 14px;border-radius:9999px;font-size:13px;font-weight:400;
  border:1px solid #d2d2d7;background:#ffffff;color:#0066cc;cursor:pointer;
  transition:background .15s,border-color .15s,color .15s;
}
.dfv-arrival-btn:hover{background:#fafafc;border-color:#0066cc}
.dfv-arrival-btn.primary{background:#0066cc;border-color:#0066cc;color:#ffffff;font-weight:600}
.dfv-arrival-btn.primary:hover{background:#0055b3;border-color:#0055b3}

/* Floating Unobtrusive Top-Right REC Pill (Apple Frosted Light Glass) */
.dfv-rec-pill{
  position:fixed;top:16px;right:18px;z-index:790;
  display:inline-flex;align-items:center;gap:10px;
  height:38px;padding:0 7px 0 14px;border-radius:9999px;
  background:rgba(255,255,255,.84);border:1px solid rgba(0,0,0,.08);
  box-shadow:none;
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
}
.dfv-rec-dot{width:8px;height:8px;border-radius:50%;background:#d93025;animation:dfvPulse 1s infinite}
.dfv-rec-time{font:600 13px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:-0.01em;color:#1d1d1f}
.dfv-rec-stop{
  height:26px;padding:0 12px;border-radius:9999px;border:0;
  background:#0066cc;color:#ffffff;font-size:12px;font-weight:600;cursor:pointer;
  transition:background .15s;
}
.dfv-rec-stop:hover{background:#0055b3}

/* Gentle Non-Blocking Campus Bell Cue Banner (Apple Frosted Light Glass) */
.dfv-bell-cue{
  position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:740;
  display:flex;align-items:center;gap:12px;max-width:calc(100vw - 32px);
  padding:8px 10px 8px 16px;border-radius:9999px;
  background:rgba(255,255,255,.84);border:1px solid rgba(0,0,0,.08);
  box-shadow:none;
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  color:#1d1d1f;font:400 13px -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
  animation:dfvPopIn .25s ease-out;
}
.dfv-bell-cue button{
  height:28px;padding:0 13px;border-radius:9999px;border:0;
  background:#0066cc;color:#ffffff;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;
  transition:background .15s;
}
.dfv-bell-cue button:hover{background:#0055b3}

/* Entry Mood Card (4 Modern-Dafeng Moods on Apple Parchment Surface) */
.dfv-mood-body{padding:20px 24px 22px;display:grid;gap:16px;background:#f5f5f7}
.dfv-mood-sub{margin:0;font-size:14px;font-weight:400;color:#6e6e73;line-height:1.55}
.dfv-mood-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.dfv-mood-card{
  display:flex;align-items:flex-start;gap:14px;padding:16px;border-radius:18px;text-align:left;
  background:#ffffff;border:1px solid #e0e0e0;
  color:#1d1d1f;cursor:pointer;transition:border-color .15s,background .15s;
}
.dfv-mood-card:hover{
  background:#ffffff;border-color:#0066cc;
}
.dfv-mood-card:hover .dfv-mood-ico{
  color:#0066cc;border-color:#0066cc;background:#fafafc;
}
.dfv-mood-card:focus-visible{outline:2px solid #0071e3;outline-offset:2px}
.dfv-mood-ico{
  width:42px;height:42px;border-radius:12px;flex:none;
  display:flex;align-items:center;justify-content:center;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#1d1d1f;
  transition:color .15s,border-color .15s,background .15s;
}
.dfv-mood-card h3{margin:0 0 4px;font-size:15px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f}
.dfv-mood-card p{margin:0;font-size:12.5px;font-weight:400;line-height:1.5;color:#6e6e73}
.dfv-mood-tag{
  display:inline-block;margin-top:8px;padding:3px 9px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;font-size:11px;font-weight:400;
}
.dfv-mood-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:4px}
.dfv-mood-foot small{font-size:12px;color:#6e6e73}

/* Japanese Hand-Drawn Kawaii Stationery Passport Modal Theme (scoped strictly to passport modal) */
.dfv-modal.kawaii-passport{
  width:min(1040px,96vw);
  border-radius:26px;border:2.5px solid #533830;
  background:linear-gradient(155deg,#fffef9 0%,#fff9ee 55%,#f6f9ec 100%);
  box-shadow:0 28px 92px rgba(48,30,24,.44),0 0 0 2px rgba(255,255,255,.78) inset;
  color:#533830;
}
.dfv-modal.kawaii-passport .dfv-head{
  background:linear-gradient(90deg,#fffaf0,#fffef9);
  border-bottom:1.5px dashed rgba(83,56,48,.28);
}
.dfv-modal.kawaii-passport .dfv-head-left h2{color:#533830;font-size:17px;font-weight:750;letter-spacing:.03em}
.dfv-modal.kawaii-passport .dfv-pill{
  background:#ffdbe2;border:1.5px solid rgba(83,56,48,.35);color:#533830;font-weight:700;
}
.dfv-modal.kawaii-passport .dfv-close{
  background:#fff;border:1.5px solid rgba(83,56,48,.38);color:#533830;
}
.dfv-modal.kawaii-passport .dfv-close:hover{background:#ffe5ec;color:#3d251e}
.dfv-modal.kawaii-passport .dfv-preview-pane{
  background:radial-gradient(circle at 50% 35%,rgba(239,249,220,.8),rgba(255,249,238,.95) 70%,rgba(246,240,228,.98));
  padding:16px 18px;
}
.dfv-modal.kawaii-passport .dfv-stage canvas{
  border-radius:18px;
  box-shadow:0 18px 46px rgba(83,56,48,.2),0 0 0 3px rgba(255,255,255,.92);
}
.dfv-modal.kawaii-passport .dfv-spec{color:#7c6056}
.dfv-modal.kawaii-passport .dfv-spec b{color:#c94d5f}
.dfv-modal.kawaii-passport .dfv-side{
  background:rgba(255,254,249,.95);
  border-left:1.5px dashed rgba(83,56,48,.26);
}
.dfv-modal.kawaii-passport .dfv-scroll::-webkit-scrollbar-thumb{background:rgba(83,56,48,.24)}
.dfv-modal.kawaii-passport .dfv-sec-head{color:#533830}
.dfv-modal.kawaii-passport .dfv-sec-head small{color:#8c6f65}
.dfv-modal.kawaii-passport .dfv-input,
.dfv-modal.kawaii-passport .dfv-textarea{
  background:#fff;border:1.5px solid rgba(83,56,48,.28);color:#533830;border-radius:13px;
}
.dfv-modal.kawaii-passport .dfv-input:focus,
.dfv-modal.kawaii-passport .dfv-textarea:focus{
  border-color:#e85d6f;box-shadow:0 0 0 3px rgba(232,93,111,.16);
}
.dfv-modal.kawaii-passport .dfv-kpi{
  background:#fff;border:1.5px solid rgba(83,56,48,.2);border-radius:14px;
}
.dfv-modal.kawaii-passport .dfv-kpi small{color:#8a6d62}
.dfv-modal.kawaii-passport .dfv-kpi strong{color:#533830}
.dfv-modal.kawaii-passport .dfv-kpi span{color:#d15a6c}
.dfv-modal.kawaii-passport .dfv-foot{
  background:linear-gradient(180deg,#fffcf5,#fff6e8);
  border-top:1.5px dashed rgba(83,56,48,.28);
}
.dfv-modal.kawaii-passport .dfv-btn{
  height:38px;border-radius:13px;border:1.8px solid rgba(83,56,48,.35);background:#fff;color:#533830;font-size:12.5px;font-weight:700;
}
.dfv-modal.kawaii-passport .dfv-btn:hover{background:#fff3f5}
.dfv-modal.kawaii-passport .dfv-btn.primary{
  background:linear-gradient(135deg,#f17486,#e05367);border-color:#533830;color:#fff;
  box-shadow:0 4px 0 rgba(83,56,48,.22);
}
.dfv-modal.kawaii-passport .dfv-btn.teal{
  background:linear-gradient(135deg,#66a3cd,#4b85b2);border-color:#533830;color:#fff;
  box-shadow:0 4px 0 rgba(83,56,48,.2);
}
.dfv-modal.kawaii-passport .dfv-btn.sub{
  height:33px;font-size:12px;font-weight:600;
  background:#fffaf2;border-color:rgba(83,56,48,.28);color:#65483e;
}

.dfv-theme-grid{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;
}
.dfv-theme-swatch{
  display:flex;align-items:center;gap:9px;padding:6px 9px 6px 7px;border-radius:14px;
  border:2px solid rgba(83,56,48,.26);text-align:left;cursor:pointer;
  box-shadow:0 3px 0 rgba(83,56,48,.08);
  transition:transform .14s ease,box-shadow .15s ease,border-color .15s ease;
  position:relative;overflow:hidden;
}
.dfv-theme-swatch:last-child:nth-child(odd){grid-column:1 / -1}
.dfv-theme-swatch:hover{transform:translateY(-1.5px);box-shadow:0 5px 12px rgba(83,56,48,.14)}
.dfv-theme-swatch:active{transform:scale(.98)}
.dfv-theme-swatch[aria-pressed=true]{
  border-color:var(--pp-accent,#e85d6f);
  box-shadow:0 0 0 3px rgba(232,93,111,.22),0 4px 12px rgba(83,56,48,.16);
}
.dfv-theme-thumb{
  width:42px;height:42px;border-radius:11px;flex:none;
  background:#fff;border:1.8px solid rgba(83,56,48,.55);
  box-shadow:0 2px 5px rgba(83,56,48,.12);
  object-fit:cover;object-position:center 40%;display:block;
}
.dfv-theme-meta{min-width:0;display:grid;gap:2px}
.dfv-theme-name{
  font-size:12px;font-weight:800;line-height:1.25;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.dfv-theme-sub{
  font-size:10.5px;line-height:1.2;opacity:.82;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.dfv-upload-btn{
  width:100%;padding:9px 12px;border-radius:13px;
  border:2px dashed rgba(83,56,48,.42);background:#fffaf1;
  color:#533830;font-size:12px;font-weight:750;line-height:1.45;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  cursor:pointer;text-align:center;transition:background .15s,border-color .15s,transform .1s;
}
.dfv-upload-btn:hover{background:#ffeff2;border-color:#e85d6f;color:#b84254}
.dfv-upload-btn:active{transform:scale(.985)}
.dfv-bg-controls{
  display:grid;gap:7px;padding:9px 11px;border-radius:14px;
  background:#fff;border:1.5px solid rgba(83,56,48,.22);
}
.dfv-dim-row{
  display:flex;align-items:center;gap:8px;font-size:11.5px;color:#533830;
}
.dfv-dim-row label{font-weight:750;white-space:nowrap}
.dfv-dim-row input[type=range]{
  flex:1;min-width:0;accent-color:#e85d6f;cursor:pointer;height:6px;
}
.dfv-dim-val{
  min-width:34px;text-align:right;font:700 11px Consolas,monospace;color:#c94d5f;
}
.dfv-bg-bar{
  display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;
}
.dfv-bg-status{
  font-size:11px;color:#7f6359;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px;
}
.dfv-bg-reset{
  height:26px;padding:0 10px;border-radius:999px;border:1.4px solid rgba(83,56,48,.34);
  background:#fffaf2;color:#533830;font-size:11px;font-weight:700;cursor:pointer;
}
.dfv-bg-reset:hover{background:#ffedf0;border-color:#e85d6f}

@media(max-width:820px){
  .dfv-backdrop{padding:10px}
  .dfv-modal{width:98vw;max-height:94dvh;border-radius:16px}
  .dfv-split{grid-template-columns:1fr;grid-template-rows:minmax(220px,.95fr) minmax(0,1.2fr)}
  .dfv-side{border-left:0;border-top:1px solid #e0e0e0}
  .dfv-modal.kawaii-passport .dfv-side{border-top:1.5px dashed rgba(232,145,168,.34)}
  .dfv-mood-grid{grid-template-columns:1fr}
  .dfv-pill{display:none}
}
`;
  document.head.appendChild(style);
  stylesInjected = true;
}

function closeActiveModal({silent = false} = {}) {
  if (activeModalEl) {
    activeModalEl.remove();
    activeModalEl = null;
  }
  const was = activeModal;
  activeModal = null;
  revokeTrackedUrls();
  if (was && !silent) {
    try { deps.onClose?.(); } catch {}
    try { deps.dirty?.(); } catch {}
  }
}

function openModalShell(kind, modalClass, title, pillText, pillGold = false) {
  injectStyles();
  closeActiveModal({silent: true});
  try {
    if (document.pointerLockElement) document.exitPointerLock();
  } catch {}
  try { deps.onOpen?.(); } catch {}

  const backdrop = document.createElement('div');
  backdrop.className = 'dfv-backdrop';
  backdrop.dataset.viralModal = kind;

  const modal = document.createElement('div');
  modal.className = `dfv-modal ${modalClass || ''}`.trim();
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', title);

  const closeSvg = '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg>';
  modal.innerHTML = `
    <div class="dfv-head">
      <div class="dfv-head-left">
        <h2>${esc(title)}</h2>
        ${pillText ? `<span class="dfv-pill${pillGold ? ' gold' : ''}">${esc(pillText)}</span>` : ''}
      </div>
      <button type="button" class="dfv-close" aria-label="关闭窗口">${closeSvg}</button>
    </div>
  `;

  modal.querySelector('.dfv-close').addEventListener('click', () => closeActiveModal());
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) {
      if (activeModal === 'mood') markMoodSeen();
      closeActiveModal();
    }
  });

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  activeModal = kind;
  activeModalEl = backdrop;
  return {backdrop, modal};
}

function bindGlobalKeys() {
  if (typeof window === 'undefined' || bindGlobalKeys._bound) return;
  bindGlobalKeys._bound = true;
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeModal) {
      e.preventDefault();
      e.stopPropagation();
      if (activeModal === 'mood') markMoodSeen();
      closeActiveModal();
    }
  }, true);
}

// =========================================================================
// ENGINE 1: 「时光胶囊坐标链接」 (#capsule=...)
// =========================================================================
function encodeBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function normalizeCapsuleInput(input = {}) {
  const p = getCurrentPlayer();
  const sim = getCurrentSim();
  const w = getWeatherObj();
  const x = Number.isFinite(Number(input.x)) ? round2(Number(input.x)) : round2(p.x);
  const z = Number.isFinite(Number(input.z)) ? round2(Number(input.z)) : round2(p.z);
  const yaw = Number.isFinite(Number(input.yaw)) ? round3(Number(input.yaw)) : round3(p.yaw);
  const pitch = clamp(Number.isFinite(Number(input.pitch)) ? round3(Number(input.pitch)) : round3(p.pitch), -1.35, 1.35);
  const phase = [0, 1, 2].includes(Number(input.phase)) ? Number(input.phase) : ([0, 1, 2].includes(sim.phase) ? sim.phase : 0);
  const weather = VALID_WEATHERS.has(input.weather) ? input.weather : (VALID_WEATHERS.has(w.id) ? w.id : 'clear');
  const season = [0, 1, 2, 3].includes(Number(input.season)) ? Number(input.season) : ([0, 1, 2, 3].includes(sim.season) ? sim.season : 1);
  const place = String(input.place || resolvePlace(x, z) || '大丰城区').trim().slice(0, 26);
  const note = String(input.note || CAPSULE_PRESETS[0]).trim().slice(0, 96);
  const author = String(input.author || passport.travelerName || '一位大丰漫游家').trim().slice(0, 18);
  const date = String(input.date || formatDateDots()).slice(0, 12);
  return {x, z, yaw, pitch, phase, weather, season, place, note, author, date};
}

export function createCapsuleUrl(opts = {}) {
  const c = normalizeCapsuleInput(opts);
  const compact = {
    v: 1,
    x: c.x,
    z: c.z,
    y: c.yaw,
    p: c.pitch,
    ph: c.phase,
    w: c.weather,
    s: c.season,
    pl: c.place,
    n: c.note,
    a: c.author,
    t: c.date
  };
  const hash = '#capsule=' + encodeBase64Url(JSON.stringify(compact));
  let base = '';
  try {
    if (typeof location !== 'undefined' && location.href) {
      base = location.href.split('#')[0];
    }
  } catch {}
  const url = base ? `${base}${hash}` : hash;

  if (opts.copy !== false) {
    const shareText = buildCapsuleShareText(c, url);
    copyTextToClipboard(opts.urlOnly ? url : shareText).catch?.(() => {});
  }
  return url;
}

export function parseCapsuleHash(hashInput) {
  try {
    const rawHash = typeof hashInput === 'string'
      ? hashInput
      : (typeof location !== 'undefined' ? location.hash : '');
    const m = /^#?capsule=([A-Za-z0-9_-]{8,1800})$/.exec(String(rawHash || '').trim());
    if (!m) return null;
    const obj = JSON.parse(decodeBase64Url(m[1]));
    if (!obj || typeof obj !== 'object') return null;
    const x = Number(obj.x);
    const z = Number(obj.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    const yaw = Number.isFinite(Number(obj.y)) ? Number(obj.y) : 0;
    const pitch = clamp(Number.isFinite(Number(obj.p)) ? Number(obj.p) : 0, -1.35, 1.35);
    const phase = [0, 1, 2].includes(Number(obj.ph)) ? Number(obj.ph) : 0;
    const weather = VALID_WEATHERS.has(obj.w) ? obj.w : 'clear';
    const season = [0, 1, 2, 3].includes(Number(obj.s)) ? Number(obj.s) : 1;
    return {
      x,
      z,
      yaw,
      pitch,
      phase,
      weather,
      season,
      place: String(obj.pl || '大丰城区').slice(0, 26),
      note: String(obj.n || '我在大丰为你留了一段风景。').slice(0, 96),
      author: String(obj.a || '远方的朋友').slice(0, 18),
      date: String(obj.t || formatDateDots()).slice(0, 12)
    };
  } catch {
    return null;
  }
}

function buildCapsuleShareText(c, url) {
  const sName = seasonNames?.[c.season] || '夏';
  const wName = weatherNames?.[c.weather] || '晴';
  const pName = PHASE_NAMES[c.phase] || '晴朗白天';
  return `「大丰时光胶囊」来自 ${c.author} 的坐标邀请\n地点：盐城大丰 · ${c.place}（${sName} · ${wName} · ${pName}）\n留言：“${c.note}”\n点开链接一键空降到我站过的位置：\n${url}\n#大丰漫游 #盐城大丰 #时光胶囊 #3D数字故乡`;
}

function dismissArrivalCard() {
  if (arrivalCardEl) {
    arrivalCardEl.remove();
    arrivalCardEl = null;
  }
  activeArrivalCapsule = null;
}

function showCapsuleArrivalCard(capsule) {
  if (typeof document === 'undefined') return;
  injectStyles();
  dismissArrivalCard();
  activeArrivalCapsule = capsule;

  const sName = seasonNames?.[capsule.season] || '夏';
  const wName = weatherNames?.[capsule.weather] || '晴';
  const pName = PHASE_NAMES[capsule.phase] || '晴朗白天';
  const card = document.createElement('aside');
  card.className = 'dfv-arrival';
  card.setAttribute('role', 'status');
  const closeSvg = '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 3l8 8M11 3l-8 8"/></svg>';
  card.innerHTML = `
    <div class="dfv-arrival-top">
      <span class="dfv-arrival-badge">时光便签 · ${esc(sName)} · ${esc(wName)} · ${esc(pName)}</span>
      <button type="button" class="dfv-arrival-x" aria-label="收起时光便签">${closeSvg}</button>
    </div>
    <h3>来自 ${esc(capsule.author)} 的大丰时光胶囊 · ${esc(capsule.place)}</h3>
    <p class="dfv-arrival-note">“${esc(capsule.note)}”</p>
    <div class="dfv-arrival-meta">
      <span>封存日期：${esc(capsule.date)}</span>
      <span>北纬 33.20° · 东经 120.43°</span>
    </div>
    <div class="dfv-arrival-actions">
      <button type="button" class="dfv-arrival-btn primary" data-dfv-make-capsule>我也藏一个时光胶囊</button>
      <button type="button" class="dfv-arrival-btn" data-dfv-copy-capsule>复制胶囊链接</button>
      <button type="button" class="dfv-arrival-btn" data-dfv-close-arrival>收起便签</button>
    </div>
  `;

  card.querySelector('.dfv-arrival-x').addEventListener('click', dismissArrivalCard);
  card.querySelector('[data-dfv-close-arrival]').addEventListener('click', dismissArrivalCard);
  card.querySelector('[data-dfv-make-capsule]').addEventListener('click', () => {
    dismissArrivalCard();
    openCapsuleCreator();
  });
  card.querySelector('[data-dfv-copy-capsule]').addEventListener('click', async () => {
    const url = createCapsuleUrl({...capsule, copy: false});
    const ok = await copyTextToClipboard(buildCapsuleShareText(capsule, url));
    notifyToast(ok ? '时光胶囊链接 + 留言文案已复制！' : '复制失败，请手动复制地址栏链接', 2000);
  });

  document.body.appendChild(card);
  arrivalCardEl = card;
}

export function activateCapsuleArrival(capsule, overrideDeps) {
  if (!capsule) return false;
  const d = overrideDeps ? {...deps, ...overrideDeps} : deps;
  const jump = d.requestJump || d.teleportTo || d.snap;

  try {
    const seasonFn = d.selectSeason || defaultSelectSeason;
    if (typeof seasonFn === 'function' && [0, 1, 2, 3].includes(capsule.season)) {
      seasonFn(capsule.season, true);
    }
  } catch {}
  try {
    const weatherFn = d.selectWeather || defaultSelectWeather;
    if (typeof weatherFn === 'function' && VALID_WEATHERS.has(capsule.weather)) {
      weatherFn(capsule.weather, true);
    }
  } catch {}
  try {
    const phaseFn = d.setPhase || d.changeLight;
    if (typeof phaseFn === 'function' && [0, 1, 2].includes(capsule.phase)) {
      phaseFn(capsule.phase);
    }
  } catch {}

  if (typeof jump === 'function') {
    jump({
      x: capsule.x,
      z: capsule.z,
      yaw: capsule.yaw,
      pitch: capsule.pitch,
      season: capsule.season,
      savedPhase: capsule.phase
    }, true);
  } else if (d.p) {
    Object.assign(d.p, {x: capsule.x, z: capsule.z, yaw: capsule.yaw, pitch: capsule.pitch});
  }

  try { d.dirty?.(); } catch {}
  showCapsuleArrivalCard(capsule);
  notifyToast(`已抵达来自「${capsule.author}」的大丰时光胶囊 · ${capsule.place}`, 2600);
  return true;
}

export function openCapsuleCreator(overrideDeps) {
  if (overrideDeps && typeof overrideDeps === 'object') deps = {...deps, ...overrideDeps};
  const p = getCurrentPlayer();
  const sim = getCurrentSim();
  const w = getWeatherObj();
  const place = resolvePlace(p.x, p.z);
  const seasonIdx = [0, 1, 2, 3].includes(sim.season) ? sim.season : 1;
  const phaseIdx = [0, 1, 2].includes(sim.phase) ? sim.phase : 0;
  const weatherId = VALID_WEATHERS.has(w.id) ? w.id : 'clear';

  const {modal} = openModalShell(
    'capsule',
    'compact',
    '埋下大丰时光胶囊',
    `${place} · ${seasonNames?.[seasonIdx] || '夏'}${weatherNames?.[weatherId] || '晴'}`,
    true
  );

  const body = document.createElement('div');
  body.className = 'dfv-scroll';
  body.innerHTML = `
    <div class="dfv-sec">
      <div class="dfv-sec-head"><span>你的署名 / 身份标签</span><small>收件人打开便签可见</small></div>
      <input type="text" class="dfv-input" data-cap-author maxlength="18" value="${esc(passport.travelerName || '大丰漫游家')}" placeholder="例如：丰中2018届校友 / 阿明">
      <div class="dfv-chips">
        ${CAPSULE_TAGS.map(t => `<button type="button" class="dfv-chip" data-cap-tag="${esc(t)}">${esc(t)}</button>`).join('')}
      </div>
    </div>

    <div class="dfv-sec">
      <div class="dfv-sec-head"><span>留在「${esc(place)}」的一句话</span><small>最多 96 字</small></div>
      <textarea class="dfv-textarea" data-cap-note maxlength="96" rows="3" placeholder="写下你想留给朋友或未来自己的话…">${esc(CAPSULE_PRESETS[0])}</textarea>
      <div class="dfv-chips">
        ${CAPSULE_PRESETS.map((q, i) => `<button type="button" class="dfv-chip" data-cap-preset="${i}">灵感 ${i + 1}</button>`).join('')}
      </div>
    </div>

    <div class="dfv-sec">
      <div class="dfv-sec-head"><span>已封存的时空坐标</span><small>${PHASE_NAMES[phaseIdx]} · (${round2(p.x)}, ${round2(p.z)})</small></div>
      <div class="dfv-url-preview" data-cap-url></div>
      <div class="dfv-qr-card">
        <div class="dfv-qr-frame">
          <canvas class="dfv-qr-canvas" data-cap-qr width="264" height="264" aria-label="时光胶囊同款机位二维码"></canvas>
        </div>
        <div class="dfv-qr-info">
          <strong>手机扫码直达同款机位</strong>
          <p>微信或系统相机直接扫描，即可空降当前大丰坐标、天色与时光留言</p>
          <button type="button" class="dfv-qr-save" data-cap-save-qr>保存二维码 PNG</button>
        </div>
      </div>
    </div>
  `;

  const foot = document.createElement('div');
  foot.className = 'dfv-foot';
  foot.innerHTML = `
    <div class="dfv-btn-row">
      <button type="button" class="dfv-btn primary" data-cap-copy-link>一键复制时光胶囊链接</button>
      <button type="button" class="dfv-btn teal" data-cap-copy-social>复制小红书 / 微信安利文案</button>
    </div>
    <div class="dfv-btn-row">
      <button type="button" class="dfv-btn sub" data-cap-preview>预览收件人「时光便签」</button>
    </div>
  `;

  modal.appendChild(body);
  modal.appendChild(foot);

  const authorEl = body.querySelector('[data-cap-author]');
  const noteEl = body.querySelector('[data-cap-note]');
  const urlEl = body.querySelector('[data-cap-url]');
  const qrCanvas = body.querySelector('[data-cap-qr]');
  const saveQrBtn = body.querySelector('[data-cap-save-qr]');

  const buildCurrentCapsule = () => normalizeCapsuleInput({
    x: p.x,
    z: p.z,
    yaw: p.yaw,
    pitch: p.pitch,
    phase: phaseIdx,
    weather: weatherId,
    season: seasonIdx,
    place,
    note: noteEl.value.trim() || CAPSULE_PRESETS[0],
    author: authorEl.value.trim() || '大丰漫游家'
  });

  const refreshUrlPreview = () => {
    const c = buildCurrentCapsule();
    const url = createCapsuleUrl({...c, copy: false});
    urlEl.textContent = url;
    if (qrCanvas) {
      const qCtx = qrCanvas.getContext('2d');
      if (qCtx) {
        qCtx.clearRect(0, 0, qrCanvas.width, qrCanvas.height);
        drawQR(qCtx, url, 0, 0, qrCanvas.width, {fg: '#1d1d1f', bg: '#ffffff', quiet: 3, ecc: 'L'});
      }
    }
  };
  refreshUrlPreview();

  saveQrBtn?.addEventListener('click', () => {
    const c = buildCurrentCapsule();
    const url = createCapsuleUrl({...c, copy: false});
    const out = document.createElement('canvas');
    out.width = 520;
    out.height = 520;
    const oCtx = out.getContext('2d');
    if (oCtx) {
      drawQR(oCtx, url, 0, 0, 520, {fg: '#1d1d1f', bg: '#ffffff', quiet: 4, ecc: 'L'});
      out.toBlob(blob => {
        if (!blob) {
          notifyToast('二维码导出失败，请重试', 1400);
          return;
        }
        downloadBlob(blob, `dafeng-capsule-qr-${safeFilePart(place)}.png`);
        notifyToast('已保存时光胶囊高清二维码 PNG', 1700);
      }, 'image/png', 0.96);
    }
  });

  const tagBtns = Array.from(body.querySelectorAll('[data-cap-tag]'));
  const presetBtns = Array.from(body.querySelectorAll('[data-cap-preset]'));
  const syncCapChips = () => {
    const a = authorEl.value.trim();
    const n = noteEl.value.trim();
    tagBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.capTag === a)));
    presetBtns.forEach(b => b.setAttribute('aria-pressed', String((CAPSULE_PRESETS[Number(b.dataset.capPreset) || 0] || '') === n)));
  };
  syncCapChips();

  authorEl.addEventListener('input', () => {
    if (authorEl.value.trim()) {
      passport.travelerName = authorEl.value.trim().slice(0, 18);
      savePassport();
    }
    syncCapChips();
    refreshUrlPreview();
  });
  noteEl.addEventListener('input', () => {
    syncCapChips();
    refreshUrlPreview();
  });
  authorEl.addEventListener('keydown', e => e.stopPropagation());
  noteEl.addEventListener('keydown', e => e.stopPropagation());

  tagBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      authorEl.value = btn.dataset.capTag;
      passport.travelerName = btn.dataset.capTag;
      savePassport();
      syncCapChips();
      refreshUrlPreview();
    });
  });

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.capPreset) || 0;
      noteEl.value = CAPSULE_PRESETS[idx] || CAPSULE_PRESETS[0];
      syncCapChips();
      refreshUrlPreview();
    });
  });

  const recordCapsuleCreated = () => {
    passport.capsulesCreated = (passport.capsulesCreated || 0) + 1;
    savePassport();
  };

  foot.querySelector('[data-cap-copy-link]').addEventListener('click', async () => {
    const c = buildCurrentCapsule();
    const url = createCapsuleUrl({...c, copy: false});
    const ok = await copyTextToClipboard(`${c.author} 在盐城大丰·${c.place}给你埋了一个时光胶囊：“${c.note}”\n点开直达：${url}`);
    recordCapsuleCreated();
    notifyToast(ok ? '时光胶囊链接 + 暖心导语已复制！快发给朋友吧' : '请长按上方链接手动复制', 2200);
  });

  foot.querySelector('[data-cap-copy-social]').addEventListener('click', async () => {
    const c = buildCurrentCapsule();
    const url = createCapsuleUrl({...c, copy: false});
    const ok = await copyTextToClipboard(buildCapsuleShareText(c, url));
    recordCapsuleCreated();
    notifyToast(ok ? '微信 / 小红书种草文案（含直达胶囊链接）已复制！' : '复制失败，请手动复制', 2200);
  });

  foot.querySelector('[data-cap-preview]').addEventListener('click', () => {
    const c = buildCurrentCapsule();
    closeActiveModal();
    showCapsuleArrivalCard(c);
  });

  return true;
}

// =========================================================================
// ENGINE 2: 「大丰城市护照 / 日系手账漫游成绩单」 (780x1260 @2x HiDPI, ZERO Emojis)
// =========================================================================
const KAWAII_FONT_SANS = '"PingFang SC","Hiragino Maru Gothic ProN","Microsoft YaHei UI","Microsoft YaHei","Rounded Mplus 1c",system-ui,sans-serif';
const KAWAII_FONT_NUM = '"Segoe UI","PingFang SC","Microsoft YaHei UI",system-ui,sans-serif';

// Tailored focal crops so each of the 7 user character illustrations frames cleanly in square & circle badges
const THEME_CROP_FOCUS = {
  trio_apples: {fx: 0.48, fy: 0.48, zoom: 1.0, miniFx: 0.46, miniFy: 0.44, miniZoom: 1.08},
  hachiware_leaf: {fx: 0.50, fy: 0.48, zoom: 1.0, miniFx: 0.50, miniFy: 0.46, miniZoom: 1.04},
  chiikawa_rock: {fx: 0.50, fy: 0.45, zoom: 1.0, miniFx: 0.50, miniFy: 0.42, miniZoom: 1.12},
  chiikawa_pink: {fx: 0.50, fy: 0.40, zoom: 1.32, miniFx: 0.50, miniFy: 0.41, miniZoom: 1.44},
  momonga_blue: {fx: 0.48, fy: 0.52, zoom: 1.0, miniFx: 0.48, miniFy: 0.52, miniZoom: 1.04},
  chiikawa_walk: {fx: 0.50, fy: 0.50, zoom: 1.0, miniFx: 0.50, miniFy: 0.47, miniZoom: 1.08},
  chiikawa_group: {fx: 0.50, fy: 0.48, zoom: 1.0, miniFx: 0.50, miniFy: 0.46, miniZoom: 1.02}
};

function hexToRgba(hex, alpha = 1) {
  const raw = String(hex || '').trim().replace(/^#/, '');
  let r = 232, g = 93, b = 111;
  if (raw.length === 3) {
    r = parseInt(raw[0] + raw[0], 16);
    g = parseInt(raw[1] + raw[1], 16);
    b = parseInt(raw[2] + raw[2], 16);
  } else if (raw.length >= 6) {
    r = parseInt(raw.slice(0, 2), 16);
    g = parseInt(raw.slice(2, 4), 16);
    b = parseInt(raw.slice(4, 6), 16);
  }
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
    return `rgba(232,93,111,${alpha})`;
  }
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1)})`;
}

function drawCroppedCoverImage(ctx, img, x, y, w, h, fx = 0.5, fy = 0.5, zoom = 1.0) {
  if (!img || !img.complete || !img.naturalWidth) return false;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const baseScale = Math.max(w / iw, h / ih) * Math.max(1, zoom);
  const dw = iw * baseScale;
  const dh = ih * baseScale;
  const dx = x + clamp(w * 0.5 - dw * fx, w - dw, 0);
  const dy = y + clamp(h * 0.5 - dh * fy, h - dh, 0);
  ctx.drawImage(img, dx, dy, dw, dh);
  return true;
}

function drawMiniSparkle(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
  ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
  ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
  ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTinyGrassTuft(ctx, x, y, scale, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-8, -2, -10, -5);
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(0, -3, 0, -7);
  ctx.moveTo(6, 4);
  ctx.quadraticCurveTo(8, -2, 10, -5);
  ctx.stroke();
  ctx.restore();
}

function drawCuteBlushMark(ctx, x, y, rx, ry, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.fillStyle = 'rgba(246, 162, 178, 0.44)';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(186, 86, 108, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 3.8 + 0.8, -ry * 0.45);
    ctx.lineTo(i * 3.8 - 0.8, ry * 0.45);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHandDrawnHeart(ctx, x, y, size, fill, ink) {
  ctx.save();
  ctx.translate(x, y);
  const s = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.bezierCurveTo(-s * 1.15, s * 0.05, -s * 1.05, -s * 0.92, 0, -s * 0.28);
  ctx.bezierCurveTo(s * 1.05, -s * 0.92, s * 1.15, s * 0.05, 0, s * 0.72);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.7;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

// 6 Minimal Hand-Drawn Canvas 2D Stationery Stat Icons (ZERO Emojis!)
function drawHandDrawnStatIcon(ctx, kind, cx, cy, accent, ink, pill) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft pastel circular sticker badge behind icon
  ctx.fillStyle = pill;
  ctx.beginPath();
  ctx.arc(0, 0, 18.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.9;
  ctx.stroke();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.fillStyle = accent;
  ctx.lineWidth = 1.85;

  if (kind === 'paw') {
    // Cute rounded paw print
    ctx.beginPath();
    ctx.ellipse(0, 4.2, 6.2, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    [[-6.8, -3.2, -0.32], [0, -6.2, 0], [6.8, -3.2, 0.32]].forEach(([tx, ty, tr]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(tr);
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.5, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  } else if (kind === 'pin') {
    // Hand-drawn map pin
    ctx.beginPath();
    ctx.moveTo(0, 9.5);
    ctx.bezierCurveTo(-7.8, 2.8, -8.2, -8.2, 0, -8.6);
    ctx.bezierCurveTo(8.2, -8.2, 7.8, 2.8, 0, 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -2.2, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'star') {
    // Chubby 5-point hand-drawn star
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI * 0.5 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? 9.5 : 4.7;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'fish') {
    // Cute plump hand-drawn fish
    ctx.beginPath();
    ctx.moveTo(6.5, 0);
    ctx.lineTo(10.8, -4.8);
    ctx.lineTo(10.2, 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-1.4, 0, 8.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.8, -1.2, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-5.1, -1.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'rocket') {
    // Toy rocket tilted playfully
    ctx.rotate(0.42);
    ctx.beginPath();
    ctx.moveTo(-4.5, 4.5);
    ctx.lineTo(-8.2, 8.2);
    ctx.lineTo(-3.2, 7.6);
    ctx.moveTo(4.5, 4.5);
    ctx.lineTo(8.2, 8.2);
    ctx.lineTo(3.2, 7.6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -10.2);
    ctx.quadraticCurveTo(6.2, -3.5, 4.6, 5.5);
    ctx.lineTo(-4.6, 5.5);
    ctx.quadraticCurveTo(-6.2, -3.5, 0, -10.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -1.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Cute retro mini camera
    roundRectPath(ctx, -9.5, -5.5, 19, 13, 3.8);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -4.5, -8.5, 6.2, 3.4, 1.6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0.5, 1.0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0.5, 1.0, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawKawaiiWallpaper(ctx, W, H, theme) {
  const ink = theme.ink || '#533830';
  const accent = theme.accent || '#e85d6f';
  const soft = theme.soft || '#fff9ee';
  const softness = clamp(passportBgSoftness, 0.15, 0.85);
  const usingCustom = !!(passportCustomBgImg && passportCustomBgImg.complete && passportCustomBgImg.naturalWidth > 0);
  const bgImg = usingCustom ? passportCustomBgImg : getPassportThemeImg(theme.id);

  // 1. Color-matched pastel base gradient (theme.bgTop -> theme.bgBot)
  const bg = ctx.createLinearGradient(0, 0, W * 0.28, H);
  bg.addColorStop(0, theme.bgTop || '#daf0c0');
  bg.addColorStop(1, theme.bgBot || '#eff9dc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle soft-blurred cover-fitted layer of the selected image (or custom uploaded background)
  if (bgImg) {
    ctx.save();
    if (usingCustom) {
      const blurPx = softness > 0.35 ? ((softness - 0.35) * 14).toFixed(1) : '0';
      if (Number(blurPx) > 0 && 'filter' in ctx) ctx.filter = `blur(${blurPx}px)`;
      ctx.globalAlpha = 1;
      drawCroppedCoverImage(ctx, bgImg, -12, -12, W + 24, H + 24, 0.5, 0.5, 1.03);
    } else {
      // Preset character theme: soft-blurred atmospheric wallpaper at ~0.20..0.32 opacity
      const imgAlpha = clamp(0.42 - softness * 0.25, 0.16, 0.36);
      if ('filter' in ctx) ctx.filter = 'blur(12px)';
      ctx.globalAlpha = imgAlpha;
      drawCroppedCoverImage(ctx, bgImg, -18, -18, W + 36, H + 36, 0.5, 0.48, 1.05);
    }
    ctx.restore();
  }

  // 3. Delicate cream-white wash so the card stays airy, crisp & effortless to read
  const washAlpha = usingCustom
    ? clamp(softness * 0.74, 0.12, 0.68)
    : clamp(0.14 + softness * 0.32, 0.18, 0.46);
  const wash = ctx.createLinearGradient(0, 0, 0, H);
  wash.addColorStop(0, hexToRgba(soft, washAlpha * 0.92));
  wash.addColorStop(0.5, `rgba(255,253,248,${(washAlpha * 0.85).toFixed(3)})`);
  wash.addColorStop(1, hexToRgba(theme.bgBot || soft, washAlpha * 0.96));
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, W, H);

  // 4. Subtle hand-drawn warm cocoa-brown rounded double-frame border
  ctx.save();
  roundRectPath(ctx, 14, 14, W - 28, H - 28, 30);
  ctx.strokeStyle = hexToRgba(ink, 0.65);
  ctx.lineWidth = 2.6;
  ctx.stroke();

  roundRectPath(ctx, 22, 22, W - 44, H - 44, 24);
  ctx.strokeStyle = hexToRgba(ink, 0.28);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 5. Tiny Chiikawa-style hand-drawn blush ovals, 4-point stars & little grass tufts along margins
  const starCol = hexToRgba(accent, 0.52);
  const inkSoft = hexToRgba(ink, 0.42);
  drawCuteBlushMark(ctx, 42, 24, 10, 5.2, -0.15);
  drawCuteBlushMark(ctx, W - 44, 26, 10, 5.2, 0.14);
  drawMiniSparkle(ctx, 24, 314, 6.2, starCol);
  drawMiniSparkle(ctx, W - 24, 318, 6.5, starCol);
  drawMiniSparkle(ctx, 23, 520, 5.5, inkSoft);
  drawMiniSparkle(ctx, W - 23, 522, 5.5, inkSoft);
  drawTinyGrassTuft(ctx, 46, H - 22, 0.72, inkSoft);
  drawTinyGrassTuft(ctx, W - 48, H - 22, 0.72, inkSoft);
  drawTinyGrassTuft(ctx, 22, 830, 0.55, inkSoft);
  drawTinyGrassTuft(ctx, W - 22, 840, 0.55, inkSoft);
  drawMiniSparkle(ctx, W - 26, 1134, 6.0, starCol);
  drawMiniSparkle(ctx, 26, 1136, 5.8, starCol);
}

function drawPassportStampCell(ctx, stamp, x, y, w, h, rec, idx, theme) {
  const unlocked = !!rec;
  const ink = theme.ink || '#533830';
  const accent = theme.accent || '#e85d6f';
  const pill = theme.pill || '#ffdbe2';
  const soft = theme.soft || '#fff9ee';
  const tintCycle = [pill, theme.bgTop || pill, soft, theme.bgBot || soft];
  const cellTint = tintCycle[idx % tintCycle.length];

  ctx.save();

  if (unlocked) {
    const rot = ((idx % 5) - 2) * 0.018;
    const midX = x + w * 0.5;
    const midY = y + h * 0.5;
    ctx.translate(midX, midY);
    ctx.rotate(rot);
    ctx.translate(-midX, -midY);

    // Crisp hand-drawn pastel sticker card with warm cocoa offset shadow
    ctx.save();
    ctx.shadowColor = hexToRgba(ink, 0.14);
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, x, y, w, h, 17);
    const cg = ctx.createLinearGradient(x, y, x, y + h);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(1, hexToRgba(cellTint, 0.78));
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.restore();

    roundRectPath(ctx, x, y, w, h, 17);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Inner creamy die-cut rim
    roundRectPath(ctx, x + 3.5, y + 3.5, w - 7, h - 7, 13.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Circular pastel landmark medallion
    const cx = x + w * 0.5;
    const cy = y + 43;
    const rad = 25;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    const mg = ctx.createRadialGradient(cx - 7, cy - 8, 3, cx, cy, rad);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.5, hexToRgba(cellTint, 0.82));
    mg.addColorStop(1, hexToRgba(accent, 0.24));
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fillStyle = mg;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Landmark pictogram inside medallion
    try {
      paintMark(ctx, stamp.mark, cx, cy, rad * 1.12);
    } catch {}
    ctx.restore();

    // Crisp hand-drawn 4-point star sparkle accent (zero emojis!)
    drawMiniSparkle(ctx, x + w - 17, y + 17, 6.2, accent);

    // Landmark title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `750 14px ${KAWAII_FONT_SANS}`;
    ctx.fillText(stamp.name, cx, y + h - 35);

    // Pastel date pill
    const dateStr = formatDateDots(rec.ts || Date.now());
    const pillW = 86;
    const pillH = 19;
    roundRectPath(ctx, cx - pillW * 0.5, y + h - 23, pillW, pillH, 9.5);
    ctx.fillStyle = pill;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(ink, 0.45);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.font = `700 10.5px Consolas,"Segoe UI",monospace`;
    ctx.fillText(dateStr, cx, y + h - 13.5);
  } else {
    // Soft translucent cream card for locked landmarks
    roundRectPath(ctx, x, y, w, h, 17);
    ctx.fillStyle = hexToRgba(soft, 0.62);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(ink, 0.34);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    const cx = x + w * 0.5;
    const cy = y + 43;
    const rad = 23;

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rad + 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    try {
      paintMark(ctx, stamp.mark, cx, cy, rad * 1.0);
    } catch {}
    ctx.restore();

    drawMiniSparkle(ctx, x + w - 17, y + 17, 4.4, hexToRgba(ink, 0.28));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hexToRgba(ink, 0.64);
    ctx.font = `650 13.5px ${KAWAII_FONT_SANS}`;
    ctx.fillText(stamp.name, cx, y + h - 34);

    ctx.fillStyle = hexToRgba(ink, 0.46);
    ctx.font = `500 10.5px ${KAWAII_FONT_SANS}`;
    ctx.fillText('待打卡 ♡', cx, y + h - 15);
  }

  ctx.restore();
}

function drawPolaroidHeroShowcase(ctx, img, cx, cy, theme, usingCustom) {
  const ink = theme.ink || '#533830';
  const pill = theme.pill || '#ffdbe2';
  const accent = theme.accent || '#e85d6f';
  const crop = usingCustom
    ? {fx: 0.5, fy: 0.5, zoom: 1.0}
    : (THEME_CROP_FOCUS[theme.id] || {fx: 0.5, fy: 0.5, zoom: 1.0});

  const frameW = 204;
  const frameH = 222;
  const photoW = 186; // ~190x190 logical / 372x372 px @2x
  const photoH = 186;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-2.5 * Math.PI / 180);

  // Soft pastel drop shadow behind polaroid
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.16);
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 7;
  roundRectPath(ctx, -frameW * 0.5, -frameH * 0.5, frameW, frameH, 16);
  ctx.fillStyle = '#fffef9';
  ctx.fill();
  ctx.restore();

  // Warm cocoa-brown hand-drawn polaroid outline
  roundRectPath(ctx, -frameW * 0.5, -frameH * 0.5, frameW, frameH, 16);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Crisp unstretched character illustration window inside polaroid
  const px = -photoW * 0.5;
  const py = -frameH * 0.5 + 9;
  ctx.save();
  roundRectPath(ctx, px, py, photoW, photoH, 11);
  ctx.clip();
  ctx.fillStyle = theme.bgTop || '#eff9dc';
  ctx.fillRect(px, py, photoW, photoH);
  if (img) {
    drawCroppedCoverImage(ctx, img, px, py, photoW, photoH, crop.fx, crop.fy, crop.zoom);
  }
  ctx.restore();

  // Inner warm cocoa photo frame rim
  roundRectPath(ctx, px, py, photoW, photoH, 11);
  ctx.strokeStyle = hexToRgba(ink, 0.72);
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Cute polaroid chin caption
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hexToRgba(ink, 0.85);
  ctx.font = `700 10.5px ${KAWAII_FONT_SANS}`;
  const caption = usingCustom ? '专属手账相片' : theme.name;
  ctx.fillText(caption, 0, frameH * 0.5 - 13);

  // Cute pastel washi-tape strip at top of polaroid
  ctx.save();
  ctx.translate(2, -frameH * 0.5 - 2);
  ctx.rotate(0.08);
  roundRectPath(ctx, -38, -9, 76, 18, 4);
  ctx.fillStyle = hexToRgba(pill, 0.92);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(ink, 0.45);
  ctx.lineWidth = 1.3;
  ctx.stroke();
  for (let tx = -26; tx <= 26; tx += 13) {
    ctx.fillStyle = hexToRgba(accent, 0.48);
    ctx.beginPath();
    ctx.arc(tx, 0, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function drawFooterMiniSticker(ctx, img, cx, cy, radius, theme, usingCustom) {
  const ink = theme.ink || '#533830';
  const crop = usingCustom
    ? {miniFx: 0.5, miniFy: 0.5, miniZoom: 1.05}
    : (THEME_CROP_FOCUS[theme.id] || {miniFx: 0.5, miniFy: 0.5, miniZoom: 1.05});

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);

  // White die-cut sticker halo + soft shadow
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.16);
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = hexToRgba(ink, 0.28);
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Circular cropped character portrait
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = theme.bgTop || '#eff9dc';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  if (img) {
    drawCroppedCoverImage(
      ctx,
      img,
      -radius,
      -radius,
      radius * 2,
      radius * 2,
      crop.miniFx,
      crop.miniFy,
      crop.miniZoom
    );
  }
  ctx.restore();

  // Hand-drawn warm cocoa ring around sticker
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.restore();
}

function renderPassportCanvas(targetCanvas, metrics, scale = 2) {
  const W = 780;
  const H = 1260;
  const theme = getActivePassportTheme();
  const ink = theme.ink || '#533830';
  const inkMuted = hexToRgba(ink, 0.72);
  const accent = theme.accent || '#e85d6f';
  const soft = theme.soft || '#fff9ee';
  const pill = theme.pill || '#ffdbe2';
  const usingCustom = !!(passportCustomBgImg && passportCustomBgImg.complete && passportCustomBgImg.naturalWidth > 0);
  const activeImg = usingCustom ? passportCustomBgImg : getPassportThemeImg(theme.id);

  targetCanvas.width = Math.round(W * scale);
  targetCanvas.height = Math.round(H * scale);
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // =======================================================================
  // 1. Layered Harmonious Pastel Wallpaper Background (ZERO Emojis!)
  // =======================================================================
  drawKawaiiWallpaper(ctx, W, H, theme);

  // =======================================================================
  // 2. Top Creamy-White Header Card + Crisp Polaroid Character Showcase (y: 34..304)
  // =======================================================================
  const hx = 34, hy = 34, hw = W - 68, hh = 270;
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.13);
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, hx, hy, hw, hh, 28);
  const hGrad = ctx.createLinearGradient(hx, hy, hx, hy + hh);
  hGrad.addColorStop(0, soft);
  hGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = hGrad;
  ctx.fill();
  ctx.restore();

  // Warm hand-drawn 3px cocoa-brown border
  roundRectPath(ctx, hx, hy, hw, hh, 28);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Delicate inner pastel accent trim
  ctx.save();
  roundRectPath(ctx, hx + 8, hy + 8, hw - 16, hh - 16, 21);
  ctx.strokeStyle = hexToRgba(accent, 0.34);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Left: Large crisp unstretched Polaroid Showcase tilted -2.5deg with washi tape
  drawPolaroidHeroShowcase(ctx, activeImg, hx + 118, hy + hh * 0.5 + 3, theme, usingCustom);

  // Right: Charming Title, Holder Nickname, Coordinates & Pastel Persona Pill
  const rx = hx + 244;
  const rw = hw - 266;

  // Coordinates pill + serial number row
  const coordText = '33.20°N · 120.43°E';
  ctx.font = '700 12px Consolas,"Segoe UI",monospace';
  const coordW = ctx.measureText(coordText).width + 26;
  const coordY = hy + 24;
  roundRectPath(ctx, rx, coordY, coordW, 27, 13.5);
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.fillText(coordText, rx + coordW * 0.5, coordY + 14);

  ctx.textAlign = 'right';
  ctx.fillStyle = hexToRgba(ink, 0.6);
  ctx.font = '600 11px Consolas,"Segoe UI",monospace';
  ctx.fillText(`NO.${metrics.serial}`, rx + rw, coordY + 14);

  // Main rounded title 「大丰漫游护照」
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `900 38px ${KAWAII_FONT_SANS}`;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.strokeText('大丰漫游护照', rx, hy + 86);
  ctx.fillStyle = ink;
  ctx.fillText('大丰漫游护照', rx, hy + 86);
  ctx.restore();

  // Cute tiny sparkle & blush beside title
  drawMiniSparkle(ctx, rx + 242, hy + 72, 7.5, accent);
  drawCuteBlushMark(ctx, rx + 262, hy + 94, 9, 4.6, 0.12);

  // Holder nickname & city subtitle
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 15.5px ${KAWAII_FONT_SANS}`;
  const nameLine = wrapLines(ctx, `持证旅人 · ${metrics.travelerName}`, rw - 6, 1)[0] || metrics.travelerName;
  ctx.fillStyle = ink;
  ctx.fillText(nameLine, rx, hy + 128);

  ctx.font = `500 12.5px ${KAWAII_FONT_SANS}`;
  ctx.fillStyle = inkMuted;
  ctx.fillText('江苏盐城 · 大丰 3D 手账漫游记录', rx, hy + 153);

  // Pastel Persona Pill (y: hy+174 .. hy+252)
  const py = hy + 174;
  const ph = 78;
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.14);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, rx, py, rw, ph, 19);
  const pGrad = ctx.createLinearGradient(rx, py, rx + rw, py + ph);
  pGrad.addColorStop(0, pill);
  pGrad.addColorStop(0.55, '#ffffff');
  pGrad.addColorStop(1, soft);
  ctx.fillStyle = pGrad;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, rx, py, rw, ph, 19);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Persona English micro-pill on right
  const badgeText = metrics.persona.badge || 'COASTAL ROAMER';
  ctx.font = '700 10.5px Consolas,"Segoe UI",monospace';
  const badgeW = Math.min(130, ctx.measureText(badgeText).width + 20);
  const badgeX = rx + rw - badgeW - 12;
  const badgeY = py + 14;
  roundRectPath(ctx, badgeX, badgeY, badgeW, 23, 11.5);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(badgeText, badgeX + badgeW * 0.5, badgeY + 12);

  // Persona Chinese title ("★ 大丰天际飞行员 ★")
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `850 19.5px ${KAWAII_FONT_SANS}`;
  const personaTitle = wrapLines(ctx, `★ ${metrics.persona.title} ★`, rw - badgeW - 34, 1)[0] || `★ ${metrics.persona.title} ★`;
  ctx.fillText(personaTitle, rx + 14, py + 26);

  // Persona tagline
  ctx.fillStyle = inkMuted;
  ctx.font = `500 12.2px ${KAWAII_FONT_SANS}`;
  const tagLine = wrapLines(ctx, `“${metrics.persona.tagline}”`, rw - 28, 1)[0] || metrics.persona.tagline;
  ctx.fillText(tagLine, rx + 14, py + 55);

  // =======================================================================
  // 3. 6 Rounded Hand-Drawn Stat Cards — 2x3 Grid (y: 320..512, ZERO Emojis!)
  // =======================================================================
  const kpiTop = 320;
  const kpiPad = 34;
  const gap = 12;
  const colW = (W - kpiPad * 2 - gap * 2) / 3;
  const rowH = 90;
  const fishSub = metrics.biggestFish
    ? `鱼王：${metrics.biggestFish.name} ${metrics.biggestFish.lengthCm}cm`
    : '去二卯酉河甩第一竿';

  const kpis = [
    {label: '漫游里程', value: `${metrics.distanceKm.toFixed(2)} km`, sub: `累计足迹 ${metrics.distanceM} m`, icon: 'paw'},
    {label: '地标贴纸', value: `${metrics.visitedCount} / ${metrics.totalStamps}`, sub: `全城收集 ${Math.round((metrics.visitedCount / metrics.totalStamps) * 100)}%`, icon: 'pin'},
    {label: '大丰伙伴', value: `${metrics.metCount} / ${metrics.npcTotal}`, sub: metrics.questDoneCount > 0 ? `完成委托 ${metrics.questDoneCount} 项` : '街角常有暖心大丰人', icon: 'star'},
    {label: '垂钓图鉴', value: `${metrics.fishDexCount} / ${metrics.fishDexTotal} 种`, sub: fishSub, icon: 'fish'},
    {label: '晴空飞跃', value: `${metrics.maxJetpackAlt} m`, sub: metrics.maxJetpackAlt > 0 ? '360° 俯瞰大丰晴空' : '明德广场一键起飞', icon: 'rocket'},
    {label: '漫游留念', value: `${metrics.climbCount} 次`, sub: `胶囊 ${metrics.capsulesCreated} · 黑板 ${metrics.chalkboardsSaved}`, icon: 'camera'}
  ];

  kpis.forEach((k, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = kpiPad + col * (colW + gap);
    const y = kpiTop + row * (rowH + gap);

    ctx.save();
    ctx.shadowColor = hexToRgba(ink, 0.12);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, x, y, colW, rowH, 20);
    ctx.fillStyle = 'rgba(255, 254, 250, 0.94)';
    ctx.fill();
    ctx.restore();

    roundRectPath(ctx, x, y, colW, rowH, 20);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Minimal hand-drawn Canvas 2D vector icon in pastel circle (top-right)
    drawHandDrawnStatIcon(ctx, k.icon, x + colW - 30, y + 30, accent, ink, pill);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = inkMuted;
    ctx.font = `700 12.2px ${KAWAII_FONT_SANS}`;
    ctx.fillText(k.label, x + 15, y + 12);

    ctx.fillStyle = accent;
    ctx.font = `850 23.5px ${KAWAII_FONT_NUM}`;
    ctx.fillText(k.value, x + 15, y + 33);

    ctx.fillStyle = inkMuted;
    ctx.font = `500 11.2px ${KAWAII_FONT_SANS}`;
    const subLine = wrapLines(ctx, k.sub, colW - 28, 1)[0] || k.sub;
    ctx.fillText(subLine, x + 15, y + 66);
  });

  // =======================================================================
  // 4. 4x4 Collectible Landmark Stamp Sheet — 「大丰地标手账印章墙」 (y: 528..1126)
  // =======================================================================
  const shX = 34, shY = 528, shW = W - 68, shH = 598;
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.11);
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, shX, shY, shW, shH, 26);
  ctx.fillStyle = 'rgba(255, 254, 250, 0.86)';
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, shX, shY, shW, shH, 26);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Inner dashed stitch rim on stamp sheet
  ctx.save();
  roundRectPath(ctx, shX + 9, shY + 9, shW - 18, shH - 18, 19);
  ctx.strokeStyle = hexToRgba(ink, 0.24);
  ctx.lineWidth = 1.4;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Stamp sheet header bar
  const secY = shY + 32;
  drawMiniSparkle(ctx, shX + 30, secY, 8.5, accent);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `850 19.5px ${KAWAII_FONT_SANS}`;
  ctx.fillText('大丰地标手账印章墙', shX + 46, secY + 1);

  const countText = `已收集 ${metrics.visitedCount} / ${metrics.totalStamps} 枚 ♡`;
  ctx.font = `700 12.8px ${KAWAII_FONT_SANS}`;
  const cPillW = ctx.measureText(countText).width + 28;
  roundRectPath(ctx, shX + shW - cPillW - 22, secY - 14, cPillW, 28, 14);
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.fillText(countText, shX + shW - cPillW * 0.5 - 22, secY + 1);

  // 4x4 Stamp Grid (y: 584..1110)
  const gridPad = 20;
  const gridTop = shY + 56;
  const sCols = 4;
  const sGap = 10;
  const sW = (shW - gridPad * 2 - sGap * (sCols - 1)) / sCols;
  const sH = 124;

  PASSPORT_STAMPS.forEach((st, idx) => {
    const col = idx % sCols;
    const row = Math.floor(idx / sCols);
    const sx = shX + gridPad + col * (sW + sGap);
    const sy = gridTop + row * (sH + sGap);
    drawPassportStampCell(ctx, st, sx, sy, sW, sH, passport.stamps[st.id], idx, theme);
  });

  // =======================================================================
  // 5. Sweet Shareable Footer + Circular Peeking Character Mini-Sticker (y: 1142..1230)
  // =======================================================================
  const fX = 34, fY = 1142, fW = W - 68, fH = 88;
  ctx.save();
  ctx.shadowColor = hexToRgba(ink, 0.12);
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  roundRectPath(ctx, fX, fY, fW, fH, 24);
  ctx.fillStyle = 'rgba(255, 254, 250, 0.94)';
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, fX, fY, fW, fH, 24);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.save();
  roundRectPath(ctx, fX + 7, fY + 7, fW - 14, fH - 14, 18);
  ctx.strokeStyle = hexToRgba(ink, 0.24);
  ctx.lineWidth = 1.3;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Sweet footer tagline
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `800 19px ${KAWAII_FONT_SANS}`;
  ctx.fillText('把盐城大丰装进口袋 · 一起来漫游呀 ♡', fX + 26, fY + 31);

  // Pastel date pills in footer
  const d1 = `签发 ${formatDateDots(metrics.firstVisitTs)}`;
  const d2 = `更新 ${formatDateDots()}`;
  ctx.font = `700 11.5px ${KAWAII_FONT_SANS}`;
  const d1W = ctx.measureText(d1).width + 22;
  const d2W = ctx.measureText(d2).width + 22;

  roundRectPath(ctx, fX + 26, fY + 49, d1W, 24, 12);
  ctx.fillStyle = pill;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(ink, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.fillText(d1, fX + 26 + d1W * 0.5, fY + 61.5);

  roundRectPath(ctx, fX + 35 + d1W, fY + 49, d2W, 24, 12);
  ctx.fillStyle = theme.bgTop || soft;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(ink, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.fillText(d2, fX + 35 + d1W + d2W * 0.5, fY + 61.5);

  ctx.textAlign = 'left';
  ctx.fillStyle = inkMuted;
  ctx.font = `600 12px ${KAWAII_FONT_SANS}`;
  ctx.fillText('大丰漫游 3D · 江苏盐城', fX + 47 + d1W + d2W, fY + 61.5);

  if (passportIncludeQr) {
    const qrBoxW = 70;
    const qrBoxH = 70;
    const qrBoxX = fX + fW - 182;
    const qrBoxY = fY + 9;
    const qrUrl = createCapsuleUrl({
      note: `${metrics.travelerName} 的大丰漫游机位`,
      author: metrics.travelerName,
      copy: false
    });

    // Subtle right-aligned caption tucked neatly left of QR badge
    ctx.save();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `700 10.5px ${KAWAII_FONT_SANS}`;
    ctx.fillText('扫码同款机位', qrBoxX - 9, fY + 37);
    ctx.fillStyle = inkMuted;
    ctx.font = `500 9.5px ${KAWAII_FONT_SANS}`;
    ctx.fillText('直达 3D 坐标', qrBoxX - 9, fY + 53);

    // Compact white-bordered QR badge beside (never covering) the circular Chiikawa mini-sticker
    roundRectPath(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(ink, 0.52);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawQR(ctx, qrUrl, qrBoxX + 4, qrBoxY + 4, qrBoxW - 8, {fg: '#1d1d1f', bg: '#ffffff', quiet: 2, ecc: 'L'});
    ctx.restore();
  }

  // Bottom-right circular cropped mini-sticker of the active character peeking out!
  drawFooterMiniSticker(ctx, activeImg, fX + fW - 56, fY + fH * 0.5 - 2, 36, theme, usingCustom);
  drawHandDrawnHeart(ctx, passportIncludeQr ? (fX + fW - 278) : (fX + fW - 104), fY + 26, passportIncludeQr ? 15 : 17, accent, ink);

  ctx.restore();
}

function buildPassportSocialCopy(m) {
  const theme = getActivePassportTheme();
  const fishPart = m.biggestFish ? `，还钓起过 ${m.biggestFish.lengthCm}cm 的${m.biggestFish.name}` : '';
  return `我的「大丰漫游护照」手账成绩单出炉啦\n今日手账主题：${passportCustomBgImg ? '专属定制背景图' : theme.name}\n获得称号：${m.persona.title}\n\n· 漫游里程：${m.distanceKm.toFixed(2)} km\n· 地标印章收集：${m.visitedCount}/${m.totalStamps} 枚\n· 结识大丰伙伴：${m.metCount}/${m.npcTotal} 位\n· 垂钓图鉴：${m.fishDexCount}/${m.fishDexTotal} 种${fishPart}\n· 晴空最高飞跃：${m.maxJetpackAlt} m\n\n“${m.persona.tagline}”\n把盐城大丰装进口袋 · 一起来漫游吧\n#大丰城市护照 #大丰漫游 #盐城大丰 #手账成绩单 #宝藏小城打卡`;
}

export function openPassportReport() {
  // Force an immediate stamp check at player's current position before opening
  const p = getCurrentPlayer();
  scanStampsAt(p.x, p.z, false);
  savePassport();

  let metrics = aggregatePassportMetrics();
  const {modal} = openModalShell(
    'passport',
    'kawaii-passport',
    '大丰城市护照 · 手账漫游成绩单',
    `${metrics.persona.title} · ${metrics.visitedCount}/${metrics.totalStamps} 枚印章`,
    false
  );

  const softPct = Math.round(clamp(passportBgSoftness, 0.15, 0.85) * 100);
  const split = document.createElement('div');
  split.className = 'dfv-split';
  split.innerHTML = `
    <section class="dfv-preview-pane">
      <div class="dfv-stage"><canvas data-pp-preview aria-label="大丰城市护照手账长图预览"></canvas></div>
      <div class="dfv-spec"><b>2× 超清手账长图</b><span>·</span><span>1560×2520 PNG（适配小红书 / 朋友圈）</span></div>
    </section>
    <aside class="dfv-side">
      <div class="dfv-scroll">
        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>切换 7 套手账角色主题</span><small>点击即时重绘高清长图</small></div>
          <div class="dfv-theme-grid" data-pp-themes>
            ${PASSPORT_THEMES.map(t => {
              const thumbSrc = PASSPORT_THEME_IMAGES[t.id] || '';
              const active = !passportCustomBgImg && t.id === passportThemeId;
              return `
                <button type="button" class="dfv-theme-swatch" data-pp-theme="${esc(t.id)}" aria-pressed="${active}"
                  style="background:linear-gradient(135deg,${esc(t.bgTop)},${esc(t.bgBot)});color:${esc(t.ink)};--pp-accent:${esc(t.accent)}">
                  <img class="dfv-theme-thumb" src="${thumbSrc}" alt="${esc(t.name)}">
                  <span class="dfv-theme-meta">
                    <span class="dfv-theme-name">${esc(t.name)}</span>
                    <span class="dfv-theme-sub">${esc(t.sub)}</span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>

          <input type="file" accept="image/*" hidden data-pp-bg-file>
          <button type="button" class="dfv-upload-btn" data-pp-bg-upload>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>
            <span>上传更多自定义背景图（支持相册 / 宠物 / 插画壁纸）</span>
          </button>

          <div class="dfv-bg-controls">
            <div class="dfv-dim-row">
              <label for="dfvPpDimRange">背景柔和度</label>
              <input id="dfvPpDimRange" type="range" min="15" max="85" step="1" value="${softPct}" data-pp-dim>
              <span class="dfv-dim-val" data-pp-dim-val>${softPct}%</span>
            </div>
            <div class="dfv-bg-bar">
              <span class="dfv-bg-status" data-pp-bg-status>${passportCustomBgImg ? `已应用：${esc(passportCustomBgName || '自定义图片')}` : `当前主题：${esc(getActivePassportTheme().name)}`}</span>
              <button type="button" class="dfv-bg-reset" data-pp-bg-reset>恢复默认预设</button>
            </div>
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>持证旅人昵称</span><small>实时印在护照封面</small></div>
          <input type="text" class="dfv-input" data-pp-name maxlength="18" value="${esc(metrics.travelerName)}" placeholder="输入你的昵称或校友签名">
        </div>

        <div class="dfv-sec">
          <div class="dfv-toggle-row" data-pp-qr-row>
            <div class="dfv-toggle-meta">
              <strong>护照附带同款机位二维码</strong>
              <small>在底栏贴纸旁附带扫码直达机位卡</small>
            </div>
            <button type="button" class="dfv-switch" role="switch" data-pp-qr-toggle aria-label="护照附带同款机位二维码" aria-checked="${passportIncludeQr}"></button>
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>实时漫游档案</span><small>称号：${esc(metrics.persona.title)}</small></div>
          <div class="dfv-kpi-grid">
            <div class="dfv-kpi"><small>漫游里程</small><strong>${metrics.distanceKm.toFixed(2)} km</strong><span>${metrics.distanceM} m 足迹</span></div>
            <div class="dfv-kpi"><small>地标印章</small><strong>${metrics.visitedCount} / ${metrics.totalStamps}</strong><span>自动到访解锁</span></div>
            <div class="dfv-kpi"><small>结识伙伴</small><strong>${metrics.metCount} / ${metrics.npcTotal}</strong><span>徽章 ${metrics.badgeCount} 枚</span></div>
            <div class="dfv-kpi"><small>垂钓图鉴</small><strong>${metrics.fishDexCount} / ${metrics.fishDexTotal} 种</strong><span>${metrics.biggestFish ? esc(metrics.biggestFish.name + ' ' + metrics.biggestFish.lengthCm + 'cm') : '尚待开竿'}</span></div>
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>小红书 / 朋友圈手账配文</span><small>带话题一键发帖</small></div>
          <textarea class="dfv-textarea" data-pp-copy rows="4">${esc(buildPassportSocialCopy(metrics))}</textarea>
        </div>
      </div>

      <div class="dfv-foot">
        <div class="dfv-btn-row">
          <button type="button" class="dfv-btn primary" data-pp-copy-img>一键复制高清长图</button>
          <button type="button" class="dfv-btn teal" data-pp-save-png>保存高清 PNG</button>
        </div>
        <div class="dfv-btn-row">
          <button type="button" class="dfv-btn sub" data-pp-copy-text>复制小红书 / 朋友圈文案</button>
        </div>
      </div>
    </aside>
  `;
  modal.appendChild(split);

  const previewCanvas = split.querySelector('[data-pp-preview]');
  const nameInput = split.querySelector('[data-pp-name]');
  const copyBox = split.querySelector('[data-pp-copy]');
  const fileInput = split.querySelector('[data-pp-bg-file]');
  const uploadBtn = split.querySelector('[data-pp-bg-upload]');
  const dimInput = split.querySelector('[data-pp-dim]');
  const dimValEl = split.querySelector('[data-pp-dim-val]');
  const bgStatusEl = split.querySelector('[data-pp-bg-status]');
  const resetBgBtn = split.querySelector('[data-pp-bg-reset]');
  const qrRowEl = split.querySelector('[data-pp-qr-row]');
  const qrToggleBtn = split.querySelector('[data-pp-qr-toggle]');
  const themeButtons = Array.from(split.querySelectorAll('[data-pp-theme]'));

  let rafPending = 0;

  const syncThemeUi = () => {
    const usingCustom = !!(passportCustomBgImg && passportCustomBgImg.complete && passportCustomBgImg.naturalWidth > 0);
    themeButtons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(!usingCustom && btn.dataset.ppTheme === passportThemeId));
    });
    if (bgStatusEl) {
      bgStatusEl.textContent = usingCustom
        ? `已应用：${passportCustomBgName || '自定义图片'}`
        : `当前主题：${getActivePassportTheme().name}`;
    }
  };

  const redrawNow = () => {
    rafPending = 0;
    metrics = aggregatePassportMetrics();
    renderPassportCanvas(previewCanvas, metrics, 2);
    copyBox.value = buildPassportSocialCopy(metrics);
    syncThemeUi();
  };

  const scheduleRedraw = () => {
    if (rafPending) return;
    rafPending = typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(redrawNow)
      : (redrawNow(), 0);
  };

  // Initial 2x HiDPI draw immediately, then crisp redraw once all 7 character images finish decoding
  redrawNow();
  preloadPassportThemeImages().then(() => {
    if (activeModal === 'passport' && previewCanvas.isConnected) {
      redrawNow();
    }
  });

  // 7 Preset Character Theme Swatches — instant 2x HiDPI redraw + localStorage persistence
  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.ppTheme;
      if (!id) return;
      savePassportThemeId(id);
      passportCustomBgImg = null;
      passportCustomBgName = '';
      redrawNow();
      notifyToast(`已切换手账主题「${getActivePassportTheme().name}」`, 1400);
    });
  });

  // Custom Background Photo Upload
  uploadBtn.addEventListener('click', () => {
    fileInput.value = '';
    fileInput.click();
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!String(file.type || '').startsWith('image/')) {
      notifyToast('请选择图片文件（PNG / JPG / WebP 等）', 1800);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        passportCustomBgImg = img;
        passportCustomBgName = file.name || '自定义背景图';
        if (activeModal === 'passport' && previewCanvas.isConnected) {
          redrawNow();
        }
        notifyToast('已换上你的自定义背景图！可拖动背景柔和度微调', 2200);
      };
      img.onerror = () => notifyToast('图片读取失败，请换一张试试', 1800);
      img.src = dataUrl;
    };
    reader.onerror = () => notifyToast('无法读取该图片文件，请重试', 1800);
    reader.readAsDataURL(file);
  });

  // Adjustable Background Softness Slider (15% - 85%) — works on BOTH preset themes & custom photos
  dimInput.addEventListener('input', () => {
    const pct = clamp(Number(dimInput.value) || 65, 15, 85);
    passportBgSoftness = pct / 100;
    dimValEl.textContent = `${pct}%`;
    scheduleRedraw();
  });

  // Reset back to active preset wallpaper
  resetBgBtn.addEventListener('click', () => {
    passportCustomBgImg = null;
    passportCustomBgName = '';
    passportBgSoftness = 0.65;
    dimInput.value = '65';
    dimValEl.textContent = '65%';
    redrawNow();
    notifyToast(`已恢复默认预设「${getActivePassportTheme().name}」`, 1500);
  });

  nameInput.addEventListener('input', () => {
    passport.travelerName = nameInput.value.trim().slice(0, 18) || '大丰漫游家';
    savePassport();
    scheduleRedraw();
  });
  nameInput.addEventListener('keydown', e => e.stopPropagation());
  copyBox.addEventListener('keydown', e => e.stopPropagation());

  const togglePassportQr = () => {
    passportIncludeQr = !passportIncludeQr;
    qrToggleBtn?.setAttribute('aria-checked', String(passportIncludeQr));
    redrawNow();
  };
  qrRowEl?.addEventListener('click', e => {
    if (e.target === qrToggleBtn) return;
    togglePassportQr();
  });
  qrToggleBtn?.addEventListener('click', togglePassportQr);

  const makeHiResPassport = async () => {
    await preloadPassportThemeImages();
    const c = document.createElement('canvas');
    renderPassportCanvas(c, aggregatePassportMetrics(), 2);
    return c;
  };

  split.querySelector('[data-pp-copy-img]').addEventListener('click', async () => {
    const hi = await makeHiResPassport();
    await copyCanvasImage(hi, `dafeng-passport-${safeFilePart(passport.travelerName)}.png`, '大丰手账护照高清长图已复制！快去小红书 / 朋友圈晒单');
  });

  split.querySelector('[data-pp-save-png]').addEventListener('click', async () => {
    const hi = await makeHiResPassport();
    hi.toBlob(blob => {
      if (!blob) {
        notifyToast('保存失败，请重试', 1400);
        return;
      }
      downloadBlob(blob, `dafeng-passport-${safeFilePart(passport.travelerName)}.png`);
      notifyToast('已保存 2× 超清大丰手账护照 PNG', 1800);
    }, 'image/png', 0.96);
  });

  split.querySelector('[data-pp-copy-text]').addEventListener('click', async () => {
    const ok = await copyTextToClipboard(copyBox.value);
    notifyToast(ok ? '手账护照配文 + 话题已复制！' : '请手动全选复制文案', 1800);
  });

  return true;
}

// =========================================================================
// ENGINE 3: 「丰中青春黑板报」 (1200x800 PNG) + Campus Bell & Evening Glow Cue
// =========================================================================
function drawChalkText(ctx, text, x, y, color, font, align = 'center') {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  // Soft dusty chalk halo
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  ctx.fillText(text, x + 1.2, y + 1.1);
  ctx.fillText(text, x - 0.9, y - 0.8);

  // Main textured chalk pass (double slight offset for tactile powder feel)
  ctx.globalAlpha = 0.88;
  ctx.fillText(text, x, y);
  ctx.globalAlpha = 0.42;
  ctx.fillText(text, x + 0.6, y - 0.5);
  ctx.restore();
}

function drawChalkDecor(ctx, W, H, frame, decor) {
  ctx.save();
  ctx.strokeStyle = 'rgba(244,242,234,0.45)';
  ctx.fillStyle = 'rgba(244,242,234,0.55)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Corner chalk flourishes
  const ix = frame + 34, iy = frame + 32;
  const rx = W - frame - 34, by = H - frame - 34;

  // Top-left header underline + tiny chalk stars
  ctx.beginPath();
  ctx.moveTo(ix, iy + 36);
  ctx.quadraticCurveTo(ix + 115, iy + 32, ix + 230, iy + 38);
  ctx.stroke();

  // Top-right duty roster corner ("值日生")
  ctx.strokeStyle = 'rgba(250,232,191,0.42)';
  ctx.beginPath();
  ctx.moveTo(rx - 155, iy + 2);
  ctx.lineTo(rx - 155, iy + 58);
  ctx.lineTo(rx, iy + 58);
  ctx.stroke();
  drawChalkText(ctx, '值日生：全班同学', rx - 78, iy + 20, '#fae8bf', '600 18px "KaiTi","STKaiti","PingFang SC",serif', 'center');
  drawChalkText(ctx, formatDateDots(), rx - 78, iy + 44, 'rgba(244,242,234,0.75)', '600 14px Consolas,monospace', 'center');

  // Bottom-left decorative chalk doodle depending on selected style
  ctx.save();
  if (decor === 'plane') {
    // Paper airplane + dashed flight trail
    ctx.strokeStyle = 'rgba(158,220,245,0.68)';
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(ix + 10, by - 22);
    ctx.bezierCurveTo(ix + 85, by - 5, ix + 125, by - 88, ix + 200, by - 64);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(ix + 202, by - 66);
    ctx.lineTo(ix + 248, by - 84);
    ctx.lineTo(ix + 220, by - 46);
    ctx.closePath();
    ctx.stroke();
  } else if (decor === 'ginkgo') {
    // Chalk ginkgo leaves
    ctx.strokeStyle = 'rgba(248,224,124,0.68)';
    for (const [lx, ly, r, sc] of [[ix + 48, by - 44, -0.3, 1], [ix + 106, by - 28, 0.25, 0.78]]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(r);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.lineTo(0, 4);
      ctx.quadraticCurveTo(-28, -4, -22, -26);
      ctx.quadraticCurveTo(-8, -32, 0, -18);
      ctx.quadraticCurveTo(8, -32, 22, -26);
      ctx.quadraticCurveTo(28, -4, 0, 4);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Classic sparkling chalk stars & musical note
    ctx.strokeStyle = 'rgba(248,224,124,0.65)';
    for (const [sx, sy, sr] of [[ix + 34, by - 52, 12], [ix + 68, by - 28, 8], [rx - 44, by - 58, 11]]) {
      ctx.beginPath();
      ctx.moveTo(sx - sr, sy); ctx.lineTo(sx + sr, sy);
      ctx.moveTo(sx, sy - sr); ctx.lineTo(sx, sy + sr);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Bottom faint chalk rule line
  ctx.strokeStyle = 'rgba(244,242,234,0.24)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(ix, by - 8);
  ctx.lineTo(rx, by - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function renderChalkboardCanvas(targetCanvas) {
  const W = 1200;
  const H = 800;
  targetCanvas.width = W;
  targetCanvas.height = H;
  const ctx = targetCanvas.getContext('2d');
  const frame = 38;

  // 1. Warm Classroom Oak Wood Outer Frame
  const wood = ctx.createLinearGradient(0, 0, W, H);
  wood.addColorStop(0, '#8d623d');
  wood.addColorStop(0.5, '#714b2b');
  wood.addColorStop(1, '#58391f');
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, W, H);

  // Wood bevel highlight
  ctx.strokeStyle = 'rgba(255,226,184,0.24)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  // Recessed shadow border
  ctx.fillStyle = '#0d2018';
  ctx.fillRect(frame - 4, frame - 4, W - (frame - 4) * 2, H - (frame - 4) * 2);

  // 2. Dusty Green Classroom Slate Surface
  const boardW = W - frame * 2;
  const boardH = H - frame * 2;
  const slate = getSlateTexture(boardW, boardH);
  ctx.drawImage(slate, frame, frame);

  // 3. Chalkboard Decorative Header & Corner Art
  drawChalkText(ctx, '江苏省大丰高级中学 · 青春黑板报', frame + 36, frame + 48, '#f6ebd2', '700 24px "KaiTi","STKaiti","Songti SC","PingFang SC",serif', 'left');
  drawChalkDecor(ctx, W, H, frame, chalkState.decor);

  // 4. Main Player Chalk Message (auto-sized & line-wrapped for crisp legibility)
  const msg = (chalkState.message || CHALK_TEMPLATES[0]).trim();
  const maxTextW = boardW - 150;
  let fontSize = msg.length > 34 ? 44 : msg.length > 18 ? 54 : 64;
  let fontSpec = `700 ${fontSize}px "KaiTi","STKaiti","FangSong","PingFang SC","Microsoft YaHei",serif`;
  ctx.font = fontSpec;
  let lines = wrapLines(ctx, msg, maxTextW, 4, true);
  if (lines.length >= 4 && fontSize > 44) {
    fontSize = 44;
    fontSpec = `700 ${fontSize}px "KaiTi","STKaiti","FangSong","PingFang SC","Microsoft YaHei",serif`;
    ctx.font = fontSpec;
    lines = wrapLines(ctx, msg, maxTextW, 4, true);
  }

  const lineH = Math.round(fontSize * 1.48);
  const totalH = lines.length * lineH;
  const startY = H * 0.48 - totalH * 0.5 + lineH * 0.5;
  lines.forEach((ln, i) => {
    drawChalkText(ctx, ln, W * 0.5, startY + i * lineH, chalkState.color || '#f4f2ea', fontSpec, 'center');
  });

  // 5. Signature & Dafeng Roam Watermark
  const sig = (chalkState.signature || '').trim();
  if (sig) {
    drawChalkText(ctx, `—— ${sig}`, W - frame - 56, H - frame - 74, '#fae8bf', '600 24px "KaiTi","STKaiti","PingFang SC",serif', 'right');
  }
  drawChalkText(ctx, '大丰漫游 3D · 丰中教室留念 · 33.20°N 120.43°E', W * 0.5, H - frame - 24, 'rgba(244,242,234,0.62)', '600 15px "PingFang SC","Microsoft YaHei",sans-serif', 'center');

  // 6. Tactile Wooden Chalk Tray + Colored Chalk Sticks & Eraser at Bottom Edge
  const trayY = H - frame + 4;
  ctx.fillStyle = '#4e3119';
  ctx.fillRect(W * 0.14, trayY, W * 0.72, 22);
  ctx.fillStyle = 'rgba(255,226,184,0.22)';
  ctx.fillRect(W * 0.14, trayY, W * 0.72, 3);

  // Colored chalk sticks resting on tray
  const sticks = [
    {x: W * 0.22, w: 48, c: '#f4f2ea'},
    {x: W * 0.28, w: 42, c: '#f8e07c'},
    {x: W * 0.335, w: 38, c: '#f7b7c6'},
    {x: W * 0.385, w: 44, c: '#9edcf5'}
  ];
  for (const st of sticks) {
    ctx.fillStyle = st.c;
    roundRectPath(ctx, st.x, trayY - 6, st.w, 8, 3);
    ctx.fill();
  }
  // Wooden chalkboard eraser on right side of tray
  ctx.fillStyle = '#2d2926';
  roundRectPath(ctx, W * 0.72, trayY - 14, 78, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#b47c48';
  roundRectPath(ctx, W * 0.72, trayY - 18, 78, 8, 3);
  ctx.fill();
}

export function openChalkboard() {
  const {modal} = openModalShell(
    'chalkboard',
    '',
    '丰中青春黑板报',
    '1200×800 粉笔手绘纪念图',
    true
  );

  const split = document.createElement('div');
  split.className = 'dfv-split';
  split.innerHTML = `
    <section class="dfv-preview-pane">
      <div class="dfv-stage"><canvas data-cb-preview aria-label="丰中青春黑板报预览"></canvas></div>
      <div class="dfv-spec"><b>1200×800 高清 PNG</b><span>·</span><span>仿教室黑板粉笔灰质感</span></div>
    </section>
    <aside class="dfv-side">
      <div class="dfv-scroll">
        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>写下你的黑板留言</span><small>支持换行 · 最多 4 行</small></div>
          <textarea class="dfv-textarea" data-cb-msg maxlength="88" rows="3" placeholder="写一句留给青春和丰中的话…">${esc(chalkState.message)}</textarea>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>青春怀旧模板</span><small>一键填入</small></div>
          <div class="dfv-chips">
            ${CHALK_TEMPLATES.map((t, i) => `<button type="button" class="dfv-chip" data-cb-tpl="${i}">模板 ${i + 1}</button>`).join('')}
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>挑选粉笔颜色</span></div>
          <div class="dfv-swatches">
            ${CHALK_COLORS.map(c => `
              <button type="button" class="dfv-swatch" data-cb-color="${c.hex}" aria-pressed="${chalkState.color === c.hex}">
                <i style="background:${c.hex}"></i><span>${esc(c.name)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>角落粉笔涂鸦</span></div>
          <div class="dfv-chips">
            <button type="button" class="dfv-chip" data-cb-decor="classic" aria-pressed="${chalkState.decor === 'classic'}">星光值日角</button>
            <button type="button" class="dfv-chip" data-cb-decor="plane" aria-pressed="${chalkState.decor === 'plane'}">纸飞机涂鸦</button>
            <button type="button" class="dfv-chip" data-cb-decor="ginkgo" aria-pressed="${chalkState.decor === 'ginkgo'}">明德银杏叶</button>
          </div>
        </div>

        <div class="dfv-sec">
          <div class="dfv-sec-head"><span>落款 / 班级署名</span></div>
          <input type="text" class="dfv-input" data-cb-sig maxlength="24" value="${esc(chalkState.signature)}" placeholder="例如：高三(8)班 · 2019届校友">
        </div>
      </div>

      <div class="dfv-foot">
        <div class="dfv-btn-row">
          <button type="button" class="dfv-btn primary" data-cb-copy-img>复制黑板报图片</button>
          <button type="button" class="dfv-btn teal" data-cb-save-png>保存 1200×800 PNG</button>
        </div>
        <div class="dfv-btn-row">
          <button type="button" class="dfv-btn sub" data-cb-copy-text>复制青春打卡文案</button>
        </div>
      </div>
    </aside>
  `;
  modal.appendChild(split);

  const previewCanvas = split.querySelector('[data-cb-preview]');
  const msgEl = split.querySelector('[data-cb-msg]');
  const sigEl = split.querySelector('[data-cb-sig]');

  const redraw = () => renderChalkboardCanvas(previewCanvas);
  redraw();

  const tplBtns = Array.from(split.querySelectorAll('[data-cb-tpl]'));
  const syncTplChips = () => {
    const val = msgEl.value.trim();
    tplBtns.forEach(b => b.setAttribute('aria-pressed', String((CHALK_TEMPLATES[Number(b.dataset.cbTpl) || 0] || '').trim() === val)));
  };
  syncTplChips();

  msgEl.addEventListener('input', () => {
    chalkState.message = msgEl.value;
    syncTplChips();
    redraw();
  });
  sigEl.addEventListener('input', () => {
    chalkState.signature = sigEl.value;
    redraw();
  });
  msgEl.addEventListener('keydown', e => e.stopPropagation());
  sigEl.addEventListener('keydown', e => e.stopPropagation());

  tplBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cbTpl) || 0;
      chalkState.message = CHALK_TEMPLATES[idx] || CHALK_TEMPLATES[0];
      msgEl.value = chalkState.message;
      syncTplChips();
      redraw();
    });
  });

  split.querySelectorAll('[data-cb-color]').forEach(btn => {
    btn.addEventListener('click', () => {
      chalkState.color = btn.dataset.cbColor;
      split.querySelectorAll('[data-cb-color]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      redraw();
    });
  });

  split.querySelectorAll('[data-cb-decor]').forEach(btn => {
    btn.addEventListener('click', () => {
      chalkState.decor = btn.dataset.cbDecor;
      split.querySelectorAll('[data-cb-decor]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      redraw();
    });
  });

  const markSaved = () => {
    passport.chalkboardsSaved = (passport.chalkboardsSaved || 0) + 1;
    savePassport();
  };

  split.querySelector('[data-cb-copy-img]').addEventListener('click', async () => {
    const out = document.createElement('canvas');
    renderChalkboardCanvas(out);
    markSaved();
    await copyCanvasImage(out, 'dafeng-fz-chalkboard.png', '丰中青春黑板报已复制！快发去校友群 / 朋友圈');
  });

  split.querySelector('[data-cb-save-png]').addEventListener('click', () => {
    const out = document.createElement('canvas');
    renderChalkboardCanvas(out);
    out.toBlob(blob => {
      if (!blob) {
        notifyToast('图片保存失败，请重试', 1400);
        return;
      }
      markSaved();
      downloadBlob(blob, 'dafeng-fz-chalkboard.png');
      notifyToast('已保存 1200×800 丰中青春黑板报 PNG', 1800);
    }, 'image/png', 0.96);
  });

  split.querySelector('[data-cb-copy-text]').addEventListener('click', async () => {
    const text = `在大丰漫游 3D 回到丰中教室，在黑板上写下：\n“${chalkState.message.trim()}”\n—— ${chalkState.signature.trim() || '丰中校友'}\n#江苏省大丰高级中学 #丰中青春黑板报 #大丰漫游 #盐城大丰`;
    const ok = await copyTextToClipboard(text);
    notifyToast(ok ? '青春黑板报配文已复制！' : '复制失败，请重试', 1800);
  });

  return true;
}

// Procedural Nostalgic School Bell Chime (gentle Westminster-inspired 4-note school chime)
function playNostalgicCampusBell() {
  bellChimeCount++;
  try {
    const chimeFn = deps.chime || defaultChime;
    chimeFn?.(3);
  } catch {}

  try {
    if (typeof window === 'undefined' || document.hidden) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!bellAudioCtx) bellAudioCtx = new AC();
    if (bellAudioCtx.state === 'suspended') return; // Never force-error before user gesture
    const t0 = bellAudioCtx.currentTime + 0.04;
    // Soft school chime motif (E5 - C5 - D5 - G4)
    const notes = [
      [659.25, 0.0, 0.72, 0.028],
      [523.25, 0.34, 0.74, 0.026],
      [587.33, 0.68, 0.74, 0.026],
      [392.00, 1.04, 1.15, 0.03]
    ];
    for (const [freq, delay, dur, vol] of notes) {
      const osc = bellAudioCtx.createOscillator();
      const overtone = bellAudioCtx.createOscillator();
      const g = bellAudioCtx.createGain();
      osc.type = 'sine';
      overtone.type = 'triangle';
      osc.frequency.value = freq;
      overtone.frequency.value = freq * 2;
      const gOver = bellAudioCtx.createGain();
      gOver.gain.value = 0.16;

      g.gain.setValueAtTime(0.0001, t0 + delay);
      g.gain.linearRampToValueAtTime(vol, t0 + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + dur);

      osc.connect(g);
      overtone.connect(gOver);
      gOver.connect(g);
      g.connect(bellAudioCtx.destination);
      osc.start(t0 + delay);
      overtone.start(t0 + delay);
      osc.stop(t0 + delay + dur + 0.04);
      overtone.stop(t0 + delay + dur + 0.04);
    }
  } catch {}
}

function showCampusBellCue(text) {
  if (typeof document === 'undefined' || isInspectMode()) return;
  injectStyles();
  if (bellBannerEl) {
    bellBannerEl.remove();
    bellBannerEl = null;
  }
  clearTimeout(bellBannerTimer);

  const el = document.createElement('div');
  el.className = 'dfv-bell-cue';
  el.innerHTML = `
    <span>${esc(text)}</span>
    <button type="button" data-bell-chalk>写一块黑板报</button>
  `;
  el.querySelector('[data-bell-chalk]').addEventListener('click', () => {
    el.remove();
    bellBannerEl = null;
    openChalkboard();
  });
  document.body.appendChild(el);
  bellBannerEl = el;
  bellBannerTimer = setTimeout(() => {
    if (bellBannerEl === el) {
      el.remove();
      bellBannerEl = null;
    }
  }, 7000);
}

// =========================================================================
// ENGINE 4: 「自由漫游录像机」 (Live 3D Canvas MediaRecorder, up to 30s)
// =========================================================================
function pickBestVideoMime() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4;codecs=avc1',
    'video/mp4'
  ];
  for (const m of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {}
  }
  return '';
}

function removeRecPill() {
  if (recordPillEl) {
    recordPillEl.remove();
    recordPillEl = null;
  }
}

function showRecPill() {
  if (typeof document === 'undefined') return;
  injectStyles();
  removeRecPill();
  const pill = document.createElement('div');
  pill.className = 'dfv-rec-pill';
  pill.innerHTML = `
    <span class="dfv-rec-dot" aria-hidden="true"></span>
    <span class="dfv-rec-time" data-rec-clock>REC 00:00 / 00:${String(MAX_RECORD_SEC).padStart(2, '0')}</span>
    <button type="button" class="dfv-rec-stop" data-rec-stop>停止</button>
  `;
  pill.querySelector('[data-rec-stop]').addEventListener('click', e => {
    e.stopPropagation();
    stopRoamRecorder();
  });
  document.body.appendChild(pill);
  recordPillEl = pill;
}

function updateRecPillClock() {
  if (!recordPillEl) return;
  const clock = recordPillEl.querySelector('[data-rec-clock]');
  if (clock) {
    clock.textContent = `REC ${formatTimeMMSS(recordElapsed)} / 00:${String(MAX_RECORD_SEC).padStart(2, '0')}`;
  }
}

function openRecorderPreviewModal(blob, durationSec, place) {
  const mime = blob.type || recordMime || 'video/webm';
  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const sizeMb = (blob.size / (1024 * 1024)).toFixed(2);
  const durLabel = `${Math.max(1, Math.round(durationSec))}s`;
  const videoUrl = trackUrl(URL.createObjectURL(blob));
  const defaultCaption = `在大丰漫游 3D 录下了一段 ${durLabel} 的「${place}」实景漫游！不用买票，直接云逛盐城宝藏小城，这光影氛围感太绝了！\n#大丰漫游 #盐城大丰 #3D城市漫游 #宝藏小城 #云旅行`;

  const {modal} = openModalShell(
    'recorder',
    'recorder',
    '自由漫游实拍视频',
    `${place} · ${durLabel} · ${sizeMb} MB`,
    true
  );

  const body = document.createElement('div');
  body.className = 'dfv-scroll';
  body.innerHTML = `
    <div class="dfv-preview-pane framed">
      <div class="dfv-stage" style="max-height:330px">
        <video src="${esc(videoUrl)}" controls autoplay loop muted playsinline></video>
      </div>
      <div class="dfv-spec"><b>${esc(ext.toUpperCase())} 实景直录</b><span>·</span><span>${esc(durLabel)}</span><span>·</span><span>${esc(sizeMb)} MB</span></div>
    </div>

    <div class="dfv-sec">
      <div class="dfv-sec-head"><span>抖音 / 小红书短视频配文</span><small>一键复制发视频</small></div>
      <textarea class="dfv-textarea" data-rec-copy rows="3">${esc(defaultCaption)}</textarea>
    </div>
  `;

  const foot = document.createElement('div');
  foot.className = 'dfv-foot';
  foot.innerHTML = `
    <div class="dfv-btn-row">
      <button type="button" class="dfv-btn primary" data-rec-save>一键保存视频 (.${esc(ext)})</button>
      <button type="button" class="dfv-btn teal" data-rec-copy-btn>复制短视频配文</button>
    </div>
    <div class="dfv-btn-row">
      <button type="button" class="dfv-btn sub" data-rec-again>继续录制新片段</button>
    </div>
  `;

  modal.appendChild(body);
  modal.appendChild(foot);

  const copyArea = body.querySelector('[data-rec-copy]');
  copyArea.addEventListener('keydown', e => e.stopPropagation());

  foot.querySelector('[data-rec-save]').addEventListener('click', () => {
    downloadBlob(blob, `dafeng-roam-${safeFilePart(place)}-${durLabel}.${ext}`);
    notifyToast(`已保存漫游实拍视频 (.${ext})`, 1800);
  });

  foot.querySelector('[data-rec-copy-btn]').addEventListener('click', async () => {
    const ok = await copyTextToClipboard(copyArea.value);
    notifyToast(ok ? '抖音 / 小红书短视频配文已复制！' : '请手动复制配文', 1800);
  });

  foot.querySelector('[data-rec-again]').addEventListener('click', () => {
    closeActiveModal();
    startRoamRecorder();
  });
}

function stopRoamRecorder() {
  if (!isRecordingNow) return false;
  isRecordingNow = false;
  clearInterval(recordTimerId);
  recordTimerId = null;
  removeRecPill();
  try {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  } catch {}
  return true;
}

function startRoamRecorder() {
  if (isRecordingNow) return true;
  const canvas = deps.canvas || (typeof document !== 'undefined' ? document.getElementById('world') : null);
  if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    notifyToast('当前浏览器不支持画布录屏，建议使用新版 Chrome / Edge', 2400);
    return false;
  }

  try {
    const stream = canvas.captureStream(30);
    const mime = pickBestVideoMime();
    const options = mime ? {mimeType: mime, videoBitsPerSecond: 4500000} : {videoBitsPerSecond: 4500000};
    const rec = new MediaRecorder(stream, options);

    recordChunks = [];
    recordMime = mime || rec.mimeType || 'video/webm';
    recordStream = stream;
    mediaRecorder = rec;
    recordStartedAt = performance.now();
    recordElapsed = 0;
    const p = getCurrentPlayer();
    recordPlaceName = resolvePlace(p.x, p.z);

    rec.ondataavailable = ev => {
      if (ev.data && ev.data.size > 0) recordChunks.push(ev.data);
    };

    rec.onstop = () => {
      const duration = Math.max(0.5, (performance.now() - recordStartedAt) / 1000);
      try {
        recordStream?.getTracks?.().forEach(t => t.stop());
      } catch {}
      recordStream = null;
      mediaRecorder = null;
      isRecordingNow = false;
      clearInterval(recordTimerId);
      recordTimerId = null;
      removeRecPill();

      const blob = new Blob(recordChunks, {type: recordMime || 'video/webm'});
      recordChunks = [];
      if (blob.size > 0) {
        openRecorderPreviewModal(blob, duration, recordPlaceName);
      } else {
        notifyToast('录屏时间过短，未生成视频片段', 1600);
      }
    };

    rec.onerror = () => {
      stopRoamRecorder();
      notifyToast('录屏过程发生异常，已停止录制', 1800);
    };

    rec.start(250);
    isRecordingNow = true;
    showRecPill();
    updateRecPillClock();

    recordTimerId = setInterval(() => {
      if (!isRecordingNow) return;
      recordElapsed = (performance.now() - recordStartedAt) / 1000;
      updateRecPillClock();
      if (recordElapsed >= MAX_RECORD_SEC) {
        stopRoamRecorder();
      }
    }, 200);

    notifyToast('开始录制 3D 自由漫游（最长 30 秒，再次点击停止）', 2000);
    return true;
  } catch {
    isRecordingNow = false;
    removeRecPill();
    notifyToast('无法启动录屏，请检查浏览器硬件加速设置', 2200);
    return false;
  }
}

export function toggleRoamRecorder() {
  if (isRecordingNow) {
    stopRoamRecorder();
    return false;
  }
  return startRoamRecorder();
}

export function isRecording() {
  return !!isRecordingNow;
}

// =========================================================================
// ENGINE 5: 「今天怎么逛大丰？」轻入场快选卡 (Test-Safe, 4 Modern Moods)
// =========================================================================
function isMoodSeen() {
  try {
    return sessionStorage.getItem(MOOD_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function markMoodSeen() {
  try {
    sessionStorage.setItem(MOOD_SESSION_KEY, '1');
  } catch {}
}

function findErmyFishingSpot() {
  if (Array.isArray(FISHING_SPOTS)) {
    const exact = FISHING_SPOTS.find(s => s.id === 'ermy-renmin') || FISHING_SPOTS.find(s => s.riverName === '二卯酉河');
    if (exact) return {x: exact.x, z: exact.z, yaw: exact.yaw, pitch: -0.06};
  }
  return {x: 2785, z: 860, yaw: 0, pitch: -0.06};
}

const MOOD_ICONS = {
  school: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h18M5 10v10M19 10v10M2 10l10-6 10 6M9 20v-6h6v6"/></svg>',
  bridge: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="7.5" r="2.75"/><path d="M3 16c3-4 6-6 9-6s6 2 9 6M2 16h20M4 20c2.5-1.2 5.5-1.2 8 0s5.5 1.2 8 0"/></svg>',
  fish: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18c4-10 10-13 15-12M19 6v7"/><path d="M15.5 16c1.6-1.8 4.4-1.8 6 0-1.6 1.8-4.4 1.8-6 0Z"/><path d="M3 20c3-1 6-1 9 0s6 1 9 0"/></svg>',
  jetpack: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3 2.5 4.5 6 4.5 10.5L12 16l-4.5-2.5C7.5 9 9 5.5 12 3Z"/><path d="M7.5 12.5 4 15.5v3l3.5-2M16.5 12.5l3.5 3v3l-3.5-2M10 17l2 4 2-4"/></svg>'
};

export function showEntryMoodCard({force = false} = {}) {
  if (typeof document === 'undefined') return false;
  if (!force) {
    if (isInspectMode()) return false;
    if (parseCapsuleHash()) return false;
    if (isMoodSeen()) return false;
  }

  const {modal} = openModalShell(
    'mood',
    'mood',
    '今天怎么逛大丰？',
    '盐城大丰 · 北纬 33.20° 晴空实景',
    true
  );

  // Override close button to also mark mood seen
  modal.querySelector('.dfv-close')?.addEventListener('click', () => markMoodSeen());

  const body = document.createElement('div');
  body.className = 'dfv-mood-body';
  body.innerHTML = `
    <p class="dfv-mood-sub">选一个此刻最合心意的起手方式，或直接自由漫游整座大丰城：</p>
    <div class="dfv-mood-grid">
      <button type="button" class="dfv-mood-card" data-mood="school">
        <span class="dfv-mood-ico">${MOOD_ICONS.school}</span>
        <div>
          <h3>回丰中走走</h3>
          <p>从大丰高级中学南门广场出发，漫步林荫道、湖畔与教学楼。</p>
          <span class="dfv-mood-tag">南门广场 · 晴朗白天</span>
        </div>
      </button>

      <button type="button" class="dfv-mood-card" data-mood="bridge">
        <span class="dfv-mood-ico">${MOOD_ICONS.bridge}</span>
        <div>
          <h3>人民桥看晚风</h3>
          <p>空降人民桥畔，橘海黄昏正好洒在二卯酉河水面与斜拱上。</p>
          <span class="dfv-mood-tag">人民桥 · 橘海黄昏</span>
        </div>
      </button>

      <button type="button" class="dfv-mood-card" data-mood="fish">
        <span class="dfv-mood-ico">${MOOD_ICONS.fish}</span>
        <div>
          <h3>二卯酉河垂钓</h3>
          <p>直达人民桥东亲水钓台，甩竿解锁 26 种大丰本土鱼王图鉴。</p>
          <span class="dfv-mood-tag">人民桥东钓台 · 休闲垂钓</span>
        </div>
      </button>

      <button type="button" class="dfv-mood-card" data-mood="jetpack">
        <span class="dfv-mood-ico">${MOOD_ICONS.jetpack}</span>
        <div>
          <h3>火箭背包俯瞰全城</h3>
          <p>在明德广场直接穿上喷气背包，冲上晴空 360° 航拍大丰城景。</p>
          <span class="dfv-mood-tag">明德广场 · 立即起飞</span>
        </div>
      </button>
    </div>

    <div class="dfv-mood-foot">
      <small>随时可在地图与工具栏切换交通、天气、时间与打卡模式</small>
      <button type="button" class="dfv-btn sub" data-mood-skip>直接进入</button>
    </div>
  `;

  modal.appendChild(body);

  const jump = deps.requestJump || deps.teleportTo || deps.snap;
  const setPhase = deps.setPhase || deps.changeLight;

  const applyMood = id => {
    markMoodSeen();
    closeActiveModal();
    try { deps.progressed?.(); } catch {}

    if (id === 'school') {
      const gate = points?.[0] || {x: 12.1, z: 16.7, yaw: -0.158, pitch: 0.055};
      setPhase?.(0);
      jump?.({x: gate.x, z: gate.z, yaw: gate.yaw, pitch: gate.pitch, savedPhase: 0});
      notifyToast('欢迎回到丰中南门广场，祝你漫游愉快！', 2200);
    } else if (id === 'bridge') {
      // Verified pedestrian deck facing 人民桥 & 二卯酉河 sunset reflection
      setPhase?.(1);
      jump?.({x: 2706.65, z: 848.7, yaw: -1.596, pitch: 0.08, savedPhase: 1});
      notifyToast('已抵达人民桥畔 · 橘海黄昏微风正好', 2400);
    } else if (id === 'fish') {
      const spot = findErmyFishingSpot();
      setPhase?.(0);
      jump?.({...spot, savedPhase: 0});
      notifyToast('已抵达二卯酉河人民桥东钓台，走近水边即可抛竿开钓！', 2600);
    } else if (id === 'jetpack') {
      const sq = points?.[1] || {x: -9, z: -54, yaw: 0.135, pitch: 0.092};
      setPhase?.(0);
      jump?.({x: sq.x, z: sq.z, yaw: sq.yaw, pitch: sq.pitch, savedPhase: 0});
      setTimeout(() => {
        try { deps.changeRide?.(5); } catch {}
      }, 90);
      notifyToast('明德广场火箭背包已就位！按住 Space 起飞，Shift 涡轮加速', 2800);
    }
  };

  body.querySelectorAll('[data-mood]').forEach(btn => {
    btn.addEventListener('click', () => applyMood(btn.dataset.mood));
  });

  body.querySelector('[data-mood-skip]').addEventListener('click', () => {
    markMoodSeen();
    closeActiveModal();
  });

  return true;
}

// =========================================================================
// Live Frame Tracking (Passport Distance, Landmarks, Jetpack, Climb, Campus Bell)
// =========================================================================
function scanStampsAt(x, z, announce = true) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return;
  let siteId = '';
  try {
    siteId = siteAt(x, z, 6)?.id || '';
  } catch {}

  for (const st of PASSPORT_STAMPS) {
    let hit = false;
    if (st.siteId && siteId === st.siteId) {
      hit = true;
    } else if (typeof st.check === 'function') {
      try { hit = !!st.check(x, z, siteId); } catch {}
    } else if (Number.isFinite(st.x) && Number.isFinite(st.z) && Number.isFinite(st.r)) {
      hit = Math.hypot(x - st.x, z - st.z) <= st.r;
    }

    if (hit) {
      const prev = passport.stamps[st.id];
      if (!prev) {
        passport.stamps[st.id] = {ts: Date.now(), visits: 1};
        passportDirty = true;
        savePassport();
        if (announce && !isInspectMode()) {
          notifyToast(`大丰城市护照盖章成功：「${st.name}」`, 2400);
        }
      }
    }
  }
}

export function viralFrame(dt, p, drive, sim) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
  const stepDt = clamp(Number(dt) || 0, 0, 0.25);

  // 1. Track real explored distance (ignore teleports > 45m/frame)
  if (lastTrackX !== null && lastTrackZ !== null) {
    const d = Math.hypot(p.x - lastTrackX, p.z - lastTrackZ);
    if (d > 0.025 && d < 45) {
      passport.distanceM += d;
      passportDirty = true;
    }
  }
  lastTrackX = p.x;
  lastTrackZ = p.z;

  // 2. Track highest jetpack altitude
  if (drive?.mode === 5) {
    const alt = Math.max(Number(drive.jetpack?.altitude) || 0, Number(p.h) || 0);
    if (alt > passport.maxJetpackAlt + 0.5) {
      passport.maxJetpackAlt = Math.round(alt * 10) / 10;
      passportDirty = true;
    }
  }

  // 3. Track climbing count (rising edge of p.climbing)
  const climbingNow = !!p.climbing;
  if (climbingNow && !wasClimbing) {
    passport.climbCount = (passport.climbCount || 0) + 1;
    passportDirty = true;
  }
  wasClimbing = climbingNow;

  // 4. Landmark stamp detection (~every 0.6s) + Campus Bell & Evening Glow cue
  stampScanAccum += stepDt;
  if (stampScanAccum >= 0.6) {
    stampScanAccum = 0;
    scanStampsAt(p.x, p.z, true);

    // Campus proximity bell & evening self-study cue
    if (!isInspectMode() && withinSchool(p.x, p.z)) {
      const now = performance.now();
      const inClassroom = area(p.x, p.z) === '教室';
      if (inClassroom && !wasInClassroom && now - lastClassBellTs > 180000) {
        lastClassBellTs = now;
        playNostalgicCampusBell();
        showCampusBellCue('叮铃铃—— 走进丰中教室，熟悉的上课铃声响起来了');
      }
      wasInClassroom = inClassroom;

      const clockMin = typeof deps.getClockMinutes === 'function'
        ? Number(deps.getClockMinutes())
        : Number(sim?.solar?.clockMinutes);
      const isEveningSelfStudy = sim?.phase === 1 || (Number.isFinite(clockMin) && clockMin >= 1040 && clockMin <= 1230);
      if (isEveningSelfStudy && now - lastEveningBellTs > 240000 && now - lastClassBellTs > 15000) {
        lastEveningBellTs = now;
        playNostalgicCampusBell();
        showCampusBellCue('黄昏微光洒满丰中校园，晚自习前的铃声随风飘来');
      }
    } else {
      wasInClassroom = false;
    }
  }

  // 5. Throttled localStorage persistence
  if (passportDirty) {
    dirtyPersistTimer += stepDt;
    if (dirtyPersistTimer >= 4.0) {
      dirtyPersistTimer = 0;
      savePassport();
    }
  }
}

// =========================================================================
// Public Lifecycle & Status Exports
// =========================================================================
export function initViralEngines(nextDeps = {}) {
  deps = {...deps, ...nextDeps};
  injectStyles();
  bindGlobalKeys();
  preloadPassportThemeImages();

  const p = getCurrentPlayer();
  if (Number.isFinite(p.x) && Number.isFinite(p.z)) {
    lastTrackX = p.x;
    lastTrackZ = p.z;
    scanStampsAt(p.x, p.z, false);
  }

  if (!initialized) {
    initialized = true;
    // Check for incoming Time Capsule link on startup
    const incoming = parseCapsuleHash();
    if (incoming) {
      // Delay a tick so world geometry / camera sync finishes cleanly
      setTimeout(() => activateCapsuleArrival(incoming, deps), 120);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('hashchange', () => {
        const nextCapsule = parseCapsuleHash();
        if (nextCapsule) activateCapsuleArrival(nextCapsule, deps);
      });
    }
  }

  return viralState();
}

export function viralOverlayOpen() {
  return !!activeModal;
}

export function viralState() {
  return {
    recording: isRecording(),
    recordSeconds: isRecording() ? round2(recordElapsed) : 0,
    overlayOpen: viralOverlayOpen(),
    activeModal,
    arrivalCapsule: activeArrivalCapsule ? {...activeArrivalCapsule} : null,
    passport: aggregatePassportMetrics(),
    moodSeen: isMoodSeen(),
    bellChimeCount
  };
}
