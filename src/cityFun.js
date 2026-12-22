// Dafeng Roam — Open-World Fun & Progression Engine:
// 1. 30 3D Collectible 「大丰金鹿印记」 (Golden Milu Medallions) across campus, downtown, parks & coast (incl. 6 rooftop/elevated spots)
// 2. Live Street Stunt & Parkour Combo System (drift, wheelie, boost, air jump, parkour climb, jetpack low-pass & high-altitude cruise)
// 3. Dynamic Live Dafeng City Events (5 living-world events with 3D world props/particles, auto-schedule every ~150s or manual trigger)
// 4. Apple-Light 「大丰探索手册」 Discovery Hub Modal (Pure White #ffffff / Parchment #f5f5f7 / #1d1d1f / #0066cc, zero emojis)

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { PI, TAU, clamp, groundHeight } from './layout.js';
import { terrainY } from './terrain.js';
import { townBounds, wet, collisionCity, withinSchool } from './town.js';

const SAVE_KEY = 'df.fun.v1';
const CULL_DIST = 140;
const SPARKLE_DIST = 18;
const COLLECT_DIST = 2.4;
const EVENT_AUTO_INTERVAL = 150;
const EVENT_DURATION = 180;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Emojis) ----------
const ICONS = {
  deer: '<path d="M12 19v-5m0 0l-4-3.5M12 14l4-3.5M8 10.5L5.5 6.5M8 10.5L9.5 6M16 10.5L18.5 6.5M16 10.5L14.5 6M6.5 8L4 8.5M17.5 8L20 8.5"/><circle cx="12" cy="19.5" r="1.2"/>',
  coin: '<polygon points="12 2.5 18.7 5.3 21.5 12 18.7 18.7 12 21.5 5.3 18.7 2.5 12 5.3 5.3"/><circle cx="12" cy="12" r="4.2"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5L9.5 21.5 19.5 11H13z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.4 13.4 8.5 15.5 10.6 10.6"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 1 0 5.5 10c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  spark: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8.5 20h7"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-2h4.6l1.2 2h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3"/>',
  fish: '<path d="M20 12c-3.5-4.2-8.5-5.2-13-2.4L3.5 7.5v9L7 14.4c4.5 2.8 9.5 1.8 13-2.4z"/><circle cx="15.2" cy="11.5" r=".9" fill="currentColor"/>',
  paw: '<circle cx="7.5" cy="8.5" r="1.5"/><circle cx="12" cy="6.5" r="1.5"/><circle cx="16.5" cy="8.5" r="1.5"/><circle cx="18.6" cy="12.3" r="1.3"/><path d="M12 11.5c-2.6 0-5 2-5 4.2 0 1.4 1.1 2.4 2.6 2.4 1 0 1.6-.4 2.4-.4s1.4.4 2.4.4c1.5 0 2.6-1 2.6-2.4 0-2.2-2.4-4.2-5-4.2z"/>',
  flower: '<circle cx="12" cy="12" r="2.2"/><path d="M12 4.5a2.6 2.6 0 0 1 2.4 3.9 2.6 2.6 0 0 1 3.7 3.2 2.6 2.6 0 0 1-3.7 3.2 2.6 2.6 0 0 1-4.8 0 2.6 2.6 0 0 1-3.7-3.2 2.6 2.6 0 0 1 3.7-3.2A2.6 2.6 0 0 1 12 4.5z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  up: '<path d="M12 19V5M6.5 10.5L12 5l5.5 5.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 1.8"/>',
  play: '<polygon points="7 5.5 19 12 7 18.5"/>'
};

function svg(name, size = 16) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
}

// ---------- Zone Definitions & Milestones ----------
export const MEDALLION_ZONES = [
  { id: 'all', label: '全城 30 枚' },
  { id: 'campus', label: '丰中校园' },
  { id: 'downtown', label: '老城与河岸' },
  { id: 'culture', label: '文博与公园' },
  { id: 'coast', label: '湿地与港区' },
  { id: 'elevated', label: '高空屋顶' }
];

export const MEDALLION_MILESTONES = [
  { count: 5, coins: 200, title: '初觅鹿踪', desc: '收集 5 枚大丰金鹿印记' },
  { count: 15, coins: 600, title: '鹿城寻宝家', desc: '收集 15 枚大丰金鹿印记' },
  { count: 30, coins: 1888, title: '传奇金鹿守护者', desc: '集齐全部 30 枚大丰金鹿印记' }
];

