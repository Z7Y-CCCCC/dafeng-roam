// Dafeng Roam — 「大丰夜未央 · 大华路微醺清吧、Livehouse 与露天烧烤夜市」
// Features:
// 1. 3D Nighttime-Exclusive Venues along 大华路商业街, 二卯酉河 & 吾悦广场南外广场:
//    - 「大华路 · 潮汐微醺清吧 & 露天烧烤」: warm timber bar counter, glowing amber string-light pergola,
//      barstools, acoustic mic stand, charcoal BBQ grill with animated glowing ember & smoke particles.
//    - 「二卯酉河 · 夜色 Livehouse 露天驻唱角」: illuminated stage deck with pulsing light rings synced to BPM.
//    - 「吾悦南外广场 · 星夜微醺露台」: open-air terrace bar & beat-synced acoustic deck on Wuyue south plaza.
//    Tidy closed terraces by day; warm glowing lights, signage, embers & stage rings at dusk/night.
// 2. Real playable 「微醺特调 · 摇杯调酒小游戏」 (openNightlifeHub('mix')):
//    6 authentic Dafeng signature drinks, 2-phase mixing (Canvas 2D layered liquid pouring + rhythmic shake gauge),
//    S / A / B grading, real coin awards via grantFishingReward, persistent drink menu (df.nightlife.v1),
//    and 10-minute 「微醺灵感」 buff.
// 3. Livehouse song request, charcoal BBQ skewer ordering (spendFishingCoins + sizzle SFX), 4 rotating adult
//    night-lounge patrons, and 1-click 「切换大丰浪漫夜色 (20:30)」 atmospheric switch (openNightlifeHub('lounge')).
// 4. Strictly Apple DESIGN.md Light UI: #ffffff / #f5f5f7 / rgba(255,255,255,0.88), #1d1d1f ink, #6e6e73 muted,
//    1px solid #e0e0e0 hairlines, single #0066cc Action Blue CTA, zero dark panels, zero gradients, zero emojis.

import {T, scene as defaultScene, sim as defaultSim, setClockMinutes as gfxSetClockMinutes} from './gfx.js';
import {terrainY} from './terrain.js';
import {PI, TAU, clamp, groundHeight} from './layout.js';
import {
  fishingState as defaultFishingState,
  spendFishingCoins as defaultSpendFishingCoins,
  grantFishingReward as defaultGrantFishingReward
} from './fishing.js';

const SAVE_KEY = 'df.nightlife.v1';
const BUFF_DURATION_MS = 10 * 60 * 1000; // 10 minutes
const NIGHT_TARGET_MINUTES = 20 * 60 + 30; // 20:30

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// =========================================================================
// 1. Curated Nightlife Data: Venues, 6 Signature Drinks, BBQ, Songs, Patrons
// =========================================================================

// All coordinates verified dry, off-road, and clear of buildings/water/trees.
export const NIGHTLIFE_VENUES = [
  {
    id: 'dahua_bar',
    kind: 'bar_bbq',
    name: '大华路 · 潮汐微醺清吧 & 露天烧烤',
    shortName: '大华路清吧烧烤',
    signTitle: '潮汐微醺 · 大华路清吧',
    signSub: '露天炭火烧烤 · 18:00 - 02:00',
    area: '大华路商业街北侧露台（近二卯酉河）',
    x: 2742.0,
    z: 808.6,
    yaw: 0,
    jump: {x: 2742.0, z: 814.0, yaw: 0, pitch: 0.04},
    defaultTab: 'mix'
  },
  {
    id: 'ermy_livehouse',
    kind: 'livehouse',
    name: '二卯酉河 · 夜色 Livehouse 露天驻唱角',
    shortName: '二卯酉河 Livehouse',
    signTitle: '二卯酉河 · 夜色 Livehouse',
    signSub: '露天河岸驻唱 · 晚风原声现场',
    area: '二卯酉河南岸亲水绿道',
    x: 2754.0,
    z: 882.5,
    yaw: PI,
    jump: {x: 2754.0, z: 876.6, yaw: PI, pitch: 0.05},
    defaultTab: 'lounge'
  },
  {
    id: 'wuyue_lounge',
    kind: 'plaza_lounge',
    name: '吾悦南外广场 · 星夜微醺驻唱露台',
    shortName: '吾悦南外广场夜角',
    signTitle: '吾悦星夜 · 微醺清吧角',
    signSub: '南外广场露台 · 特调与原声演出',
    area: '吾悦广场南门东侧外广场',
    x: 1888.0,
    z: -954.0,
    yaw: 0,
    jump: {x: 1888.0, z: -946.8, yaw: 0, pitch: 0.05},
    defaultTab: 'lounge'
  }
];

export const SIGNATURE_DRINKS = [
  {
    id: 'huanghai_breeze',
    name: '黄海微风',
    subtitle: '蓝柑 / 苏打 / 青柠',
    style: '清冽微醺特调',
    glass: 'highball',
    baseCoins: 82,
    abv: '微醺 4.5%',
    story: '黄海潮汐拍岸般的清澈蓝柑层次，入口先是细密苏打气泡，尾调泛出鲜切青柠的爽利海风。',
    garnish: '青柠片',
    ingredients: [
      {id: 'curacao', name: '蓝柑风味液', color: '#2b82d9', target: 30},
      {id: 'soda', name: '冰镇苏打水', color: '#cfe7f7', target: 50},
      {id: 'lime', name: '鲜榨青柠汁', color: '#78b856', target: 20}
    ]
  },
  {
    id: 'milu_moon',
    name: '麋鹿月光',
    subtitle: '桂花蜜 / 金酒风味 / 冰块',
    style: '秋夜花香短饮',
    glass: 'rocks',
    baseCoins: 96,
    abv: '微醺 6.0%',
    story: '致敬大丰湿地的月夜麋鹿剪影，琥珀金秋桂花蜜与杜松子草本清香在方冰间缓缓舒展。',
    garnish: '干桂花枝',
    ingredients: [
      {id: 'osmanthus', name: '金秋桂花蜜', color: '#dfa43a', target: 25},
      {id: 'gin', name: '草本金酒液', color: '#e6edf2', target: 45},
      {id: 'ice', name: '手凿冰露水', color: '#b4d5ec', target: 30}
    ]
  },
  {
    id: 'hengbei_pear',
    name: '恒北梨香莫吉托',
    subtitle: '早酥梨汁 / 薄荷 / 气泡水',
    style: '大丰限定果调',
    glass: 'highball',
    baseCoins: 90,
    abv: '微醺 3.8%',
    story: '选用恒北梨园鲜榨早酥梨汁打底，轻捣现摘薄荷叶冲入绵密气泡水，清甜解腻，最配炭火烧烤。',
    garnish: '鲜薄荷叶',
    ingredients: [
      {id: 'pear', name: '恒北早酥梨汁', color: '#ebd36d', target: 40},
      {id: 'mint', name: '鲜捣薄荷萃', color: '#4eb378', target: 20},
      {id: 'sparkling', name: '细密气泡水', color: '#dcf0f7', target: 40}
    ]
  },
  {
    id: 'ermy_sunset',
    name: '二卯酉河日落',
    subtitle: '石榴糖浆 / 橙汁 / 朗姆风味',
    style: '河岸晚霞渐层',
    glass: 'coupe',
    baseCoins: 102,
    abv: '微醺 6.5%',
    story: '复刻傍晚人民桥畔落入二卯酉河的橘红晚霞，红石榴沉底托起晚橙果香与温暖橡木朗姆风味。',
    garnish: '香橙卷皮',
    ingredients: [
      {id: 'grenadine', name: '红石榴糖浆', color: '#d94854', target: 25},
      {id: 'orange', name: '鲜榨晚橙汁', color: '#f29a38', target: 45},
      {id: 'rum', name: '琥珀朗姆液', color: '#b6682f', target: 30}
    ]
  },
  {
    id: 'dafeng_espresso',
    name: '海风冷萃马天尼',
    subtitle: '浓缩咖啡 / 焦糖 / 海盐',
    style: '深夜提神特调',
    glass: 'martini',
    baseCoins: 112,
    abv: '微醺 7.0%',
    story: '给大丰晚归人的一杯清醒温柔：深烘冷萃咖啡裹着暖焦糖，顶层一抹轻咸黄海海盐奶沫收口。',
    garnish: '烘焙咖啡豆',
    ingredients: [
      {id: 'espresso', name: '深烘浓缩冷萃', color: '#4d2e1e', target: 50},
      {id: 'caramel', name: '暖香焦糖浆', color: '#c78138', target: 30},
      {id: 'seasalt', name: '海盐绵密奶沫', color: '#efe9de', target: 20}
    ]
  },
  {
    id: 'salt_soda',
    name: '盐城海盐柠檬特饮',
    subtitle: '零酒精清爽版 · 海盐柠汁 / 蜂蜜 / 冰气泡',
    style: '零酒精无负担',
    glass: 'highball',
    baseCoins: 72,
    abv: '0.0% 零酒精',
    story: '开车或散步也能放心畅饮的盐城风味特调：微咸海盐托出香水柠檬与百花蜜的清爽甘甜。',
    garnish: '鲜黄柠檬片',
    ingredients: [
      {id: 'lemon', name: '海盐鲜柠汁', color: '#e6ce54', target: 35},
      {id: 'honey', name: '百花清蜂蜜', color: '#dd9f3c', target: 20},
      {id: 'zero_fizz', name: '零酒精冰气泡', color: '#d7edf8', target: 45}
    ]
  }
];

const DRINK_BY_ID = Object.fromEntries(SIGNATURE_DRINKS.map(d => [d.id, d]));

export const BBQ_MENU = [
  {
    id: 'bbq_eel',
    name: '大丰烤鳗鱼串',
    price: 38,
    tag: '炭火焦香 · 秘制蒲烧刷酱',
    desc: '本地鲜鳗切厚段炭火慢炙，表皮微焦起泡、鱼肉细嫩弹牙，刷两遍甜咸蒲烧汁撒白芝麻。',
    buffExtendMin: 3
  },
  {
    id: 'bbq_lamb',
    name: '炭烤羊肉串',
    price: 28,
    tag: '肥瘦相间 · 现磨孜然辣椒',
    desc: '三瘦一肥穿签上架，红彤彤的果木炭逼出脂香，滋啦作响间洒满现碾孜然与粗粒辣椒面。',
    buffExtendMin: 2
  },
  {
    id: 'bbq_oyster',
    name: '蒜蓉烤生蚝',
    price: 32,
    tag: '黄海鲜蚝 · 金银蒜蓉爆香',
    desc: '鲜活乳山与黄海生蚝带壳上烤网，铺满手剁金银蒜蓉与小米辣，蚝汁沸腾时鲜香直冲鼻尖。',
    buffExtendMin: 3
  },
  {
    id: 'bbq_chive',
    name: '秘制烤韭菜',
    price: 18,
    tag: '焦边翠嫩 · 夜市灵魂素菜',
    desc: '头茬宽叶韭菜刷热油快速锁水，边角微焦仍带清甜，撒椒盐与白芝麻，是撸串局压轴必点。',
    buffExtendMin: 2
  }
];

const BBQ_BY_ID = Object.fromEntries(BBQ_MENU.map(b => [b.id, b]));

export const LIVEHOUSE_SONGS = [
  {
    id: 'tide_bossa',
    title: '潮汐晚风 · Bossa Nova',
    artist: '二卯酉河原声二重奏',
    bpm: 88,
    mood: '慵懒微醺 · 尼龙弦吉他与轻刷鼓',
    chords: [
      [261.63, 329.63, 392.00, 493.88],
      [293.66, 349.23, 440.00, 523.25],
      [246.94, 293.66, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00]
    ]
  },
  {
    id: 'dahua_folk',
    title: '大华路九点半 · 民谣弹唱',
    artist: '苏晴 Acoustic Trio',
    bpm: 82,
    mood: '温暖叙事 · 钢弦指弹与柔和和声',
    chords: [
      [196.00, 246.94, 293.66, 392.00],
      [164.81, 246.94, 329.63, 392.00],
      [261.63, 329.63, 392.00, 523.25],
      [293.66, 369.99, 440.00, 587.33]
    ]
  },
  {
    id: 'yellow_sea_jazz',
    title: '黄海蓝调 · 深夜电钢爵士',
    artist: '港湾蓝调四重奏',
    bpm: 96,
    mood: '都会夜色 · 暖色电钢七和弦',
    chords: [
      [220.00, 261.63, 329.63, 392.00],
      [293.66, 349.23, 440.00, 523.25],
      [196.00, 246.94, 349.23, 440.00],
      [261.63, 329.63, 392.00, 493.88]
    ]
  },
  {
    id: 'wuyue_indie',
    title: '吾悦星夜 · 独立轻摇滚',
    artist: '盐风乐队 Live',
    bpm: 108,
    mood: '微光律动 · 舞台光环节拍共振',
    chords: [
      [246.94, 311.13, 369.99, 493.88],
      [220.00, 277.18, 329.63, 440.00],
      [164.81, 246.94, 329.63, 415.30],
      [185.00, 277.18, 369.99, 440.00]
    ]
  }
];

const SONG_BY_ID = Object.fromEntries(LIVEHOUSE_SONGS.map(s => [s.id, s]));