// ---------- 30 Validated Golden Milu Medallions ----------
// Every coordinate & drop-in teleport point is validated against town.js / layout.js / terrain.js
// (in bounds, dry, collision-free, off motor roads, including 6 elevated/rooftop challenges).
export const MEDALLIONS = [
  // Campus (6, incl. 2 elevated)
  { id: 'milu_01', no: '01', zone: 'campus', zoneLabel: '丰中校园', name: '丰中南门广场', clue: '站在大丰高级中学南门入口迎宾大道前，金鹿微光就在正门台阶近旁。', x: 12.1, z: 12.5, hOffset: 1.25, elevated: false, tx: 12.1, tz: 16.7, th: 0, yaw: 0 },
  { id: 'milu_02', no: '02', zone: 'campus', zoneLabel: '丰中校园', name: '明德广场中央', clue: '走进明德广场中轴线，石板开阔处藏着一枚校园纪念金印。', x: -9.0, z: -56.0, hOffset: 1.25, elevated: false, tx: -9.0, tz: -48.0, th: 0, yaw: 0 },
  { id: 'milu_03', no: '03', zone: 'campus', zoneLabel: '丰中校园', name: '校园湖畔垂柳步道', clue: '沿丰中南湖垂柳步道漫步，水面微风吹拂处闪耀金光。', x: -108.0, z: -6.5, hOffset: 1.25, elevated: false, tx: -115.5, tz: -6.6, th: 0, yaw: 1.55 },
  { id: 'milu_04', no: '04', zone: 'campus', zoneLabel: '丰中校园', name: '体艺馆田径场跑道旁', clue: '来到西侧田径场东沿跑道边，青春奔跑的起点旁静静悬停着一枚金印。', x: -244.0, z: -45.0, hOffset: 1.25, elevated: false, tx: -249.1, tz: -45.0, th: 0, yaw: 1.57 },
  { id: 'milu_05', no: '05', zone: 'campus', zoneLabel: '丰中校园', name: '明德楼空中连廊露台', clue: '高处挑战：登上明德楼二层空中连廊平台（约 4m 高度），或用喷气背包轻松掠过。', x: -2.8, z: -134.2, hOffset: 5.25, elevated: true, tx: -10.0, tz: -134.2, th: 4.04, yaw: 1.57 },
  { id: 'milu_06', no: '06', zone: 'campus', zoneLabel: '丰中校园', name: '北园高空观景云端', clue: '高空挑战：在丰中北园湖畔启动喷气背包升空约 12 米，俯瞰校园全貌即可收入囊中。', x: 8.6, z: -317.5, hOffset: 12.5, elevated: true, tx: 8.6, tz: -310.0, th: 0, yaw: 0 },

  // Downtown & Rivers (10, incl. 3 elevated)
  { id: 'milu_07', no: '07', zone: 'downtown', zoneLabel: '老城与河岸', name: '人民桥南侧亲水观景口', clue: '人民桥西侧南岸步行观景位，眺望蓝灰斜拱与二卯酉河倒影。', x: 2626.34, z: 858.0, hOffset: 1.25, elevated: false, tx: 2626.34, tz: 865.5, th: 0, yaw: 0 },
  { id: 'milu_08', no: '08', zone: 'downtown', zoneLabel: '老城与河岸', name: '二卯酉河人民桥东岸', clue: '沿二卯酉河南岸绿道向东行至亲水钓台，柳岸微光映水波。', x: 2789.38, z: 874.35, hOffset: 1.25, elevated: false, tx: 2784.0, tz: 874.35, th: 0, yaw: 1.57 },
  { id: 'milu_09', no: '09', zone: 'downtown', zoneLabel: '老城与河岸', name: '大华路人行拱桥中段', clue: '高处挑战：走上横跨二卯酉河的大华路步行拱桥最高处，感受河风拂面。', x: 2706.65, z: 851.5, hOffset: 2.5, elevated: true, tx: 2706.65, tz: 832.0, th: 0, yaw: Math.PI },
  { id: 'milu_10', no: '10', zone: 'downtown', zoneLabel: '老城与河岸', name: '大华路商业步行街', clue: '老城烟火气最浓的大华路步行段，铁板香气与街铺霓虹交汇处。', x: 2783.31, z: 812.97, hOffset: 1.25, elevated: false, tx: 2776.5, tz: 812.97, th: 0, yaw: 1.57 },
  { id: 'milu_11', no: '11', zone: 'downtown', zoneLabel: '老城与河岸', name: '鸿基汇金六角星广场', clue: '走进鸿基汇金购物公园中心，六角星铺地广场正中闪耀金印。', x: 2793.2, z: 709.0, hOffset: 1.25, elevated: false, tx: 2793.2, tz: 716.0, th: 0, yaw: 0 },
  { id: 'milu_12', no: '12', zone: 'downtown', zoneLabel: '老城与河岸', name: '鸿基汇金西廊露台屋顶', clue: '高空挑战：从鸿基汇金广场起飞或攀爬跃上西侧 9 米商廊屋顶露台。', x: 2773.8, z: 728.6, hOffset: 10.3, elevated: true, tx: 2793.2, tz: 716.0, th: 0, yaw: -2.2 },
  { id: 'milu_13', no: '13', zone: 'downtown', zoneLabel: '老城与河岸', name: '恒生商城蓝拱门广场', clue: '金丰南大街东侧恒生商城标志性蓝色拱门外广场。', x: 2008.18, z: 596.08, hOffset: 1.25, elevated: false, tx: 2008.18, tz: 603.0, th: 0, yaw: 0 },
  { id: 'milu_14', no: '14', zone: 'downtown', zoneLabel: '老城与河岸', name: '吾悦广场连心庭', clue: '大丰吾悦广场南入口开阔连心庭，灯幕夜景与旋转木马近在咫尺。', x: 1854.0, z: -930.0, hOffset: 1.25, elevated: false, tx: 1854.0, tz: -922.5, th: 0, yaw: 0 },
  { id: 'milu_15', no: '15', zone: 'downtown', zoneLabel: '老城与河岸', name: '吾悦广场空中观景顶', clue: '高空挑战：在吾悦广场启动喷气背包跃上南侧 13 米商业屋顶，俯瞰城北灯火。', x: 1861.0, z: -880.0, hOffset: 14.3, elevated: true, tx: 1854.0, tz: -922.5, th: 0, yaw: Math.PI },
  { id: 'milu_16', no: '16', zone: 'downtown', zoneLabel: '老城与河岸', name: '恒达世纪新城北门', clue: '二卯酉河南岸恒达世纪新城主入口广场，临水视野开阔。', x: 3046.3, z: 921.3, hOffset: 1.25, elevated: false, tx: 3040.0, tz: 921.3, th: 0, yaw: 1.57 },

  // Culture & Parks (8, incl. 1 elevated)
  { id: 'milu_17', no: '17', zone: 'culture', zoneLabel: '文博与公园', name: '大丰图书馆门前广场', clue: '环湖南路 6 号大丰图书馆弧形入口广场，书香与湖风交织。', x: 5751.0, z: 387.5, hOffset: 1.25, elevated: false, tx: 5745.0, tz: 387.5, th: 0, yaw: 1.57 },
  { id: 'milu_18', no: '18', zone: 'culture', zoneLabel: '文博与公园', name: '大丰博物馆外景长廊', clue: '大丰图书馆西南侧大丰博物馆幕墙前广场，诉说千年海盐文脉。', x: 5725.0, z: 395.0, hOffset: 1.25, elevated: false, tx: 5718.0, tz: 395.0, th: 0, yaw: 1.57 },
  { id: 'milu_19', no: '19', zone: 'culture', zoneLabel: '文博与公园', name: '银杏湖公园亲水广场', clue: '城南银杏湖公园北入口步道旁，秋日满眼金黄银杏倒影。', x: 1472.4, z: 1622.5, hOffset: 1.25, elevated: false, tx: 1466.0, tz: 1622.5, th: 0, yaw: 1.57 },
  { id: 'milu_20', no: '20', zone: 'culture', zoneLabel: '文博与公园', name: '梅花湾南门牌楼广场', clue: '通港大道北侧梅花湾景区南门牌楼东侧步行广场，暗香浮动。', x: -579.0, z: -1798.0, hOffset: 1.25, elevated: false, tx: -573.0, tz: -1798.0, th: 0, yaw: -1.57 },
  { id: 'milu_21', no: '21', zone: 'culture', zoneLabel: '文博与公园', name: '施耐庵公园入口林荫', clue: '幸福东大街施耐庵公园入口绿荫道旁，宁静水乡园林入口。', x: 3221.0, z: 46.4, hOffset: 1.25, elevated: false, tx: 3215.0, tz: 46.4, th: 0, yaw: 1.57 },
  { id: 'milu_22', no: '22', zone: 'culture', zoneLabel: '文博与公园', name: '东方湿地公园水岸口', clue: '城东东方湿地公园主入口湿地栈桥方向，芦苇微风阵阵。', x: 4228.0, z: -812.7, hOffset: 1.25, elevated: false, tx: 4222.0, tz: -812.7, th: 0, yaw: 1.57 },
  { id: 'milu_23', no: '23', zone: 'culture', zoneLabel: '文博与公园', name: '荷兰花海风车花田入口', clue: '新丰荷兰花海主入口花田前广场，迎风转动的大风车下藏着金印。', x: 528.0, z: -6746.0, hOffset: 1.25, elevated: false, tx: 528.0, tz: -6739.0, th: 0, yaw: 0 },
  { id: 'milu_24', no: '24', zone: 'culture', zoneLabel: '文博与公园', name: '人民桥邮政圆顶天台', clue: '高空挑战：人民桥西北角老邮政大楼 13.1 米圆顶天台，喷气背包登顶一览老城十字街口。', x: 2608.0, z: 790.5, hOffset: 14.4, elevated: true, tx: 2626.34, tz: 865.5, th: 0, yaw: -0.24 },

  // Coast & Remote Scenic Attractions (6)
  { id: 'milu_25', no: '25', zone: 'coast', zoneLabel: '湿地与港区', name: '大丰港深水码头观景台', clue: '黄海之滨大丰港中央大道码头入口，海风吹拂深水泊位。', x: 33158.0, z: -4905.0, hOffset: 1.25, elevated: false, tx: 33158.0, tz: -4898.0, th: 0, yaw: 0 },
  { id: 'milu_26', no: '26', zone: 'coast', zoneLabel: '湿地与港区', name: '中华麋鹿园湿地入口', clue: '中华麋鹿园核心湿地入口处，听黄海湿地百鹿奔腾之声。', x: 33850.0, z: 27181.0, hOffset: 1.25, elevated: false, tx: 33850.0, tz: 27188.0, th: 0, yaw: 0 },
  { id: 'milu_27', no: '27', zone: 'coast', zoneLabel: '湿地与港区', name: '日月湖东岸湖滨广场', clue: '大丰港城日月湖东岸开阔水景广场，1800 余亩湖光山色尽收眼底。', x: 26711.7, z: -2906.8, hOffset: 1.25, elevated: false, tx: 26711.7, tz: -2900.0, th: 0, yaw: 0 },
  { id: 'milu_28', no: '28', zone: 'coast', zoneLabel: '湿地与港区', name: '中华水浒园白驹古街', clue: '白驹镇中华水浒园核心牌坊入口，施耐庵故里的古风青砖路。', x: -12429.0, z: 13233.0, hOffset: 1.25, elevated: false, tx: -12429.0, tz: 13240.0, th: 0, yaw: 0 },
  { id: 'milu_29', no: '29', zone: 'coast', zoneLabel: '湿地与港区', name: '黄海野鹿荡滩涂栈道', clue: '黄海滩涂野鹿荡观鸟木栈道起点，海天一色间闪耀鹿角金印。', x: 32296.0, z: 19285.0, hOffset: 1.25, elevated: false, tx: 32296.0, tz: 19292.0, th: 0, yaw: 0 },
  { id: 'milu_30', no: '30', zone: 'coast', zoneLabel: '湿地与港区', name: '上海知青纪念馆广场', clue: '上海农场盛丰路知青纪念馆门前广场，定格海丰垦荒岁月记忆。', x: 16301.0, z: -3961.0, hOffset: 1.25, elevated: false, tx: 16301.0, tz: -3954.0, th: 0, yaw: 0 }
];

// ---------- 5 Dynamic Live Dafeng City Events ----------
const LOST_CAT_SPOTS = [
  { name: '明德广场西侧树荫', x: -18.5, z: -52.0, yaw: 0.6 },
  { name: '校园湖畔垂柳椅旁', x: -72.0, z: -7.2, yaw: 0.3 },
  { name: '弘德楼南侧花坛边', x: 24.5, z: -96.0, yaw: -0.5 },
  { name: '南门东侧银杏林下', x: 18.0, z: -24.0, yaw: -0.9 }
];

export const CITY_EVENTS = [
  {
    id: 'river_boil',
    title: '二卯酉河 · 鱼群沸腾',
    short: '鱼群沸腾',
    icon: 'fish',
    desc: '二卯酉河水波闪耀，垂钓稀有鱼与宝箱概率显著提升！到河岸打卡即可领取赏河补给。',
    rewardText: '+120 渔币 + 垂钓幸运增幅',
    rewardCoins: 120,
    x: 2789.38,
    z: 874.35,
    yaw: 0,
    radius: 36
  },
  {
    id: 'lost_cat',
    title: '丰中明德湖 · 寻找走丢的胖大橘',
    short: '寻胖大橘',
    icon: 'paw',
    desc: '校园明星猫「胖大橘」溜出了门卫室！在明德广场与湖畔树影间找到并摸摸它即可赢取丰厚谢礼。',
    rewardText: '+300 渔币 · 护猫达人',
    rewardCoins: 300,
    x: -9.0,
    z: -48.0,
    yaw: 0,
    radius: 3.0
  },
  {
    id: 'bridge_sunset',
    title: '人民桥 · 黄金晚霞最佳机位',
    short: '晚霞机位',
    icon: 'camera',
    desc: '人民桥斜拱与二卯酉河迎来绝美光影！前往人民桥机位拍一张合影（或现场一键打卡）即可完成奇遇。',
    rewardText: '+180 渔币 · 黄金机位印记',
    rewardCoins: 180,
    x: 2626.34,
    z: 858.0,
    yaw: -1.94,
    radius: 28
  },
  {
    id: 'flower_rain',
    title: '荷兰花海 · 浪漫花瓣雨',
    short: '花海花瓣雨',
    icon: 'flower',
    desc: '新丰荷兰花海风车下正飘起漫天立体樱粉郁金香花瓣雨！漫步花雨中感受北纬 33° 的春日浪漫。',
    rewardText: '+150 渔币 · 赏花纪念',
    rewardCoins: 150,
    x: 528.0,
    z: -6742.0,
    yaw: 0,
    radius: 65
  },
  {
    id: 'stunt_rush',
    title: '大丰城区 · 街头极速挑战时刻',
    short: '街头极速',
    icon: 'bolt',
    desc: '全城特技积分热潮开启！任意方式完成一次 500 分以上街头特技连击，即可赢取双倍奖金！',
    rewardText: '双倍特技奖金 (+260 渔币)',
    rewardCoins: 260,
    x: 2793.2,
    z: 716.0,
    yaw: 0,
    radius: 0
  }
];

const STUNT_LABELS = {
  drift: '漂移甩尾',
  wheelie: '单轮翘头',
  boost: '氮气冲刺',
  air: '腾空飞跃',
  climb: '凌空翻越',
  roof: '飞檐上房',
  jetLow: '火箭低空掠过',
  jetHigh: '高空巡航'
};

// ---------- Persistent Save Store (localStorage['df.fun.v1']) ----------
function defaultSave() {
  return {
    collected: [],
    milestonesClaimed: [],
    stunts: {
      bestCombo: 0,
      bestChain: 0,
      totalScore: 0,
      totalCombos: 0,
      counts: { drift: 0, wheelie: 0, boost: 0, air: 0, climb: 0, roof: 0, jetLow: 0, jetHigh: 0 }
    },
    eventsCompleted: {},
    totalEventsDone: 0
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    if (typeof localStorage === 'undefined') return base;
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.collected)) base.collected = [...new Set(parsed.collected)];
    if (Array.isArray(parsed.milestonesClaimed)) base.milestonesClaimed = [...new Set(parsed.milestonesClaimed)];
    if (parsed.stunts && typeof parsed.stunts === 'object') {
      base.stunts.bestCombo = Number(parsed.stunts.bestCombo) || 0;
      base.stunts.bestChain = Number(parsed.stunts.bestChain) || 0;
      base.stunts.totalScore = Number(parsed.stunts.totalScore) || 0;
      base.stunts.totalCombos = Number(parsed.stunts.totalCombos) || 0;
      if (parsed.stunts.counts) {
        for (const k of Object.keys(base.stunts.counts)) {
          base.stunts.counts[k] = Number(parsed.stunts.counts[k]) || 0;
        }
      }
    }
    if (parsed.eventsCompleted && typeof parsed.eventsCompleted === 'object') {
      base.eventsCompleted = { ...parsed.eventsCompleted };
    }
    base.totalEventsDone = Number(parsed.totalEventsDone) || 0;
  } catch {}
  return base;
}