export const LOUNGE_PATRONS = [
  {
    id: 'architect_lin',
    name: '林工',
    role: '本地建筑设计师',
    seat: '大华路吧台左二座',
    favoriteDrink: '二卯酉河日落',
    lines: [
      '「大华路这一排骑楼立面我们改了七版草图，最后发现晚上挂上一串 2700K 暖光灯泡，比任何昂贵幕墙都有人情味。」',
      '「甲方刚才九点半发微信说想要“五彩斑斓的素雅”，我直接合上笔记本下楼点了两串烤鳗鱼，人生还是要先喂饱自己。」',
      '「你看河对岸人民桥的倒影，大丰最迷人的地方就是走十分钟能从商圈到河岸，风里永远带着一点潮润和松弛。」'
    ]
  },
  {
    id: 'coder_zhou',
    name: '周哥',
    role: '晚班后端程序员',
    seat: '吾悦外广场露台高脚桌',
    favoriteDrink: '恒北梨香莫吉托',
    lines: [
      '「刚把今晚的灰度版本稳稳发上线，零报错！骑上小电驴兜到吾悦外广场吹吹风，觉得整座城的晚风都在帮我散热。」',
      '「白天盯着监控曲线看延迟，晚上来这儿调一杯恒北梨香莫吉托——配比准不准，和调参数一样全靠手感。」',
      '「在大丰过日子最舒服的是，加班再晚十一点出来，大华路烧烤摊的炭火还旺着，蒜蓉生蚝滋滋冒热气，心一下就落地了。」'
    ]
  },
  {
    id: 'guitarist_su',
    name: '苏晴',
    role: '独立民谣吉他手',
    seat: '二卯酉河 Livehouse 驻唱角',
    favoriteDrink: '麋鹿月光',
    lines: [
      '「在二卯酉河边弹吉他有个小秘密：湿度高的时候琴弦容易跑音，但水波反射回来的自然混响，比录音棚的插件好听多了。」',
      '「前两天有个大叔路过点了一首老民谣，听完默默塞给我两串烤韭菜就牵着老伴散步走了，那一刻觉得驻唱真值。」',
      '「你要是想换首节奏听，直接去点歌台挑一首，地上的光环会跟着我们的鼓点一起呼吸，夜晚就该这样慢慢浪费。」'
    ]
  },
  {
    id: 'captain_chen',
    name: '陈船长',
    role: '大丰港老船长',
    seat: '大华路露天炭火桌',
    favoriteDrink: '黄海微风',
    lines: [
      '「刚在大丰港深水泊位把这趟货交接完，换下防风外套进城喝一杯。在海上看久了灯塔，回到城里就爱看烧烤摊的小红炭。」',
      '「这杯黄海微风调得像模像样，外海涨潮的时候海水就是这种透亮蓝。不过出海前我只点盐城海盐柠檬特饮，规矩不能破。」',
      '「年轻人别总赶路，大丰的潮水一天涨落两回，人生也一样——低潮时歇歇脚喝两口，下一班涨潮自然把你托起来。」'
    ]
  }
];

// =========================================================================
// 2. Persistent Profile (localStorage['df.nightlife.v1']) & Coin Bridge
// =========================================================================
function defaultSave() {
  return {
    unlockedDrinks: {},
    totalMixed: 0,
    perfectCount: 0,
    totalEarnedCoins: 0,
    bbqOrdered: {},
    totalBbqCount: 0,
    chattedPatrons: {},
    patronLineIdx: {},
    currentSongId: 'tide_bossa',
    activeBuff: null
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    if (typeof localStorage === 'undefined') return base;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    return {
      unlockedDrinks: d.unlockedDrinks && typeof d.unlockedDrinks === 'object' ? d.unlockedDrinks : {},
      totalMixed: Number.isFinite(d.totalMixed) ? Math.max(0, Math.round(d.totalMixed)) : 0,
      perfectCount: Number.isFinite(d.perfectCount) ? Math.max(0, Math.round(d.perfectCount)) : 0,
      totalEarnedCoins: Number.isFinite(d.totalEarnedCoins) ? Math.max(0, Math.round(d.totalEarnedCoins)) : 0,
      bbqOrdered: d.bbqOrdered && typeof d.bbqOrdered === 'object' ? d.bbqOrdered : {},
      totalBbqCount: Number.isFinite(d.totalBbqCount) ? Math.max(0, Math.round(d.totalBbqCount)) : 0,
      chattedPatrons: d.chattedPatrons && typeof d.chattedPatrons === 'object' ? d.chattedPatrons : {},
      patronLineIdx: d.patronLineIdx && typeof d.patronLineIdx === 'object' ? d.patronLineIdx : {},
      currentSongId: SONG_BY_ID[d.currentSongId] ? d.currentSongId : 'tide_bossa',
      activeBuff: d.activeBuff && typeof d.activeBuff === 'object' ? d.activeBuff : null
    };
  } catch {
    return base;
  }
}

let nlSave = loadSave();

function persistSave() {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SAVE_KEY, JSON.stringify(nlSave));
    }
  } catch {}
}

function getActiveBuff() {
  const b = nlSave.activeBuff;
  if (!b || !Number.isFinite(b.expiresAt)) return null;
  if (b.expiresAt <= Date.now()) {
    nlSave.activeBuff = null;
    persistSave();
    return null;
  }
  return b;
}