let save = loadSave();

function persistSave() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {}
}

function getTitle() {
  const n = save.collected.length;
  if (n >= 30) return '传奇金鹿守护者';
  if (n >= 15) return '鹿城寻宝家';
  if (n >= 5) return '初觅鹿踪';
  return '大丰初行者';
}

// ---------- Module Runtime State ----------
let deps = {};
let initialized = false;
let stylesInjected = false;
let worldGroup = null;
let eventGroup = null;
let medallionMeshes = [];
let sharedMats = null;
let sharedGeos = null;
let bursts = [];
let audioCtx = null;

// Proximity sparkle cooldown
let lastSparkleAt = 0;

// Stunt Combo runtime state
const combo = {
  active: false,
  score: 0,
  chain: 0,
  lastAction: '',
  lastDelta: 0,
  graceTimer: 0,
  fadeTimer: 0,
  bankedText: '',
  cooldowns: { drift: 0, wheelie: 0, boost: 0, air: 0, climb: 0, roof: 0, jetLow: 0, jetHigh: 0 },
  wasAir: false,
  wasClimbing: false,
  airPeak: 0,
  airStartH: 0
};

// Dynamic City Event runtime state
const cityEv = {
  active: null,       // { id, startedAt, remaining, dismissed, completed, catSpot, extra }
  exploreAccum: 0,
  lastIndex: -1,
  catMesh: null,
  petals: null,
  riverRings: null,
  bridgeBeacon: null,
  catPromptVisible: false
};

// DOM references
let toastEl = null;
let toastTimer = null;
let stuntEl = null;
let eventPillEl = null;
let interactPillEl = null;
let modalBackdropEl = null;
let modalOpen = false;
let modalTab = 'medallions';
let modalZone = 'all';
let lastEventPillKey = '';
let lastStuntKey = '';

// ---------- WebAudio Procedural Chimes & Fanfare ----------
function ensureAudio() {
  if (typeof window === 'undefined' || document.hidden) return null;
  if (typeof deps.soundEnabled === 'function' && !deps.soundEnabled()) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(ac, freq, dur, start, vol = 0.06, type = 'sine', endFreq = freq) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (endFreq !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(ac.destination);
  o.start(start);
  o.stop(start + dur + 0.02);
}

function playFunSfx(kind) {
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime;
  if (kind === 'sparkle') {
    playTone(ac, 1318.5, 0.14, t, 0.026, 'sine', 1567.98);
    playTone(ac, 1760, 0.18, t + 0.06, 0.02, 'sine');
  } else if (kind === 'collect') {
    [587.33, 880, 1174.66, 1760].forEach((f, i) => {
      playTone(ac, f, i === 3 ? 0.42 : 0.16, t + i * 0.065, 0.065, i % 2 ? 'triangle' : 'sine');
    });
  } else if (kind === 'milestone') {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
      playTone(ac, f, i === 5 ? 0.52 : 0.15, t + i * 0.075, 0.075, 'triangle');
    });
  } else if (kind === 'stunt') {
    playTone(ac, 659.25, 0.09, t, 0.036, 'triangle', 880);
  } else if (kind === 'bank') {
    playTone(ac, 523.25, 0.12, t, 0.05, 'triangle');
    playTone(ac, 783.99, 0.22, t + 0.07, 0.055, 'sine');
  } else if (kind === 'cat') {
    playTone(ac, 580, 0.16, t, 0.055, 'sine', 780);
    playTone(ac, 760, 0.18, t + 0.12, 0.05, 'sine', 640);
  } else if (kind === 'event') {
    playTone(ac, 440, 0.13, t, 0.045, 'sine');
    playTone(ac, 659.25, 0.22, t + 0.09, 0.05, 'triangle');
  }
}

function awardCoins(amount, reason = '') {
  if (!amount) return;
  try {
    if (typeof deps.grantFishingReward === 'function') {
      deps.grantFishingReward({ coins: amount, xp: Math.round(amount * 0.2) });
    }
  } catch {}
  return reason;
}

// ---------- Apple-Light Museum-Gallery CSS Injection ----------
function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const css = `
.dff-toast{
  position:fixed;top:64px;left:50%;transform:translate(-50%,-10px);
  z-index:1350;pointer-events:none;opacity:0;
  display:flex;align-items:center;gap:10px;max-width:min(92vw,460px);
  padding:10px 18px;border-radius:999px;
  background:rgba(255,255,255,0.92);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid #e0e0e0;color:#1d1d1f;
  box-shadow:0 8px 28px rgba(0,0,0,0.08);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
  font-size:13px;font-weight:500;letter-spacing:-0.01em;
  transition:opacity .26s ease,transform .26s cubic-bezier(.22,1,.36,1);
}
.dff-toast.show{opacity:1;transform:translate(-50%,0)}
.dff-toast-ico{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:999px;background:#f5f5f7;color:#0066cc;flex:none}
.dff-toast-sub{color:#6e6e73;font-weight:400;margin-left:4px;font-size:12px}

.dff-stunt{
  position:fixed;top:68px;right:18px;z-index:1280;pointer-events:none;
  opacity:0;transform:translateY(-8px) scale(.97);
  display:flex;align-items:center;gap:10px;
  padding:9px 15px;border-radius:999px;
  background:rgba(255,255,255,0.88);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid #e0e0e0;color:#1d1d1f;
  box-shadow:0 6px 22px rgba(0,0,0,0.07);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
  transition:opacity .24s ease,transform .24s cubic-bezier(.22,1,.36,1);
}
.dff-stunt.show{opacity:1;transform:translateY(0) scale(1)}
.dff-stunt-ico{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:999px;background:#f5f5f7;color:#0066cc}
.dff-stunt-main{font-size:13px;font-weight:600;color:#1d1d1f;letter-spacing:-0.01em;white-space:nowrap}
.dff-stunt-pts{color:#0066cc;font-variant-numeric:tabular-nums;margin-left:4px}
.dff-stunt-chain{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#1d1d1f;
  font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;
}

.dff-evpill{
  position:fixed;top:114px;right:18px;z-index:1270;
  display:none;align-items:center;gap:10px;max-width:min(92vw,370px);
  padding:10px 12px 10px 14px;border-radius:16px;
  background:rgba(255,255,255,0.90);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid #e0e0e0;color:#1d1d1f;
  box-shadow:0 8px 26px rgba(0,0,0,0.07);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
}
.dff-evpill.show{display:flex}
.dff-evpill-ico{width:30px;height:30px;border-radius:10px;background:#f5f5f7;border:1px solid #e0e0e0;color:#0066cc;display:flex;align-items:center;justify-content:center;flex:none}
.dff-evpill-body{flex:1;min-width:0}
.dff-evpill-top{display:flex;align-items:center;gap:6px;font-size:11px;color:#6e6e73;margin-bottom:2px}
.dff-evpill-title{font-size:13px;font-weight:600;color:#1d1d1f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dff-evpill-acts{display:flex;align-items:center;gap:6px;flex:none}
.dff-pill-btn{
  appearance:none;border:none;cursor:pointer;border-radius:999px;
  padding:6px 12px;font-size:12px;font-weight:500;
  background:#0066cc;color:#ffffff;white-space:nowrap;
  transition:opacity .15s ease;
}
.dff-pill-btn:hover{opacity:.88}
.dff-pill-btn.ghost{background:#f5f5f7;color:#1d1d1f;border:1px solid #e0e0e0;padding:5px 8px}

.dff-interact{
  position:fixed;bottom:108px;left:50%;transform:translateX(-50%);z-index:1275;
  display:none;align-items:center;gap:10px;
  padding:9px 16px;border-radius:999px;cursor:pointer;
  background:rgba(255,255,255,0.92);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid #0066cc;color:#1d1d1f;
  box-shadow:0 8px 24px rgba(0,0,0,0.08);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
  font-size:13px;font-weight:500;
}
.dff-interact.show{display:inline-flex}
.dff-interact-dot{color:#0066cc;display:inline-flex}

.dff-backdrop{
  position:fixed;inset:0;z-index:1420;display:none;align-items:center;justify-content:center;
  padding:16px;background:rgba(245,245,247,0.68);
  backdrop-filter:saturate(180%) blur(18px);-webkit-backdrop-filter:saturate(180%) blur(18px);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
}
.dff-backdrop.open{display:flex}
.dff-modal{
  width:min(860px,96vw);max-height:min(86vh,760px);
  background:#ffffff;border:1px solid #e0e0e0;border-radius:20px;
  box-shadow:0 24px 60px rgba(0,0,0,0.10);
  display:flex;flex-direction:column;overflow:hidden;color:#1d1d1f;
}
.dff-head{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:18px 22px 14px;border-bottom:1px solid #e0e0e0;background:#ffffff;
}
.dff-head-left{display:flex;align-items:center;gap:12px;min-width:0}
.dff-brand{
  width:38px;height:38px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;
  color:#0066cc;display:flex;align-items:center;justify-content:center;flex:none;
}
.dff-title{font-size:18px;font-weight:600;letter-spacing:-0.02em;color:#1d1d1f;margin:0}
.dff-sub{font-size:12.5px;color:#6e6e73;margin:2px 0 0}
.dff-close{
  appearance:none;width:32px;height:32px;border-radius:999px;border:1px solid #e0e0e0;
  background:#f5f5f7;color:#1d1d1f;display:flex;align-items:center;justify-content:center;cursor:pointer;
}
.dff-close:hover{background:#ececef}
.dff-tabs{
  display:flex;gap:8px;padding:12px 22px;background:#f5f5f7;border-bottom:1px solid #e0e0e0;overflow-x:auto;
}
.dff-tab{
  appearance:none;border:1px solid #e0e0e0;background:#ffffff;color:#1d1d1f;
  padding:7px 14px;border-radius:999px;font-size:13px;font-weight:500;
  display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap;
}
.dff-tab.active{background:#0066cc;color:#ffffff;border-color:#0066cc}
.dff-body{flex:1;overflow-y:auto;padding:18px 22px 22px;background:#ffffff}

.dff-summary{
  display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px;
}
.dff-stat{
  background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:12px 14px;
}
.dff-stat-label{font-size:11.5px;color:#6e6e73;margin-bottom:4px}
.dff-stat-val{font-size:20px;font-weight:600;color:#1d1d1f;letter-spacing:-0.02em;font-variant-numeric:tabular-nums}
.dff-stat-hint{font-size:11.5px;color:#6e6e73;margin-top:2px}

.dff-miles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:16px}
.dff-mile{
  background:#ffffff;border:1px solid #e0e0e0;border-radius:14px;padding:11px 13px;
  display:flex;flex-direction:column;gap:4px;
}
.dff-mile.done{background:#f5f5f7;border-color:#0066cc}
.dff-mile-top{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600;color:#1d1d1f}
.dff-mile-tag{font-size:11px;font-weight:500;color:#6e6e73}
.dff-mile.done .dff-mile-tag{color:#0066cc}
.dff-mile-desc{font-size:11.5px;color:#6e6e73}

.dff-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
.dff-chip{
  appearance:none;border:1px solid #e0e0e0;background:#f5f5f7;color:#1d1d1f;
  padding:5px 12px;border-radius:999px;font-size:12px;font-weight:500;cursor:pointer;
}
.dff-chip.active{background:#ffffff;border-color:#0066cc;color:#0066cc}

.dff-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.dff-card{
  background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:13px 14px;
  display:flex;flex-direction:column;justify-content:space-between;gap:10px;
}
.dff-card.done{background:#ffffff;border-color:#d2d2d7}
.dff-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
.dff-card-no{font-size:11px;font-weight:600;color:#6e6e73;letter-spacing:0.04em}
.dff-card-name{font-size:14px;font-weight:600;color:#1d1d1f;margin:2px 0 0}
.dff-badge{
  display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;
  font-size:11px;font-weight:500;background:#ffffff;border:1px solid #e0e0e0;color:#6e6e73;white-space:nowrap;
}
.dff-badge.blue{border-color:#0066cc;color:#0066cc}
.dff-card-clue{font-size:12px;line-height:1.55;color:#6e6e73;margin:0}
.dff-card-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid #e0e0e0}
.dff-card-meta{font-size:11.5px;color:#6e6e73}

.dff-stunt-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.dff-stunt-box{
  background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:12px 13px;
}
.dff-stunt-name{font-size:12px;color:#6e6e73;margin-bottom:6px}
.dff-stunt-cnt{font-size:20px;font-weight:600;color:#1d1d1f;font-variant-numeric:tabular-nums}

.dff-evlist{display:flex;flex-direction:column;gap:10px}
.dff-evcard{
  background:#f5f5f7;border:1px solid #e0e0e0;border-radius:14px;padding:14px 16px;
  display:flex;align-items:center;justify-content:space-between;gap:14px;
}
.dff-evcard.active{background:#ffffff;border-color:#0066cc}
.dff-evcard-left{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1}
.dff-evcard-ico{
  width:36px;height:36px;border-radius:11px;background:#ffffff;border:1px solid #e0e0e0;
  color:#0066cc;display:flex;align-items:center;justify-content:center;flex:none;
}
.dff-evcard-title{font-size:14px;font-weight:600;color:#1d1d1f;margin:0}
.dff-evcard-desc{font-size:12.5px;line-height:1.55;color:#6e6e73;margin:4px 0 6px}
.dff-evcard-reward{font-size:11.5px;color:#0066cc;font-weight:500}
.dff-evcard-acts{display:flex;flex-direction:column;gap:6px;flex:none}

@media (max-width:680px){
  .dff-summary,.dff-miles,.dff-grid{grid-template-columns:1fr}
  .dff-stunt-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dff-evcard{flex-direction:column;align-items:stretch}
  .dff-evcard-acts{flex-direction:row}
  .dff-stunt{top:60px;right:12px}
  .dff-evpill{top:106px;right:12px;left:12px;max-width:none}
}
`;
  const style = document.createElement('style');
  style.id = 'dff-cityfun-styles';
  style.textContent = css;
  document.head.appendChild(style);
}

// ---------- Apple-Light Top Toast ----------
function showFunToast(text, sub = '', ms = 3200) {
  if (typeof document === 'undefined') return;
  injectStyles();
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'dff-toast';
    document.body.appendChild(toastEl);
  }
  toastEl.innerHTML = `<span class="dff-toast-ico">${svg('deer', 14)}</span><span>${esc(text)}${sub ? `<span class="dff-toast-sub">${esc(sub)}</span>` : ''}</span>`;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl?.classList.remove('show'), ms);
}

// ---------- 3D Geometry Builders (Medallions, Particle Bursts, Event Props) ----------
function makeAntlerCoinTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');

  // Rich brushed gold medallion face
  g.fillStyle = '#e5b23a';
  g.fillRect(0, 0, 256, 256);

  // Concentric minted rings
  g.strokeStyle = '#fff1b8';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(128, 128, 108, 0, TAU);
  g.stroke();

  g.strokeStyle = '#a87414';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(128, 128, 94, 0, TAU);
  g.stroke();

  // Embossed Golden Milu Deer-Antler Silhouette
  g.save();
  g.translate(128, 134);
  g.strokeStyle = '#7f5309';
  g.fillStyle = '#fff5cb';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Stylized deer head shield
  g.beginPath();
  g.moveTo(0, 56);
  g.quadraticCurveTo(-18, 22, -20, -4);
  g.lineTo(-34, -18);
  g.quadraticCurveTo(-14, -16, -6, -12);
  g.lineTo(0, -18);
  g.lineTo(6, -12);
  g.quadraticCurveTo(14, -16, 34, -18);
  g.lineTo(20, -4);
  g.quadraticCurveTo(18, 22, 0, 56);
  g.closePath();
  g.fill();
  g.lineWidth = 3;
  g.stroke();

  // Branching Milu antlers
  for (const dir of [-1, 1]) {
    g.strokeStyle = '#fff6cf';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(dir * 8, -14);
    g.quadraticCurveTo(dir * 38, -32, dir * 56, -74);
    g.stroke();

    g.lineWidth = 6.5;
    g.beginPath();
    g.moveTo(dir * 26, -28);
    g.lineTo(dir * 22, -62);
    g.moveTo(dir * 42, -48);
    g.lineTo(dir * 66, -54);
    g.moveTo(dir * 46, -58);
    g.lineTo(dir * 38, -84);
    g.stroke();
  }
  g.restore();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function buildWorldAssets() {
  const sc = deps.scene || defaultScene;
  if (!sc || worldGroup) return;

  worldGroup = new T.Group();
  worldGroup.name = 'cityFun:medallions';
  eventGroup = new T.Group();
  eventGroup.name = 'cityFun:events';
  sc.add(worldGroup);
  sc.add(eventGroup);

  const faceTex = makeAntlerCoinTexture();
  sharedGeos = {
    coin: new T.CylinderGeometry(0.68, 0.68, 0.14, 8, 1),
    rim: new T.TorusGeometry(0.69, 0.055, 8, 8),
    halo: new T.RingGeometry(0.84, 1.06, 24),
    beam: new T.CylinderGeometry(0.18, 0.45, 2.8, 10, 1, true),
    spark: new T.OctahedronGeometry(0.11, 0),
    petal: new T.PlaneGeometry(0.24, 0.16)
  };
  sharedGeos.coin.rotateX(PI * 0.5);

  sharedMats = {
    goldSide: new T.MeshStandardMaterial({
      color: 0xf4c44e, metalness: 0.78, roughness: 0.24, emissive: 0x6e4708, emissiveIntensity: 0.35
    }),
    goldFace: new T.MeshStandardMaterial({
      map: faceTex, color: 0xffe48f, metalness: 0.62, roughness: 0.28, emissive: 0x5c3c08, emissiveIntensity: 0.32
    }),
    halo: new T.MeshBasicMaterial({
      color: 0xffdf7a, transparent: true, opacity: 0.52, side: T.DoubleSide, depthWrite: false
    }),
    beam: new T.MeshBasicMaterial({
      color: 0xffe69a, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false
    }),
    spark: new T.MeshBasicMaterial({
      color: 0xffe066, transparent: true, opacity: 0.95
    })
  };

  medallionMeshes = MEDALLIONS.map((m, idx) => {
    const g = new T.Group();
    const gh = Number.isFinite(groundHeight(m.x, m.z, m.hOffset)) ? groundHeight(m.x, m.z, m.hOffset) : 0;
    const baseY = terrainY(m.x, m.z) + (m.elevated ? m.hOffset : Math.max(0, gh) + m.hOffset);
    g.position.set(m.x, baseY, m.z);

    // Octagonal golden coin with embossed deer-antler faces
    const coin = new T.Mesh(sharedGeos.coin, [sharedMats.goldSide, sharedMats.goldFace, sharedMats.goldFace]);
    coin.castShadow = false;
    g.add(coin);

    const rim = new T.Mesh(sharedGeos.rim, sharedMats.goldSide);
    rim.rotation.z = PI / 8;
    g.add(rim);

    // Soft glowing light halo ring
    const halo = new T.Mesh(sharedGeos.halo, sharedMats.halo);
    halo.rotation.x = -PI * 0.5;
    halo.position.y = -0.82;
    g.add(halo);

    // Subtle vertical shimmer column for elevated/rooftop discoverability
    const beam = new T.Mesh(sharedGeos.beam, sharedMats.beam);
    beam.position.y = 0.2;
    g.add(beam);

    g.visible = false;
    worldGroup.add(g);
    return {
      spec: m,
      group: g,
      coin,
      rim,
      halo,
      beam,
      baseY,
      phase: idx * 0.67
    };
  });
}

function spawnGoldenBurst(x, y, z) {
  if (!worldGroup || !sharedGeos || !sharedMats) return;
  const parts = [];
  for (let i = 0; i < 16; i++) {
    const mesh = new T.Mesh(sharedGeos.spark, sharedMats.spark.clone());
    mesh.position.set(x, y, z);
    const a = (i / 16) * TAU + Math.random() * 0.35;
    const spd = 2.1 + Math.random() * 2.8;
    const vy = 2.6 + Math.random() * 2.6;
    worldGroup.add(mesh);
    parts.push({ mesh, vx: Math.cos(a) * spd, vy, vz: Math.sin(a) * spd, spin: (Math.random() - 0.5) * 9 });
  }
  bursts.push({ parts, age: 0, life: 1.05 });
}