function fmtMinSec(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}分${String(s).padStart(2, '0')}秒`;
}

// =========================================================================
// 3. Module Runtime State & Dependencies
// =========================================================================
let initialized = false;
let deps = {};
let hubOpen = false;
let hubTab = 'mix'; // 'mix' | 'lounge'
let modalOverlayEl = null;
let promptPillEl = null;
let stylesInjected = false;
let nearestVenue = null;
let nearestVenueDist = Infinity;
let keyListenerBound = false;
let liveMusicPlaying = false;
let liveMusicTimer = null;
let liveMusicStep = 0;
let grillSizzleBoost = 0; // boosts 3D BBQ ember glow & smoke for a few seconds after ordering

// Mixologist Minigame Runtime State
let mixState = {
  drinkId: SIGNATURE_DRINKS[0].id,
  phase: 'pour', // 'pour' | 'shake' | 'result'
  pours: [0, 0, 0], // percentages 0..100, sum <= 100
  pouringIdx: -1,
  pourStreamAlpha: 0,
  shakePos: 0.15, // 0..1 needle position
  shakeDir: 1,
  shakeSpeed: 1.05,
  sweetCenter: 0.5,
  sweetHalf: 0.12,
  shakeWobble: 0,
  result: null,
  bubbles: [],
  rafId: 0,
  lastTs: 0,
  canvasEl: null
};

// Active Patron Chat State
let activePatronId = LOUNGE_PATRONS[0].id;
let lastBbqOrderNote = '';

// 3D Scene Nodes
let nightlifeRoot = null;
let venueInstances = [];
let sharedTextures = {};
let animClock = 0;

// =========================================================================
// 4. Procedural WebAudio SFX (Pour, Shake, Clink, Grill Sizzle, Live Chords)
// =========================================================================
let audioCtx = null;
function getAudioCtx() {
  if (typeof window === 'undefined') return null;
  if (deps.soundEnabled && typeof deps.soundEnabled === 'function' && !deps.soundEnabled()) return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try { audioCtx = new Ctx(); } catch { return null; }
  }
  if (audioCtx.state === 'suspended') {
    try { audioCtx.resume(); } catch {}
  }
  return audioCtx;
}

function playPourBlip(fillPct) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 320 + clamp(fillPct, 0, 100) * 3.8;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.08);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  } catch {}
}

function playIceShakeSfx() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Crisp filtered noise burst + subtle glass ice clink
    const len = Math.floor(ctx.sampleRate * 0.24);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * PI) * Math.exp(-i / (len * 0.65));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.Q.setValueAtTime(1.8, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.09, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);

    for (let k = 0; k < 2; k++) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(k === 0 ? 1860 : 2420, now + k * 0.065);
      g.gain.setValueAtTime(0.001, now + k * 0.065);
      g.gain.linearRampToValueAtTime(0.04, now + k * 0.065 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, now + k * 0.065 + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + k * 0.065);
      osc.stop(now + k * 0.065 + 0.15);
    }
  } catch {}
}

function playGradeChord(grade) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes = grade === 'S'
      ? [523.25, 659.25, 783.99, 1046.5]
      : grade === 'A'
        ? [440, 554.37, 659.25]
        : [392, 493.88, 587.33];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.055, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {}
}

function playGlassClink() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    [1680, 2520].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.025);
      gain.gain.setValueAtTime(0.001, now + idx * 0.025);
      gain.gain.linearRampToValueAtTime(0.038, now + idx * 0.025 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + idx * 0.025 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.025);
      osc.stop(now + idx * 0.025 + 0.26);
    });
  } catch {}
}

function playGrillSizzleSfx() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // 1. Continuous warm charcoal sizzle hiss (0.95s)
    const dur = 0.95;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const u = i / len;
      const env = Math.min(1, u * 12) * Math.pow(1 - u, 1.35);
      const crackle = Math.random() > 0.985 ? (Math.random() * 2.2) : 1;
      data[i] = (Math.random() * 2 - 1) * env * crackle;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(4200, now);
    hp.frequency.exponentialRampToValueAtTime(2600, now + dur);
    hp.Q.setValueAtTime(0.85, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);

    // 2. Soft low charcoal thump / skewer plate tap
    const tap = ctx.createOscillator();
    const tapG = ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(190, now + 0.08);
    tap.frequency.exponentialRampToValueAtTime(95, now + 0.2);
    tapG.gain.setValueAtTime(0.001, now + 0.08);
    tapG.gain.linearRampToValueAtTime(0.045, now + 0.095);
    tapG.gain.exponentialRampToValueAtTime(0.0008, now + 0.22);
    tap.connect(tapG);
    tapG.connect(ctx.destination);
    tap.start(now + 0.08);
    tap.stop(now + 0.23);
  } catch {}
}

function playLiveChord(freqs, durSec = 0.9) {
  const ctx = getAudioCtx();
  if (!ctx || !Array.isArray(freqs)) return;
  try {
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.04;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1150, t);
      gain.gain.setValueAtTime(0.0008, t);
      gain.gain.linearRampToValueAtTime(0.026, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0006, t + durSec);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + durSec + 0.04);
    });
  } catch {}
}

function stopLiveLoungeLoop() {
  liveMusicPlaying = false;
  if (liveMusicTimer) {
    clearInterval(liveMusicTimer);
    liveMusicTimer = null;
  }
}

function startLiveLoungeLoop(songId) {
  stopLiveLoungeLoop();
  const song = SONG_BY_ID[songId] || LIVEHOUSE_SONGS[0];
  nlSave.currentSongId = song.id;
  persistSave();
  liveMusicPlaying = true;
  liveMusicStep = 0;

  const beatMs = Math.round((60000 / song.bpm) * 2);
  playLiveChord(song.chords[0], Math.min(1.1, beatMs / 1000));
  liveMusicStep = 1;

  liveMusicTimer = setInterval(() => {
    if (!liveMusicPlaying) return;
    const cur = SONG_BY_ID[nlSave.currentSongId] || LIVEHOUSE_SONGS[0];
    const chord = cur.chords[liveMusicStep % cur.chords.length];
    playLiveChord(chord, Math.min(1.05, beatMs / 1000));
    liveMusicStep++;
  }, beatMs);
}

// =========================================================================
// 5. Coin & Time-of-Day Helpers
// =========================================================================
function readPlayerCoins() {
  try {
    const fn = deps.fishingState || defaultFishingState;
    const st = fn?.();
    if (st && Number.isFinite(st.coins)) return Math.max(0, Math.round(st.coins));
  } catch {}
  return 0;
}

function spendCoins(amount, reason) {
  try {
    const fn = deps.spendFishingCoins || defaultSpendFishingCoins;
    if (typeof fn === 'function') return fn(amount, reason);
  } catch {}
  return {ok: false, spent: 0, remaining: readPlayerCoins(), reason};
}

function grantCoins(coins, xp = 0) {
  try {
    const fn = deps.grantFishingReward || defaultGrantFishingReward;
    if (typeof fn === 'function') return fn({coins, xp});
  } catch {}
  return {coinsGranted: 0, totalCoins: readPlayerCoins()};
}

function getSimObj() {
  return deps.sim || defaultSim;
}

function isNightOrDusk(simObj = getSimObj()) {
  if (!simObj) return false;
  if (simObj.night || simObj.sunset || simObj.phase >= 1) return true;
  const m = Number(simObj.clockMinutes);
  if (Number.isFinite(m)) return m >= 1030 || m < 340;
  return false;
}

function getNightIntensity(simObj = getSimObj()) {
  if (!simObj) return 0;
  if (simObj.night || simObj.phase === 2) return 1.0;
  const m = Number(simObj.clockMinutes);
  if (Number.isFinite(m)) {
    if (m >= 1140 || m < 310) return 1.0;
    if (m >= 1020) return clamp((m - 1020) / 120, 0.25, 1.0);
    if (m < 360) return clamp((360 - m) / 50, 0, 1.0);
  }
  if (simObj.sunset || simObj.phase === 1) return 0.72;
  return 0;
}

function formatClockText(simObj = getSimObj()) {
  const raw = Number(simObj?.clockMinutes);
  const mins = Number.isFinite(raw) ? ((Math.round(raw) % 1440) + 1440) % 1440 : 560;
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  const phaseLabel = simObj?.night || mins >= 1140 || mins < 320
    ? '星夜灯火'
    : (simObj?.sunset || mins >= 1020 ? '橘海黄昏' : '晴朗日间');
  return `${hh}:${mm} · ${phaseLabel}`;
}

function switchToRomanticNight() {
  try {
    if (typeof deps.setClockMinutes === 'function') {
      deps.setClockMinutes(NIGHT_TARGET_MINUTES);
    } else if (typeof deps.setClock === 'function') {
      deps.setClock(NIGHT_TARGET_MINUTES);
    } else if (typeof gfxSetClockMinutes === 'function') {
      gfxSetClockMinutes(NIGHT_TARGET_MINUTES);
    } else if (typeof deps.applyTimePreset === 'function') {
      deps.applyTimePreset(3);
    } else if (typeof deps.setPhase === 'function') {
      deps.setPhase(2);
    }
  } catch {}
  deps.dirty?.();
  playGlassClink();
  deps.toast?.('已切换至大丰浪漫夜色 (20:30) · 清吧灯串与 Livehouse 舞台已点亮', 2800);
  if (hubOpen) renderHub();
}

function teleportToVenue(venueId) {
  const v = NIGHTLIFE_VENUES.find(item => item.id === venueId);
  if (!v) return;
  const jumper = deps.teleportTo || deps.requestJump;
  if (typeof jumper === 'function') {
    closeNightlifeHub();
    jumper({...v.jump, name: v.name});
    deps.toast?.(`已抵达「${v.name}」`, 2200);
  } else {
    deps.toast?.(`目的地：${v.name}（${v.area}）`, 2200);
  }
}

// =========================================================================
// 6. 3D Venue Construction & Dynamic Dusk/Night Visuals
// =========================================================================
function makeSignTexture(title, subtitle, accentHex = '#ffbe66') {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const g = c.getContext('2d');
  g.fillStyle = '#241e1c';
  g.fillRect(0, 0, 512, 144);

  g.strokeStyle = accentHex;
  g.lineWidth = 4;
  g.strokeRect(10, 10, 492, 124);

  g.fillStyle = '#fff5e4';
  g.font = '600 34px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(title, 256, 56);

  g.fillStyle = accentHex;
  g.font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.fillText(subtitle, 256, 104);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeDaySignTexture(line1, line2) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = '#f5f2eb';
  g.fillRect(0, 0, 256, 320);
  g.strokeStyle = '#a48768';
  g.lineWidth = 8;
  g.strokeRect(12, 12, 232, 296);

  g.fillStyle = '#2d2926';
  g.font = '600 26px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.textAlign = 'center';
  g.fillText(line1, 128, 122);

  g.fillStyle = '#6e655c';
  g.font = '500 20px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.fillText(line2, 128, 178);

  g.fillStyle = '#8b6a46';
  g.font = '500 17px "PingFang SC", "Microsoft YaHei", sans-serif';
  g.fillText('晚间亮灯 · 欢迎小酌', 128, 238);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeGlowSpriteTexture() {
  if (sharedTextures.glow) return sharedTextures.glow;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 244, 210, 1)');
  grad.addColorStop(0.35, 'rgba(255, 196, 108, 0.65)');
  grad.addColorStop(1, 'rgba(255, 160, 60, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  sharedTextures.glow = tex;
  return tex;
}

function makeEmberTexture() {
  if (sharedTextures.ember) return sharedTextures.ember;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  grad.addColorStop(0, 'rgba(255, 236, 180, 1)');
  grad.addColorStop(0.45, 'rgba(255, 118, 38, 0.85)');
  grad.addColorStop(1, 'rgba(220, 60, 20, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  sharedTextures.ember = tex;
  return tex;
}

function makeSmokeTexture() {
  if (sharedTextures.smoke) return sharedTextures.smoke;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(240, 236, 230, 0.48)');
  grad.addColorStop(0.55, 'rgba(220, 215, 208, 0.2)');
  grad.addColorStop(1, 'rgba(200, 196, 190, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  sharedTextures.smoke = tex;
  return tex;
}

function addStringLights(parent, spans, bulbsOut, halosOut) {
  const cordMat = new T.MeshBasicMaterial({color: 0x2f2926});
  const bulbGeo = new T.SphereGeometry(0.055, 8, 6);
  const bulbMat = new T.MeshStandardMaterial({
    color: 0xfff1cf,
    emissive: 0xffb347,
    emissiveIntensity: 0.15,
    roughness: 0.25
  });
  bulbsOut.push(bulbMat);

  const glowTex = makeGlowSpriteTexture();
  const haloMat = new T.SpriteMaterial({
    map: glowTex,
    color: 0xffc670,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  halosOut.push(haloMat);

  for (const [ax, ay, az, bx, by, bz, count, sag] of spans) {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const x = ax + (bx - ax) * u;
      const z = az + (bz - az) * u;
      const y = ay + (by - ay) * u - Math.sin(u * PI) * sag;
      pts.push(new T.Vector3(x, y, z));
      if (i > 0 && i < count) {
        const bulb = new T.Mesh(bulbGeo, bulbMat);
        bulb.position.set(x, y - 0.075, z);
        parent.add(bulb);

        const halo = new T.Sprite(haloMat);
        halo.position.set(x, y - 0.075, z);
        halo.scale.set(0.55, 0.55, 1);
        parent.add(halo);
      }
    }
    const curve = new T.CatmullRomCurve3(pts);
    const tube = new T.Mesh(new T.TubeGeometry(curve, count * 2, 0.011, 5, false), cordMat);
    parent.add(tube);
  }
}

function createBbqParticles(parent, originX, originY, originZ) {
  const emberCount = 28;
  const emberPos = new Float32Array(emberCount * 3);
  const emberVel = [];
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = originX + (Math.random() - 0.5) * 1.15;
    emberPos[i * 3 + 1] = originY + Math.random() * 1.1;
    emberPos[i * 3 + 2] = originZ + (Math.random() - 0.5) * 0.42;
    emberVel.push({
      vy: 0.38 + Math.random() * 0.55,
      phase: Math.random() * TAU,
      drift: 0.12 + Math.random() * 0.14,
      maxH: 1.05 + Math.random() * 0.85
    });
  }
  const emberGeo = new T.BufferGeometry();
  emberGeo.setAttribute('position', new T.BufferAttribute(emberPos, 3));
  const emberMat = new T.PointsMaterial({
    map: makeEmberTexture(),
    size: 0.15,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false
  });
  const embers = new T.Points(emberGeo, emberMat);
  parent.add(embers);

  const smokeCount = 14;
  const smokePos = new Float32Array(smokeCount * 3);
  const smokeVel = [];
  for (let i = 0; i < smokeCount; i++) {
    smokePos[i * 3] = originX + (Math.random() - 0.5) * 0.9;
    smokePos[i * 3 + 1] = originY + 0.15 + Math.random() * 1.8;
    smokePos[i * 3 + 2] = originZ + (Math.random() - 0.5) * 0.35;
    smokeVel.push({
      vy: 0.32 + Math.random() * 0.24,
      phase: Math.random() * TAU,
      maxH: 2.1 + Math.random() * 0.8
    });
  }
  const smokeGeo = new T.BufferGeometry();
  smokeGeo.setAttribute('position', new T.BufferAttribute(smokePos, 3));
  const smokeMat = new T.PointsMaterial({
    map: makeSmokeTexture(),
    size: 0.72,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const smoke = new T.Points(smokeGeo, smokeMat);
  parent.add(smoke);

  return {
    originX, originY, originZ,
    emberPos, emberGeo, emberMat, emberVel,
    smokePos, smokeGeo, smokeMat, smokeVel
  };
}

function buildBarBbqVenue(v) {
  const group = new T.Group();
  const baseY = terrainY(v.x, v.z) + Math.max(0, groundHeight(v.x, v.z, 0));
  group.position.set(v.x, baseY, v.z);
  group.rotation.y = v.yaw;

  const warmWood = new T.MeshStandardMaterial({color: 0x8e5d38, roughness: 0.74, metalness: 0.05});
  const darkWood = new T.MeshStandardMaterial({color: 0x4c3424, roughness: 0.78, metalness: 0.06});
  const ironMat = new T.MeshStandardMaterial({color: 0x2b3036, roughness: 0.48, metalness: 0.58});
  const brassMat = new T.MeshStandardMaterial({color: 0xc99c4e, roughness: 0.34, metalness: 0.65});
  const clothMat = new T.MeshStandardMaterial({color: 0xd9d2c5, roughness: 0.86});

  // 1. Timber terrace deck
  const deck = new T.Mesh(new T.BoxGeometry(8.8, 0.16, 4.0), darkWood);
  deck.position.set(0, 0.08, 0);
  deck.receiveShadow = true;
  group.add(deck);

  // 2. Pergola 4 timber posts + overhead beams
  const postGeo = new T.BoxGeometry(0.16, 3.05, 0.16);
  for (const px of [-4.15, 4.15]) {
    for (const pz of [-1.78, 1.78]) {
      const post = new T.Mesh(postGeo, darkWood);
      post.position.set(px, 1.62, pz);
      post.castShadow = true;
      group.add(post);
    }
  }
  const longBeamGeo = new T.BoxGeometry(8.6, 0.14, 0.14);
  for (const pz of [-1.78, 1.78]) {
    const b = new T.Mesh(longBeamGeo, darkWood);
    b.position.set(0, 3.12, pz);
    group.add(b);
  }
  const crossBeamGeo = new T.BoxGeometry(0.12, 0.12, 3.72);
  for (const px of [-4.15, -1.4, 1.4, 4.15]) {
    const cb = new T.Mesh(crossBeamGeo, darkWood);
    cb.position.set(px, 3.14, 0);
    group.add(cb);
  }

  // 3. Warm timber bar counter + brass footrail + back bottle shelf
  const barBody = new T.Mesh(new T.BoxGeometry(3.7, 1.04, 0.72), warmWood);
  barBody.position.set(0.35, 0.68, -0.35);
  barBody.castShadow = true;
  group.add(barBody);

  const barTop = new T.Mesh(new T.BoxGeometry(3.9, 0.08, 0.92), darkWood);
  barTop.position.set(0.35, 1.23, -0.32);
  group.add(barTop);

  const footRail = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 3.6, 8), brassMat);
  footRail.rotation.z = PI / 2;
  footRail.position.set(0.35, 0.28, 0.14);
  group.add(footRail);

  const underLedMat = new T.MeshStandardMaterial({
    color: 0xffe4b3,
    emissive: 0xffa940,
    emissiveIntensity: 0.1,
    roughness: 0.3
  });
  const underLed = new T.Mesh(new T.BoxGeometry(3.65, 0.04, 0.04), underLedMat);
  underLed.position.set(0.35, 1.15, 0.06);
  group.add(underLed);

  // Back bottle rack + craft bottles + shaker
  const shelf = new T.Mesh(new T.BoxGeometry(3.1, 0.06, 0.28), darkWood);
  shelf.position.set(0.35, 1.48, -1.55);
  group.add(shelf);

  const bottleColors = [0x2b82d9, 0xdfa43a, 0x4eb378, 0xd94854, 0xc78138, 0x78b856, 0xe6ce54];
  const bottleGeo = new T.CylinderGeometry(0.036, 0.042, 0.26, 8);
  bottleColors.forEach((hex, idx) => {
    const bMat = new T.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.12
    });
    const bm = new T.Mesh(bottleGeo, bMat);
    bm.position.set(-0.85 + idx * 0.38, 1.64, -1.55);
    group.add(bm);
  });

  // Cocktail shaker prop on counter
  const shaker = new T.Mesh(new T.CylinderGeometry(0.036, 0.048, 0.21, 10), new T.MeshStandardMaterial({
    color: 0xdce2e8, roughness: 0.22, metalness: 0.85
  }));
  shaker.position.set(1.15, 1.38, -0.32);
  group.add(shaker);

  // 4. Four Barstools in front of the counter
  const seatGeo = new T.CylinderGeometry(0.19, 0.17, 0.06, 12);
  const legGeo = new T.CylinderGeometry(0.022, 0.026, 0.72, 8);
  for (let i = 0; i < 4; i++) {
    const sx = -0.85 + i * 0.82;
    const sz = 0.65;
    const seat = new T.Mesh(seatGeo, warmWood);
    seat.position.set(sx, 0.88, sz);
    group.add(seat);
    const stem = new T.Mesh(legGeo, ironMat);
    stem.position.set(sx, 0.50, sz);
    group.add(stem);
    const base = new T.Mesh(new T.CylinderGeometry(0.18, 0.2, 0.03, 12), ironMat);
    base.position.set(sx, 0.17, sz);
    group.add(base);
  }

  // 5. Tiny Acoustic Mic Stand + Floor Monitor Wedge (east end)
  const micBase = new T.Mesh(new T.CylinderGeometry(0.16, 0.18, 0.04, 12), ironMat);
  micBase.position.set(3.15, 0.18, 0.35);
  group.add(micBase);
  const micPole = new T.Mesh(new T.CylinderGeometry(0.015, 0.018, 1.48, 8), ironMat);
  micPole.position.set(3.15, 0.92, 0.35);
  group.add(micPole);
  const micHead = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), brassMat);
  micHead.position.set(3.15, 1.68, 0.38);
  group.add(micHead);
  const monitor = new T.Mesh(new T.BoxGeometry(0.46, 0.28, 0.32), ironMat);
  monitor.position.set(3.25, 0.30, 0.95);
  monitor.rotation.x = -0.35;
  group.add(monitor);

  // 6. Charcoal BBQ Grill Station (west side) with glowing embers + particles
  const grillX = -2.75, grillZ = 0.05;
  const grillBox = new T.Mesh(new T.BoxGeometry(1.42, 0.28, 0.58), ironMat);
  grillBox.position.set(grillX, 0.94, grillZ);
  grillBox.castShadow = true;
  group.add(grillBox);
  for (const lx of [-0.62, 0.62]) {
    for (const lz of [-0.22, 0.22]) {
      const leg = new T.Mesh(new T.BoxGeometry(0.055, 0.82, 0.055), ironMat);
      leg.position.set(grillX + lx, 0.56, grillZ + lz);
      group.add(leg);
    }
  }
  const emberBedMat = new T.MeshStandardMaterial({
    color: 0x3a1c14,
    emissive: 0xff5a1f,
    emissiveIntensity: 0.05,
    roughness: 0.88
  });
  const emberBed = new T.Mesh(new T.BoxGeometry(1.28, 0.06, 0.44), emberBedMat);
  emberBed.position.set(grillX, 1.07, grillZ);
  group.add(emberBed);

  // Skewers on grate
  const skewerMat = new T.MeshStandardMaterial({color: 0xb86634, roughness: 0.52});
  for (let i = 0; i < 6; i++) {
    const sk = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.42, 6), skewerMat);
    sk.rotation.x = PI / 2;
    sk.position.set(grillX - 0.46 + i * 0.185, 1.13, grillZ);
    group.add(sk);
  }
  const bbqParticles = createBbqParticles(group, grillX, 1.15, grillZ);

  // 7. Neon Fascia Signboard (glows brightly at dusk/night, tidy matte by day)
  const signTex = makeSignTexture(v.signTitle, v.signSub, '#ffbe66');
  const signMat = new T.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffd296,
    emissiveIntensity: 0.05,
    roughness: 0.45
  });
  const signFrame = new T.Mesh(new T.BoxGeometry(3.8, 1.04, 0.12), ironMat);
  signFrame.position.set(0, 3.45, 1.82);
  group.add(signFrame);
  const signFace = new T.Mesh(new T.PlaneGeometry(3.62, 0.92), signMat);
  signFace.position.set(0, 3.45, 1.89);
  group.add(signFace);

  // 8. Daytime Tidy Closed Terrace Elements (shutter cloth + A-frame sign)
  const dayGroup = new T.Group();
  const shutterCover = new T.Mesh(new T.BoxGeometry(3.78, 0.06, 0.94), clothMat);
  shutterCover.position.set(0.35, 1.29, -0.32);
  dayGroup.add(shutterCover);

  const aFrameMat = new T.MeshStandardMaterial({
    map: makeDaySignTexture('潮汐微醺清吧', '18:00 准时开市'),
    roughness: 0.72
  });
  const aFrame = new T.Mesh(new T.BoxGeometry(0.62, 0.88, 0.06), aFrameMat);
  aFrame.position.set(2.35, 0.58, 1.38);
  aFrame.rotation.x = -0.18;
  dayGroup.add(aFrame);
  group.add(dayGroup);

  // 9. Overhead Amber String-Light Pergola
  const bulbMats = [];
  const haloMats = [];
  addStringLights(group, [
    [-4.1, 3.08, 1.72, 4.1, 3.08, 1.72, 10, 0.28],
    [-4.1, 3.08, 0.0, 4.1, 3.08, 0.0, 8, 0.34],
    [-4.1, 3.08, -1.72, 4.1, 3.08, -1.72, 8, 0.26]
  ], bulbMats, haloMats);

  // Subtle local warm point light (enabled only at dusk/night when nearby)
  const localLight = new T.PointLight(0xffb45c, 0, 18, 1.6);
  localLight.position.set(0, 2.75, 0.2);
  group.add(localLight);

  return {
    venue: v,
    group,
    bulbMats,
    haloMats,
    signMats: [signMat],
    accentEmissiveMats: [underLedMat],
    emberBedMat,
    bbqParticles,
    dayGroup,
    rings: [],
    localLight
  };
}

function buildLivehouseVenue(v, withMiniBar = false) {
  const group = new T.Group();
  const baseY = terrainY(v.x, v.z) + Math.max(0, groundHeight(v.x, v.z, 0));
  group.position.set(v.x, baseY, v.z);
  group.rotation.y = v.yaw;

  const deckWood = new T.MeshStandardMaterial({color: 0x6b4b34, roughness: 0.74});
  const trimMat = new T.MeshStandardMaterial({color: 0x293038, roughness: 0.46, metalness: 0.52});
  const brassMat = new T.MeshStandardMaterial({color: 0xd4a455, roughness: 0.34, metalness: 0.65});
  const guitarWood = new T.MeshStandardMaterial({color: 0xc27a3e, roughness: 0.55});

  // 1. Octagonal illuminated stage deck
  const stageDeck = new T.Mesh(new T.CylinderGeometry(3.15, 3.3, 0.36, 12), deckWood);
  stageDeck.position.set(0, 0.18, 0);
  stageDeck.receiveShadow = true;
  group.add(stageDeck);

  // Stage front step
  const step = new T.Mesh(new T.BoxGeometry(2.2, 0.18, 0.55), deckWood);
  step.position.set(0, 0.09, 3.25);
  group.add(step);

  // 2. Pulsing Beat-Synced Light Rings (3 concentric luminous rings)
  const rings = [];
  const ringConfigs = [
    {inner: 3.16, outer: 3.34, y: 0.37, color: 0xffc068, phase: 0},
    {inner: 2.25, outer: 2.37, y: 0.375, color: 0x6ec3ff, phase: 0.33},
    {inner: 3.45, outer: 3.55, y: 0.06, color: 0xffb36b, phase: 0.66}
  ];
  for (const cfg of ringConfigs) {
    const rMat = new T.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false
    });
    const rMesh = new T.Mesh(new T.RingGeometry(cfg.inner, cfg.outer, 40), rMat);
    rMesh.rotation.x = -PI / 2;
    rMesh.position.y = cfg.y;
    group.add(rMesh);
    rings.push({mesh: rMesh, mat: rMat, phase: cfg.phase, baseY: cfg.y});
  }

  // 3. Backdrop truss arch + glowing Livehouse signboard
  for (const sx of [-2.45, 2.45]) {
    const pillar = new T.Mesh(new T.CylinderGeometry(0.07, 0.08, 3.35, 8), trimMat);
    pillar.position.set(sx, 1.85, -2.15);
    group.add(pillar);
  }
  const topBar = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 5.1, 8), trimMat);
  topBar.rotation.z = PI / 2;
  topBar.position.set(0, 3.52, -2.15);
  group.add(topBar);

  const signTex = makeSignTexture(v.signTitle, v.signSub, '#8ecaff');
  const signMat = new T.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xdceeff,
    emissiveIntensity: 0.05,
    roughness: 0.42
  });
  const signBack = new T.Mesh(new T.BoxGeometry(3.8, 1.0, 0.12), trimMat);
  signBack.position.set(0, 3.56, -2.15);
  group.add(signBack);
  const signPlane = new T.Mesh(new T.PlaneGeometry(3.64, 0.88), signMat);
  signPlane.position.set(0, 3.56, -2.08);
  group.add(signPlane);

  // 4. Center Mic Stand + Acoustic Guitar on Stand + Twin Stage Monitors
  const micBase = new T.Mesh(new T.CylinderGeometry(0.18, 0.2, 0.04, 12), trimMat);
  micBase.position.set(0, 0.38, 0.55);
  group.add(micBase);
  const micStand = new T.Mesh(new T.CylinderGeometry(0.016, 0.02, 1.5, 8), trimMat);
  micStand.position.set(0, 1.13, 0.55);
  group.add(micStand);
  const micCap = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), brassMat);
  micCap.position.set(0, 1.9, 0.58);
  group.add(micCap);

  // Acoustic guitar prop resting on stage stand
  const guitarBody = new T.Mesh(new T.CylinderGeometry(0.22, 0.26, 0.11, 14), guitarWood);
  guitarBody.rotation.x = PI / 2 - 0.22;
  guitarBody.position.set(-1.05, 0.72, -0.35);
  group.add(guitarBody);
  const guitarNeck = new T.Mesh(new T.BoxGeometry(0.07, 0.72, 0.04), deckWood);
  guitarNeck.rotation.x = -0.22;
  guitarNeck.position.set(-1.05, 1.24, -0.45);
  group.add(guitarNeck);

  // Acoustic stool
  const stoolTop = new T.Mesh(new T.CylinderGeometry(0.22, 0.2, 0.06, 12), deckWood);
  stoolTop.position.set(0, 1.02, -0.2);
  group.add(stoolTop);
  const stoolStem = new T.Mesh(new T.CylinderGeometry(0.03, 0.04, 0.66, 8), trimMat);
  stoolStem.position.set(0, 0.69, -0.2);
  group.add(stoolStem);

  // Twin speakers
  for (const sx of [-1.75, 1.75]) {
    const spk = new T.Mesh(new T.BoxGeometry(0.55, 0.78, 0.44), trimMat);
    spk.position.set(sx, 0.76, -1.15);
    spk.rotation.y = sx < 0 ? 0.25 : -0.25;
    group.add(spk);
  }

  // Optional mini lounge cocktail counter for Wuyue South Plaza terrace
  let bbqParticles = null;
  let emberBedMat = null;
  if (withMiniBar) {
    const miniCounter = new T.Mesh(new T.BoxGeometry(2.3, 0.98, 0.64), deckWood);
    miniCounter.position.set(4.55, 0.49, -0.6);
    group.add(miniCounter);
    const miniTop = new T.Mesh(new T.BoxGeometry(2.45, 0.07, 0.78), trimMat);
    miniTop.position.set(4.55, 1.01, -0.6);
    group.add(miniTop);

    // Compact skewer warmer next to Wuyue terrace
    const warmBox = new T.Mesh(new T.BoxGeometry(0.95, 0.24, 0.46), trimMat);
    warmBox.position.set(-4.35, 0.88, -0.5);
    group.add(warmBox);
    emberBedMat = new T.MeshStandardMaterial({
      color: 0x3b1e16, emissive: 0xff6222, emissiveIntensity: 0.05, roughness: 0.88
    });
    const eb = new T.Mesh(new T.BoxGeometry(0.84, 0.05, 0.36), emberBedMat);
    eb.position.set(-4.35, 1.0, -0.5);
    group.add(eb);
    for (const lx of [-0.4, 0.4]) {
      const lg = new T.Mesh(new T.BoxGeometry(0.05, 0.86, 0.05), trimMat);
      lg.position.set(-4.35 + lx, 0.43, -0.5);
      group.add(lg);
    }
    bbqParticles = createBbqParticles(group, -4.35, 1.06, -0.5);
  }

  // 5. Cozy listening benches + warm tabletop lanterns
  const lanternMat = new T.MeshStandardMaterial({
    color: 0xfff0cc, emissive: 0xffb347, emissiveIntensity: 0.1, roughness: 0.3
  });
  for (const bx of [-2.0, 2.0]) {
    const bench = new T.Mesh(new T.BoxGeometry(1.5, 0.1, 0.45), deckWood);
    bench.position.set(bx, 0.45, 4.35);
    group.add(bench);
    const tbl = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.06, 12), deckWood);
    tbl.position.set(bx, 0.66, 3.72);
    group.add(tbl);
    const tblLeg = new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.64, 8), trimMat);
    tblLeg.position.set(bx, 0.32, 3.72);
    group.add(tblLeg);
    const lant = new T.Mesh(new T.CylinderGeometry(0.06, 0.07, 0.16, 8), lanternMat);
    lant.position.set(bx, 0.77, 3.72);
    group.add(lant);
  }

  // 6. String lights across truss arch
  const bulbMats = [];
  const haloMats = [];
  addStringLights(group, [
    [-2.45, 3.45, -2.1, 2.45, 3.45, -2.1, 8, 0.25],
    [-2.45, 3.35, -2.1, -2.85, 2.4, 1.8, 6, 0.32],
    [2.45, 3.35, -2.1, 2.85, 2.4, 1.8, 6, 0.32]
  ], bulbMats, haloMats);

  // Daytime tidy closed terrace board
  const dayGroup = new T.Group();
  const aFrameMat = new T.MeshStandardMaterial({
    map: makeDaySignTexture('夜色 Livehouse', '19:30 露天驻唱'),
    roughness: 0.72
  });
  const aFrame = new T.Mesh(new T.BoxGeometry(0.62, 0.88, 0.06), aFrameMat);
  aFrame.position.set(0, 0.64, 2.65);
  aFrame.rotation.x = -0.16;
  dayGroup.add(aFrame);
  group.add(dayGroup);

  const localLight = new T.PointLight(0xffca7a, 0, 18, 1.6);
  localLight.position.set(0, 2.9, 0.2);
  group.add(localLight);

  return {
    venue: v,
    group,
    bulbMats,
    haloMats,
    signMats: [signMat],
    accentEmissiveMats: [lanternMat],
    emberBedMat,
    bbqParticles,
    dayGroup,
    rings,
    localLight
  };
}

function ensureNightlifeScene() {
  const targetScene = deps.scene || defaultScene;
  if (!targetScene || nightlifeRoot) return;
  nightlifeRoot = new T.Group();
  nightlifeRoot.name = 'dafeng-nightlife-venues';
  targetScene.add(nightlifeRoot);

  venueInstances = NIGHTLIFE_VENUES.map(v => {
    const inst = v.kind === 'bar_bbq'
      ? buildBarBbqVenue(v)
      : buildLivehouseVenue(v, v.kind === 'plaza_lounge');
    nightlifeRoot.add(inst.group);
    return inst;
  });
}

function updateBbqParticles(bp, dt, nightFactor, boost) {
  if (!bp) return;
  const active = clamp(nightFactor + boost * 0.65, 0, 1.4);
  bp.emberMat.opacity = active > 0.08 ? clamp(active * 0.88, 0, 0.96) : 0;
  bp.smokeMat.opacity = active > 0.08 ? clamp(active * 0.38, 0, 0.52) : 0;
  if (active <= 0.08) return;

  const speedMult = 1 + boost * 0.55;
  const eArr = bp.emberPos;
  for (let i = 0; i < bp.emberVel.length; i++) {
    const v = bp.emberVel[i];
    const idx = i * 3;
    eArr[idx + 1] += v.vy * dt * speedMult;
    eArr[idx] += Math.sin(animClock * 3.2 + v.phase) * v.drift * dt;
    eArr[idx + 2] += Math.cos(animClock * 2.5 + v.phase) * v.drift * 0.6 * dt;
    if (eArr[idx + 1] > bp.originY + v.maxH) {
      eArr[idx] = bp.originX + (Math.random() - 0.5) * 1.1;
      eArr[idx + 1] = bp.originY + Math.random() * 0.12;
      eArr[idx + 2] = bp.originZ + (Math.random() - 0.5) * 0.38;
    }
  }
  bp.emberGeo.attributes.position.needsUpdate = true;

  const sArr = bp.smokePos;
  for (let i = 0; i < bp.smokeVel.length; i++) {
    const v = bp.smokeVel[i];
    const idx = i * 3;
    sArr[idx + 1] += v.vy * dt * speedMult;
    sArr[idx] += Math.sin(animClock * 1.4 + v.phase) * 0.16 * dt;
    if (sArr[idx + 1] > bp.originY + v.maxH) {
      sArr[idx] = bp.originX + (Math.random() - 0.5) * 0.85;
      sArr[idx + 1] = bp.originY + 0.12;
      sArr[idx + 2] = bp.originZ + (Math.random() - 0.5) * 0.3;
    }
  }
  bp.smokeGeo.attributes.position.needsUpdate = true;
}

// =========================================================================
// 7. Interactive 2-Phase Mixing Minigame Logic & Canvas 2D Glass Renderer
// =========================================================================
function getCurrentDrink() {
  return DRINK_BY_ID[mixState.drinkId] || SIGNATURE_DRINKS[0];
}

function resetMixDrink(drinkId = mixState.drinkId) {
  const drink = DRINK_BY_ID[drinkId] || SIGNATURE_DRINKS[0];
  mixState.drinkId = drink.id;
  mixState.phase = 'pour';
  mixState.pours = [0, 0, 0];
  mixState.pouringIdx = -1;
  mixState.pourStreamAlpha = 0;
  mixState.shakePos = 0.12;
  mixState.shakeDir = 1;
  mixState.shakeSpeed = 0.92 + (SIGNATURE_DRINKS.indexOf(drink) % 3) * 0.14;
  mixState.sweetCenter = 0.44 + Math.random() * 0.12;
  mixState.sweetHalf = 0.115;
  mixState.shakeWobble = 0;
  mixState.result = null;
  mixState.bubbles = Array.from({length: 18}, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.4 + Math.random() * 2.4,
    vy: 0.18 + Math.random() * 0.28
  }));
}

function totalPourPct() {
  return mixState.pours[0] + mixState.pours[1] + mixState.pours[2];
}

function addPourDelta(idx, delta) {
  if (mixState.phase !== 'pour') return;
  if (idx < 0 || idx > 2) return;
  const total = totalPourPct();
  const room = Math.max(0, 100 - total);
  if (room <= 0.01) return;
  const inc = Math.min(room, delta);
  mixState.pours[idx] = +(mixState.pours[idx] + inc).toFixed(2);
  mixState.pourStreamAlpha = 1;
  updateMixDomReadout();
  if (totalPourPct() >= 99.6) {
    mixState.pouringIdx = -1;
    enterShakePhase();
  }
}

function enterShakePhase() {
  if (mixState.phase !== 'pour') return;
  if (totalPourPct() < 40) {
    deps.toast?.('请先倒入至少 40% 的基酒或风味配料再摇杯', 2000);
    return;
  }
  mixState.pouringIdx = -1;
  mixState.phase = 'shake';
  mixState.shakePos = 0.08;
  mixState.shakeDir = 1;
  playIceShakeSfx();
  renderHub();
}

function completeShakeLock() {
  if (mixState.phase !== 'shake') return;
  const drink = getCurrentDrink();

  // 1. Pour accuracy (0..100)
  let totalDev = 0;
  for (let i = 0; i < 3; i++) {
    totalDev += Math.abs(mixState.pours[i] - drink.ingredients[i].target);
  }
  const fillPenalty = Math.abs(100 - totalPourPct()) * 0.5;
  const pourAcc = clamp(Math.round(100 - totalDev * 1.15 - fillPenalty), 15, 100);

  // 2. Shake timing accuracy (0..100)
  const dist = Math.abs(mixState.shakePos - mixState.sweetCenter);
  let shakeAcc;
  if (dist <= mixState.sweetHalf * 0.45) {
    shakeAcc = 100;
  } else if (dist <= mixState.sweetHalf) {
    const u = (dist - mixState.sweetHalf * 0.45) / (mixState.sweetHalf * 0.55);
    shakeAcc = Math.round(100 - u * 16);
  } else {
    shakeAcc = clamp(Math.round(82 - (dist - mixState.sweetHalf) * 165), 18, 82);
  }

  const finalScore = Math.round(pourAcc * 0.56 + shakeAcc * 0.44);
  let grade = 'B';
  let gradeTitle = '微甜 B';
  let mult = 0.65;
  if (finalScore >= 86) {
    grade = 'S';
    gradeTitle = '完美特调 S';
    mult = 1.25;
  } else if (finalScore >= 66) {
    grade = 'A';
    gradeTitle = '醇香 A';
    mult = 0.94;
  }

  const prevRec = nlSave.unlockedDrinks[drink.id];
  const isFirstUnlock = !prevRec;
  const rawCoins = Math.round(drink.baseCoins * mult) + (isFirstUnlock ? 16 : 0);
  const coinsAwarded = clamp(rawCoins, 45, 140);
  const xpAwarded = grade === 'S' ? 24 : grade === 'A' ? 16 : 10;

  const reward = grantCoins(coinsAwarded, xpAwarded);

  const now = Date.now();
  const gradeRank = {S: 3, A: 2, B: 1};
  const bestGrade = prevRec && gradeRank[prevRec.bestGrade] > gradeRank[grade] ? prevRec.bestGrade : grade;
  nlSave.unlockedDrinks[drink.id] = {
    count: (prevRec?.count || 0) + 1,
    bestGrade,
    bestScore: Math.max(prevRec?.bestScore || 0, finalScore),
    firstAt: prevRec?.firstAt || now,
    lastAt: now
  };
  nlSave.totalMixed += 1;
  if (grade === 'S') nlSave.perfectCount += 1;
  nlSave.totalEarnedCoins += coinsAwarded;

  // Grant 10-minute 「微醺灵感」 buff
  const rareBonus = grade === 'S' ? 0.16 : grade === 'A' ? 0.11 : 0.07;
  const luckBonus = grade === 'S' ? 0.15 : grade === 'A' ? 0.10 : 0.06;
  nlSave.activeBuff = {
    id: 'tipsy_inspiration',
    label: '微醺灵感',
    drinkId: drink.id,
    drinkName: drink.name,
    grade,
    gradeTitle,
    summary: `夜色灵感加成 · 垂钓稀有 +${Math.round(rareBonus * 100)}% / 全城好运 +${Math.round(luckBonus * 100)}%`,
    startedAt: now,
    expiresAt: now + BUFF_DURATION_MS,
    meta: {
      moodBonus: 0.15,
      fishingRareBonus: rareBonus,
      luckBonus
    }
  };
  persistSave();

  mixState.phase = 'result';
  mixState.shakeWobble = 1;
  mixState.result = {
    drinkId: drink.id,
    drinkName: drink.name,
    pourAcc,
    shakeAcc,
    finalScore,
    grade,
    gradeTitle,
    coinsAwarded,
    totalCoins: reward.totalCoins ?? readPlayerCoins(),
    isFirstUnlock,
    unlockedCount: Object.keys(nlSave.unlockedDrinks).length
  };

  playGradeChord(grade);
  deps.toast?.(
    `${gradeTitle}「${drink.name}」！获得 +${coinsAwarded} 渔币 · 激活 10 分钟【微醺灵感】增益`,
    3200
  );
  renderHub();
}

function drawCocktailGlass(canvas, dt) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(2, (typeof window !== 'undefined' ? window.devicePixelRatio : 1) || 1);
  const cssW = 264, cssH = 286;
  if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
  }
  ctx.save();
  ctx.scale(dpr, dpr);

  // Pure parchment light backdrop (Apple DESIGN.md, zero dark panels, zero gradients)
  ctx.fillStyle = '#f5f5f7';
  ctx.fillRect(0, 0, cssW, cssH);

  const drink = getCurrentDrink();
  const cx = cssW * 0.5;
  const wobbleX = mixState.phase === 'shake'
    ? Math.sin(animClock * 24) * 5.5
    : (mixState.shakeWobble > 0 ? Math.sin(animClock * 18) * 3 * mixState.shakeWobble : 0);
  if (mixState.shakeWobble > 0) mixState.shakeWobble = Math.max(0, mixState.shakeWobble - dt * 1.8);

  ctx.save();
  ctx.translate(cx + wobbleX, 0);

  // Glass geometry by drink type
  const gType = drink.glass;
  let topY = 58, botY = 236, topHalfW = 54, botHalfW = 44, stemH = 0;
  if (gType === 'rocks') {
    topY = 92; botY = 236; topHalfW = 60; botHalfW = 52;
  } else if (gType === 'coupe') {
    topY = 66; botY = 178; topHalfW = 68; botHalfW = 30; stemH = 62;
  } else if (gType === 'martini') {
    topY = 66; botY = 172; topHalfW = 72; botHalfW = 8; stemH = 68;
  }
  const innerH = botY - topY;
  const wallXAt = y => {
    const u = clamp((y - topY) / innerH, 0, 1);
    return topHalfW + (botHalfW - topHalfW) * u;
  };

  // Clip path for glass interior
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-topHalfW + 3, topY);
  ctx.lineTo(topHalfW - 3, topY);
  ctx.lineTo(botHalfW - 3, botY - 2);
  ctx.lineTo(-botHalfW + 3, botY - 2);
  ctx.closePath();
  ctx.clip();

  // Draw poured layers from bottom up (order 0 -> 1 -> 2)
  let accPct = 0;
  const totalPct = totalPourPct();
  for (let i = 0; i < 3; i++) {
    const pct = mixState.pours[i];
    if (pct <= 0.1) continue;
    const yBottom = botY - (accPct / 100) * (innerH - 12);
    const yTop = botY - ((accPct + pct) / 100) * (innerH - 12);
    ctx.fillStyle = drink.ingredients[i].color;
    ctx.beginPath();
    ctx.moveTo(-80, yBottom + 1);
    ctx.lineTo(80, yBottom + 1);
    ctx.lineTo(80, yTop);
    // Subtle liquid meniscus wave
    for (let x = 76; x >= -76; x -= 12) {
      const wave = Math.sin(x * 0.08 + animClock * 4.5 + i) * (mixState.pouringIdx === i ? 2.4 : 1.0);
      ctx.lineTo(x, yTop + wave);
    }
    ctx.closePath();
    ctx.fill();
    accPct += pct;
  }

  // Subtle translucent ice cubes inside glass when liquid > 12%
  if (totalPct > 12) {
    const surfaceY = botY - (totalPct / 100) * (innerH - 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1;
    const cubes = gType === 'martini' ? [[0, surfaceY + 14]] : [[-18, surfaceY + 18], [16, surfaceY + 26], [-2, surfaceY + 46]];
    cubes.forEach(([ix, iy], k) => {
      if (iy + 12 > botY - 4) return;
      ctx.save();
      ctx.translate(ix, iy + Math.sin(animClock * 2.2 + k) * 2);
      ctx.rotate(k * 0.32 - 0.18);
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
    });

    // Effervescent micro-bubbles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (const b of mixState.bubbles) {
      b.y -= b.vy * dt;
      if (b.y < 0) { b.y = 1; b.x = Math.random(); }
      const by = surfaceY + b.y * (botY - surfaceY - 4);
      const halfW = Math.max(4, wallXAt(by) - 8);
      const bx = (b.x * 2 - 1) * halfW;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, TAU);
      ctx.fill();
    }
  }

  // Shaken foam collar in shake/result phase
  if ((mixState.phase === 'shake' || mixState.phase === 'result') && totalPct > 20) {
    const foamY = botY - (totalPct / 100) * (innerH - 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillRect(-80, foamY - 6, 160, 8);
  }

  // Active pour stream
  if (mixState.pouringIdx >= 0 && mixState.pourStreamAlpha > 0.05) {
    const ing = drink.ingredients[mixState.pouringIdx];
    const surfaceY = botY - (totalPct / 100) * (innerH - 12);
    ctx.fillStyle = ing.color;
    ctx.fillRect(-3.5, 16, 7, Math.max(8, surfaceY - 14));
  }
  ctx.restore();

  // Glass outline & crystal rim
  ctx.strokeStyle = '#1d1d1f';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-topHalfW, topY);
  ctx.lineTo(-botHalfW, botY);
  ctx.lineTo(botHalfW, botY);
  ctx.lineTo(topHalfW, topY);
  ctx.stroke();

  // Top ellipse rim
  ctx.beginPath();
  ctx.ellipse(0, topY, topHalfW, 5.5, 0, 0, TAU);
  ctx.strokeStyle = '#6e6e73';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Stem & base for coupe/martini or thick base for highball/rocks
  if (stemH > 0) {
    ctx.strokeStyle = '#1d1d1f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, botY);
    ctx.lineTo(0, botY + stemH);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-36, botY + stemH);
    ctx.lineTo(36, botY + stemH);
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#e5e5ea';
    ctx.fillRect(-botHalfW + 1, botY, (botHalfW - 1) * 2, 10);
    ctx.strokeStyle = '#1d1d1f';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-botHalfW, botY, botHalfW * 2, 10);
  }

  // Target Recipe Ratio Guide Markers on right side of glass
  let cumTarget = 0;
  ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    cumTarget += drink.ingredients[i].target;
    const ty = botY - (cumTarget / 100) * (innerH - 12);
    const wx = wallXAt(ty);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = 'rgba(29, 29, 31, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-wx + 6, ty);
    ctx.lineTo(wx + 8, ty);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = drink.ingredients[i].color;
    ctx.beginPath();
    ctx.arc(wx + 13, ty, 3.2, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#6e6e73';
    ctx.fillText(`${drink.ingredients[i].target}%`, wx + 20, ty);
  }

  ctx.restore();

  // Caption under glass
  ctx.fillStyle = '#1d1d1f';
  ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(drink.name, cssW * 0.5, cssH - 22);
  ctx.fillStyle = '#6e6e73';
  ctx.font = '400 11px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillText(`已注入 ${Math.round(totalPourPct())}% · ${drink.garnish}`, cssW * 0.5, cssH - 7);

  ctx.restore();
}

function updateMixDomReadout() {
  if (!modalOverlayEl || !hubOpen || hubTab !== 'mix') return;
  const drink = getCurrentDrink();
  for (let i = 0; i < 3; i++) {
    const valEl = modalOverlayEl.querySelector(`[data-pour-val="${i}"]`);
    if (valEl) {
      const cur = Math.round(mixState.pours[i]);
      const tgt = drink.ingredients[i].target;
      valEl.textContent = `${cur}% / 目标 ${tgt}%`;
    }
    const barEl = modalOverlayEl.querySelector(`[data-pour-bar="${i}"]`);
    if (barEl) {
      barEl.style.width = `${clamp(mixState.pours[i], 0, 100)}%`;
    }
  }
  const totalEl = modalOverlayEl.querySelector('[data-pour-total]');
  if (totalEl) totalEl.textContent = `${Math.round(totalPourPct())}%`;
  const nextBtn = modalOverlayEl.querySelector('[data-act="to-shake"]');
  if (nextBtn) {
    nextBtn.disabled = totalPourPct() < 40;
  }
}

function startMixRaf() {
  if (mixState.rafId) return;
  mixState.lastTs = performance.now();
  const loop = ts => {
    if (!hubOpen || hubTab !== 'mix') {
      mixState.rafId = 0;
      return;
    }
    const dt = clamp((ts - mixState.lastTs) / 1000, 0.004, 0.05);
    mixState.lastTs = ts;
    animClock += dt;

    if (mixState.phase === 'pour' && mixState.pouringIdx >= 0) {
      addPourDelta(mixState.pouringIdx, 34 * dt);
      if (Math.random() < dt * 9) playPourBlip(totalPourPct());
    } else {
      mixState.pourStreamAlpha = Math.max(0, mixState.pourStreamAlpha - dt * 4);
    }

    if (mixState.phase === 'shake') {
      mixState.shakePos += mixState.shakeDir * mixState.shakeSpeed * dt;
      if (mixState.shakePos >= 0.96) {
        mixState.shakePos = 0.96;
        mixState.shakeDir = -1;
      } else if (mixState.shakePos <= 0.04) {
        mixState.shakePos = 0.04;
        mixState.shakeDir = 1;
      }
      const needle = modalOverlayEl?.querySelector('.dfnl-needle');
      if (needle) {
        needle.style.left = `${(mixState.shakePos * 100).toFixed(2)}%`;
      }
    }

    if (mixState.canvasEl) {
      drawCocktailGlass(mixState.canvasEl, dt);
    }

    mixState.rafId = requestAnimationFrame(loop);
  };
  mixState.rafId = requestAnimationFrame(loop);
}

function stopMixRaf() {
  if (mixState.rafId) {
    cancelAnimationFrame(mixState.rafId);
    mixState.rafId = 0;
  }
  mixState.pouringIdx = -1;
}

// =========================================================================
// 8. Lounge Actions: BBQ Ordering, Song Requests, Adult Patron Chat
// =========================================================================
function orderBbqSkewer(skewerId) {
  const item = BBQ_BY_ID[skewerId];
  if (!item) return {ok: false};
  const coins = readPlayerCoins();
  if (coins < item.price) {
    deps.toast?.(`渔币不足，先调一杯特调或去二卯酉河钓鱼吧（需要 ${item.price} 渔币，当前 ${coins}）`, 2800);
    return {ok: false, reason: 'insufficient_coins'};
  }
  const spend = spendCoins(item.price, 'nightlife_bbq:' + item.id);
  if (!spend.ok) {
    deps.toast?.(`渔币不足（需要 ${item.price} 渔币，当前 ${spend.remaining}）`, 2600);
    return {ok: false, reason: 'insufficient_coins'};
  }

  nlSave.bbqOrdered[item.id] = (nlSave.bbqOrdered[item.id] || 0) + 1;
  nlSave.totalBbqCount += 1;

  // Extend active tipsy inspiration buff if active, or grant a cozy night-market glow
  const now = Date.now();
  const buff = getActiveBuff();
  if (buff) {
    buff.expiresAt = Math.min(now + 20 * 60 * 1000, buff.expiresAt + item.buffExtendMin * 60 * 1000);
    nlSave.activeBuff = buff;
  }
  persistSave();

  grillSizzleBoost = 1.0;
  playGrillSizzleSfx();
  lastBbqOrderNote = `刚出炉「${item.name}」· 炭火滋啦喷香（剩余 ${spend.remaining} 渔币）`;
  deps.toast?.(
    buff
      ? `炭火现烤「${item.name}」上桌！消耗 ${item.price} 渔币 · 【微醺灵感】延长 +${item.buffExtendMin} 分钟`
      : `炭火现烤「${item.name}」上桌！消耗 ${item.price} 渔币 · 剩余 ${spend.remaining} 渔币`,
    3000
  );
  if (hubOpen) renderHub();
  return {ok: true, item, remaining: spend.remaining};
}

function selectLivehouseSong(songId) {
  const song = SONG_BY_ID[songId];
  if (!song) return;
  if (liveMusicPlaying && nlSave.currentSongId === song.id) {
    stopLiveLoungeLoop();
    deps.toast?.(`已暂停驻唱伴奏《${song.title}》`, 1800);
  } else {
    startLiveLoungeLoop(song.id);
    deps.toast?.(`点歌成功：《${song.title}》(${song.bpm} BPM) · 露天舞台光环已同步节拍`, 2600);
  }
  if (hubOpen) renderHub();
}

function chatWithPatron(patronId) {
  const patron = LOUNGE_PATRONS.find(p => p.id === patronId);
  if (!patron) return;
  activePatronId = patron.id;
  const curIdx = nlSave.patronLineIdx[patron.id] ?? -1;
  const nextIdx = (curIdx + 1) % patron.lines.length;
  nlSave.patronLineIdx[patron.id] = nextIdx;
  nlSave.chattedPatrons[patron.id] = (nlSave.chattedPatrons[patron.id] || 0) + 1;
  persistSave();
  playGlassClink();
  if (hubOpen) renderHub();
}

// =========================================================================
// 9. Strict Apple DESIGN.md Light UI Modal & Proximity Pill (Zero Emojis)
// =========================================================================
const SVG_GLASS = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14l-7 8-7-8Z"/><path d="M12 12v8"/><path d="M8 20h8"/></svg>`;
const SVG_MUSIC = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
const SVG_FLAME = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.5 3 5 5.6 5 9a5 5 0 1 1-10 0c0-2 .8-3.6 2-5 .3 1.4 1.2 2.2 2 2.2C11.8 9.2 12 6 12 3Z"/></svg>`;
const SVG_MOON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>`;
const SVG_CHAT = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1.1-4.8A8 8 0 1 1 21 12Z"/></svg>`;
const SVG_PIN = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>`;
const SVG_CHECK = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`;
const SVG_CLOSE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`;

function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'df-nightlife-styles';
  style.textContent = `
    .dfnl-backdrop {
      position: fixed;
      inset: 0;
      z-index: 66;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(245, 245, 247, 0.58);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .dfnl-backdrop *, .dfnl-pill * { box-sizing: border-box; }
    .dfnl-modal {
      width: min(960px, 100%);
      max-height: min(88vh, 810px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden;
    }
    .dfnl-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 18px 24px 14px;
      background: rgba(255, 255, 255, 0.88);
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }
    .dfnl-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6e6e73;
      margin-bottom: 2px;
    }
    .dfnl-title {
      margin: 0;
      font-size: 21px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      line-height: 1.25;
    }
    .dfnl-head-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .dfnl-chip {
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
    .dfnl-chip span { color: #6e6e73; font-weight: 400; }
    .dfnl-close {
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
      transition: background 0.15s ease;
    }
    .dfnl-close:hover { background: #e8e8ed; }
    .dfnl-tabs-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 11px 24px;
      background: #f5f5f7;
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }
    .dfnl-seg {
      display: inline-flex;
      padding: 3px;
      border-radius: 12px;
      background: #e8e8ed;
      gap: 3px;
    }
    .dfnl-tab {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      background: transparent;
      color: #6e6e73;
      padding: 7px 14px;
      border-radius: 9px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .dfnl-tab.active {
      background: #ffffff;
      color: #1d1d1f;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }
    .dfnl-buff-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 12px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      font-size: 12px;
      color: #1d1d1f;
    }
    .dfnl-buff-tag strong { color: #0066cc; font-weight: 600; }
    .dfnl-body {
      flex: 1;
      overflow-y: auto;
      padding: 18px 24px 22px;
      background: #ffffff;
    }
    .dfnl-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      color: #1d1d1f;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
      white-space: nowrap;
      font-family: inherit;
    }
    .dfnl-btn:hover:not(:disabled) { background: #e8e8ed; }
    .dfnl-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .dfnl-btn.primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
    }
    .dfnl-btn.primary:hover:not(:disabled) {
      background: #0055b3;
      border-color: #0055b3;
    }
    .dfnl-btn.subtle {
      background: #ffffff;
      border-color: #e0e0e0;
      color: #1d1d1f;
    }
    .dfnl-btn.subtle:hover:not(:disabled) { background: #f5f5f7; }

    /* Mixologist Layout */
    .dfnl-mix-layout {
      display: grid;
      grid-template-columns: 274px minmax(0, 1fr);
      gap: 18px;
      align-items: start;
    }
    .dfnl-stage-card {
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 12px 10px 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .dfnl-glass-canvas {
      width: 252px;
      height: 274px;
      display: block;
      border-radius: 12px;
      background: #f5f5f7;
    }
    .dfnl-drink-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
      margin-bottom: 14px;
    }
    .dfnl-drink-pill {
      text-align: left;
      padding: 9px 11px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
      font-family: inherit;
    }
    .dfnl-drink-pill:hover { background: #ededf0; }
    .dfnl-drink-pill.selected {
      background: #ffffff;
      border-color: #0066cc;
      box-shadow: 0 0 0 1px #0066cc;
    }
    .dfnl-drink-pill-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 2px;
    }
    .dfnl-drink-name {
      font-size: 13px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfnl-grade-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 1px 7px;
      border-radius: 999px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      color: #0066cc;
    }
    .dfnl-drink-sub {
      font-size: 11.5px;
      color: #6e6e73;
      line-height: 1.35;
    }
    .dfnl-work-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .dfnl-story {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: #6e6e73;
    }
    .dfnl-pour-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfnl-pour-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 13px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
    }
    .dfnl-pour-meta {
      display: flex;
      flex-direction: column;
      gap: 5px;
      min-width: 0;
    }
    .dfnl-pour-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
    }
    .dfnl-swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 999px;
      margin-right: 6px;
      border: 1px solid rgba(0, 0, 0, 0.14);
      vertical-align: middle;
    }
    .dfnl-meter-track {
      height: 6px;
      border-radius: 999px;
      background: #e5e5ea;
      overflow: hidden;
    }
    .dfnl-meter-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 0.06s linear;
    }
    .dfnl-pour-btn {
      padding: 8px 14px;
      border-radius: 10px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      font-family: inherit;
    }
    .dfnl-pour-btn:hover { background: #f0f6ff; border-color: #0066cc; color: #0066cc; }
    .dfnl-pour-btn:active { background: #0066cc; border-color: #0066cc; color: #ffffff; }

    /* Shake Gauge */
    .dfnl-shake-box {
      padding: 16px;
      border-radius: 14px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .dfnl-gauge-track {
      position: relative;
      height: 24px;
      border-radius: 999px;
      background: #e5e5ea;
      border: 1px solid #d2d2d7;
      overflow: hidden;
    }
    .dfnl-sweet-zone {
      position: absolute;
      top: 0;
      bottom: 0;
      background: #e9c46a;
      border-left: 1px solid #c9972c;
      border-right: 1px solid #c9972c;
    }
    .dfnl-sweet-core {
      position: absolute;
      top: 0;
      bottom: 0;
      background: #d49b2a;
    }
    .dfnl-needle {
      position: absolute;
      top: -2px;
      bottom: -2px;
      width: 6px;
      margin-left: -3px;
      border-radius: 999px;
      background: #0066cc;
      box-shadow: 0 0 0 2px #ffffff;
    }
    .dfnl-result-box {
      padding: 16px;
      border-radius: 14px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfnl-result-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }
    .dfnl-result-grade {
      font-size: 20px;
      font-weight: 700;
      color: #0066cc;
      letter-spacing: -0.02em;
    }
    .dfnl-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    .dfnl-metric {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 11px;
      padding: 9px 10px;
    }
    .dfnl-metric-k { font-size: 11px; color: #6e6e73; }
    .dfnl-metric-v { font-size: 15px; font-weight: 600; color: #1d1d1f; margin-top: 2px; }

    /* Lounge Tab Layout */
    .dfnl-atmos-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 14px 16px;
      border-radius: 16px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      margin-bottom: 16px;
    }
    .dfnl-atmos-info h3 {
      margin: 0 0 3px;
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfnl-atmos-info p {
      margin: 0;
      font-size: 12.5px;
      color: #6e6e73;
    }
    .dfnl-btn-row {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .dfnl-lounge-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 16px;
      margin-bottom: 16px;
    }
    .dfnl-section-card {
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 18px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .dfnl-sec-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .dfnl-sec-title {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      margin: 0;
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfnl-sec-sub { font-size: 12px; color: #6e6e73; }
    .dfnl-list-stack {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .dfnl-row-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
    }
    .dfnl-row-card.active {
      background: #ffffff;
      border-color: #0066cc;
    }
    .dfnl-row-title {
      font-size: 13.5px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfnl-row-desc {
      font-size: 12px;
      color: #6e6e73;
      margin-top: 2px;
      line-height: 1.4;
    }
    .dfnl-patron-tabs {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
    }
    .dfnl-patron-btn {
      text-align: left;
      padding: 9px 11px;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      background: #f5f5f7;
      cursor: pointer;
      font-family: inherit;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .dfnl-patron-btn:hover { background: #ededf0; }
    .dfnl-patron-btn.active {
      background: #ffffff;
      border-color: #0066cc;
      box-shadow: 0 0 0 1px #0066cc;
    }
    .dfnl-patron-dialogue {
      padding: 14px 16px;
      border-radius: 14px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfnl-quote {
      margin: 0;
      font-size: 14px;
      line-height: 1.65;
      color: #1d1d1f;
    }

    /* Floating Proximity Pill (Apple Frosted Light) */
    .dfnl-pill {
      position: fixed;
      left: 50%;
      bottom: 84px;
      transform: translateX(-50%);
      z-index: 42;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px 8px 16px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.90);
      backdrop-filter: saturate(180%) blur(18px);
      -webkit-backdrop-filter: saturate(180%) blur(18px);
      border: 1px solid #e0e0e0;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
      color: #1d1d1f;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", sans-serif;
      font-size: 13px;
    }
    .dfnl-kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 22px;
      height: 22px;
      padding: 0 6px;
      border-radius: 6px;
      background: #f5f5f7;
      border: 1px solid #d2d2d7;
      font-size: 11.5px;
      font-weight: 600;
      color: #1d1d1f;
    }
    @media (max-width: 780px) {
      .dfnl-backdrop { padding: 10px; }
      .dfnl-head { padding: 14px 16px; }
      .dfnl-tabs-bar { padding: 10px 16px; }
      .dfnl-body { padding: 14px 16px 18px; }
      .dfnl-mix-layout { grid-template-columns: 1fr; }
      .dfnl-drink-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .dfnl-lounge-grid { grid-template-columns: 1fr; }
      .dfnl-patron-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
  `;
  document.head.appendChild(style);
}

function renderMixTab() {
  const drink = getCurrentDrink();
  const unlockedCount = Object.keys(nlSave.unlockedDrinks).length;

  const stripHtml = SIGNATURE_DRINKS.map(d => {
    const rec = nlSave.unlockedDrinks[d.id];
    const selected = d.id === drink.id;
    const badge = rec ? `<span class="dfnl-grade-badge">${esc(rec.bestGrade)}</span>` : '';
    return `
      <button type="button" class="dfnl-drink-pill${selected ? ' selected' : ''}" data-act="pick-drink" data-id="${esc(d.id)}">
        <div class="dfnl-drink-pill-top">
          <span class="dfnl-drink-name">${esc(d.name)}</span>
          ${badge}
        </div>
        <div class="dfnl-drink-sub">${esc(d.subtitle)}</div>
      </button>
    `;
  }).join('');

  let phaseHtml = '';
  if (mixState.phase === 'pour') {
    const rowsHtml = drink.ingredients.map((ing, idx) => {
      const cur = Math.round(mixState.pours[idx]);
      return `
        <div class="dfnl-pour-row">
          <div class="dfnl-pour-meta">
            <div class="dfnl-pour-head">
              <strong><span class="dfnl-swatch" style="background:${esc(ing.color)}"></span>${esc(ing.name)}</strong>
              <span style="color:#6e6e73;font-size:12px" data-pour-val="${idx}">${cur}% / 目标 ${ing.target}%</span>
            </div>
            <div class="dfnl-meter-track">
              <div class="dfnl-meter-fill" data-pour-bar="${idx}" style="width:${clamp(cur, 0, 100)}%;background:${esc(ing.color)}"></div>
            </div>
          </div>
          <button type="button" class="dfnl-pour-btn" data-pour-idx="${idx}">按住倒料</button>
        </div>
      `;
    }).join('');

    phaseHtml = `
      <div class="dfnl-sec-head">
        <h3 class="dfnl-sec-title">第一阶段 · 精准倒料配比</h3>
        <span class="dfnl-sec-sub">当前总量 <strong data-pour-total>${Math.round(totalPourPct())}%</strong> / 100%</span>
      </div>
      <div class="dfnl-pour-list">${rowsHtml}</div>
      <div class="dfnl-btn-row" style="justify-content:space-between;margin-top:4px">
        <button type="button" class="dfnl-btn subtle" data-act="reset-mix">清空重倒</button>
        <button type="button" class="dfnl-btn primary" data-act="to-shake" ${totalPourPct() < 40 ? 'disabled' : ''}>进入摇杯定味</button>
      </div>
    `;
  } else if (mixState.phase === 'shake') {
    const zoneLeft = ((mixState.sweetCenter - mixState.sweetHalf) * 100).toFixed(1);
    const zoneWidth = (mixState.sweetHalf * 200).toFixed(1);
    const coreLeft = ((mixState.sweetCenter - mixState.sweetHalf * 0.45) * 100).toFixed(1);
    const coreWidth = (mixState.sweetHalf * 90).toFixed(1);
    phaseHtml = `
      <div class="dfnl-shake-box">
        <div class="dfnl-sec-head">
          <h3 class="dfnl-sec-title">第二阶段 · 节奏摇杯定味</h3>
          <span class="dfnl-sec-sub">按空格键 Space 或点击下方按钮</span>
        </div>
        <p class="dfnl-story">观察蓝色指针滑入金色最佳风味区间的一瞬间果断收杯，决定这杯「${esc(drink.name)}」的香气融合度。</p>
        <div class="dfnl-gauge-track" aria-label="摇杯精准刻度槽">
          <div class="dfnl-sweet-zone" style="left:${zoneLeft}%;width:${zoneWidth}%"></div>
          <div class="dfnl-sweet-core" style="left:${coreLeft}%;width:${coreWidth}%"></div>
          <div class="dfnl-needle" style="left:${(mixState.shakePos * 100).toFixed(2)}%"></div>
        </div>
        <div class="dfnl-btn-row" style="justify-content:space-between">
          <button type="button" class="dfnl-btn subtle" data-act="reset-mix">重新调配</button>
          <button type="button" class="dfnl-btn primary" data-act="lock-shake">摇匀调酒 (Space)</button>
        </div>
      </div>
    `;
  } else if (mixState.result) {
    const r = mixState.result;
    phaseHtml = `
      <div class="dfnl-result-box">
        <div class="dfnl-result-head">
          <div>
            <div class="dfnl-kicker">出品评级 · ${r.isFirstUnlock ? '首次收录酒单' : '招牌再创'}</div>
            <div class="dfnl-result-grade">${esc(r.gradeTitle)} · ${esc(r.drinkName)}</div>
          </div>
          <span class="dfnl-chip">+${r.coinsAwarded} 渔币</span>
        </div>
        <div class="dfnl-metrics">
          <div class="dfnl-metric">
            <div class="dfnl-metric-k">配比精准度</div>
            <div class="dfnl-metric-v">${r.pourAcc}%</div>
          </div>
          <div class="dfnl-metric">
            <div class="dfnl-metric-k">摇杯火候</div>
            <div class="dfnl-metric-v">${r.shakeAcc}%</div>
          </div>
          <div class="dfnl-metric">
            <div class="dfnl-metric-k">酒单收录进度</div>
            <div class="dfnl-metric-v">${r.unlockedCount} / ${SIGNATURE_DRINKS.length}</div>
          </div>
        </div>
        <p class="dfnl-story">已激活 10 分钟【微醺灵感】增益，当前渔币余额 ${r.totalCoins}。再去二卯酉河或大华路散步吧。</p>
        <div class="dfnl-btn-row" style="justify-content:space-between">
          <button type="button" class="dfnl-btn subtle" data-act="switch-tab" data-tab="lounge">去听驻唱与撸串</button>
          <button type="button" class="dfnl-btn primary" data-act="reset-mix">再调一杯</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="dfnl-drink-strip">${stripHtml}</div>
    <div class="dfnl-mix-layout">
      <div class="dfnl-stage-card">
        <canvas class="dfnl-glass-canvas" width="252" height="274" aria-label="特调分层酒杯预览"></canvas>
        <div class="dfnl-chip" style="width:100%;justify-content:center">
          <span>大丰夜色酒单</span> ${unlockedCount} / ${SIGNATURE_DRINKS.length} 款已解锁
        </div>
      </div>
      <div class="dfnl-work-card">
        <div class="dfnl-sec-head">
          <div>
            <div class="dfnl-kicker">${esc(drink.style)} · ${esc(drink.abv)}</div>
            <h3 class="dfnl-sec-title" style="font-size:17px">${esc(drink.name)}</h3>
          </div>
          <span class="dfnl-chip">基础赏金 ${drink.baseCoins} 渔币</span>
        </div>
        <p class="dfnl-story">${esc(drink.story)}</p>
        ${phaseHtml}
      </div>
    </div>
  `;
}

function renderLoungeTab() {
  const simObj = getSimObj();
  const isNightNow = isNightOrDusk(simObj);
  const canJump = typeof deps.teleportTo === 'function' || typeof deps.requestJump === 'function';
  const curSong = SONG_BY_ID[nlSave.currentSongId] || LIVEHOUSE_SONGS[0];
  const coins = readPlayerCoins();

  const venueBtnsHtml = canJump
    ? NIGHTLIFE_VENUES.map(v =>
      `<button type="button" class="dfnl-btn subtle" data-act="jump-venue" data-id="${esc(v.id)}">${SVG_PIN}<span>${esc(v.shortName)}</span></button>`
    ).join('')
    : '';

  const songsHtml = LIVEHOUSE_SONGS.map(s => {
    const active = s.id === curSong.id;
    const playingThis = active && liveMusicPlaying;
    return `
      <div class="dfnl-row-card${active ? ' active' : ''}">
        <div style="min-width:0">
          <div class="dfnl-row-title">${esc(s.title)}</div>
          <div class="dfnl-row-desc">${esc(s.artist)} · ${s.bpm} BPM · ${esc(s.mood)}</div>
        </div>
        <button type="button" class="dfnl-btn${playingThis ? ' primary' : ' subtle'}" data-act="play-song" data-id="${esc(s.id)}">
          ${playingThis ? '暂停伴奏' : active ? '重播点歌' : '点歌演奏'}
        </button>
      </div>
    `;
  }).join('');

  const bbqHtml = BBQ_MENU.map(b => {
    const cnt = nlSave.bbqOrdered[b.id] || 0;
    const canAfford = coins >= b.price;
    return `
      <div class="dfnl-row-card">
        <div style="min-width:0">
          <div class="dfnl-row-title">${esc(b.name)}${cnt > 0 ? ` <span style="color:#6e6e73;font-weight:400;font-size:12px">已撸 ×${cnt}</span>` : ''}</div>
          <div class="dfnl-row-desc">${esc(b.tag)} · ${esc(b.desc)}</div>
        </div>
        <button type="button" class="dfnl-btn${canAfford ? ' primary' : ' subtle'}" data-act="order-bbq" data-id="${esc(b.id)}">
          点单 ${b.price}渔币
        </button>
      </div>
    `;
  }).join('');

  const patron = LOUNGE_PATRONS.find(p => p.id === activePatronId) || LOUNGE_PATRONS[0];
  const lineIdx = nlSave.patronLineIdx[patron.id] ?? 0;
  const lineText = patron.lines[lineIdx % patron.lines.length];

  const patronTabsHtml = LOUNGE_PATRONS.map(p => {
    const active = p.id === patron.id;
    const met = (nlSave.chattedPatrons[p.id] || 0) > 0;
    return `
      <button type="button" class="dfnl-patron-btn${active ? ' active' : ''}" data-act="pick-patron" data-id="${esc(p.id)}">
        <div class="dfnl-drink-name">${esc(p.name)}${met ? ` <span style="color:#0066cc;font-size:11px">熟客</span>` : ''}</div>
        <div class="dfnl-drink-sub">${esc(p.role)}</div>
      </button>
    `;
  }).join('');

  return `
    <div class="dfnl-atmos-bar">
      <div class="dfnl-atmos-info">
        <h3>大丰夜色实景 · ${esc(formatClockText(simObj))}</h3>
        <p>${isNightNow ? '大华路清吧灯串、炭火烤炉与二卯酉河 Livehouse 舞台光环正处于夜间开放状态。' : '当前为日间清雅露台，一键切换 20:30 即可点亮全城清吧暖光灯串、炭火烤炉与驻唱舞台。'}</p>
      </div>
      <div class="dfnl-btn-row">
        ${!isNightNow ? `<button type="button" class="dfnl-btn primary" data-act="set-night">${SVG_MOON}<span>切换大丰浪漫夜色 (20:30)</span></button>` : `<span class="dfnl-chip">${SVG_CHECK} 浪漫夜色已开启</span>`}
        ${venueBtnsHtml}
      </div>
    </div>

    <div class="dfnl-lounge-grid">
      <section class="dfnl-section-card">
        <div class="dfnl-sec-head">
          <h3 class="dfnl-sec-title">${SVG_MUSIC}<span>Livehouse 驻唱点歌台</span></h3>
          <span class="dfnl-sec-sub">${curSong.bpm} BPM 光环同步</span>
        </div>
        <div class="dfnl-list-stack">${songsHtml}</div>
      </section>

      <section class="dfnl-section-card">
        <div class="dfnl-sec-head">
          <h3 class="dfnl-sec-title">${SVG_FLAME}<span>露天炭火烧烤点单</span></h3>
          <span class="dfnl-sec-sub">累计已点 ${nlSave.totalBbqCount} 份</span>
        </div>
        ${lastBbqOrderNote ? `<div class="dfnl-chip" style="border-color:#0066cc;background:#ffffff">${esc(lastBbqOrderNote)}</div>` : ''}
        <div class="dfnl-list-stack">${bbqHtml}</div>
      </section>
    </div>

    <section class="dfnl-section-card">
      <div class="dfnl-sec-head">
        <h3 class="dfnl-sec-title">${SVG_CHAT}<span>成年市民夜聊 · 晚风酒桌故事</span></h3>
        <span class="dfnl-sec-sub">${esc(patron.seat)} · 常点「${esc(patron.favoriteDrink)}」</span>
      </div>
      <div class="dfnl-patron-tabs">${patronTabsHtml}</div>
      <div class="dfnl-patron-dialogue">
        <p class="dfnl-quote">${esc(lineText)}</p>
        <div class="dfnl-btn-row" style="justify-content:space-between">
          <span class="dfnl-sec-sub">${esc(patron.name)} · ${esc(patron.role)}（故事 ${(lineIdx % patron.lines.length) + 1} / ${patron.lines.length}）</span>
          <button type="button" class="dfnl-btn primary" data-act="chat-patron" data-id="${esc(patron.id)}">碰杯听下一段</button>
        </div>
      </div>
    </section>
  `;
}

function renderHub() {
  if (typeof document === 'undefined' || !hubOpen) return;
  injectStyles();

  if (!modalOverlayEl) {
    modalOverlayEl = document.createElement('div');
    modalOverlayEl.className = 'dfnl-backdrop';
    modalOverlayEl.addEventListener('click', e => {
      if (e.target === modalOverlayEl) closeNightlifeHub();
    });
    document.body.appendChild(modalOverlayEl);
  }

  const coins = readPlayerCoins();
  const buff = getActiveBuff();
  const buffHtml = buff
    ? `<div class="dfnl-buff-tag"><strong>${esc(buff.label)}</strong> · ${esc(buff.drinkName)} (${fmtMinSec(buff.expiresAt - Date.now())})</div>`
    : `<div class="dfnl-buff-tag">完成任意特调激活 10 分钟【微醺灵感】</div>`;

  modalOverlayEl.innerHTML = `
    <div class="dfnl-modal" role="dialog" aria-modal="true" aria-label="大丰夜未央">
      <header class="dfnl-head">
        <div>
          <div class="dfnl-kicker">DAFENG NIGHTLIFE · 大华路 / 二卯酉河 / 吾悦广场</div>
          <h2 class="dfnl-title">大丰夜未央 · 微醺清吧与露天夜市</h2>
        </div>
        <div class="dfnl-head-right">
          <div class="dfnl-chip"><span>渔币</span> ${coins}</div>
          <div class="dfnl-chip"><span>酒单</span> ${Object.keys(nlSave.unlockedDrinks).length} / ${SIGNATURE_DRINKS.length}</div>
          <button type="button" class="dfnl-close" data-act="close" aria-label="关闭">${SVG_CLOSE}</button>
        </div>
      </header>
      <div class="dfnl-tabs-bar">
        <div class="dfnl-seg" role="tablist">
          <button type="button" class="dfnl-tab${hubTab === 'mix' ? ' active' : ''}" data-act="switch-tab" data-tab="mix">${SVG_GLASS}<span>微醺特调 · 摇杯调酒</span></button>
          <button type="button" class="dfnl-tab${hubTab === 'lounge' ? ' active' : ''}" data-act="switch-tab" data-tab="lounge">${SVG_MUSIC}<span>驻唱点歌 · 烧烤与夜聊</span></button>
        </div>
        ${buffHtml}
      </div>
      <div class="dfnl-body">
        ${hubTab === 'mix' ? renderMixTab() : renderLoungeTab()}
      </div>
    </div>
  `;

  bindModalEvents();

  if (hubTab === 'mix') {
    mixState.canvasEl = modalOverlayEl.querySelector('.dfnl-glass-canvas');
    drawCocktailGlass(mixState.canvasEl, 0.016);
    startMixRaf();
  } else {
    stopMixRaf();
    mixState.canvasEl = null;
  }
}

function bindModalEvents() {
  if (!modalOverlayEl) return;

  modalOverlayEl.querySelectorAll('[data-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = btn.getAttribute('data-act');
      const id = btn.getAttribute('data-id');
      if (act === 'close') closeNightlifeHub();
      else if (act === 'switch-tab') {
        const t = btn.getAttribute('data-tab');
        hubTab = t === 'lounge' ? 'lounge' : 'mix';
        renderHub();
      } else if (act === 'pick-drink' && id) {
        resetMixDrink(id);
        renderHub();
      } else if (act === 'reset-mix') {
        resetMixDrink(mixState.drinkId);
        renderHub();
      } else if (act === 'to-shake') {
        enterShakePhase();
      } else if (act === 'lock-shake') {
        completeShakeLock();
      } else if (act === 'set-night') {
        switchToRomanticNight();
      } else if (act === 'jump-venue' && id) {
        teleportToVenue(id);
      } else if (act === 'play-song' && id) {
        selectLivehouseSong(id);
      } else if (act === 'order-bbq' && id) {
        orderBbqSkewer(id);
      } else if (act === 'pick-patron' && id) {
        activePatronId = id;
        renderHub();
      } else if (act === 'chat-patron' && id) {
        chatWithPatron(id);
      }
    });
  });

  // Smooth press-and-hold + quick-tap pouring buttons
  modalOverlayEl.querySelectorAll('[data-pour-idx]').forEach(btn => {
    const idx = Number(btn.getAttribute('data-pour-idx'));
    const startPour = e => {
      e.preventDefault();
      if (mixState.phase !== 'pour') return;
      mixState.pouringIdx = idx;
      addPourDelta(idx, 4.5);
      playPourBlip(totalPourPct());
    };
    const endPour = () => {
      if (mixState.pouringIdx === idx) mixState.pouringIdx = -1;
    };
    btn.addEventListener('pointerdown', startPour);
    btn.addEventListener('pointerup', endPour);
    btn.addEventListener('pointerleave', endPour);
    btn.addEventListener('pointercancel', endPour);
  });
}

function updateProximityPill() {
  if (typeof document === 'undefined') return;
  if (!nearestVenue || hubOpen) {
    if (promptPillEl) {
      promptPillEl.remove();
      promptPillEl = null;
    }
    return;
  }
  injectStyles();
  if (!promptPillEl) {
    promptPillEl = document.createElement('div');
    promptPillEl.className = 'dfnl-pill';
    document.body.appendChild(promptPillEl);
  }
  const key = `${nearestVenue.id}:${isNightOrDusk() ? 1 : 0}`;
  if (promptPillEl.dataset.key === key) return;
  promptPillEl.dataset.key = key;
  const openNote = isNightOrDusk() ? '营业中' : '日间露台 · 可一键切夜色';
  promptPillEl.innerHTML = `
    <span class="dfnl-kbd">E</span>
    <span><strong>${esc(nearestVenue.shortName)}</strong> · <span style="color:#6e6e73">${openNote}</span></span>
    <button type="button" class="dfnl-btn primary" style="padding:5px 12px;font-size:12px" data-open="mix">调酒</button>
    <button type="button" class="dfnl-btn subtle" style="padding:5px 12px;font-size:12px" data-open="lounge">驻唱烧烤</button>
  `;
  promptPillEl.querySelector('[data-open="mix"]')?.addEventListener('click', () => openNightlifeHub('mix'));
  promptPillEl.querySelector('[data-open="lounge"]')?.addEventListener('click', () => openNightlifeHub('lounge'));
}

function onGlobalKeyDown(e) {
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;

  if (hubOpen) {
    if (e.code === 'Escape') {
      e.preventDefault();
      closeNightlifeHub();
      return;
    }
    if (e.code === 'Space' && hubTab === 'mix' && mixState.phase === 'shake') {
      e.preventDefault();
      e.stopPropagation();
      completeShakeLock();
      return;
    }
    return;
  }

  if (e.code === 'KeyE' && nearestVenue && nearestVenueDist <= 13.5) {
    e.preventDefault();
    openNightlifeHub(nearestVenue.defaultTab || 'mix');
  }
}

// =========================================================================
// 10. Public Exports
// =========================================================================
export function initNightlife(options = {}) {
  deps = {...deps, ...options};
  if (!initialized) {
    initialized = true;
    resetMixDrink(SIGNATURE_DRINKS[0].id);
  }
  ensureNightlifeScene();

  if (!keyListenerBound && typeof window !== 'undefined') {
    keyListenerBound = true;
    window.addEventListener('keydown', onGlobalKeyDown, true);
  }
  return nightlifeState();
}

export function nightlifeFrame(dt, p, simObj = defaultSim) {
  if (!initialized) return;
  const safeDt = clamp(Number(dt) || 0, 0, 0.12);
  animClock += safeDt;
  if (grillSizzleBoost > 0) {
    grillSizzleBoost = Math.max(0, grillSizzleBoost - safeDt * 0.25);
  }

  const nightFactor = getNightIntensity(simObj);
  const curSong = SONG_BY_ID[nlSave.currentSongId] || LIVEHOUSE_SONGS[0];
  const beatHz = curSong.bpm / 60;
  const beatWave = 0.5 + 0.5 * Math.sin(animClock * beatHz * TAU);

  const px = Number.isFinite(p?.x) ? p.x : (Number.isFinite(deps.p?.x) ? deps.p.x : Infinity);
  const pz = Number.isFinite(p?.z) ? p.z : (Number.isFinite(deps.p?.z) ? deps.p.z : Infinity);

  let bestVenue = null;
  let bestDist = Infinity;

  for (const inst of venueInstances) {
    const v = inst.venue;
    const dist = Number.isFinite(px) && Number.isFinite(pz) ? Math.hypot(px - v.x, pz - v.z) : Infinity;
    if (dist < bestDist) {
      bestDist = dist;
      bestVenue = v;
    }

    // Tidy closed terrace by day; full warm glow at dusk/night
    if (inst.dayGroup) {
      inst.dayGroup.visible = nightFactor < 0.22;
    }

    const shimmer = 0.92 + 0.08 * Math.sin(animClock * 2.4 + v.x * 0.1);
    for (const bm of inst.bulbMats) {
      bm.emissiveIntensity = nightFactor > 0.05 ? (0.35 + nightFactor * 1.55) * shimmer : 0.04;
    }
    for (const hm of inst.haloMats) {
      hm.opacity = nightFactor > 0.08 ? clamp(nightFactor * 0.58 * shimmer, 0, 0.68) : 0;
    }
    for (const sm of inst.signMats) {
      sm.emissiveIntensity = nightFactor > 0.05 ? 0.15 + nightFactor * 1.05 : 0.04;
    }
    for (const am of inst.accentEmissiveMats) {
      am.emissiveIntensity = nightFactor > 0.05 ? 0.25 + nightFactor * 1.25 : 0.04;
    }
    if (inst.emberBedMat) {
      const emberPulse = 0.8 + 0.2 * Math.sin(animClock * 5.2);
      inst.emberBedMat.emissiveIntensity = (nightFactor > 0.05 || grillSizzleBoost > 0.05)
        ? clamp((nightFactor * 1.3 + grillSizzleBoost * 1.1) * emberPulse, 0.1, 2.2)
        : 0.02;
    }

    if (inst.localLight) {
      inst.localLight.intensity = (nightFactor > 0.08 && dist < 72)
        ? nightFactor * (2.6 + beatWave * 0.45)
        : 0;
    }

    // Distance-cull particle & ring animations beyond 150m for crisp framerate
    if (dist < 150 || !Number.isFinite(dist)) {
      if (inst.bbqParticles) {
        updateBbqParticles(inst.bbqParticles, safeDt, nightFactor, grillSizzleBoost);
      }
      if (inst.rings && inst.rings.length > 0) {
        for (const r of inst.rings) {
          if (nightFactor <= 0.05) {
            r.mat.opacity = 0;
          } else {
            const pulse = 0.5 + 0.5 * Math.sin((animClock * beatHz + r.phase) * TAU);
            r.mat.opacity = nightFactor * (0.22 + pulse * 0.46);
            const scale = 1.0 + pulse * 0.045;
            r.mesh.scale.set(scale, scale, 1);
          }
        }
      }
    }
  }

  nearestVenue = bestDist <= 13.5 ? bestVenue : null;
  nearestVenueDist = bestDist;
  updateProximityPill();
}

export function openNightlifeHub(tab = 'mix') {
  if (!initialized) initNightlife({scene: defaultScene});
  if (tab === 'mix' || tab === 'lounge') hubTab = tab;
  else if (tab === 'bbq' || tab === 'live' || tab === 'chat') hubTab = 'lounge';
  else hubTab = 'mix';

  hubOpen = true;
  if (promptPillEl) {
    promptPillEl.remove();
    promptPillEl = null;
  }
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  try { deps.onOpen?.(); } catch {}
  renderHub();
}

export function closeNightlifeHub() {
  if (!hubOpen) return;
  hubOpen = false;
  stopMixRaf();
  stopLiveLoungeLoop();
  if (modalOverlayEl) {
    modalOverlayEl.remove();
    modalOverlayEl = null;
  }
  mixState.canvasEl = null;
  try { deps.onClose?.(); } catch {}
}

export function nightlifeModalOpen() {
  return hubOpen;
}

export function nightlifeState() {
  const buff = getActiveBuff();
  const unlockedIds = Object.keys(nlSave.unlockedDrinks);
  const curSong = SONG_BY_ID[nlSave.currentSongId] || LIVEHOUSE_SONGS[0];
  return {
    initialized,
    modalOpen: hubOpen,
    tab: hubTab,
    isNightMode: isNightOrDusk(),
    clockText: formatClockText(),
    nearestVenue: nearestVenue ? {id: nearestVenue.id, name: nearestVenue.name, dist: +nearestVenueDist.toFixed(1)} : null,
    venues: NIGHTLIFE_VENUES.map(v => ({
      id: v.id,
      name: v.name,
      area: v.area,
      x: v.x,
      z: v.z
    })),
    drinksTotal: SIGNATURE_DRINKS.length,
    drinksUnlocked: unlockedIds.length,
    unlockedDrinkIds: unlockedIds,
    totalMixed: nlSave.totalMixed,
    perfectCount: nlSave.perfectCount,
    totalEarnedCoins: nlSave.totalEarnedCoins,
    totalBbqCount: nlSave.totalBbqCount,
    currentSong: {id: curSong.id, title: curSong.title, bpm: curSong.bpm, playing: liveMusicPlaying},
    activeBuff: buff ? {...buff, remainingMs: Math.max(0, buff.expiresAt - Date.now())} : null
  };
}