function updateBursts(dt) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i];
    b.age += dt;
    const t = b.age / b.life;
    if (t >= 1) {
      for (const pt of b.parts) {
        worldGroup?.remove(pt.mesh);
        pt.mesh.material?.dispose();
      }
      bursts.splice(i, 1);
      continue;
    }
    const sc = Math.max(0.01, 1 - t * 0.85);
    for (const pt of b.parts) {
      pt.vy -= 7.2 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.y += pt.spin * dt;
      pt.mesh.rotation.x += pt.spin * 0.7 * dt;
      pt.mesh.scale.setScalar(sc);
      pt.mesh.material.opacity = Math.max(0, 1 - t);
    }
  }
}

// ---------- Medallion Collection & Milestones ----------
function collectMedallion(entry) {
  const m = entry.spec;
  if (save.collected.includes(m.id)) return;
  save.collected.push(m.id);
  entry.group.visible = false;

  spawnGoldenBurst(m.x, entry.baseY, m.z);
  playFunSfx('collect');
  awardCoins(60, 'medallion');

  const count = save.collected.length;
  showFunToast(`发现大丰金鹿印记 · ${m.name} (${count}/30)`, '+60 渔币', 3600);

  // Check milestone bonuses (5 / 15 / 30)
  for (const ms of MEDALLION_MILESTONES) {
    if (count >= ms.count && !save.milestonesClaimed.includes(ms.count)) {
      save.milestonesClaimed.push(ms.count);
      awardCoins(ms.coins, 'milestone');
      setTimeout(() => {
        playFunSfx('milestone');
        showFunToast(`里程碑达成 · ${ms.title}`, `+${ms.coins} 渔币`, 4600);
      }, 1500);
    }
  }

  persistSave();
  if (modalOpen) renderModal();
}

function updateMedallions(dt, p, time) {
  if (!medallionMeshes.length) return;
  const px = p.x, pz = p.z;
  const py = terrainY(px, pz) + (p.h || 0) + 1.0;
  let nearSparkle = false;

  for (let i = 0; i < medallionMeshes.length; i++) {
    const item = medallionMeshes[i];
    const m = item.spec;
    if (save.collected.includes(m.id)) {
      item.group.visible = false;
      continue;
    }
    const dx = m.x - px, dz = m.z - pz;
    const dSq = dx * dx + dz * dz;
    if (dSq > CULL_DIST * CULL_DIST) {
      item.group.visible = false;
      continue;
    }
    item.group.visible = true;

    const bob = Math.sin(time * 2.2 + item.phase) * 0.16;
    item.group.position.y = item.baseY + bob;
    item.coin.rotation.y = time * 1.55 + item.phase;
    item.rim.rotation.y = item.coin.rotation.y;
    const pulse = 0.92 + 0.14 * Math.sin(time * 3.1 + item.phase);
    item.halo.scale.setScalar(pulse);
    item.halo.rotation.z = -time * 0.7;

    const dy = (item.baseY + bob) - py;
    const dist3 = Math.sqrt(dSq + dy * dy);
    if (dist3 < SPARKLE_DIST) nearSparkle = true;
    if (dist3 <= COLLECT_DIST) {
      collectMedallion(item);
    }
  }

  if (nearSparkle && time - lastSparkleAt > 3.2) {
    lastSparkleAt = time;
    playFunSfx('sparkle');
  }
}

// ---------- 2. Live Street Stunt & Parkour Combo System ----------
function ensureStuntEl() {
  if (stuntEl || typeof document === 'undefined') return stuntEl;
  injectStyles();
  stuntEl = document.createElement('div');
  stuntEl.className = 'dff-stunt';
  document.body.appendChild(stuntEl);
  return stuntEl;
}

function addStunt(kind, basePts) {
  const label = STUNT_LABELS[kind] || '街头特技';
  combo.active = true;
  combo.chain = Math.min(20, combo.chain + 1);
  const mult = 1 + Math.min(1.5, (combo.chain - 1) * 0.2);
  const pts = Math.round(basePts * mult);
  combo.score += pts;
  combo.lastAction = label;
  combo.lastDelta = pts;
  combo.graceTimer = 3.2;
  combo.fadeTimer = 0;
  combo.bankedText = '';
  save.stunts.counts[kind] = (save.stunts.counts[kind] || 0) + 1;
  playFunSfx('stunt');
}

function bankStuntCombo() {
  if (!combo.active || combo.score <= 0) return;
  const finalScore = combo.score;
  const finalChain = combo.chain;
  save.stunts.totalScore += finalScore;
  save.stunts.totalCombos += 1;
  if (finalScore > save.stunts.bestCombo) save.stunts.bestCombo = finalScore;
  if (finalChain > save.stunts.bestChain) save.stunts.bestChain = finalChain;

  let bonusCoins = 0;
  if (finalScore >= 500) {
    const rushActive = cityEv.active && cityEv.active.id === 'stunt_rush' && !cityEv.active.completed;
    bonusCoins = Math.min(360, Math.round(finalScore * 0.22));
    if (rushActive) {
      completeActiveEvent('完成 500+ 特技连击，双倍奖金已到账！');
      bonusCoins *= 2;
    } else {
      awardCoins(bonusCoins, 'stunt');
    }
    playFunSfx('bank');
  }

  combo.bankedText = bonusCoins > 0
    ? `连击结算 · +${finalScore} pts (+${bonusCoins} 渔币)`
    : `连击结算 · +${finalScore} pts`;
  combo.active = false;
  combo.score = 0;
  combo.chain = 0;
  combo.fadeTimer = 2.5;
  persistSave();
  if (modalOpen && modalTab === 'stunts') renderModal();
}

function updateStunts(dt, p, drive, hidden) {
  for (const k of Object.keys(combo.cooldowns)) {
    if (combo.cooldowns[k] > 0) combo.cooldowns[k] = Math.max(0, combo.cooldowns[k] - dt);
  }

  const sp = drive?.sport || null;
  const jp = drive?.jetpack || null;
  const mode = drive?.mode || 0;

  // 1) 漂移甩尾
  if (sp && (sp.drift || 0) > 0.3 && combo.cooldowns.drift <= 0) {
    addStunt('drift', 85);
    combo.cooldowns.drift = 1.65;
  }

  // 2) 单轮翘头
  if (sp && (sp.wheelie || (sp.wheelieBlend || 0) > 0.35) && Math.abs(drive?.speed || 0) > 1.5 && combo.cooldowns.wheelie <= 0) {
    addStunt('wheelie', 95);
    combo.cooldowns.wheelie = 1.8;
  }

  // 3) 氮气冲刺
  const boosting = !!((sp && ((sp.boost || 0) > 0 || (sp.nitroTime || 0) > 0 || (sp.miniBoostTime || 0) > 0)) || (mode === 5 && jp?.boosting));
  if (boosting && combo.cooldowns.boost <= 0) {
    addStunt('boost', 110);
    combo.cooldowns.boost = 1.9;
  }

  // 4) 腾空飞跃 (on foot air jump / drop > 0.8m)
  const onFootAir = !mode && !!p.air && !p.climbing;
  if (onFootAir) {
    if (!combo.wasAir) {
      combo.airStartH = p.h || 0;
      combo.airPeak = p.h || 0;
    }
    combo.airPeak = Math.max(combo.airPeak, p.h || 0);
    const localGround = groundHeight(p.x, p.z, p.h || 0);
    const clearance = (p.h || 0) - localGround;
    if (((p.h || 0) > 0.8 || clearance > 0.8) && combo.cooldowns.air <= 0) {
      addStunt('air', 90);
      combo.cooldowns.air = 1.8;
    }
  }
  combo.wasAir = onFootAir;

  // 5) 凌空翻越 / 飞檐上房 (p.climbing transitions)
  const climbingNow = !!p.climbing;
  if (climbingNow && !combo.wasClimbing && combo.cooldowns.climb <= 0) {
    const isRoof = (p.h || 0) > 2.2 || (p.climbing?.top || 0) > 2.6;
    addStunt(isRoof ? 'roof' : 'climb', isRoof ? 150 : 120);
    combo.cooldowns.climb = 1.6;
  }
  combo.wasClimbing = climbingNow;

  // 6) 火箭低空掠过 / 高空巡航 (drive.mode === 5)
  if (mode === 5 && jp) {
    const alt = Number.isFinite(jp.altitude) ? jp.altitude : Math.max(0, (p.h || 0) - groundHeight(p.x, p.z, 0));
    const spd = Number.isFinite(jp.hSpeed) ? jp.hSpeed : Math.hypot(jp.vx || 0, jp.vz || 0);
    if (alt >= 40 && spd > 6 && combo.cooldowns.jetHigh <= 0) {
      addStunt('jetHigh', 135);
      combo.cooldowns.jetHigh = 2.4;
    } else if (alt >= 1.5 && alt <= 16 && spd >= 16 && combo.cooldowns.jetLow <= 0) {
      addStunt('jetLow', 125);
      combo.cooldowns.jetLow = 2.0;
    }
  }

  // Combo timer & auto-bank
  if (combo.active) {
    combo.graceTimer -= dt;
    if (combo.graceTimer <= 0) bankStuntCombo();
  } else if (combo.fadeTimer > 0) {
    combo.fadeTimer = Math.max(0, combo.fadeTimer - dt);
  }

  // Render minimal Apple-light frosted stunt pill
  const el = ensureStuntEl();
  if (!el) return;
  const visible = !hidden && (combo.active || combo.fadeTimer > 0);
  if (!visible) {
    if (lastStuntKey !== 'hide') {
      lastStuntKey = 'hide';
      el.classList.remove('show');
    }
    return;
  }

  const key = combo.active
    ? `a:${combo.lastAction}:${combo.score}:${combo.chain}`
    : `b:${combo.bankedText}`;
  if (key !== lastStuntKey) {
    lastStuntKey = key;
    if (combo.active) {
      el.innerHTML = `<span class="dff-stunt-ico">${svg('bolt', 13)}</span><span class="dff-stunt-main">${esc(combo.lastAction)}<span class="dff-stunt-pts">+${combo.score} pts</span></span><span class="dff-stunt-chain">&times;${combo.chain} 连击</span>`;
    } else {
      el.innerHTML = `<span class="dff-stunt-ico">${svg('trophy', 13)}</span><span class="dff-stunt-main">${esc(combo.bankedText)}</span>`;
    }
  }
  el.classList.add('show');
}

// ---------- 3. Dynamic Live Dafeng City Events ----------
function clearEventProps() {
  if (!eventGroup) return;
  while (eventGroup.children.length > 0) {
    const ch = eventGroup.children[0];
    eventGroup.remove(ch);
  }
  cityEv.catMesh = null;
  cityEv.petals = null;
  cityEv.riverRings = null;
  cityEv.bridgeBeacon = null;
}

function buildFatOrangeCatMesh(spot) {
  const g = new T.Group();
  const orange = new T.MeshStandardMaterial({ color: 0xe68a38, roughness: 0.72 });
  const cream = new T.MeshStandardMaterial({ color: 0xf7e4c2, roughness: 0.78 });
  const stripe = new T.MeshStandardMaterial({ color: 0xb95e19, roughness: 0.75 });
  const dark = new T.MeshStandardMaterial({ color: 0x1d1d1f, roughness: 0.3 });
  const collar = new T.MeshStandardMaterial({ color: 0x0066cc, roughness: 0.4 });

  // Plump sitting body
  const body = new T.Mesh(new T.SphereGeometry(0.29, 14, 12), orange);
  body.scale.set(1.05, 0.92, 1.2);
  body.position.set(0, 0.25, 0);
  g.add(body);

  // Cream belly
  const belly = new T.Mesh(new T.SphereGeometry(0.21, 12, 10), cream);
  belly.position.set(0, 0.22, 0.14);
  g.add(belly);

  // Round head
  const head = new T.Mesh(new T.SphereGeometry(0.2, 14, 12), orange);
  head.position.set(0, 0.51, 0.18);
  g.add(head);

  // Ears
  const earGeo = new T.ConeGeometry(0.065, 0.13, 4);
  for (const s of [-1, 1]) {
    const ear = new T.Mesh(earGeo, orange);
    ear.position.set(s * 0.12, 0.68, 0.17);
    ear.rotation.z = -s * 0.22;
    g.add(ear);
    const eye = new T.Mesh(new T.SphereGeometry(0.024, 8, 8), dark);
    eye.position.set(s * 0.075, 0.53, 0.36);
    g.add(eye);
  }

  // Collar + bell
  const col = new T.Mesh(new T.TorusGeometry(0.145, 0.022, 8, 16), collar);
  col.rotation.x = PI * 0.5;
  col.position.set(0, 0.39, 0.14);
  g.add(col);

  // Back stripes
  for (let i = 0; i < 3; i++) {
    const st = new T.Mesh(new T.BoxGeometry(0.32, 0.04, 0.06), stripe);
    st.position.set(0, 0.44 - i * 0.05, -0.04 - i * 0.11);
    g.add(st);
  }

  // Tail (animated)
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.2, -0.32);
  const tail = new T.Mesh(new T.CylinderGeometry(0.036, 0.048, 0.38, 8), orange);
  tail.rotation.x = -0.65;
  tail.position.set(0, 0.14, -0.1);
  tailPivot.add(tail);
  g.add(tailPivot);

  // Floating subtle beacon ring above cat so player can spot it in campus shade
  const ring = new T.Mesh(
    new T.RingGeometry(0.38, 0.48, 24),
    new T.MeshBasicMaterial({ color: 0x0066cc, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -PI * 0.5;
  ring.position.y = 0.04;
  g.add(ring);

  const y = terrainY(spot.x, spot.z) + Math.max(0, groundHeight(spot.x, spot.z, 0));
  g.position.set(spot.x, y, spot.z);
  g.rotation.y = spot.yaw || 0;
  eventGroup?.add(g);
  return { group: g, tailPivot, ring, x: spot.x, z: spot.z, y };
}

function buildFlowerRainProps() {
  if (!eventGroup || !sharedGeos) return null;
  const center = { x: 528, z: -6760 };
  const baseY = terrainY(center.x, center.z);
  const colors = [0xffb7ce, 0xffd1dc, 0xff8fab, 0xffe5ec];
  const mats = colors.map(c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true, opacity: 0.88 }));
  const items = [];
  for (let i = 0; i < 96; i++) {
    const mesh = new T.Mesh(sharedGeos.petal, mats[i % mats.length]);
    const ox = (Math.random() - 0.5) * 90;
    const oz = (Math.random() - 0.5) * 90;
    const h = 1.5 + Math.random() * 16;
    mesh.position.set(center.x + ox, baseY + h, center.z + oz);
    eventGroup.add(mesh);
    items.push({
      mesh,
      ox,
      oz,
      h,
      vy: 0.9 + Math.random() * 1.1,
      sway: Math.random() * TAU,
      spin: (Math.random() - 0.5) * 3.5
    });
  }
  return { center, baseY, items };
}

function buildRiverBoilProps() {
  if (!eventGroup) return null;
  const rings = [];
  const mat = new T.MeshBasicMaterial({ color: 0xffdf7a, transparent: true, opacity: 0.65, side: T.DoubleSide, depthWrite: false });
  const geo = new T.RingGeometry(0.45, 0.68, 24);
  for (let i = 0; i < 12; i++) {
    const x = 2770 + (i - 5.5) * 7.5 + (Math.random() - 0.5) * 3;
    const z = 858 + (Math.random() - 0.5) * 8;
    const y = terrainY(x, z) + 0.14;
    const mesh = new T.Mesh(geo, mat.clone());
    mesh.rotation.x = -PI * 0.5;
    mesh.position.set(x, y, z);
    eventGroup.add(mesh);
    rings.push({ mesh, phase: Math.random() * TAU, speed: 0.9 + Math.random() * 0.7 });
  }
  return rings;
}

function buildBridgeBeaconProps() {
  if (!eventGroup) return null;
  const x = 2626.34, z = 858.0;
  const y = terrainY(x, z) + Math.max(0, groundHeight(x, z, 0)) + 0.08;
  const ring = new T.Mesh(
    new T.RingGeometry(0.95, 1.15, 32),
    new T.MeshBasicMaterial({ color: 0x0066cc, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -PI * 0.5;
  ring.position.set(x, y, z);
  eventGroup.add(ring);
  return { ring, x, z, y };
}

function ensureEventPillEl() {
  if (eventPillEl || typeof document === 'undefined') return eventPillEl;
  injectStyles();
  eventPillEl = document.createElement('div');
  eventPillEl.className = 'dff-evpill';
  document.body.appendChild(eventPillEl);
  return eventPillEl;
}

function ensureInteractPillEl() {
  if (interactPillEl || typeof document === 'undefined') return interactPillEl;
  injectStyles();
  interactPillEl = document.createElement('button');
  interactPillEl.type = 'button';
  interactPillEl.className = 'dff-interact';
  interactPillEl.onclick = e => {
    e.preventDefault();
    e.stopPropagation();
    handleActiveEventInteract();
  };
  document.body.appendChild(interactPillEl);
  return interactPillEl;
}

function jumpToPoint(q) {
  if (!q) return;
  const fn = deps.teleportTo || deps.requestJump || deps.snap;
  if (typeof fn === 'function') {
    fn({ x: q.x, z: q.z, yaw: q.yaw ?? 0, pitch: q.pitch ?? 0.04, level: q.th || 0 });
  }
}

function goToActiveEvent() {
  if (!cityEv.active) return;
  const spec = CITY_EVENTS.find(e => e.id === cityEv.active.id);
  if (!spec) return;
  if (modalOpen) closeFunHub();
  if (spec.id === 'lost_cat' && cityEv.active.catSpot) {
    // Drop near campus square so player still gets the fun of spotting the cat!
    jumpToPoint({ x: -9.0, z: -48.0, yaw: 0.2, pitch: 0.04 });
    showFunToast('胖大橘就在明德广场与湖畔附近', '留意地面蓝色光环与橘猫身影', 3200);
    return;
  }
  jumpToPoint({ x: spec.x, z: spec.z, yaw: spec.yaw, pitch: 0.05 });
  if (spec.id === 'bridge_sunset') {
    showFunToast('已抵达人民桥黄金机位', '打开拍照模式或点击下方按钮即可完成打卡', 3200);
  }
}

function handleActiveEventInteract() {
  if (!cityEv.active || cityEv.active.completed) return;
  const id = cityEv.active.id;
  if (id === 'lost_cat') {
    playFunSfx('cat');
    if (cityEv.catMesh) spawnGoldenBurst(cityEv.catMesh.x, cityEv.catMesh.y + 0.5, cityEv.catMesh.z);
    completeActiveEvent('找到走丢的胖大橘！它蹭了蹭你的裤脚，奖励 +300 渔币');
  } else if (id === 'bridge_sunset') {
    if (typeof deps.openPhotoMode === 'function') deps.openPhotoMode('group');
    completeActiveEvent('人民桥黄金晚霞合影打卡完成！奖励 +180 渔币');
  }
}

function completeActiveEvent(customMsg = '') {
  if (!cityEv.active || cityEv.active.completed) return;
  const spec = CITY_EVENTS.find(e => e.id === cityEv.active.id);
  cityEv.active.completed = true;
  cityEv.active.remaining = Math.min(cityEv.active.remaining, 6);
  save.eventsCompleted[spec.id] = (save.eventsCompleted[spec.id] || 0) + 1;
  save.totalEventsDone += 1;
  persistSave();

  if (spec.rewardCoins) awardCoins(spec.rewardCoins, 'event');
  playFunSfx('milestone');
  showFunToast(customMsg || `奇遇完成 · ${spec.title}`, `+${spec.rewardCoins} 渔币`, 4000);
  if (modalOpen) renderModal();
}

export function triggerCityEvent(id) {
  buildWorldAssets();
  let spec = id ? CITY_EVENTS.find(e => e.id === id) : null;
  if (!spec) {
    const nextIdx = (cityEv.lastIndex + 1) % CITY_EVENTS.length;
    cityEv.lastIndex = nextIdx;
    spec = CITY_EVENTS[nextIdx];
  } else {
    cityEv.lastIndex = CITY_EVENTS.indexOf(spec);
  }

  clearEventProps();
  const catSpot = spec.id === 'lost_cat'
    ? LOST_CAT_SPOTS[Math.floor(Math.random() * LOST_CAT_SPOTS.length)]
    : null;

  cityEv.active = {
    id: spec.id,
    remaining: EVENT_DURATION,
    dismissed: false,
    completed: false,
    catSpot
  };
  cityEv.exploreAccum = 0;

  if (spec.id === 'lost_cat' && catSpot) cityEv.catMesh = buildFatOrangeCatMesh(catSpot);
  if (spec.id === 'flower_rain') cityEv.petals = buildFlowerRainProps();
  if (spec.id === 'river_boil') cityEv.riverRings = buildRiverBoilProps();
  if (spec.id === 'bridge_sunset') cityEv.bridgeBeacon = buildBridgeBeaconProps();

  playFunSfx('event');
  showFunToast(`全城奇遇开启 · ${spec.title}`, spec.rewardText, 3800);
  if (modalOpen) renderModal();
  return { ...cityEv.active, title: spec.title };
}

export function notifyPhotoTaken(p) {
  if (!cityEv.active || cityEv.active.completed || cityEv.active.id !== 'bridge_sunset') return false;
  const pos = p || deps.p;
  if (!pos) return false;
  if (Math.hypot(pos.x - 2635, pos.z - 855) < 65) {
    completeActiveEvent('人民桥黄金晚霞合影打卡成功！奖励 +180 渔币');
    return true;
  }
  return false;
}

function updateCityEvents(dt, p, time, hidden) {
  // Auto-trigger an event every ~150s of active exploration when idle
  if (!cityEv.active) {
    if (!hidden && !modalOpen) {
      cityEv.exploreAccum += dt;
      if (cityEv.exploreAccum >= EVENT_AUTO_INTERVAL) {
        triggerCityEvent();
      }
    }
  } else {
    const ev = cityEv.active;
    ev.remaining = Math.max(0, ev.remaining - dt);

    // Animate 3D props & check arrival / interaction
    if (ev.id === 'lost_cat' && cityEv.catMesh) {
      cityEv.catMesh.tailPivot.rotation.z = Math.sin(time * 4.5) * 0.35;
      cityEv.catMesh.ring.scale.setScalar(0.92 + 0.14 * Math.sin(time * 3.2));
      const d = Math.hypot(p.x - cityEv.catMesh.x, p.z - cityEv.catMesh.z);
      if (!ev.completed && d < 2.2) {
        handleActiveEventInteract();
      }
      cityEv.catPromptVisible = !ev.completed && d < 6.5;
    } else if (ev.id === 'flower_rain' && cityEv.petals) {
      const { center, baseY, items } = cityEv.petals;
      const near = Math.hypot(p.x - center.x, p.z - center.z) < 160;
      for (let i = 0; i < items.length; i++) {
        const pt = items[i];
        pt.mesh.visible = near;
        if (!near) continue;
        pt.h -= pt.vy * dt;
        if (pt.h < 0.2) pt.h = 15 + Math.random() * 4;
        pt.mesh.position.set(
          center.x + pt.ox + Math.sin(time * 1.4 + pt.sway) * 1.4,
          baseY + pt.h,
          center.z + pt.oz + Math.cos(time * 1.1 + pt.sway) * 1.4
        );
        pt.mesh.rotation.x += pt.spin * dt;
        pt.mesh.rotation.y += pt.spin * 0.7 * dt;
      }
      if (!ev.completed && Math.hypot(p.x - center.x, p.z - center.z) < 55) {
        completeActiveEvent('沐浴荷兰花海浪漫花瓣雨！获得赏花纪念 +150 渔币');
      }
      cityEv.catPromptVisible = false;
    } else if (ev.id === 'river_boil' && cityEv.riverRings) {
      const near = Math.hypot(p.x - 2780, p.z - 865) < 150;
      for (const r of cityEv.riverRings) {
        r.mesh.visible = near;
        if (!near) continue;
        const phase = ((time * r.speed + r.phase) % 1);
        r.mesh.scale.setScalar(0.6 + phase * 1.8);
        r.mesh.material.opacity = (1 - phase) * 0.65;
      }
      if (!ev.completed && Math.hypot(p.x - 2789.38, p.z - 874.35) < 14) {
        completeActiveEvent('抵达二卯酉河沸腾鱼群区！已领取赏河补给 +120 渔币');
      }
      cityEv.catPromptVisible = false;
    } else if (ev.id === 'bridge_sunset' && cityEv.bridgeBeacon) {
      const b = cityEv.bridgeBeacon;
      const d = Math.hypot(p.x - b.x, p.z - b.z);
      b.ring.visible = d < 120 && !ev.completed;
      b.ring.scale.setScalar(0.95 + 0.12 * Math.sin(time * 2.8));
      cityEv.catPromptVisible = !ev.completed && d < 16;
    } else {
      cityEv.catPromptVisible = false;
    }

    if (ev.remaining <= 0) {
      cityEv.active = null;
      cityEv.catPromptVisible = false;
      clearEventProps();
    }
  }

  // Render Apple-light dismissible event pill
  const pill = ensureEventPillEl();
  if (pill) {
    const showPill = !hidden && !!cityEv.active && !cityEv.active.dismissed;
    if (!showPill) {
      if (lastEventPillKey !== 'hide') {
        lastEventPillKey = 'hide';
        pill.classList.remove('show');
      }
    } else {
      const spec = CITY_EVENTS.find(e => e.id === cityEv.active.id);
      const sec = Math.ceil(cityEv.active.remaining);
      const mm = Math.floor(sec / 60);
      const ss = String(sec % 60).padStart(2, '0');
      const key = `${spec.id}:${mm}:${ss}:${cityEv.active.completed ? 1 : 0}`;
      if (key !== lastEventPillKey) {
        lastEventPillKey = key;
        pill.innerHTML = `
          <div class="dff-evpill-ico">${svg(spec.icon, 16)}</div>
          <div class="dff-evpill-body">
            <div class="dff-evpill-top"><span>全城奇遇</span><span>&middot;</span><span>${cityEv.active.completed ? '已完成' : `${mm}:${ss}`}</span></div>
            <div class="dff-evpill-title">${esc(spec.title)}</div>
          </div>
          <div class="dff-evpill-acts">
            ${cityEv.active.completed ? '' : '<button type="button" class="dff-pill-btn" data-act="go">前往现场</button>'}
            <button type="button" class="dff-pill-btn ghost" data-act="hide" aria-label="收起">${svg('close', 13)}</button>
          </div>`;
        const goBtn = pill.querySelector('[data-act="go"]');
        const hideBtn = pill.querySelector('[data-act="hide"]');
        if (goBtn) goBtn.onclick = e => { e.stopPropagation(); goToActiveEvent(); };
        if (hideBtn) hideBtn.onclick = e => { e.stopPropagation(); if (cityEv.active) cityEv.active.dismissed = true; pill.classList.remove('show'); };
      }
      pill.classList.add('show');
    }
  }

  // Contextual bottom interaction pill (Cat rescue / Bridge sunset photo)
  const ip = ensureInteractPillEl();
  if (ip) {
    if (!hidden && cityEv.catPromptVisible && cityEv.active) {
      const label = cityEv.active.id === 'lost_cat' ? '轻抚胖大橘并送回门卫室 (+300 渔币)' : '在人民桥黄金机位合影打卡 (+180 渔币)';
      const ico = cityEv.active.id === 'lost_cat' ? 'paw' : 'camera';
      ip.innerHTML = `<span class="dff-interact-dot">${svg(ico, 15)}</span><span>${esc(label)}</span>`;
      ip.classList.add('show');
    } else {
      ip.classList.remove('show');
    }
  }
}

// ---------- 4. Apple-Light 「大丰探索手册」 Discovery Hub Modal ----------
function ensureModal() {
  if (modalBackdropEl || typeof document === 'undefined') return modalBackdropEl;
  injectStyles();
  modalBackdropEl = document.createElement('div');
  modalBackdropEl.className = 'dff-backdrop';
  modalBackdropEl.setAttribute('role', 'dialog');
  modalBackdropEl.setAttribute('aria-modal', 'true');
  modalBackdropEl.setAttribute('aria-label', '大丰探索手册');
  modalBackdropEl.addEventListener('click', e => {
    if (e.target === modalBackdropEl) closeFunHub();
  });
  document.body.appendChild(modalBackdropEl);
  return modalBackdropEl;
}

function renderMedallionsTab() {
  const got = save.collected.length;
  const pct = Math.round((got / MEDALLIONS.length) * 100);
  const filtered = MEDALLIONS.filter(m => {
    if (modalZone === 'all') return true;
    if (modalZone === 'elevated') return m.elevated;
    return m.zone === modalZone;
  });

  const milesHtml = MEDALLION_MILESTONES.map(ms => {
    const done = save.milestonesClaimed.includes(ms.count);
    return `
      <div class="dff-mile ${done ? 'done' : ''}">
        <div class="dff-mile-top">
          <span>${esc(ms.title)} (${ms.count}枚)</span>
          <span class="dff-mile-tag">${done ? '已达成' : `+${ms.coins} 渔币`}</span>
        </div>
        <div class="dff-mile-desc">${esc(ms.desc)}</div>
      </div>`;
  }).join('');

  const filtersHtml = MEDALLION_ZONES.map(z =>
    `<button type="button" class="dff-chip ${modalZone === z.id ? 'active' : ''}" data-zone="${z.id}">${esc(z.label)}</button>`
  ).join('');

  const cardsHtml = filtered.map(m => {
    const done = save.collected.includes(m.id);
    return `
      <div class="dff-card ${done ? 'done' : ''}">
        <div>
          <div class="dff-card-head">
            <div>
              <div class="dff-card-no">NO.${m.no} &middot; ${esc(m.zoneLabel)}</div>
              <div class="dff-card-name">${esc(m.name)}</div>
            </div>
            <span class="dff-badge ${done ? 'blue' : ''}">${done ? `${svg('check', 12)} 已收集` : (m.elevated ? `${svg('up', 12)} 高处` : '待探索')}</span>
          </div>
          <p class="dff-card-clue">${esc(m.clue)}</p>
        </div>
        <div class="dff-card-foot">
          <span class="dff-card-meta">${m.elevated ? '建议攀爬或喷气背包' : '步行/骑行可达'} &middot; +60 渔币</span>
          <button type="button" class="dff-pill-btn ${done ? 'ghost' : ''}" data-jump-medallion="${m.id}">一键靠近</button>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="dff-summary">
      <div class="dff-stat">
        <div class="dff-stat-label">大丰金鹿印记</div>
        <div class="dff-stat-val">${got} / ${MEDALLIONS.length}</div>
        <div class="dff-stat-hint">探索进度 ${pct}%</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">当前探索称号</div>
        <div class="dff-stat-val" style="font-size:17px">${esc(getTitle())}</div>
        <div class="dff-stat-hint">集齐 5 / 15 / 30 枚解锁里程碑</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">高空与屋顶金印</div>
        <div class="dff-stat-val">${MEDALLIONS.filter(m => m.elevated && save.collected.includes(m.id)).length} / ${MEDALLIONS.filter(m => m.elevated).length}</div>
        <div class="dff-stat-hint">靠近 18m 触发微光提示音</div>
      </div>
    </div>
    <div class="dff-miles">${milesHtml}</div>
    <div class="dff-filters">${filtersHtml}</div>
    <div class="dff-grid">${cardsHtml}</div>`;
}

function renderStuntsTab() {
  const s = save.stunts;
  const boxes = Object.entries(STUNT_LABELS).map(([k, label]) => `
    <div class="dff-stunt-box">
      <div class="dff-stunt-name">${esc(label)}</div>
      <div class="dff-stunt-cnt">${s.counts[k] || 0}</div>
    </div>`).join('');

  return `
    <div class="dff-summary">
      <div class="dff-stat">
        <div class="dff-stat-label">单次最高连击分</div>
        <div class="dff-stat-val">${s.bestCombo} pts</div>
        <div class="dff-stat-hint">最高 ${s.bestChain} 连击 &middot; 500 分起奖渔币</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">累计街头特技积分</div>
        <div class="dff-stat-val">${s.totalScore}</div>
        <div class="dff-stat-hint">累计结算 ${s.totalCombos} 次连击</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">实时触发指南</div>
        <div class="dff-stat-val" style="font-size:14px;line-height:1.45">漂移 &middot; 翘头 &middot; 氮气 &middot; 翻越 &middot; 飞行</div>
        <div class="dff-stat-hint">连续衔接动作倍率最高 2.5 倍</div>
      </div>
    </div>
    <div class="dff-stunt-grid">${boxes}</div>`;
}

function renderEventsTab() {
  const activeId = cityEv.active?.id || '';
  const listHtml = CITY_EVENTS.map(ev => {
    const isNow = activeId === ev.id;
    const count = save.eventsCompleted[ev.id] || 0;
    const rem = isNow ? Math.ceil(cityEv.active.remaining) : 0;
    const timeStr = isNow ? `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, '0')}` : '';
    return `
      <div class="dff-evcard ${isNow ? 'active' : ''}">
        <div class="dff-evcard-left">
          <div class="dff-evcard-ico">${svg(ev.icon, 18)}</div>
          <div style="min-width:0">
            <h4 class="dff-evcard-title">${esc(ev.title)} ${isNow ? `<span class="dff-badge blue" style="margin-left:6px">${cityEv.active.completed ? '本轮已完成' : `进行中 ${timeStr}`}</span>` : ''}</h4>
            <p class="dff-evcard-desc">${esc(ev.desc)}</p>
            <div class="dff-evcard-reward">${esc(ev.rewardText)} &middot; 累计完成 ${count} 次</div>
          </div>
        </div>
        <div class="dff-evcard-acts">
          ${isNow && !cityEv.active.completed
            ? `<button type="button" class="dff-pill-btn" data-ev-go="${ev.id}">前往现场</button>`
            : `<button type="button" class="dff-pill-btn" data-ev-start="${ev.id}">立即触发</button>`}
        </div>
      </div>`;
  }).join('');

  return `
    <div class="dff-summary">
      <div class="dff-stat">
        <div class="dff-stat-label">当前全城奇遇</div>
        <div class="dff-stat-val" style="font-size:15px">${esc(activeId ? (CITY_EVENTS.find(e => e.id === activeId)?.short || '进行中') : '等待自然刷新')}</div>
        <div class="dff-stat-hint">探索满 150 秒自动开启或随时手动触发</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">累计完成奇遇</div>
        <div class="dff-stat-val">${save.totalEventsDone}</div>
        <div class="dff-stat-hint">覆盖 5 类大丰限定全城动态事件</div>
      </div>
      <div class="dff-stat">
        <div class="dff-stat-label">河畔垂钓增幅</div>
        <div class="dff-stat-val" style="font-size:16px">${activeId === 'river_boil' ? '鱼群沸腾中' : '常规水域'}</div>
        <div class="dff-stat-hint">沸腾期间二卯酉河稀有度提升</div>
      </div>
    </div>
    <div class="dff-evlist">${listHtml}</div>`;
}

function renderModal() {
  const el = ensureModal();
  if (!el) return;
  const bodyHtml = modalTab === 'medallions'
    ? renderMedallionsTab()
    : modalTab === 'stunts'
      ? renderStuntsTab()
      : renderEventsTab();

  el.innerHTML = `
    <div class="dff-modal">
      <div class="dff-head">
        <div class="dff-head-left">
          <div class="dff-brand">${svg('compass', 20)}</div>
          <div>
            <h2 class="dff-title">大丰探索手册</h2>
            <p class="dff-sub">金鹿寻宝 ${save.collected.length}/30 &middot; 街头特技最高 ${save.stunts.bestCombo} pts &middot; 全城动态奇遇</p>
          </div>
        </div>
        <button type="button" class="dff-close" data-act="close" aria-label="关闭">${svg('close', 16)}</button>
      </div>
      <div class="dff-tabs">
        <button type="button" class="dff-tab ${modalTab === 'medallions' ? 'active' : ''}" data-tab="medallions">${svg('coin', 14)} 金鹿寻宝 (${save.collected.length}/30)</button>
        <button type="button" class="dff-tab ${modalTab === 'stunts' ? 'active' : ''}" data-tab="stunts">${svg('bolt', 14)} 街头特技纪录</button>
        <button type="button" class="dff-tab ${modalTab === 'events' ? 'active' : ''}" data-tab="events">${svg('spark', 14)} 今日全城奇遇</button>
      </div>
      <div class="dff-body">${bodyHtml}</div>
    </div>`;

  el.querySelector('[data-act="close"]')?.addEventListener('click', () => closeFunHub());
  el.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      modalTab = btn.getAttribute('data-tab') || 'medallions';
      renderModal();
    });
  });
  el.querySelectorAll('[data-zone]').forEach(btn => {
    btn.addEventListener('click', () => {
      modalZone = btn.getAttribute('data-zone') || 'all';
      renderModal();
    });
  });
  el.querySelectorAll('[data-jump-medallion]').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = MEDALLIONS.find(item => item.id === btn.getAttribute('data-jump-medallion'));
      if (!m) return;
      closeFunHub();
      jumpToPoint({ x: m.tx, z: m.tz, yaw: m.yaw, th: m.th || 0, pitch: m.elevated ? 0.25 : 0.04 });
      showFunToast(`已靠近 · ${m.name}`, m.elevated ? '向上抬头寻找金印微光' : '金鹿印记就在前方不远处', 3200);
    });
  });
  el.querySelectorAll('[data-ev-start]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-ev-start');
      triggerCityEvent(id);
      renderModal();
    });
  });
  el.querySelectorAll('[data-ev-go]').forEach(btn => {
    btn.addEventListener('click', () => goToActiveEvent());
  });
}

// ---------- Public API Exports ----------
export function initCityFun(options = {}) {
  deps = { ...options };
  if (initialized) return cityFunState();
  initialized = true;
  if (typeof document !== 'undefined') {
    injectStyles();
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modalOpen) {
        closeFunHub();
        e.preventDefault();
      }
    });
  }
  buildWorldAssets();
  return cityFunState();
}

export function cityFunFrame(dt, p, drive, sim, hidden = false) {
  if (!initialized) initCityFun(deps);
  if (!p || !Number.isFinite(dt)) return;
  const stepDt = clamp(dt, 0, 0.1);
  const time = Number.isFinite(sim?.time) ? sim.time : (defaultSim?.time || performance.now() * 0.001);

  updateMedallions(stepDt, p, time);
  updateBursts(stepDt);
  updateStunts(stepDt, p, drive, hidden || modalOpen);
  updateCityEvents(stepDt, p, time, hidden || modalOpen);
}

export function openFunHub(tab) {
  if (tab && ['medallions', 'stunts', 'events'].includes(tab)) modalTab = tab;
  if (typeof deps.onOpen === 'function') deps.onOpen();
  const el = ensureModal();
  if (!el) return;
  modalOpen = true;
  renderModal();
  el.classList.add('open');
}

export function closeFunHub() {
  if (!modalOpen) return;
  modalOpen = false;
  modalBackdropEl?.classList.remove('open');
  if (typeof deps.onClose === 'function') deps.onClose();
}

export function funModalOpen() {
  return modalOpen;
}

export function cityFunState() {
  return {
    medallionsFound: save.collected.length,
    medallionsTotal: MEDALLIONS.length,
    title: getTitle(),
    milestonesClaimed: [...save.milestonesClaimed],
    stuntBestCombo: save.stunts.bestCombo,
    stuntBestChain: save.stunts.bestChain,
    stuntTotalScore: save.stunts.totalScore,
    comboActive: combo.active,
    comboScore: combo.score,
    comboChain: combo.chain,
    activeEvent: cityEv.active
      ? {
          id: cityEv.active.id,
          title: CITY_EVENTS.find(e => e.id === cityEv.active.id)?.title || '',
          remaining: Math.round(cityEv.active.remaining),
          completed: cityEv.active.completed,
          riverBoilBonus: cityEv.active.id === 'river_boil' && !cityEv.active.completed
        }
      : null,
    totalEventsDone: save.totalEventsDone,
    modalOpen
  };
}

// Programmatic coordinate self-check helper (for QA & map verification)
export function verifyMedallionCoords() {
  return MEDALLIONS.map(m => {
    const inBounds = townBounds(m.x, m.z, 0) && townBounds(m.tx, m.tz, 0);
    const isWet = wet(m.x, m.z, 0.25) || wet(m.tx, m.tz, 0.25);
    const blocked = !withinSchool(m.x, m.z) && collisionCity(m.x, m.z, 0.28, m.hOffset);
    const dropBlocked = !withinSchool(m.tx, m.tz) && collisionCity(m.tx, m.tz, 0.28, (m.th || 0) + 0.15);
    return {
      id: m.id,
      name: m.name,
      elevated: m.elevated,
      inBounds,
      isWet,
      blocked,
      dropBlocked,
      ok: inBounds && !isWet && !blocked && !dropBlocked
    };
  });
}
