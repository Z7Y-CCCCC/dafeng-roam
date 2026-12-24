// Dafeng Roam — 「大丰心动日志 · 都市浪漫约会线」
// Strictly 6 wholesome adult town professionals in Dafeng (Persona / Stardew Valley urban warmth).
// Features:
// 1. 6 Adult Town Romanceable Characters synced with npcData.js appearances & roles.
// 2. 4-Tier Heartfelt Affinity & Authentic Dafeng Gift System persisted in localStorage['df.romance.v1'],
//    spending real 渔币 via fishing.js (spendFishingCoins / fishingState).
// 3. 4 Playable 3D Scenic City Date Scenarios (二卯酉河蓝调晚风漫步, 明德湖/日月湖白天鹅双人游船,
//    二卯酉河畔 105m 热气球夕阳之约, 星光烟花专属浪漫夜) with live 3D date partner, venue props,
//    3-beat branching visual-novel dialogue, 1-click「双人合影」, and「大丰心动纪念章」.
// 4. Strictly Apple DESIGN.md Light UI (#ffffff, #f5f5f7, rgba(255,255,255,0.88), #1d1d1f,
//    #6e6e73, 1px solid #e0e0e0, single #0066cc CTA, #d6336c ONLY for small heart affinity icons,
//    zero dark panels, zero gradients, zero Unicode emojis).

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { person } from './peopleRig.js';
import { PI, TAU, clamp, groundHeight } from './layout.js';
import { terrainY } from './terrain.js';
import { NPC_BY_ID } from './npcData.js';
import {
  DAFENG_FOODS,
  launchSkyLantern,
  launchRiverLantern,
  triggerFireworksShow
} from './dafengLife.js';
import {
  fishingState as defaultFishingState,
  spendFishingCoins as defaultSpendFishingCoins
} from './fishing.js';

const SAVE_KEY = 'df.romance.v1';
const FISHING_SAVE_KEY = 'df.fishing.v1';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const FOOD_BY_ID = Object.fromEntries((DAFENG_FOODS || []).map(f => [f.id, f]));

// =========================================================================
// 1. Monochrome 1.5px Inline SVG Icons (Zero Unicode Emojis)
// =========================================================================
const SVG_PATHS = {
  heart: '<path d="M12 20.4s-7.4-4.7-9.2-9.1C1.5 8 3.8 4.6 7.3 4.6c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.5 0 5.8 3.4 4.5 6.7-1.8 4.4-9.2 9.1-9.2 9.1z"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M2.5 9h19M12 9v11M12 9c-1.6-3-5.2-3.2-5.2-1s3.6 1 5.2 1zm0 0c1.6-3 5.2-3.2 5.2-1s-3.6 1-5.2 1z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3.2v3.2M16 3.2v3.2"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.2"/><path d="M4.2 6.8L12 12.6l7.8-5.8"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-2h4.6l1.2 2h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3"/>',
  pin: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
  spark: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/>',
  wave: '<path d="M2 15.5c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M5 11.5c2-4 5.5-6 9-6 1.5 0 2.8.8 3.2 2.2.3 1.1-.4 2.2-1.5 2.4l-2.7.4"/>',
  balloon: '<path d="M12 3a6.5 6.5 0 0 1 6.5 6.5c0 3.6-2.8 6.5-4.5 8h-4c-1.7-1.5-4.5-4.4-4.5-8A6.5 6.5 0 0 1 12 3z"/><path d="M10 19.5h4v2h-4zM12 3v14.5"/>',
  lantern: '<path d="M7 7a5 5 0 0 1 10 0l-1.5 9h-7L7 7Z"/><path d="M9 16h6M12 19v2M12 2v2"/>',
  medal: '<circle cx="12" cy="10" r="5.5"/><path d="M9 14.8L7.5 21l4.5-2.2L16.5 21 15 14.8"/>',
  check: '<path d="M5 12.8l4.5 4.5L19 7.2"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5z"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a2 2 0 0 1 0-4h4.5A3.5 3.5 0 0 0 21 8.5C21 5.4 17 3 12 3z"/>',
  flower: '<circle cx="12" cy="12" r="2.2"/><path d="M12 4.5a2.6 2.6 0 0 1 2.4 3.9 2.6 2.6 0 0 1 3.7 3.2 2.6 2.6 0 0 1-3.7 3.2 2.6 2.6 0 0 1-4.8 0 2.6 2.6 0 0 1-3.7-3.2 2.6 2.6 0 0 1 3.7-3.2A2.6 2.6 0 0 1 12 4.5z"/>'
};

function iconSvg(name, size = 16, filled = false) {
  const path = SVG_PATHS[name] || SVG_PATHS.spark;
  const fillAttr = filled ? 'currentColor' : 'none';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${fillAttr}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

// =========================================================================
// 2. 4-Tier Affinity Ladder, Authentic Dafeng Gifts & 4 Scenic Date Venues
// =========================================================================
export const ROMANCE_TIERS = [
  { level: 0, id: 'meet', label: '初识', min: 0, max: 29, nextMin: 30, desc: '在大丰街巷偶然相遇的温暖开端' },
  { level: 1, id: 'crush', label: '心动好友', min: 30, max: 69, nextMin: 70, desc: '愿意分享日常灵感与私藏机位的默契伙伴' },
  { level: 2, id: 'promise', label: '浪漫约定', min: 70, max: 119, nextMin: 120, desc: '把黄昏与星夜留给彼此的心动约定' },
  { level: 3, id: 'partner', label: '大丰同行伴侣', min: 120, max: 9999, nextMin: 120, desc: '从二卯酉河到黄海湿地的长久同行伴侣' }
];

export function getTierForAffinity(points) {
  const v = Math.max(0, Math.floor(Number(points) || 0));
  for (let i = ROMANCE_TIERS.length - 1; i >= 0; i--) {
    if (v >= ROMANCE_TIERS[i].min) return ROMANCE_TIERS[i];
  }
  return ROMANCE_TIERS[0];
}

export const ROMANCE_GIFTS = [
  {
    id: 'cold_brew',
    name: '海风冷萃咖啡',
    price: 18,
    source: '二卯酉河畔手冲咖啡亭',
    desc: '低温慢萃 12 小时的清冽冷萃，带着微甜柑橘尾韵，适合街拍与深夜设计提神。'
  },
  {
    id: 'haijun-chestnut',
    name: FOOD_BY_ID['haijun-chestnut']?.name || '海俊糖炒栗子',
    price: FOOD_BY_ID['haijun-chestnut']?.price || 20,
    source: FOOD_BY_ID['haijun-chestnut']?.stall || '恒生菜场海俊板栗铺',
    desc: '刚出锅的开口迁西油栗，揣在纸袋里暖手又甜糯，是老城傍晚最治愈的香气。'
  },
  {
    id: 'hengbei-pear',
    name: FOOD_BY_ID['hengbei-pear']?.name || '恒北早酥梨',
    price: FOOD_BY_ID['hengbei-pear']?.price || 15,
    source: FOOD_BY_ID['hengbei-pear']?.stall || '恒北村梨园鲜果摊',
    desc: '果肉雪白无渣、清甜润嗓的大丰恒北早酥梨，唱完一整个傍晚的歌最解渴。'
  },
  {
    id: 'vinyl_record',
    name: '黑胶唱片',
    price: 32,
    source: '日月湖独立音乐市集',
    desc: '收录独立民谣与夏夜海风器乐的 12 寸彩胶唱片，唱针落下满室温柔。'
  },
  {
    id: 'fish-noodle',
    name: FOOD_BY_ID['fish-noodle']?.name || '大丰鱼汤面',
    price: FOOD_BY_ID['fish-noodle']?.price || 22,
    source: FOOD_BY_ID['fish-noodle']?.stall || '健康东路老面馆',
    desc: '鲫鱼与鳝骨熬成奶白浓汤，配一箸细滑手工面，写生画完喝一口从头暖到脚。'
  },
  {
    id: 'sketch_postcard',
    name: '手绘明信片',
    price: 16,
    source: '卯酉书局文创柜',
    desc: '300 克棉浆水彩纸印制的大丰老桥与图书馆插画明信片，适合珍藏夹进书页。'
  },
  {
    id: 'baiju-candy',
    name: FOOD_BY_ID['baiju-candy']?.name || '白驹酥糖',
    price: FOOD_BY_ID['baiju-candy']?.price || 20,
    source: FOOD_BY_ID['baiju-candy']?.stall || '白驹水浒街老字号糖坊',
    desc: '百年非遗黑芝麻麦芽酥糖，入口酥香不粘牙，最适合配着午后清茶静静翻书。'
  },
  {
    id: 'brown-sugar-ciba',
    name: FOOD_BY_ID['brown-sugar-ciba']?.name || '红糖糍粑',
    price: FOOD_BY_ID['brown-sugar-ciba']?.price || 16,
    source: FOOD_BY_ID['brown-sugar-ciba']?.stall || '吾悦广场手推小吃车',
    desc: '外酥里糯淋上古法红糖浆与现炒黄豆粉，逛完潮玩展来一份元气瞬间满格。'
  },
  {
    id: 'lotus-balls',
    name: FOOD_BY_ID['lotus-balls']?.name || '藕粉圆子',
    price: FOOD_BY_ID['lotus-balls']?.price || 16,
    source: FOOD_BY_ID['lotus-balls']?.stall || '名都步行街糖水铺',
    desc: '晶莹微褐的手工藕粉圆子，桂花馅香甜软糯，像江南水乡的一句轻柔问候。'
  },
  {
    id: 'tulip_bookmark',
    name: '郁金香干花书签',
    price: 24,
    source: '荷兰花海手工标本坊',
    desc: '真实押制荷兰花海红黄郁金香花瓣的透明流苏书签，把整个春天留在指尖。'
  }
];

const GIFT_BY_ID = Object.fromEntries(ROMANCE_GIFTS.map(g => [g.id, g]));

export const ROMANCE_VENUES = [
  {
    id: 'river_walk',
    name: '二卯酉河 · 蓝调晚风漫步',
    shortName: '二卯酉河晚风漫步',
    icon: 'lantern',
    affinityGain: 35,
    timePreset: 3, // dusk/night blue hour
    timeLabel: '蓝调夜色',
    photoLabel: '双人夜景合影',
    badgeUnlock: false,
    locationLabel: '二卯酉河 · 人民桥西侧亲水栈台',
    desc: '人民桥灯带在水面拉出细碎流光，与同行的人并肩走过垂柳晚风，聊尽大丰的夜色与心事。',
    jump: { x: 2626.34, z: 858.0, yaw: -1.94, pitch: 0.04 },
    partnerOffset: { fwd: 2.35, right: 0.62 }
  },
  {
    id: 'swan_boat',
    name: '丰中明德湖 / 日月湖 · 白天鹅双人游船',
    shortName: '白天鹅双人游船',
    icon: 'wave',
    affinityGain: 40,
    timePreset: 2, // golden sunset
    timeLabel: '落日湖光',
    photoLabel: '双人湖畔合影',
    badgeUnlock: false,
    locationLabel: '日月湖亲水码头（与明德湖同源湖光）',
    desc: '落日把湖面染成柔软的橘金色，洁白的白天鹅游船轻轻泊在岸边，荡开两圈只属于此刻的涟漪。',
    jump: { x: 26706.2, z: -2910.4, yaw: -0.62, pitch: 0.04, level: 0.08 },
    partnerOffset: { fwd: 2.3, right: 0.68 }
  },
  {
    id: 'balloon_sunset',
    name: '二卯酉河畔 · 105m 热气球夕阳之约',
    shortName: '105m 热气球夕阳之约',
    icon: 'balloon',
    affinityGain: 45,
    timePreset: 2, // golden hour
    timeLabel: '橘海黄昏',
    photoLabel: '夕阳云端合影',
    badgeUnlock: false,
    locationLabel: '二卯酉河畔 · 105m 观景热气球坪',
    desc: '暖红与象牙白的热气球在二卯酉河畔徐徐升至百米晴空，风把整个大丰的金色街巷铺在脚下。',
    jump: { x: 2776.5, z: 874.2, yaw: -1.52, pitch: 0.14 },
    partnerOffset: { fwd: 2.4, right: 0.65 }
  },
  {
    id: 'starlight_fireworks',
    name: '星光烟花 · 专属浪漫夜',
    shortName: '星光烟花浪漫夜',
    icon: 'spark',
    affinityGain: 50,
    timePreset: 3, // starry night
    timeLabel: '璀璨星夜',
    photoLabel: '星空烟花合影',
    badgeUnlock: true,
    locationLabel: '鸿基汇金星光广场 · 人民桥南岸',
    desc: '在满天 3D 星空烟花与成双升空的许愿孔明灯下定格心动瞬间，解锁专属「大丰心动纪念章」。',
    jump: { x: 2793.2, z: 714.0, yaw: -0.25, pitch: 0.22 },
    partnerOffset: { fwd: 2.45, right: 0.65 }
  }
];

const VENUE_BY_ID = Object.fromEntries(ROMANCE_VENUES.map(v => [v.id, v]));

// =========================================================================
// 3. 6 Adult Town Professionals (Strictly Adult, Zero School Students)
// =========================================================================
function syncAppearance(npcId, fallback) {
  const base = NPC_BY_ID?.[npcId]?.appearance;
  return base ? { ...fallback, ...base } : fallback;
}

export const ROMANCE_NPCS = [
  {
    id: 'suyao',
    name: '苏瑶',
    role: '人民桥独立街拍摄影师',
    monogram: '苏',
    icon: 'camera',
    locationName: '人民桥 / 鸿基汇金购物公园',
    bio: '常年背着复古定焦相机在大丰老城扫街的独立摄影师，擅长捕捉蓝调时刻与人群里最真诚的微光。',
    appearance: syncAppearance('suyao', {
      female: true, top: '#323f4d', pants: '#5c554d', faceSlot: 0, scale: 0.98, accent: '#f09d51', idlePose: 'hip'
    }),
    photoPose: 'hip',
    favorites: ['cold_brew', 'haijun-chestnut'],
    favReactions: {
      cold_brew: '居然是二卯酉河畔那家海风冷萃！你连我修图前一定要喝微酸手冲这点都记住了，今天的黄金光线我分你一半。',
      'haijun-chestnut': '热乎乎的海俊糖炒栗子！刚刚站在桥头吹晚风手指都凉了，捧在手里又甜又暖，谢谢你总懂这些细微的小事。'
    },
    normalReaction: '谢谢你的心意！在大丰街头拍了这么久，能有人这样用心记挂着，比抓拍到满分日落还要开心。',
    commemorativeBadge: {
      id: 'rom_badge_suyao',
      name: '大丰心动纪念章 · 苏瑶胶片印',
      note: '烟花落幕时苏瑶悄悄按下快门，把你们并肩看星空的侧影洗成了独一无二的银盐底片。'
    },
    letters: [
      {
        tier: 1,
        title: '人民桥底片里多出来的一个人',
        body: '整理这个月在大丰拍的街景时，发现不知从哪天起，镜头里不再只有桥拱和晚霞，总有一个熟悉的身影站在画幅最舒服的三分线上。下次日落前二十分钟，还愿意当我专属的同行模特吗？'
      },
      {
        tier: 2,
        title: '关于 35mm 与你的距离',
        body: '摄影书上说 35mm 是最接近人眼与心跳的焦段。以前我习惯隔着取景框观察整座小城，认识你之后才发现，放下相机和你并肩吹二卯酉河的风，原来比任何一张照片都更值得反复回看。'
      },
      {
        tier: 3,
        title: '把大丰的四季都拍给彼此',
        body: '春天的郁金香、夏夜的河灯、秋日的板栗香、冬晨的薄雾——我的相册还有很长很长的空白页，想和你一起在大丰的每个街角慢慢填满。往后余生，你不用摆姿势，我一直都在你身旁。'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '快看人民桥的斜拱倒影，蓝调时刻刚好落在水面正中央！不过比起取景框里的灯火，我更想听听——今晚吹着河风，你心里第一个浮现的念头是什么？',
          choices: [
            { text: '觉得有你在身边，连普通河岸都像电影截图', bonus: 4, reply: '真会说话……害我连快门都忘了按。那就别当电影截图了，把此刻留成我们自己的实景记忆吧。' },
            { text: '想请你帮我把这片晚风拍进胶片里', bonus: 3, reply: '好呀，不过我有个条件——拍完这张，下一卷胶片得由你来掌镜拍我们俩的合照。' }
          ]
        },
        {
          line: '其实我刚回大丰做独立摄影工作室时，总担心小城节奏慢、拍不出大都市的张力。直到和你一起走完这几条老街，才发现温柔和烟火气才是镜头最诚实的答案。',
          choices: [
            { text: '因为你的眼睛总能发现城市里最温柔的细节', bonus: 4, reply: '被你这样认真肯定，我今天修图都有使不完的劲儿了。走慢一点，我想再多记住几秒你笑起来的样子。' },
            { text: '以后每次发现新机位，第一个叫我陪你去', bonus: 5, reply: '一言为定！我的私人大丰机位清单里，从今晚起副摄影师的位置只留给你。' }
          ]
        },
        {
          line: '晚风把桥上的光吹皱了，但我心里却安静得很。谢谢你陪我走完二卯酉河这一段蓝调夜色——待会儿，要不要借着河灯一起拍张双人夜景合影？',
          closing: '苏瑶笑着替你理了理被晚风吹乱的衣领，将手里的相机轻轻转向你们身后的桥影流光。'
        }
      ],
      swan_boat: [
        {
          line: '湖风比河畔还要开阔呢！白天鹅游船随着水波轻轻摇晃，落日把你的轮廓镀了一层柔金边——这画面简直是我最想收藏的私房明信片。',
          choices: [
            { text: '那今天你休息，换我来负责划船和看风景', bonus: 4, reply: '哇，居然有人主动承包体力活！那我就安安心心坐在你旁边，专注看湖光，也专注看你。' },
            { text: '如果风再慢一点，好像能一直漂到天黑', bonus: 5, reply: '天黑了也没关系，湖岸路灯一亮起来，水面会浮出一片星海，我陪你慢慢晃回码头。' }
          ]
        },
        {
          line: '平时接商业拍摄总要追着时间跑，很少有这样什么都不赶的傍晚。听着船舷轻轻拍水的声音，我忽然觉得，所谓理想生活大概就是眼前这幅模样。',
          choices: [
            { text: '以后每个忙碌的周末，我都约你来湖边放空', bonus: 5, reply: '说好了哦，不准爽约。我会带两杯海风冷萃，你只管带着好心情赴约。' },
            { text: '把这片橘色湖面当成我们秘密的充电站吧', bonus: 4, reply: '满分命名！只要和你在一起，电量好像不用插线就自动满格了。' }
          ]
        },
        {
          line: '船头拐过一道金光，水鸟贴着湖面掠向远方。能和你在这样的夕阳里同船看风景，是我今年最心动的一次快门。',
          closing: '苏瑶将指尖轻触温热的湖风，朝你扬起明朗而温柔的微笑。'
        }
      ],
      balloon_sunset: [
        {
          line: '热气球一升空，整个二卯酉河与大丰老城都变成微缩模型了！105 米的高空视野太震撼——站这么高，会不会有一点点心跳加速？',
          choices: [
            { text: '心跳加速不是因为恐高，是因为身旁站着你', bonus: 5, reply: '……犯规了啊你！高空风这么大，我脸红得连晚霞都盖不住了。' },
            { text: '有你在旁边握着吊篮扶手，我一点也不慌', bonus: 4, reply: '那就靠我近一点！高空的风虽然清凉，但热气球火焰暖融融的，很安心。' }
          ]
        },
        {
          line: '从云端往下看，我们一起去过的街口、买过板栗的小摊全连成了一条会发光的线。以前我总想往更远的城市飞，现在却觉得，有你的大丰就已经是我想停靠的风景。',
          choices: [
            { text: '无论留在小城还是去看世界，我都想和你同行', bonus: 5, reply: '听见这句话，感觉连头顶这片云海都在替我们鼓掌。谢谢你把未来也温柔地放进了我的镜头里。' },
            { text: '那等落日沉下去前，我们许一个高空心愿吧', bonus: 4, reply: '好，我闭上眼了——我的愿望很简单，愿明年今日，身旁还是你。' }
          ]
        },
        {
          line: '最后一缕橘红晚霞正缓缓铺满地平线，105 米高的微风替我们听见了这一句真心话。落地后，别忘了把这张夕阳云端合影收进心动日志。',
          closing: '在暖橘色的天空里，苏瑶轻轻与你碰了碰肩，眼底盛满璀璨余晖。'
        }
      ],
      starlight_fireworks: [
        {
          line: '第一束烟花升空了！快抬头——珊瑚金和樱花粉在夜空里炸开的时候，整座大丰都在你眼睛里亮起来了。',
          choices: [
            { text: '烟花很亮，但我还是忍不住先看向你', bonus: 5, reply: '巧了，我刚刚也在烟花最亮的那一秒偷偷侧头看你。这算不算双向奔赴的构图？' },
            { text: '我们一起放一盏写着彼此名字的孔明灯吧', bonus: 4, reply: '太浪漫了！等烟花声稍停，我们就看那盏暖光灯顺着海风慢慢飞进星空。' }
          ]
        },
        {
          line: '其实我提前准备了一枚小小的「大丰心动纪念章」，里面嵌着我亲手洗印的星夜微缩胶片。一直想找一个足够闪亮的夜晚亲手交给你，今晚再合适不过了。',
          choices: [
            { text: '我会把它当成在大丰最珍贵的宝物收好', bonus: 5, reply: '那就拉钩盖章！无论以后走到哪里，这枚星夜胶片印都会记得今晚的烟花与心跳。' },
            { text: '谢谢你苏瑶，今晚是我最难忘的一夜', bonus: 4, reply: '以后还会有更多比今晚更温暖的夜晚，因为我们才刚刚翻开故事的第一章呢。' }
          ]
        },
        {
          line: '漫天银柳烟花缓缓坠落，孔明灯正载着心愿升向北纬 33 度的星海。今晚的「大丰心动纪念章」已经交到你手心里了。',
          closing: '苏瑶将微温的纪念章放入你的掌心，烟花余光将你们的影子温柔地拉在一起。'
        }
      ]
    }
  },
  {
    id: 'xiaoman',
    name: '顾小满',
    role: '日月湖独立乐队吉他手',
    monogram: '满',
    icon: 'music',
    locationName: '大丰港城 · 日月湖亲水广场',
    bio: '在日月湖畔写歌弹唱的独立乐队主音吉他手，随身带着木吉他与便携录音笔，把海风与湖波谱成治愈旋律。',
    appearance: syncAppearance('xiaoman', {
      female: true, top: '#d99848', pants: '#3a546d', faceSlot: 2, scale: 0.96, accent: '#f0b854', idlePose: 'peace'
    }),
    photoPose: 'peace',
    favorites: ['hengbei-pear', 'vinyl_record'],
    favReactions: {
      'hengbei-pear': '哇，是脆甜的恒北早酥梨！刚排练完三首新歌嗓子正干呢，你简直像我的私人巡演护嗓天使，甜到心里啦！',
      vinyl_record: '这张限量黑胶我找了好久！你居然在大丰市集淘到了——今晚回排练室第一件事，就是泡两杯热茶和你从头听到尾！'
    },
    normalReaction: '谢谢你呀！收到你的礼物，脑海里立刻蹦出一段轻快的大调和弦，回头写进新歌送你听！',
    commemorativeBadge: {
      id: 'rom_badge_xiaoman',
      name: '大丰心动纪念章 · 小满星夜拨片',
      note: '顾小满在星夜烟花下亲手刻上日期的枫木吉他拨片，每一声扫弦都藏着心动节拍。'
    },
    letters: [
      {
        tier: 1,
        title: '写给日月湖听众的半段副歌',
        body: '今天调琴时无意间弹了一段很轻的分解和弦，乐队鼓手问我歌名叫什么，我脑子里突然晃过你在湖边听歌时微微点头的样子。等我把歌词写完整，你一定要当第一个听众哦。'
      },
      {
        tier: 2,
        title: '排练室里多备了一只耳机',
        body: '以前我总觉得独立音乐人要习惯一个人在海风里写歌，可认识你之后，我开始在吉他包侧袋里常备一副双人分线耳机。原来好听的旋律，分享给对的人才会真正发光。'
      },
      {
        tier: 3,
        title: '我们的专属安可曲',
        body: '如果在大丰的每一天都是一首民谣，那遇见你就是整张专辑最动人的转调。不需要万人体育馆的荧光海，只要你在湖风里轻轻哼着和声，这首歌我愿意为你弹唱一辈子。'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '二卯酉河晚上的水声特别有节奏感，像每分钟 76 拍的慢板鼓点！我把吉他留在排练室了，今晚什么也不弹，只想专心听你聊聊天。',
          choices: [
            { text: '和你散步本身就像一首很舒服的夜曲', bonus: 4, reply: '嘿嘿，那这首夜曲的作词作曲必须署我们两个人的名字！' },
            { text: '你平时写歌卡壳的时候，也会来河边吹风吗？', bonus: 3, reply: '会呀，以前是一个人对着水面发呆，现在发现只要你在旁边走着，灵感自己就会跑出来。' }
          ]
        },
        {
          line: '下个月乐队想在日月湖办一场小型露天民谣夜，我偷偷留了一首还没公开的新歌，主题就是大丰的蓝调晚风和一场不期而遇的心动。',
          choices: [
            { text: '那前排正中间的位置我先预订了', bonus: 5, reply: '不用抢票，我直接把最靠近湖风和星光的 VIP 席写上你的名字！' },
            { text: '等彩排的时候，我可以先偷偷听一遍吗？', bonus: 4, reply: '当然可以！甚至你想加一句歌词进来，我也全听你的。' }
          ]
        },
        {
          line: '晚风柔柔地掠过河面，好像把我们刚才的笑声都录进了夜色里。走之前，我们就在桥灯前拍一张双人夜景合影吧！',
          closing: '顾小满轻快地转了个身，眉眼弯弯地朝你比出经典的民谣手势。'
        }
      ],
      swan_boat: [
        {
          line: '欢迎登船！平时我都在日月湖岸边弹琴，今天还是第一次和你坐着白天鹅游船划进落日正中央，连白色斜拉桥的倒影都在脚边晃动呢！',
          choices: [
            { text: '水面这么亮，感觉像划在碎金子上面', bonus: 4, reply: '这句太有画面感了，我马上记进歌词备忘录里！你的比喻比我还会写诗。' },
            { text: '想听你迎着夕阳轻轻哼两句新歌', bonus: 5, reply: '好呀，那你靠近一点听——只有风声、水声和你的夜晚，清唱才最动听。' }
          ]
        },
        {
          line: '其实有时候演出完散场，人群一走空，湖边还是会有一点点孤单。但今天回头看见你认真替我挡风的样子，心里一下子满得溢出来了。',
          choices: [
            { text: '以后每场演出散场，我都等你一起吃宵夜回家', bonus: 5, reply: '说好了哦！我们要去吃热腾腾的糖炒栗子和鱼汤面，把每个夜晚都过得暖洋洋的。' },
            { text: '以后日月湖的风再大，都有我陪你一起听', bonus: 4, reply: '太犯规了……你这样说，我今晚回去能连写三首甜度超标的情歌！' }
          ]
        },
        {
          line: '夕阳沉进湖天交界线的那一刻，我终于想好新歌的名字了——就叫《与你同舟的北纬 33 度》。',
          closing: '顾小满靠在船舷边轻声哼起温柔的副歌，夕阳为她的发梢镀上琥珀光。'
        }
      ],
      balloon_sunset: [
        {
          line: '哇——105 米高空里的风声听起来像巨大的和弦共鸣！你看西边那朵被晚霞染红的云，是不是特别像一把漂浮在天空里的吉他？',
          choices: [
            { text: '你眼里万物都是音乐，而我眼里最亮的是你', bonus: 5, reply: '哎呀！在热气球上突然说这么让人心跳漏拍的话，我都不知道该抓稳扶手还是捂住脸了。' },
            { text: '在这么高的地方唱歌，全大丰的风都会听见吧', bonus: 4, reply: '那我就对着夕阳唱一句只让你懂的暗号，让云朵替我保密！' }
          ]
        },
        {
          line: '站在高空往下望，平时觉得好远的路程，原来彼此离得那么近。我忽然特别庆幸自己留在盐城大丰做音乐，不然怎么会在最美的黄昏里遇见你。',
          choices: [
            { text: '遇见你也是我来到这座城最幸运的旋律', bonus: 5, reply: '那我们就算正式组成全大丰最合拍的二人限定乐队啦，永不解散的那种！' },
            { text: '下次我们还要一起去海港听潮声', bonus: 4, reply: '好！我背着木吉他，你带着相机和恒北梨，从湖边一路漫游到黄海边。' }
          ]
        },
        {
          line: '金色暮光正温柔包裹着热气球，这一刻的鼓点是两颗靠得很近的心跳。',
          closing: '顾小满轻轻牵了牵你的袖口，与你一同望向远处渐次亮起的城市灯海。'
        }
      ],
      starlight_fireworks: [
        {
          line: '砰——！烟花绽放的鼓点比我听过的所有现场演出都震撼！快看我们一起放飞的那两盏孔明灯，正肩并肩往星星那边飘呢！',
          choices: [
            { text: '希望我们的心愿都能像天灯一样越飞越高', bonus: 4, reply: '一定会实现！因为我偷偷在灯面上写了「愿与身旁的人岁岁同行」。' },
            { text: '今晚的星光烟花，是我最喜欢的独家演唱会', bonus: 5, reply: '而且你是唯一受邀的贵宾，连星空都在帮我打追光灯呢！' }
          ]
        },
        {
          line: '趁烟花还亮着，伸出手——这枚我亲手打磨的「星夜拨片纪念章」送给你。以后不管什么时候看到它，都要记得日月湖边有个永远为你留着副歌的人。',
          choices: [
            { text: '我会一直带着它，也一直陪你听每一首歌', bonus: 5, reply: '拉钩！今晚的星光和烟花都替我们作证啦！' },
            { text: '谢谢你小满，这份心意比烟花更闪亮', bonus: 4, reply: '烟花会落下，但我们的旋律才刚刚奏响主歌呢。' }
          ]
        },
        {
          line: '最后五朵金色礼花同时照亮夜空，专属「大丰心动纪念章」已经在你掌心闪闪发光。',
          closing: '顾小满在星光下灿烂地笑着，晚风将远方的虫鸣与欢呼都酿成了温柔和声。'
        }
      ]
    }
  },
  {
    id: 'xiaoyu',
    name: '小雨',
    role: '大丰图书馆青年策展人/馆员',
    monogram: '雨',
    icon: 'book',
    locationName: '大丰图书馆外广场 · 卯酉书局旁',
    bio: '气质温润的大丰图书馆青年策展人，痴迷地方志、盐阜风物与独立书展，总能从旧书页里讲出动人的城市故事。',
    appearance: syncAppearance('xiaoyu', {
      female: true, top: '#6e76b8', pants: '#343b4e', faceSlot: 0, scale: 0.95, accent: '#8f84f2', idlePose: 'neutral'
    }),
    photoPose: 'peace',
    favorites: ['baiju-candy', 'sketch_postcard'],
    favReactions: {
      'baiju-candy': '是白驹老字号的黑芝麻酥糖！下午布置地方志展柜正需要一点甜意，配一盏清茶刚好，你总是这么细心体贴。',
      sketch_postcard: '这张手绘大丰明信片的纸纹好温柔！我正缺一枚夹在《盐阜旧志》里的书签，背面可以请你替我签个日期吗？'
    },
    normalReaction: '谢谢你的礼物，这份温暖我会像珍藏善本一样妥帖收进心底。有空常来图书馆三楼找我喝茶呀。',
    commemorativeBadge: {
      id: 'rom_badge_xiaoyu',
      name: '大丰心动纪念章 · 小雨藏书票',
      note: '小雨手刻铜版印制的双人星夜藏书票，落款写着「见字如晤，岁岁并肩」。'
    },
    letters: [
      {
        tier: 1,
        title: '三楼靠窗座位的隐形书签',
        body: '闭馆整理阅览室时，我习惯性地把南窗边光线最好的两个位置摆整齐。其实图书馆有数万册书，可每次你走近咨询台问起大丰旧事时，我都觉得那比读完一本好书更令人欣喜。'
      },
      {
        tier: 2,
        title: '关于「卯酉」与你的注脚',
        body: '古人以卯为东、酉为西，记述日升月落与河流走向。可自从我们一起漫步过晚风中的街巷，我忽然想在自己的策展笔记里添一条私心注脚：无论东西南北，你在的方向就是最温柔的归途。'
      },
      {
        tier: 3,
        title: '余生共读的一本长书',
        body: '我策过许多关于城市记忆的展览，却从未想过有一天自己也会成为别人故事里最被珍惜的篇章。如果人生是一部厚厚的线装书，我愿和你慢慢翻过春夏秋冬，一页都不跳过。'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '平时下班走出图书馆时天色已经暗了，很少有机会这样慢慢沿着二卯酉河散步。你知道吗，河面映出的这些暖灯，很像旧志里形容的「星桥不夜」。',
          choices: [
            { text: '听你讲故事，整条河好像都多了几百年温度', bonus: 4, reply: '那以后我每次读到有趣的盐阜掌故，都攒下来在晚风里讲给你一个人听，好不好？' },
            { text: '下班别总一个人赶路，以后我来接你散步', bonus: 5, reply: '……真的吗？那我明天整理书展时，大概从下午三点就会开始期待傍晚的钟声了。' }
          ]
        },
        {
          line: '策展工作其实很安静，大多数时候都在和旧照片、手稿打交道。可和你并肩走路的时候，我发现真实的当下比历史更动人。',
          choices: [
            { text: '因为现在的我们，也在写属于自己的城市记忆', bonus: 5, reply: '这句话写进前言里一定绝美。如果有一天办一场「大丰温柔瞬间」主题展，今晚绝对是压轴展品。' },
            { text: '静静走着不用多说话，我也觉得很安心', bonus: 4, reply: '嗯，能共享安静的人最难得。和你在一起，连沉默都带着淡淡书香。' }
          ]
        },
        {
          line: '夜风微凉，却让人心头温热。趁着人民桥灯光正好，我们一起拍一张留作书签的双人夜景合影吧。',
          closing: '小雨轻声一笑，将垂落耳际的长发别到耳后，温润的目光静静望向你。'
        }
      ],
      swan_boat: [
        {
          line: '湖水泛起细碎的金波，白天鹅游船轻轻往前滑行，倒真有几分「舟行碧波上，人在画中游」的诗意。',
          choices: [
            { text: '有你在船上，我才懂古人为什么爱泛舟黄昏', bonus: 5, reply: '你呀，比我书架上那些宋词还要会打动人。瞧，连远处水鸟都好像在看我们笑呢。' },
            { text: '要不要我慢慢划，让你好好看一会儿落日？', bonus: 4, reply: '好呀，我就把这半小时当成难得的休馆日，只看落日，也只看身边的你。' }
          ]
        },
        {
          line: '前几天翻到一本民国时期的盐城游记，作者说水乡最迷人的地方是「风轻、水软、人情厚」。以前只当是文笔好，今天坐在你对面，才觉得字字都是真的。',
          choices: [
            { text: '我会一直守着这份温柔，陪你把大丰逛个遍', bonus: 5, reply: '那我们得列一张长长的清单：春看梅花湾与郁金香，秋赏银杏湖，冬日再去书局围炉喝茶。' },
            { text: '你认真分享喜欢的事物时，眼睛特别亮', bonus: 4, reply: '被你这样夸奖，我都不好意思再装作沉稳馆员啦。' }
          ]
        },
        {
          line: '暮色把水波染成淡淡的紫丁香色，这一趟游船像夹进生活里的金色扉页，我会珍藏很久很久。',
          closing: '小雨轻轻合拢双手，在柔和的夕阳光影里朝你露出恬静而真挚的笑意。'
        }
      ],
      balloon_sunset: [
        {
          line: '平时我总在文献和地图里俯瞰大丰的水网脉络，今天坐上 105 米热气球亲眼看见二卯酉河像丝带一样铺展，居然感动得有点说不出话。',
          choices: [
            { text: '比起地图上的线条，和你一起看见的实景更美', bonus: 5, reply: '嗯！纸上的风土人情再详尽，也写不出此刻站在你身旁吹到晚风的悸动。' },
            { text: '快看城东方向，图书馆和博物馆的屋顶也能隐约望见', bonus: 4, reply: '真的诶！原来我们平时奔波的每一个角落，放在晚霞里都像童话一样温柔。' }
          ]
        },
        {
          line: '其实我性格偏慢热，很多心意往往藏在字里行间不敢直说。但在这片快要碰到云彩的金色天空里，我想勇敢地告诉你——能遇见你，我很喜欢、也很珍惜。',
          choices: [
            { text: '我也一样，谢谢你愿意向我敞开心扉', bonus: 5, reply: '听到你的回答，心里那块悬着的小石头终于落成了满天晚霞。以后请多指教呀。' },
            { text: '不用着急，我们可以像读长篇小说一样慢慢相守', bonus: 4, reply: '最好的故事都值得细水长流，而我很庆幸主角是你。' }
          ]
        },
        {
          line: '热气球缓缓随夕阳轻晃，高空的晚风已经帮我们把这页心事工工整整地装订成册。',
          closing: '小雨轻轻靠近半步，温柔地注视着天际渐深的琥珀色云层。'
        }
      ],
      starlight_fireworks: [
        {
          line: '满天烟花落下来的时候，好像整片银河都倾泻在大丰城上空。你看那两盏孔明灯，正稳稳地越过楼宇飞向高空呢。',
          choices: [
            { text: '你在灯面上写下了什么愿望？', bonus: 4, reply: '写的是「灯火可亲，与君长伴」。你猜猜，里面的「君」指谁？' },
            { text: '这一刻值得被印成最精致的藏书票', bonus: 5, reply: '心有灵犀！我正好把亲手刻的「大丰心动纪念章 · 藏书票」带在身边了！' }
          ]
        },
        {
          line: '这枚铜版藏书票我刻了三个晚上，上面有卯酉书局的窗棂、二卯酉河的星光，还有今晚的烟花。现在郑重地盖上只属于你的印记。',
          choices: [
            { text: '谢谢小雨，这是我收过最浪漫的礼物', bonus: 5, reply: '只要你喜欢，以后每个重要纪念日，我都为你亲手印一枚新的藏书票。' },
            { text: '今后大丰的每个夜晚，我都想和你一起看烟花', bonus: 4, reply: '好，那我们把往后的日历都先悄悄画上星标吧。' }
          ]
        },
        {
          line: '烟花余韵还在夜空里缓缓散开，专属「大丰心动纪念章」已在你手中泛着温润光泽。',
          closing: '小雨微笑着与你并肩仰望星夜，眉眼间满是安然与欢喜。'
        }
      ]
    }
  },
  {
    id: 'chaowan',
    name: 'Kiki',
    role: '吾悦广场文创潮玩店主理人',
    monogram: 'K',
    icon: 'gift',
    locationName: '吾悦广场 · 外广场潮玩角',
    bio: '古灵精怪又执行力满分的文创主理人，把大丰麋鹿、郁金香和红白灯塔做成潮酷周边，总能把平凡日子点亮成节日。',
    appearance: syncAppearance('chaowan', {
      female: true, top: '#7d5cc6', pants: '#2c3140', faceSlot: 0, scale: 0.96, accent: '#a78bfa', idlePose: 'peace'
    }),
    photoPose: 'peace',
    favorites: ['brown-sugar-ciba', 'cold_brew'],
    favReactions: {
      'brown-sugar-ciba': '啊啊啊是外酥里糯的红糖糍粑！刚盘完三箱盲盒库存正缺糖分，你简直是自带读心术的宝藏搭档，超甜！',
      cold_brew: '救命，太懂我了！海风冷萃冰冰凉凉超提神，喝完这一口我今晚能连画三款大丰新限定手办草图！'
    },
    normalReaction: '哇塞谢谢你！这份礼物拆开的瞬间就像抽中 SSR 隐藏款一样让人开心，给你贴一朵小红花！',
    commemorativeBadge: {
      id: 'rom_badge_chaowan',
      name: '大丰心动纪念章 · Kiki 隐藏款徽章',
      note: '编号 001/001 的全球唯一限定珐琅徽章，Kiki 亲手设计，只送给最特别的心动伙伴。'
    },
    letters: [
      {
        tier: 1,
        title: '货架背后藏着一只留给你的盲盒',
        body: '店里每天来来往往那么多找隐藏款的客人，但老实说，每次听见风铃响、抬头发现走进来的是你，那种开心比整套盲盒售罄还要强烈十倍！下次路过吾悦，记得进来喝杯冰美式歇脚呀。'
      },
      {
        tier: 2,
        title: '设计草图本里的秘密主角',
        body: '本来在画「大丰城市漫游」新系列双人摆件，画着画着发现草图里那对并肩逛街的小人越看越眼熟——连牵着纸袋吃红糖糍粑的细节都照着我们画的。这个秘密我只写在这封信里告诉你哦。'
      },
      {
        tier: 3,
        title: '编号 001/001 的永不复刻限定',
        body: '做潮玩的人最懂「限定」有多珍贵，可遇见你之后我才明白，真正的 SSR 不是抽出来的，是每一天认真奔赴、彼此照亮积累出来的。恭喜你，已经 100% 绑定我这座小店和往后的全部好心情啦！'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '终于把吾悦店里打烊交班啦！从霓虹灯海走到二卯酉河这片蓝调晚风里，整个人瞬间切换成慢节奏——今晚不聊库存，只聊开心事！',
          choices: [
            { text: '主理人辛苦了，今晚换我来当你的快乐策划师', bonus: 5, reply: '耶！满分提案直接通过！有你在旁边，就算只是吹河风发呆我都能给五星好评。' },
            { text: '看这河面倒影的配色，很适合做下一代潮玩限定色', bonus: 4, reply: '职业病被你精准触发了哈哈！蓝调青加暖灯金，就叫「卯酉晚风限定款」，创意算你一半！' }
          ]
        },
        {
          line: '平时大家看我整天笑嘻嘻能量爆棚，其实一个人盯工厂打样、改配色时也会偷偷累到想叹气。不过只要想到周末还能约你出来逛街吃小吃，就又满血复活了。',
          choices: [
            { text: '累了就靠过来歇会儿，不用一直当超人', bonus: 5, reply: '……呜，突然这么温柔犯规啦！好吧，那在我最信任的你面前，允许自己偶尔撒个娇。' },
            { text: '下次改稿我陪你去咖啡馆，一起把灵感聊出来', bonus: 4, reply: '太棒了！那我把最舒服的靠窗卡座提前预定好，红糖糍粑管够！' }
          ]
        },
        {
          line: '晚风吹得太舒服啦，走之前必须在二卯酉河夜景前拍一张封面级双人合影，发给明天的自己看！',
          closing: 'Kiki 轻快地蹦到你身旁比出双人合拍手势，眼里闪着星辰般明亮的笑意。'
        }
      ],
      swan_boat: [
        {
          line: '白天鹅游船也太可爱了吧！！圆滚滚的白色船身配橘子海落日，我要是把它做成 Q 版摆件，肯定一秒售罄——不过今天它只载我们两个人！',
          choices: [
            { text: '那你安心当船长看风景，我来当动力引擎', bonus: 5, reply: '哈哈哈哈成交！Kiki 船长宣布向着夕阳最亮的那片湖光全速前进！' },
            { text: '湖风把你的发丝吹起来的样子，比任何摆件都生动', bonus: 4, reply: '哎呀别突然直球夸人嘛，太阳都要落山了，我耳朵比晚霞还烫！' }
          ]
        },
        {
          line: '你看湖面这么宽阔，好像把整周的琐碎压力都一下摊平了。真好呀，在大丰既能有热闹的吾悦广场，转身又有这样安静温柔的落日湖水，还有最合拍的你。',
          choices: [
            { text: '以后你想逃离忙碌的时候，随时发信号给我', bonus: 5, reply: '收到！我的「紧急约会呼叫键」已经设为置顶第一顺位，随叫随到哦！' },
            { text: '下回我们带上野餐垫来湖边看云', bonus: 4, reply: '还要带上冰冷萃和麻虾小零食，想想就超幸福！' }
          ]
        },
        {
          line: '落日余晖给白天鹅船镶了圈金边，这绝对是我今年玩得最松弛、也最心动的一个傍晚！',
          closing: 'Kiki 笑着朝水面挥了挥手，回头望向你时眼底满是藏不住的雀跃与依赖。'
        }
      ],
      balloon_sunset: [
        {
          line: '哇塞——105 米高空！从这儿甚至能远远望见城北吾悦的方向！风声呼呼的，可是夕阳把整座城染成奶油橘色，简直像闯进了动画电影里！',
          choices: [
            { text: '动画电影里最甜的桥段，就是现在这样并肩看夕阳', bonus: 5, reply: '被你一说，感觉背景音乐都要自动响起来了！那我们今天就是最佳男女主角啦。' },
            { text: '快把这一幕记下来，够你画一整套云端系列了', bonus: 4, reply: '已经全记在心里了！不过最核心的彩蛋我决定私藏，不对外发售，只留给我们俩。' }
          ]
        },
        {
          line: '说句平时很少正经说的话吧——我做过很多盲盒，每次都讲究概率和运气。可遇见你这件事，我一点也不觉得只是碰巧，而是我花光所有欧气换来的超级隐藏款！',
          choices: [
            { text: '对我来说，你也是无可替代的唯一限定', bonus: 5, reply: '太甜了吧！！不准反悔哦，现在海拔 105 米，风和云彩全替我们听见啦！' },
            { text: '那我们以后每天都互相给对方开好运盲盒', bonus: 4, reply: '好呀，保证每盒都是 100% 开心加倍款，绝不雷人！' }
          ]
        },
        {
          line: '热气球在金色余晖里轻轻浮动，这是我们两个人在大丰云端签下的浪漫约定。',
          closing: 'Kiki 俏皮地和你碰了碰拳，笑声在金色晴空里清脆又温暖。'
        }
      ],
      starlight_fireworks: [
        {
          line: '哇——！！快看头顶那朵双层翡翠和樱花粉烟花！太绝了太绝了！还有我们一起放飞的孔明灯，在夜空里亮得像一颗小太阳！',
          choices: [
            { text: '烟花亮起来的时候，你的笑容比礼花更耀眼', bonus: 5, reply: '犯规犯规！今晚烟花声这么大，我还是听得清清楚楚，心跳砰砰的都快盖过烟花了！' },
            { text: '许个大丰专属的愿望吧，今晚一定很灵', bonus: 4, reply: '许好了！愿我们永远保持好奇心，永远在大丰的晚风里手牵手去冒险！' }
          ]
        },
        {
          line: '锵锵——重磅彩蛋揭晓！这枚编号 001/001 的「大丰心动纪念章」是我偷偷找师傅单独开模做的，全世界仅此一枚，不卖不抽，只属于今晚站在我身边的你！',
          choices: [
            { text: '全球唯一限定我收下了，也会永远好好珍惜', bonus: 5, reply: '太好啦！盖章认证成功，你现在正式成为 Kiki 心动日志的终身头号搭档！' },
            { text: '你居然悄悄准备了这么大的惊喜', bonus: 4, reply: '嘿嘿，看到你这么惊喜的样子，熬夜改三版设计图全都值回票价啦！' }
          ]
        },
        {
          line: '漫天星光烟花迎来压轴齐放，专属「大丰心动纪念章」已经在你掌心闪耀。',
          closing: 'Kiki 在绚烂夜空下开心得微微踮起脚尖，和你一同定格这片属于大丰的星海。'
        }
      ]
    }
  },
  {
    id: 'huajia',
    name: '周墨',
    role: '二卯酉河畔青年水彩画家',
    monogram: '墨',
    icon: 'palette',
    locationName: '二卯酉河 · 人民桥西侧河畔',
    bio: '温和沉静的青年水彩画家，长年支着木画架记录大丰的桥影、垂柳与四季天色，话不多却字字真诚细腻。',
    appearance: syncAppearance('huajia', {
      female: false, top: '#3b6478', pants: '#453e38', faceSlot: 0, scale: 1.0, accent: '#59b5c9', idlePose: 'neutral'
    }),
    photoPose: 'hip',
    favorites: ['fish-noodle', 'sketch_postcard'],
    favReactions: {
      'fish-noodle': '居然带了一碗热腾腾的大丰鱼汤面！在河边写生站了一下午，正惦记这口奶白鲜汤，谢谢你这么周到，心里一下就暖了。',
      sketch_postcard: '这套棉浆纸手绘明信片质感极佳！你挑纸的眼光真好，回头我在背面亲手补一笔二卯酉河的群青水波送给你。'
    },
    normalReaction: '谢谢你的心意。平时总是我用画笔留住风景，能被你这样用心惦记着，是很踏实也很难得的温暖。',
    commemorativeBadge: {
      id: 'rom_badge_huajia',
      name: '大丰心动纪念章 · 周墨朱印小画',
      note: '周墨在夜色下以淡彩群青与金粉落笔，盖上朱红小印的掌心画作纪念章。'
    },
    letters: [
      {
        tier: 1,
        title: '调色盘里多出的一抹暖色',
        body: '过去画二卯酉河的黄昏，我习惯多用冷静的群青与黛绿。最近翻看写生本，却发现每一页的留白里都不知不觉添上了柔和的暖橘色——大概是因为你走过来和我说话时，傍晚的风也变得温暖了。'
      },
      {
        tier: 2,
        title: '画架旁为你留着一把折叠椅',
        body: '写生是件需要耐心的事，一坐往往就是两三个钟头。可自从上次你安静地坐在河畔陪我看完一场落日，我出门时总会顺手多带一把轻便折叠椅。你来或不来，那方河风里都有你的位置。'
      },
      {
        tier: 3,
        title: '不必装裱，只想与你共度',
        body: '水彩画一旦落笔就无法覆盖重来，正因为如此，每一笔真心都弥足珍贵。遇见你是我这幅大丰长卷里最自然、也最不可替代的一笔。往后的春夏秋冬，我愿执笔，更愿执手。'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '今晚二卯酉河的水色非常纯净，群青里透着一点暖金，是我最喜欢却最难调准的蓝调时刻。平时我总守着画架，今晚收起画具，只想单纯陪你沿河走走。',
          choices: [
            { text: '看你眼里倒映着河灯，本身就像一幅水彩画', bonus: 5, reply: '难得听人这样夸我……其实你走在我身旁时，我才觉得整幅画真正有了灵魂。' },
            { text: '和你走在一起，连老城的夜风都慢了下来', bonus: 4, reply: '慢一点挺好。在大丰这样的水乡小城里，最奢侈也最幸福的事，就是有人陪着把时间走慢。' }
          ]
        },
        {
          line: '以前有人问我，同一条人民桥和河岸画了几十遍不会腻吗？我总说光影每天都在变。现在我想加上后半句——更何况，如今有人愿意陪我一起看。',
          choices: [
            { text: '以后你画多少次，我就陪你一起看多少次', bonus: 5, reply: '谢谢你。那我可得把最美的那批画纸留着，专门用来记录我们一起走过的日子。' },
            { text: '下一幅画里，可以把我们今晚的影子画进去吗？', bonus: 4, reply: '当然。就画在桥灯下的柳荫旁，两道并肩而立的暖色剪影。' }
          ]
        },
        {
          line: '河风轻轻拂过石栏，今晚的色温恰到好处。我们一起在这片水岸灯火前留一张双人合影吧。',
          closing: '周墨温和地笑了笑，侧身替你挡去一丝晚风，神情从容而真挚。'
        }
      ],
      swan_boat: [
        {
          line: '坐进白天鹅游船划离岸边时，视线贴近水面，整个夕阳像是顺着水波流淌过来。这种近距离的光影层次，比在岸上写生还要动人三分。',
          choices: [
            { text: '如果你手痒想画画，我可以稳稳帮你停住船', bonus: 4, reply: '谢谢你的体贴。不过今天不想低头看画纸，只想抬头好好看看这片落日，也好好看看你。' },
            { text: '湖面上的橘金色，像极了你画里的暖调水彩', bonus: 5, reply: '你连我的用色习惯都记得这么清楚……心里忽然涌上一股比夕阳还暖的波澜。' }
          ]
        },
        {
          line: '其实我平时话不多，总担心陪人逛街会显得太安静。可和你同船吹风的时候，我完全没有那种局促，只觉得每一秒都很舒展。',
          choices: [
            { text: '你的温柔和专注，就是最让人安心的陪伴', bonus: 5, reply: '能被你这样理解，是我莫大的幸运。以后无论晴雨，只要你愿意，我都随时陪在你身旁。' },
            { text: '安静地一起看水波发呆，正是我最喜欢的约会方式', bonus: 4, reply: '那我们真是天生合拍。等秋天银杏黄了，我们还要再来划一次船。' }
          ]
        },
        {
          line: '水波载着余晖轻轻漾开，这一帧不需要颜料，已经稳稳落在我心底最柔软的地方。',
          closing: '周墨舒展眉宇，目光穿过湖光落在你身上，带着清朗而深沉的暖意。'
        }
      ],
      balloon_sunset: [
        {
          line: '升到 105 米的高空，大丰的街巷、河渠和桥影在夕阳下构成了最舒展的散点透视。站在这样的天空里，觉得平时许多烦恼都变得很轻很轻。',
          choices: [
            { text: '从云端看二卯酉河，像一条发光的金色绸带', bonus: 4, reply: '是啊，河水把整座城温柔地串联起来，就像这些天来，你也把我的日常都温柔地连在一起。' },
            { text: '能和你一起在夕阳里俯瞰大丰，真像一场美梦', bonus: 5, reply: '如果这是一场梦，我倒希望风吹得慢一些——或者干脆落地之后，让这份心动继续延续下去。' }
          ]
        },
        {
          line: '我不太擅长华丽的告白，只能笨拙却认真地告诉你：从你在人民桥畔停下脚步看我画画的那天起，你就是我最想长久相伴的人。',
          choices: [
            { text: '周墨，你真诚的样子比任何情话都动人', bonus: 5, reply: '……谢谢你愿意收下这份笨拙却满溢的心意。往后的四季天色，请让我一直陪你看下去。' },
            { text: '我也一直很期待和你一起走过接下来的每一天', bonus: 4, reply: '有你这句话，今晚连云海都染成了最温暖的底色。' }
          ]
        },
        {
          line: '最后一抹金光温柔地吻过天际，105 米的高空见证了这段沉静而笃定的心动约定。',
          closing: '周墨轻轻抬手为你拂去肩头被风吹起的一缕发丝，眼里满是笃定与温柔。'
        }
      ],
      starlight_fireworks: [
        {
          line: '深蓝夜幕作纸，漫天烟花作墨——珊瑚金、晴空青和银柳次第绽开，这是大自然与城市合绘的最壮阔的一幅画。',
          choices: [
            { text: '再加上我们刚刚放飞的孔明灯，画面就圆满了', bonus: 4, reply: '嗯，暖黄的灯火在星夜里徐徐升起，替整幅画点上了最温柔的一笔留白。' },
            { text: '真想把此刻的烟花和身旁的你永远定格', bonus: 5, reply: '我也正有此意。所以我提前准备了一枚小小的心意，想在烟花最亮的时候亲手交给你。' }
          ]
        },
        {
          line: '这枚「大丰心动纪念章」里镶着我亲手画的星夜小景，盖着「周墨写生」朱红小印。画幅虽小，却藏着我想与你长久同行的全部心愿。',
          choices: [
            { text: '我会把它好好珍藏，记住今晚的每一束星光', bonus: 5, reply: '谢谢你。以后每到星空晴朗的夜晚，我们都来河畔走走，好不好？' },
            { text: '这是全大丰独一无二的珍藏画作', bonus: 4, reply: '因为画里记下的，是独一无二的你和今晚。' }
          ]
        },
        {
          line: '烟花缓缓化作点点星雨，专属「大丰心动纪念章」带着墨香与温度落入你的掌心。',
          closing: '周墨在璀璨夜空下微笑颔首，与你肩并肩静享这片宁静而炽热的星夜。'
        }
      ]
    }
  },
  {
    id: 'hanfu',
    name: '清婉',
    role: '荷兰花海国风摄影造型师',
    monogram: '婉',
    icon: 'flower',
    locationName: '荷兰花海 · 郁金香主轴花坛',
    bio: '温婉雅致的国风摄影造型师，常在荷兰花海与水乡园林间设计古典妆造，举手投足自带江南风雅与细腻诗心。',
    appearance: syncAppearance('hanfu', {
      female: true, top: '#d97a92', pants: '#e8d8c5', faceSlot: 0, scale: 0.96, accent: '#f48fb1', idlePose: 'peace'
    }),
    photoPose: 'peace',
    favorites: ['lotus-balls', 'tulip_bookmark'],
    favReactions: {
      'lotus-balls': '是名都步行街那家桂花藕粉圆子！软糯清甜、满口桂香，忙完一上午花海妆造正想吃点温润甜品，你真是太懂我心意啦。',
      tulip_bookmark: '这枚郁金香干花书签好雅致！花瓣透着日光像琉璃一样，流苏随风轻晃——我会把它系在随身团扇旁，日日带着。'
    },
    normalReaction: '多谢你的这份心意，温润妥帖得如同春日花风。待花开正盛时，我定为你挑一套最衬你的国风衣裳。',
    commemorativeBadge: {
      id: 'rom_badge_hanfu',
      name: '大丰心动纪念章 · 清婉花笺佩',
      note: '清婉亲手编织双结丝绦、嵌以郁金香花瓣纹样的苏绣香囊纪念章，暗香盈袖。'
    },
    letters: [
      {
        tier: 1,
        title: '花径间最合拍的身影',
        body: '每日在荷兰花海为游人整理衣袂与发簪，见过无数欢笑，可唯独你驻足听我聊起宋制配色与构图时，让我觉得时间忽然温柔地慢了半拍。春风有信，愿与你再赏一程花开。'
      },
      {
        tier: 2,
        title: '衣襟沾染的晚风与花香',
        body: '前日裁了一匹浅藕荷色罗纱，本想做一件新季样衣，裁着裁着却想到你站在水岸夕阳下的侧影。原来最美的造型不在繁复珠翠，而在与知心人并肩看景时的眉眼含笑。'
      },
      {
        tier: 3,
        title: '花开四季，与君长好',
        body: '世人都说郁金香花期短暂，可大丰的四季总有新花接续——正如我对你的心意，不因春去秋来而褪色，反倒在朝夕相伴里愈发醇厚绵长。愿今后岁岁年年，花前月下皆有你同行。'
      }
    ],
    dateScripts: {
      river_walk: [
        {
          line: '白日在花海里看惯了缤纷花色，入夜后来到二卯酉河畔，反倒格外迷恋这片清雅蓝调与水波灯影。晚风轻拂衣袂，你走近些，可觉得今晚月色极好？',
          choices: [
            { text: '月色确实温柔，但更让我挪不开眼的是你', bonus: 5, reply: '轻声笑……你这番话，比诗经里的句子还要让人心头泛起涟漪呢。' },
            { text: '和你走在河畔，恍惚像走进一幅江南夜游图', bonus: 4, reply: '那今晚我们便不做画外看客，就做这二卯酉河畔最自在的夜游人吧。' }
          ]
        },
        {
          line: '平时给客人做妆造总要处处细致周全，难得有这样卸下工作、只被晚风和你照顾着的松弛夜晚。若是放一盏莲花河灯顺流而去，你会写下怎样的心愿？',
          choices: [
            { text: '愿清婉永远自在欢喜，愿我们常伴左右', bonus: 5, reply: '听见你的心愿，连河面上的灯影都好像亮了几分。这份情意，我稳稳收进心底了。' },
            { text: '愿这座城的好风景，我们都能慢慢一起走完', bonus: 4, reply: '好呀，从荷兰花海到二卯酉河，再到梅花湾的初雪，一处也不落下。' }
          ]
        },
        {
          line: '灯火映水，晚风含香。不妨借着这方温柔夜色，与我合拍一张留念的夜景小像吧。',
          closing: '清婉盈盈回眸，衣袖随晚风微扬，在桥灯柔光里向你展露温婉笑颜。'
        }
      ],
      swan_boat: [
        {
          line: '落日洒满澄澈湖面，乘着洁白的白天鹅游船轻轻荡入霞光里，既有几分现代童话的浪漫，又有「扁舟一叶浮云水」的清雅意境呢。',
          choices: [
            { text: '你站在夕阳湖水之间，本身就像一首流动的诗', bonus: 5, reply: '被你这样盛赞，连这湖面晚风都带了几分桂花甜味呢。快坐稳些，看那抹云霞正落进水里。' },
            { text: '有你在身边，连微风都显得格外温柔', bonus: 4, reply: '因为心静且欢喜，看草木水波便都生出暖意。今日真是难得的好辰光。' }
          ]
        },
        {
          line: '其实从前总觉得，懂得欣赏古风慢节奏的人不多。可和你相处以来，你总是耐心倾听我喜欢的花艺、色卡与旧诗，让我觉得被世界温柔地接住了。',
          choices: [
            { text: '只要是你喜欢的一切，我都愿意认真了解和陪伴', bonus: 5, reply: '得一知音如此，夫复何求呀。往后花海每换一季新景，我都第一个邀你共赏。' },
            { text: '你的世界这么美好，我很庆幸能走进来', bonus: 4, reply: '那这扇门以后便长久为你留着，春花秋月，随时等你赴约。' }
          ]
        },
        {
          line: '船行过一道细碎金波，夕阳把我们的倒影轻轻拢在一处。这趟湖畔游船，定会是我常想起的温柔记忆。',
          closing: '清婉指尖轻抚过微凉船栏，向你投来柔婉而深情的目光。'
        }
      ],
      balloon_sunset: [
        {
          line: '从前只在古画里见过「乘风归去」，今日随你登上二卯酉河畔 105 米热气球，俯瞰漫天橘海与千里平原，真觉心胸豁然开朗！',
          choices: [
            { text: '高空风大，站到我身侧来挡挡风吧', bonus: 5, reply: '好呀，靠在你身旁，连百米高空的晚风都变得暖融融的，心里踏实极了。' },
            { text: '从云端遥望荷兰花海的方向，仿佛满城都是春天', bonus: 4, reply: '纵使百花还未尽数盛开，此刻与你同看这片晚霞，也胜过人间无数春色了。' }
          ]
        },
        {
          line: '在如此贴近云霄的地方，好像所有矜持都可以随风放下。我想轻声告诉你：从花海初遇到今夜同行，我的心意早已系在了你身上。',
          choices: [
            { text: '清婉，我也同样珍视与你相伴的每一刻', bonus: 5, reply: '听见你的真心回应，这一刻仿佛满天霞光都落进了眼里。愿我们朝暮与共，岁岁长宁。' },
            { text: '往后的春夏秋冬，让我陪你一起定格更多美梦', bonus: 4, reply: '一言为定。你负责陪伴，我负责把我们走过的每一季都装点成画。' }
          ]
        },
        {
          line: '晚霞缓缓铺满西天，热气球载着两份温柔的心意在金色天空里轻轻摇曳。',
          closing: '清婉垂眸浅笑，又抬眼温柔地望进你眼底，满是信赖与欢喜。'
        }
      ],
      starlight_fireworks: [
        {
          line: '火树银花合，星桥铁锁开——亲眼看着这漫天 3D 星空烟花在头顶绽放，再望着我们并肩放飞的孔明灯徐徐升空，美得令人屏息。',
          choices: [
            { text: '这一夜的星火与天灯，都为你而亮', bonus: 5, reply: '听得我心头暖极了……能与你同赏此夜星河，是我最珍贵的福分。' },
            { text: '快看那朵樱花粉烟花，像极了花海的盛景', bonus: 4, reply: '真像把整座荷兰花海搬上了星空，而且有你陪在身侧，比白天还要璀璨。' }
          ]
        },
        {
          line: '这枚「大丰心动纪念章 · 花笺佩」是我亲手缀上丝绦与郁金香纹样的。今夜烟花作证，便将它赠予你，愿我们此后长路皆有芳华相随。',
          choices: [
            { text: '谢谢清婉，我一定会贴身好好珍藏', bonus: 5, reply: '丝绦系着同心结，往后无论晴雨，我都会一直陪在你身边。' },
            { text: '今晚是我和大丰最浪漫的回忆', bonus: 4, reply: '而这只是开篇，往后还有许多良辰美景等着我们一起慢慢经过呢。' }
          ]
        },
        {
          line: '绚烂烟花渐渐化作温柔星雨，专属「大丰心动纪念章」已带着淡雅花香静静躺在你手心。',
          closing: '清婉在星夜微光里向你轻柔一笑，夜风将两盏天灯送往高远星海。'
        }
      ]
    }
  }
];

const ROMANCE_BY_ID = Object.fromEntries(ROMANCE_NPCS.map(n => [n.id, n]));

// =========================================================================
// 4. Persistence (localStorage['df.romance.v1']) & Coin Wallet Helpers
// =========================================================================
function defaultSave() {
  const affinity = {};
  const datesCompleted = {};
  const badges = {};
  const favoriteDiscovered = {};
  const lastGiftQuote = {};
  for (const n of ROMANCE_NPCS) {
    affinity[n.id] = 0;
    datesCompleted[n.id] = {};
    badges[n.id] = false;
    favoriteDiscovered[n.id] = [];
    lastGiftQuote[n.id] = '';
  }
  return {
    affinity,
    datesCompleted,
    badges,
    favoriteDiscovered,
    lastGiftQuote,
    totalGifts: 0,
    totalDates: 0
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    for (const n of ROMANCE_NPCS) {
      if (Number.isFinite(d.affinity?.[n.id])) {
        base.affinity[n.id] = Math.max(0, Math.floor(d.affinity[n.id]));
      }
      if (d.datesCompleted?.[n.id] && typeof d.datesCompleted[n.id] === 'object') {
        base.datesCompleted[n.id] = { ...d.datesCompleted[n.id] };
      }
      if (d.badges?.[n.id]) base.badges[n.id] = true;
      if (Array.isArray(d.favoriteDiscovered?.[n.id])) {
        base.favoriteDiscovered[n.id] = d.favoriteDiscovered[n.id].slice(0, 10);
      }
      if (typeof d.lastGiftQuote?.[n.id] === 'string') {
        base.lastGiftQuote[n.id] = d.lastGiftQuote[n.id];
      }
    }
    base.totalGifts = Number.isFinite(d.totalGifts) ? Math.max(0, Math.floor(d.totalGifts)) : 0;
    base.totalDates = Number.isFinite(d.totalDates) ? Math.max(0, Math.floor(d.totalDates)) : 0;
    return base;
  } catch {
    return base;
  }
}

let save = loadSave();

function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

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
  if (cost <= 0) return { ok: true, spent: 0, remaining: readPlayerCoins() };
  if (typeof deps.spendCoins === 'function') {
    try {
      const res = deps.spendCoins(cost, reason);
      const ok = typeof res === 'object' ? !!res.ok : !!res;
      return { ok, spent: ok ? cost : 0, remaining: readPlayerCoins() };
    } catch {
      return { ok: false, spent: 0, remaining: readPlayerCoins() };
    }
  }
  try {
    return defaultSpendFishingCoins(cost, reason);
  } catch {
    try {
      const raw = localStorage.getItem(FISHING_SAVE_KEY);
      const d = raw ? JSON.parse(raw) : { coins: 0 };
      const cur = Number.isFinite(d.coins) ? Math.max(0, Math.floor(d.coins)) : 0;
      if (cur < cost) return { ok: false, spent: 0, remaining: cur };
      d.coins = cur - cost;
      localStorage.setItem(FISHING_SAVE_KEY, JSON.stringify(d));
      return { ok: true, spent: cost, remaining: d.coins };
    } catch {
      return { ok: false, spent: 0, remaining: 0 };
    }
  }
}

function addAffinity(npcId, delta) {
  const npc = ROMANCE_BY_ID[npcId];
  if (!npc) return { prev: 0, next: 0, tierUp: null };
  const prev = save.affinity[npcId] || 0;
  const prevTier = getTierForAffinity(prev);
  const next = Math.max(0, prev + Math.round(delta || 0));
  save.affinity[npcId] = next;
  const nextTier = getTierForAffinity(next);
  persistSave();
  return {
    prev,
    next,
    prevTier,
    nextTier,
    tierUp: nextTier.level > prevTier.level ? nextTier : null
  };
}

// =========================================================================
// 5. Soft Procedural WebAudio Chime SFX
// =========================================================================
let audioCtx = null;

function playRomanceSfx(kind = 'heart') {
  try {
    if (typeof window === 'undefined' || document.hidden) return;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const ac = audioCtx;
    const t = ac.currentTime;
    const notes =
      kind === 'complete' ? [523.25, 659.25, 783.99, 1046.5] :
      kind === 'tierup' ? [587.33, 739.99, 880, 1174.66] :
      kind === 'gift' ? [523.25, 659.25, 880] :
      [659.25, 783.99];
    notes.forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = kind === 'heart' ? 'sine' : 'triangle';
      const st = t + i * 0.08;
      o.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.0001, st);
      g.gain.exponentialRampToValueAtTime(0.055, st + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.42);
      o.connect(g);
      g.connect(ac.destination);
      o.start(st);
      o.stop(st + 0.45);
    });
  } catch {}
}

// =========================================================================
// 6. Runtime State & 3D Scenic Date Props (Partner, Swan Boat, 105m Balloon)
// =========================================================================
let deps = {};
let initialized = false;
let stylesInjected = false;
let targetScene = defaultScene;
let romanceRoot = null;

// Modal state
let hubOpen = false;
let selectedNpcId = 'suyao';
let activeDetailTab = 'dates'; // 'dates' | 'gifts' | 'letters'
let hubOverlayEl = null;

// Active Date VN & 3D Scene state
let activeDate = null;
// {
//   npcId, venueId, beatIdx (0..2), phase ('beat' | 'reply' | 'done'),
//   replyText, bonusAffinity, totalAwarded, tierUp, badgeUnlocked,
//   partnerStayTimer, partnerPos: {x, y, z}, partnerYaw
// }
let dateOverlayEl = null;

// 3D Date Scene Actors & Props
let datePartnerActor = null; // { group, rig, seed, x, y, z, yaw, pose, stayTimer }
let venuePropGroup = null;
let venuePropKind = null;
let venuePropMeta = null;
const sparkleParticles = []; // { mesh, vx, vy, vz, age, life }
let sharedShadowGeo = null;
let sharedShadowMat = null;
let sharedSparkGeo = null;

function ensureSceneRoot() {
  if (romanceRoot) return;
  targetScene = deps.scene || defaultScene;
  if (!targetScene) return;
  romanceRoot = new T.Group();
  romanceRoot.name = 'cityRomanceRoot';
  targetScene.add(romanceRoot);

  sharedShadowGeo = new T.CircleGeometry(0.46, 18);
  sharedShadowGeo.rotateX(-PI * 0.5);
  sharedShadowMat = new T.MeshBasicMaterial({
    color: 0x1a2230,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  sharedSparkGeo = new T.OctahedronGeometry(0.075, 0);
}

function disposeGroup(grp) {
  if (!grp) return;
  if (grp.parent) grp.parent.remove(grp);
  grp.traverse(obj => {
    if (obj.geometry && obj.geometry !== sharedShadowGeo && obj.geometry !== sharedSparkGeo) {
      obj.geometry.dispose?.();
    }
    if (obj.material && obj.material !== sharedShadowMat) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose?.());
      else obj.material.dispose?.();
    }
  });
}

function clearVenueProps() {
  if (venuePropGroup) {
    disposeGroup(venuePropGroup);
    venuePropGroup = null;
  }
  venuePropKind = null;
  venuePropMeta = null;
}

function clearDatePartner() {
  if (datePartnerActor?.group) {
    if (datePartnerActor.group.parent) datePartnerActor.group.parent.remove(datePartnerActor.group);
  }
  datePartnerActor = null;
}

function spawnHeartSparkles(x, y, z, count = 14) {
  ensureSceneRoot();
  if (!romanceRoot || !sharedSparkGeo) return;
  for (let i = 0; i < count; i++) {
    const isRose = i % 3 !== 0;
    const mat = new T.MeshBasicMaterial({
      color: isRose ? 0xd6336c : 0xffb84d,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const mesh = new T.Mesh(sharedSparkGeo, mat);
    const a = (i / count) * TAU + Math.random() * 0.4;
    const r = 0.25 + Math.random() * 0.55;
    mesh.position.set(x + Math.cos(a) * r, y + 1.15 + Math.random() * 0.65, z + Math.sin(a) * r);
    romanceRoot.add(mesh);
    sparkleParticles.push({
      mesh,
      vx: Math.cos(a) * (0.4 + Math.random() * 0.5),
      vy: 0.9 + Math.random() * 1.1,
      vz: Math.sin(a) * (0.4 + Math.random() * 0.5),
      age: 0,
      life: 1.4 + Math.random() * 0.9
    });
  }
  deps.dirty?.();
}

function spawnDatePartner(npc, venue) {
  ensureSceneRoot();
  if (!romanceRoot || !npc || !venue) return;
  clearDatePartner();

  const j = venue.jump;
  const yaw = j.yaw || 0;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = Math.sin(yaw);
  const px = j.x + fx * venue.partnerOffset.fwd + rx * venue.partnerOffset.right;
  const pz = j.z + fz * venue.partnerOffset.fwd + rz * venue.partnerOffset.right;
  const gh = groundHeight(px, pz, 0);
  const baseH = Math.max(Number.isFinite(gh) ? gh : 0, j.level || 0);
  const py = terrainY(px, pz) + baseH;

  const group = new T.Group();
  group.name = `romancePartner:${npc.id}`;
  const app = npc.appearance;
  const rig = person(!!app.female, false, [app.top, app.pants]);
  rig.dress([app.top, app.pants], app.faceSlot ?? 0);
  const s = app.scale || 1;
  rig.mesh.scale.set(s, s, s);
  rig.mesh.castShadow = false;
  rig.mesh.receiveShadow = true;
  rig.mesh.frustumCulled = false;

  const faceYaw = Math.atan2(j.x - px, j.z - pz);
  rig.mesh.rotation.y = faceYaw;
  const seed = Math.random() * 20;
  rig.studioPose(npc.photoPose || 'peace', seed, 0, 0);

  const shadow = new T.Mesh(sharedShadowGeo, sharedShadowMat);
  shadow.position.y = 0.025;
  group.add(rig.mesh, shadow);
  group.position.set(px, py, pz);
  romanceRoot.add(group);

  datePartnerActor = {
    npcId: npc.id,
    group,
    rig,
    seed,
    x: px,
    y: py,
    z: pz,
    yaw: faceYaw,
    pose: npc.photoPose || 'peace',
    stayTimer: 180
  };
  spawnHeartSparkles(px, py, pz, 14);
}

function buildVenue3DProps(venue) {
  ensureSceneRoot();
  clearVenueProps();
  if (!romanceRoot || !venue) return;

  const j = venue.jump;
  const yaw = j.yaw || 0;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  const rx = Math.cos(yaw), rz = Math.sin(yaw);

  const grp = new T.Group();
  grp.name = `romanceVenue:${venue.id}`;
  venuePropKind = venue.id;

  if (venue.id === 'swan_boat') {
    // Procedural 3D White Swan Boat gently bobbing on the lakeside water ahead
    const bx = j.x + fx * 11.5 - rx * 3.8;
    const bz = j.z + fz * 11.5 - rz * 3.8;
    const by = terrainY(bx, bz) + 0.16;
    const boat = new T.Group();
    boat.position.set(bx, by, bz);
    boat.rotation.y = yaw + 0.65;

    const whiteMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.05 });
    const beakMat = new T.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.4 });
    const seatMat = new T.MeshStandardMaterial({ color: 0x0066cc, roughness: 0.6 });
    const warmMat = new T.MeshBasicMaterial({ color: 0xffe4a8 });

    const hull = new T.Mesh(new T.SphereGeometry(1.45, 18, 12), whiteMat);
    hull.scale.set(0.95, 0.42, 1.55);
    hull.position.y = 0.35;

    const neck = new T.Mesh(new T.CylinderGeometry(0.16, 0.24, 1.65, 10), whiteMat);
    neck.position.set(0, 1.25, 1.55);
    neck.rotation.x = 0.22;

    const head = new T.Mesh(new T.SphereGeometry(0.28, 12, 10), whiteMat);
    head.position.set(0, 2.08, 1.78);

    const beak = new T.Mesh(new T.ConeGeometry(0.11, 0.38, 8), beakMat);
    beak.rotation.x = PI * 0.55;
    beak.position.set(0, 2.04, 2.08);

    const wingL = new T.Mesh(new T.SphereGeometry(0.85, 12, 10), whiteMat);
    wingL.scale.set(0.22, 0.55, 1.35);
    wingL.position.set(-1.12, 0.85, -0.15);
    wingL.rotation.z = 0.18;

    const wingR = wingL.clone();
    wingR.position.x = 1.12;
    wingR.rotation.z = -0.18;

    const canopy = new T.Mesh(new T.CylinderGeometry(0.95, 1.05, 0.08, 14), seatMat);
    canopy.position.set(0, 1.62, -0.18);

    const lamp = new T.Mesh(new T.SphereGeometry(0.14, 10, 8), warmMat);
    lamp.position.set(0, 1.52, 0.55);

    boat.add(hull, neck, head, beak, wingL, wingR, canopy, lamp);
    grp.add(boat);
    venuePropMeta = { boat, baseY: by, baseX: bx, baseZ: bz, time: 0 };
  } else if (venue.id === 'balloon_sunset') {
    // Procedural 3D 105m Hot-Air Balloon rising gracefully above 二卯酉河畔
    const bx = j.x + fx * 28.0 - rx * 6.0;
    const bz = j.z + fz * 28.0 - rz * 6.0;
    const baseY = terrainY(bx, bz) + 12.0;

    const balloon = new T.Group();
    balloon.position.set(bx, baseY, bz);

    const envelopeMat = new T.MeshStandardMaterial({
      color: 0xd94f3d,
      emissive: 0x6b2218,
      emissiveIntensity: 0.35,
      roughness: 0.58
    });
    const stripeMat = new T.MeshStandardMaterial({
      color: 0xf7efe4,
      emissive: 0x4f3b26,
      emissiveIntensity: 0.2,
      roughness: 0.65
    });
    const basketMat = new T.MeshStandardMaterial({ color: 0x8b6239, roughness: 0.85 });
    const flameMat = new T.MeshBasicMaterial({ color: 0xffd275 });

    const dome = new T.Mesh(new T.SphereGeometry(6.8, 22, 16), envelopeMat);
    dome.scale.set(1.0, 1.18, 1.0);
    dome.position.y = 11.2;

    const band1 = new T.Mesh(new T.TorusGeometry(6.75, 0.48, 10, 24), stripeMat);
    band1.rotation.x = PI * 0.5;
    band1.position.y = 11.4;

    const band2 = new T.Mesh(new T.TorusGeometry(5.6, 0.42, 10, 24), stripeMat);
    band2.rotation.x = PI * 0.5;
    band2.position.y = 7.4;

    const skirt = new T.Mesh(new T.CylinderGeometry(3.4, 1.45, 4.2, 16, 1, true), envelopeMat);
    skirt.position.y = 4.2;

    const flame = new T.Mesh(new T.ConeGeometry(0.65, 1.65, 10), flameMat);
    flame.position.y = 2.6;

    const basket = new T.Mesh(new T.BoxGeometry(2.2, 1.55, 2.2), basketMat);
    basket.position.y = 0.2;

    // 4 suspension ropes
    const ropeMat = new T.MeshBasicMaterial({ color: 0x5c4b3b });
    const ropeGeo = new T.CylinderGeometry(0.035, 0.035, 2.9, 6);
    for (const sx of [-0.95, 0.95]) {
      for (const sz of [-0.95, 0.95]) {
        const rope = new T.Mesh(ropeGeo, ropeMat);
        rope.position.set(sx, 1.9, sz);
        balloon.add(rope);
      }
    }

    balloon.add(dome, band1, band2, skirt, flame, basket);
    grp.add(balloon);
    venuePropMeta = { balloon, flame, baseX: bx, baseY, baseZ: bz, time: 0, maxRise: 93 };
  } else if (venue.id === 'river_walk') {
    // Soft glowing riverside fairy orbs swaying gently over the promenade
    const orbs = [];
    const orbGeo = new T.SphereGeometry(0.11, 10, 8);
    for (let i = 0; i < 8; i++) {
      const m = new T.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffd599 : 0x99d6ff,
        transparent: true,
        opacity: 0.78
      });
      const orb = new T.Mesh(orbGeo, m);
      const a = (i / 8) * TAU;
      const ox = j.x + fx * (3.5 + (i % 3) * 2.2) + rx * Math.cos(a) * 3.8;
      const oz = j.z + fz * (3.5 + (i % 3) * 2.2) + rz * Math.sin(a) * 3.8;
      const oy = terrainY(ox, oz) + 1.6 + (i % 3) * 0.55;
      orb.position.set(ox, oy, oz);
      grp.add(orb);
      orbs.push({ mesh: orb, baseY: oy, phase: i * 0.9 });
    }
    venuePropMeta = { orbs, time: 0 };
  }

  romanceRoot.add(grp);
  venuePropGroup = grp;
  deps.dirty?.();
}

// =========================================================================
// 7. Gift Sending & Scenic Date Launching Core Logic
// =========================================================================
export function sendRomanceGift(npcId, giftId) {
  const npc = ROMANCE_BY_ID[npcId];
  const gift = GIFT_BY_ID[giftId];
  if (!npc || !gift) return { ok: false, reason: 'invalid_target' };

  const coins = readPlayerCoins();
  if (coins < gift.price) {
    deps.toast?.(`渔币不足，去二卯酉河钓鱼或探索赚取渔币吧（需要 ${gift.price} 渔币，当前 ${coins} 渔币）`, 3000);
    return { ok: false, reason: 'insufficient_coins', cost: gift.price, coins };
  }
  const spend = spendPlayerCoins(gift.price, `romance_gift:${npcId}:${giftId}`);
  if (!spend.ok) {
    deps.toast?.(`渔币不足（需要 ${gift.price} 渔币，当前 ${spend.remaining} 渔币）`, 3000);
    return { ok: false, reason: 'insufficient_coins', cost: gift.price, coins: spend.remaining };
  }

  const isFav = npc.favorites.includes(giftId);
  const gain = isFav ? 28 : 14;
  const reaction = isFav ? (npc.favReactions[giftId] || npc.normalReaction) : npc.normalReaction;

  if (isFav && !save.favoriteDiscovered[npcId].includes(giftId)) {
    save.favoriteDiscovered[npcId].push(giftId);
  }
  save.lastGiftQuote[npcId] = `「${gift.name}」 · ${reaction}`;
  save.totalGifts = (save.totalGifts || 0) + 1;

  const aff = addAffinity(npcId, gain);
  playRomanceSfx(aff.tierUp ? 'tierup' : 'gift');

  const msg = aff.tierUp
    ? `送出「${gift.name}」${isFav ? '（最爱）' : ''} · ${npc.name}心动值 +${gain} · 关系进阶为「${aff.tierUp.label}」，解锁新信笺！`
    : `送出「${gift.name}」${isFav ? '（最爱）' : ''} · ${npc.name}心动值 +${gain}（消耗 ${gift.price} 渔币）`;
  deps.toast?.(msg, 3400);

  if (datePartnerActor && datePartnerActor.npcId === npcId) {
    spawnHeartSparkles(datePartnerActor.x, datePartnerActor.y, datePartnerActor.z, 14);
  }
  if (hubOpen) renderHub();
  return { ok: true, npc, gift, isFav, gain, reaction, remainingCoins: spend.remaining, ...aff };
}

function applyVenueAtmosphere(venue, npc) {
  try {
    if (typeof deps.applyTimePreset === 'function') {
      deps.applyTimePreset(venue.timePreset);
    } else if (typeof deps.setPhase === 'function') {
      deps.setPhase(venue.timePreset === 3 ? 2 : 1);
    }
  } catch {}

  const jumpFn = deps.teleportTo || deps.requestJump;
  if (typeof jumpFn === 'function') {
    try { jumpFn(venue.jump); } catch {}
  } else if (deps.p) {
    deps.p.x = venue.jump.x;
    deps.p.z = venue.jump.z;
    deps.p.yaw = venue.jump.yaw;
    deps.p.pitch = venue.jump.pitch;
  }

  // Venue-specific live 3D spectacles
  if (venue.id === 'river_walk') {
    setTimeout(() => {
      try { launchRiverLantern(`与${npc.name}共赏二卯酉河蓝调晚风`); } catch {}
    }, 350);
  } else if (venue.id === 'starlight_fireworks') {
    setTimeout(() => {
      try { triggerFireworksShow({ switchToNight: true }); } catch {}
      try { launchSkyLantern(`与${npc.name}的星光约定`); } catch {}
      setTimeout(() => {
        try { launchSkyLantern('北纬33°星夜同行'); } catch {}
      }, 420);
    }, 280);
  }
}

export function startScenicDate(npcId, venueId) {
  if (!initialized) initCityRomance({ scene: defaultScene });
  const npc = ROMANCE_BY_ID[npcId] || ROMANCE_NPCS[0];
  const venue = VENUE_BY_ID[venueId] || ROMANCE_VENUES[0];
  if (!npc || !venue) return false;

  if (hubOpen) closeRomanceHub();

  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }

  applyVenueAtmosphere(venue, npc);
  spawnDatePartner(npc, venue);
  buildVenue3DProps(venue);

  activeDate = {
    npcId: npc.id,
    venueId: venue.id,
    beatIdx: 0,
    phase: 'beat',
    replyText: '',
    bonusAffinity: 0,
    totalAwarded: 0,
    tierUp: null,
    badgeUnlocked: false
  };

  try { deps.onOpen?.(); } catch {}
  playRomanceSfx('heart');
  deps.toast?.(`已赴约「${venue.shortName}」 · ${npc.name}正在身旁等你`, 2600);
  renderDateOverlay();
  return true;
}

function finishCurrentDate() {
  if (!activeDate) return;
  const npc = ROMANCE_BY_ID[activeDate.npcId];
  const venue = VENUE_BY_ID[activeDate.venueId];
  if (!npc || !venue) return;

  const totalGain = venue.affinityGain + (activeDate.bonusAffinity || 0);
  const aff = addAffinity(npc.id, totalGain);

  if (!save.datesCompleted[npc.id]) save.datesCompleted[npc.id] = {};
  save.datesCompleted[npc.id][venue.id] = (save.datesCompleted[npc.id][venue.id] || 0) + 1;
  save.totalDates = (save.totalDates || 0) + 1;

  let unlockedBadge = false;
  if (venue.badgeUnlock && !save.badges[npc.id]) {
    save.badges[npc.id] = true;
    unlockedBadge = true;
  }
  persistSave();

  activeDate.phase = 'done';
  activeDate.totalAwarded = totalGain;
  activeDate.tierUp = aff.tierUp;
  activeDate.badgeUnlocked = unlockedBadge;

  if (datePartnerActor) {
    datePartnerActor.stayTimer = 42;
    spawnHeartSparkles(datePartnerActor.x, datePartnerActor.y, datePartnerActor.z, 20);
  }
  playRomanceSfx(aff.tierUp || unlockedBadge ? 'tierup' : 'complete');

  const note = unlockedBadge
    ? `浪漫约会完成 · ${npc.name}心动值 +${totalGain} · 解锁「${npc.commemorativeBadge.name}」！`
    : aff.tierUp
      ? `浪漫约会完成 · ${npc.name}心动值 +${totalGain} · 进阶「${aff.tierUp.label}」！`
      : `浪漫约会完成 · ${npc.name}心动值 +${totalGain}，可点击「${venue.photoLabel}」留念！`;
  deps.toast?.(note, 3600);
  renderDateOverlay();
}

function closeDateOverlay(keepPartnerForPhoto = false) {
  if (dateOverlayEl) {
    dateOverlayEl.remove();
    dateOverlayEl = null;
  }
  if (!keepPartnerForPhoto) {
    if (datePartnerActor) datePartnerActor.stayTimer = Math.min(datePartnerActor.stayTimer, 18);
  } else if (datePartnerActor) {
    datePartnerActor.stayTimer = 38;
  }
  activeDate = null;
  try { deps.onClose?.(); } catch {}
}

// =========================================================================
// 8. Apple DESIGN.md Light Styles (Pure White / Parchment / Single #0066cc)
//    ZERO dark panels, ZERO CSS gradients, ZERO Unicode emojis
// =========================================================================
function injectStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.id = 'df-romance-styles';
  style.textContent = `
    .dfr-backdrop {
      position: fixed;
      inset: 0;
      z-index: 66;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      background: rgba(245, 245, 247, 0.62);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      color: #1d1d1f;
      box-sizing: border-box;
    }
    .dfr-backdrop *, .dfr-date-wrap * { box-sizing: border-box; }

    .dfr-modal {
      width: min(1020px, 100%);
      max-height: min(88vh, 800px);
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      border-radius: 22px;
      box-shadow: 0 20px 56px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04);
      overflow: hidden;
    }
    .dfr-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 18px 24px 16px;
      background: rgba(255, 255, 255, 0.88);
      border-bottom: 1px solid #e0e0e0;
      flex-shrink: 0;
    }
    .dfr-kicker {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #6e6e73;
      margin-bottom: 2px;
    }
    .dfr-title {
      margin: 0;
      font-size: 21px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
      line-height: 1.25;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .dfr-heart-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #d6336c;
      flex-shrink: 0;
    }
    .dfr-head-right {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: flex-end;
    }
    .dfr-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 12px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 12.5px;
      font-weight: 500;
      color: #1d1d1f;
      white-space: nowrap;
    }
    .dfr-chip span { color: #6e6e73; font-weight: 400; }
    .dfr-close {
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
      transition: background 0.14s ease, border-color 0.14s ease;
    }
    .dfr-close:hover { background: #ebebef; border-color: #cfcfd4; }

    /* 2-Column Apple Gallery Layout */
    .dfr-grid {
      display: grid;
      grid-template-columns: 320px 1fr;
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
    }
    .dfr-sidebar {
      background: #f5f5f7;
      border-right: 1px solid #e0e0e0;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfr-sidebar-note {
      font-size: 11.5px;
      color: #6e6e73;
      padding: 0 4px 4px;
      line-height: 1.45;
    }
    .dfr-char-card {
      width: 100%;
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 9px;
      padding: 13px 14px;
      border-radius: 15px;
      border: 1px solid #e0e0e0;
      background: #ffffff;
      cursor: pointer;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .dfr-char-card:hover {
      border-color: #c5c5cc;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
    }
    .dfr-char-card.active {
      border-color: #0066cc;
      box-shadow: 0 0 0 1px #0066cc;
    }
    .dfr-char-top {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .dfr-avatar {
      width: 40px;
      height: 40px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
      flex-shrink: 0;
    }
    .dfr-char-card.active .dfr-avatar {
      background: #eef5fc;
      border-color: #bfd8f5;
      color: #0066cc;
    }
    .dfr-char-meta { min-width: 0; flex: 1; }
    .dfr-char-name-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .dfr-char-name {
      font-size: 15px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfr-tier-pill {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      color: #515154;
      white-space: nowrap;
    }
    .dfr-tier-pill.high {
      background: #fdf2f6;
      border-color: #f4c6d7;
      color: #d6336c;
    }
    .dfr-char-role {
      font-size: 12px;
      color: #6e6e73;
      margin-top: 2px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .dfr-mini-bar-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .dfr-bar-track {
      flex: 1;
      height: 5px;
      border-radius: 999px;
      background: #ebebf0;
      overflow: hidden;
    }
    .dfr-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: #d6336c;
      transition: width 0.25s ease;
    }
    .dfr-mini-pts {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 11.5px;
      font-weight: 600;
      color: #1d1d1f;
      white-space: nowrap;
    }

    /* Right Detail Pane */
    .dfr-detail {
      background: #ffffff;
      padding: 20px 24px 24px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .dfr-profile-box {
      padding: 16px 18px;
      border-radius: 16px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfr-profile-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .dfr-profile-name {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      letter-spacing: -0.02em;
      color: #1d1d1f;
    }
    .dfr-profile-sub {
      font-size: 12.5px;
      color: #6e6e73;
      margin-top: 3px;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .dfr-profile-bio {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: #515154;
    }
    .dfr-stepper {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
      margin-top: 2px;
    }
    .dfr-step {
      padding: 6px 8px;
      border-radius: 10px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      font-size: 11px;
      color: #6e6e73;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }
    .dfr-step.reached {
      border-color: #d6336c;
      color: #1d1d1f;
      font-weight: 600;
    }

    /* Segmented Tabs inside Right Pane */
    .dfr-seg-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .dfr-segmented {
      display: inline-flex;
      padding: 3px;
      border-radius: 999px;
      background: #f0f0f3;
      gap: 3px;
    }
    .dfr-seg-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: none;
      background: transparent;
      color: #515154;
      font-size: 12.5px;
      font-weight: 500;
      padding: 7px 14px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.14s ease, color 0.14s ease;
    }
    .dfr-seg-btn.active {
      background: #ffffff;
      color: #0066cc;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    }

    /* Date Venue Cards */
    .dfr-cards-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .dfr-card {
      padding: 15px 16px;
      border-radius: 16px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .dfr-card:hover {
      border-color: #c7c7cc;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
    }
    .dfr-card-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .dfr-card-title {
      margin: 0;
      font-size: 14.5px;
      font-weight: 600;
      color: #1d1d1f;
      line-height: 1.35;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .dfr-card-desc {
      margin: 6px 0 0;
      font-size: 12.5px;
      line-height: 1.5;
      color: #515154;
    }
    .dfr-card-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11.5px;
      color: #6e6e73;
      margin-top: 6px;
    }
    .dfr-card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px solid #f0f0f2;
    }
    .dfr-gain-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfr-badge-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      color: #515154;
      white-space: nowrap;
    }
    .dfr-badge-pill.done {
      background: #eef5fc;
      border-color: #c2dcf7;
      color: #0066cc;
    }

    /* Gift Picker */
    .dfr-quote-box {
      padding: 12px 15px;
      border-radius: 13px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 12.5px;
      line-height: 1.55;
      color: #1d1d1f;
    }
    .dfr-gift-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .dfr-gift-card {
      padding: 12px 14px;
      border-radius: 14px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 8px;
    }
    .dfr-gift-card.fav-known {
      border-color: #f1bfd1;
      background: #fffcfd;
    }
    .dfr-gift-name {
      font-size: 14px;
      font-weight: 600;
      color: #1d1d1f;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }
    .dfr-gift-src {
      font-size: 11.5px;
      color: #6e6e73;
      margin-top: 2px;
    }
    .dfr-gift-desc {
      font-size: 12px;
      color: #515154;
      line-height: 1.45;
      margin: 4px 0 0;
    }

    /* Letters & Keepsake */
    .dfr-letter-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .dfr-letter-card {
      padding: 15px 17px;
      border-radius: 15px;
      background: #ffffff;
      border: 1px solid #e0e0e0;
    }
    .dfr-letter-card.locked {
      background: #f5f5f7;
      color: #6e6e73;
    }
    .dfr-letter-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }
    .dfr-letter-title {
      font-size: 14.5px;
      font-weight: 600;
      color: #1d1d1f;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .dfr-letter-body {
      margin: 0;
      font-size: 13px;
      line-height: 1.65;
      color: #3a3a3c;
    }

    /* Buttons (Single #0066cc Action Blue Primary CTA) */
    .dfr-btn {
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
      transition: background 0.14s ease, border-color 0.14s ease;
      white-space: nowrap;
    }
    .dfr-btn:hover { background: #f5f5f7; border-color: #b8b8bf; }
    .dfr-btn.primary {
      background: #0066cc;
      border-color: #0066cc;
      color: #ffffff;
      font-weight: 600;
    }
    .dfr-btn.primary:hover { background: #0055b3; border-color: #0055b3; }
    .dfr-btn.subtle {
      background: #f5f5f7;
      border-color: #e0e0e0;
      color: #1d1d1f;
    }
    .dfr-btn.subtle:hover { background: #ebebef; }

    /* Interactive Scenic Date Visual-Novel Overlay (Bottom Frosted Light Card) */
    .dfr-date-wrap {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 22px;
      z-index: 65;
      display: flex;
      justify-content: center;
      padding: 0 16px;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    }
    .dfr-date-card {
      pointer-events: auto;
      width: min(760px, 100%);
      background: rgba(255, 255, 255, 0.90);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      border: 1px solid #e0e0e0;
      border-radius: 20px;
      box-shadow: 0 16px 44px rgba(0, 0, 0, 0.11), 0 1px 3px rgba(0, 0, 0, 0.05);
      padding: 18px 22px;
      color: #1d1d1f;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .dfr-date-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .dfr-date-speaker {
      display: flex;
      align-items: center;
      gap: 9px;
      flex-wrap: wrap;
    }
    .dfr-date-name {
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
    }
    .dfr-date-role {
      font-size: 12px;
      color: #6e6e73;
    }
    .dfr-date-venue {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      font-weight: 500;
      color: #515154;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .dfr-date-text {
      margin: 0;
      font-size: 15px;
      line-height: 1.65;
      color: #1d1d1f;
    }
    .dfr-date-sub {
      margin: 0;
      font-size: 13px;
      line-height: 1.55;
      color: #6e6e73;
      padding: 10px 13px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
    }
    .dfr-choices {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .dfr-choice-btn {
      width: 100%;
      text-align: left;
      padding: 11px 15px;
      border-radius: 13px;
      border: 1px solid #d2d2d7;
      background: #ffffff;
      color: #1d1d1f;
      font-size: 13.5px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
    }
    .dfr-choice-btn:hover {
      border-color: #0066cc;
      background: #f4f8fd;
      color: #0066cc;
    }
    .dfr-date-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }
    .dfr-done-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      border-radius: 12px;
      background: #f5f5f7;
      border: 1px solid #e0e0e0;
      font-size: 13px;
      color: #1d1d1f;
      flex-wrap: wrap;
    }

    @media (max-width: 780px) {
      .dfr-backdrop { padding: 12px; }
      .dfr-grid { grid-template-columns: 1fr; overflow-y: auto; }
      .dfr-sidebar {
        border-right: none;
        border-bottom: 1px solid #e0e0e0;
        overflow-y: visible;
      }
      .dfr-detail { overflow-y: visible; padding: 16px; }
      .dfr-cards-2, .dfr-gift-grid { grid-template-columns: 1fr; }
      .dfr-stepper { grid-template-columns: repeat(2, 1fr); }
      .dfr-head { padding: 14px 16px; }
      .dfr-date-card { padding: 15px 16px; }
    }
  `;
  document.head.appendChild(style);
}

// =========================================================================
// 9. Render Interactive 3-Beat Visual Novel Date Overlay
// =========================================================================
function renderDateOverlay() {
  if (!activeDate || typeof document === 'undefined') return;
  injectStyles();
  const npc = ROMANCE_BY_ID[activeDate.npcId];
  const venue = VENUE_BY_ID[activeDate.venueId];
  const script = npc?.dateScripts?.[venue?.id];
  if (!npc || !venue || !script) return;

  if (!dateOverlayEl) {
    dateOverlayEl = document.createElement('div');
    dateOverlayEl.className = 'dfr-date-wrap';
    dateOverlayEl.addEventListener('click', onDateOverlayClick);
    document.body.appendChild(dateOverlayEl);
  }

  const pts = save.affinity[npc.id] || 0;
  const tier = getTierForAffinity(pts);
  const beat = script[activeDate.beatIdx] || script[script.length - 1];
  const stepLabel = activeDate.phase === 'done'
    ? '约会完成'
    : `第 ${activeDate.beatIdx + 1} / ${script.length} 幕`;

  let bodyHtml = '';
  if (activeDate.phase === 'beat') {
    const hasChoices = Array.isArray(beat.choices) && beat.choices.length > 0;
    bodyHtml = `
      <p class="dfr-date-text">${esc(beat.line)}</p>
      ${beat.closing ? `<p class="dfr-date-sub">${esc(beat.closing)}</p>` : ''}
      ${hasChoices
        ? `<div class="dfr-choices">
            ${beat.choices.map((c, idx) => `
              <button type="button" class="dfr-choice-btn" data-dact="choose" data-idx="${idx}">
                <span>${esc(c.text)}</span>
                ${iconSvg('arrow', 14)}
              </button>
            `).join('')}
          </div>`
        : `<div class="dfr-date-actions">
            <button type="button" class="dfr-btn primary" data-dact="finish">${iconSvg('check', 14)}<span>收下此刻心动记忆</span></button>
          </div>`
      }
    `;
  } else if (activeDate.phase === 'reply') {
    bodyHtml = `
      <p class="dfr-date-text">${esc(activeDate.replyText)}</p>
      <div class="dfr-date-actions">
        <button type="button" class="dfr-btn primary" data-dact="next-beat"><span>继续这一刻</span>${iconSvg('arrow', 14)}</button>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="dfr-done-banner">
        <div style="display:flex;align-items:center;gap:6px;font-weight:600">
          <span class="dfr-heart-icon">${iconSvg('heart', 15, true)}</span>
          <span>${esc(npc.name)} 心动值 +${activeDate.totalAwarded}（当前 ${pts} · ${esc(tier.label)}）</span>
        </div>
        ${activeDate.badgeUnlocked
          ? `<span class="dfr-badge-pill done">${iconSvg('medal', 13)} 已解锁「${esc(npc.commemorativeBadge.name)}」</span>`
          : activeDate.tierUp
            ? `<span class="dfr-badge-pill done">关系进阶 · ${esc(activeDate.tierUp.label)}</span>`
            : ''
        }
      </div>
      <p class="dfr-date-sub">${esc(npc.name)}会继续在身旁为你保持暖心姿势约 35 秒，随时可点击「${esc(venue.photoLabel)}」定格这一刻！</p>
      <div class="dfr-date-actions">
        <button type="button" class="dfr-btn subtle" data-dact="lantern">${iconSvg('lantern', 14)}<span>放飞双人孔明灯</span></button>
        <button type="button" class="dfr-btn subtle" data-dact="open-hub">${iconSvg('mail', 14)}<span>打开心动日志</span></button>
        <button type="button" class="dfr-btn" data-dact="leave"><span>继续漫游</span></button>
        <button type="button" class="dfr-btn primary" data-dact="photo">${iconSvg('camera', 14)}<span>${esc(venue.photoLabel)}</span></button>
      </div>
    `;
  }

  dateOverlayEl.innerHTML = `
    <div class="dfr-date-card" role="dialog" aria-label="都市浪漫约会">
      <div class="dfr-date-top">
        <div class="dfr-date-speaker">
          <span class="dfr-heart-icon">${iconSvg('heart', 16, true)}</span>
          <span class="dfr-date-name">${esc(npc.name)}</span>
          <span class="dfr-date-role">${esc(npc.role)}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="dfr-date-venue">${iconSvg(venue.icon, 13)}<span>${esc(venue.shortName)} · ${esc(stepLabel)}</span></span>
          <button type="button" class="dfr-close" style="width:28px;height:28px" data-dact="leave" aria-label="收起">${iconSvg('close', 14)}</button>
        </div>
      </div>
      ${bodyHtml}
    </div>
  `;
}

function onDateOverlayClick(e) {
  const btn = e.target?.closest?.('[data-dact]');
  if (!btn || !activeDate) return;
  const act = btn.getAttribute('data-dact');
  const npc = ROMANCE_BY_ID[activeDate.npcId];
  const venue = VENUE_BY_ID[activeDate.venueId];
  const script = npc?.dateScripts?.[venue?.id] || [];

  if (act === 'choose') {
    const idx = Number(btn.getAttribute('data-idx'));
    const beat = script[activeDate.beatIdx];
    const choice = beat?.choices?.[idx];
    if (!choice) return;
    activeDate.bonusAffinity += (choice.bonus || 3);
    activeDate.replyText = choice.reply;
    activeDate.phase = 'reply';
    playRomanceSfx('heart');
    if (datePartnerActor) {
      spawnHeartSparkles(datePartnerActor.x, datePartnerActor.y, datePartnerActor.z, 8);
    }
    renderDateOverlay();
    return;
  }
  if (act === 'next-beat') {
    if (activeDate.beatIdx + 1 < script.length) {
      activeDate.beatIdx++;
      activeDate.phase = 'beat';
      renderDateOverlay();
    } else {
      finishCurrentDate();
    }
    return;
  }
  if (act === 'finish') {
    finishCurrentDate();
    return;
  }
  if (act === 'photo') {
    const npcName = npc?.name || '同行伙伴';
    closeDateOverlay(true);
    if (typeof deps.openPhotoMode === 'function') {
      try { deps.openPhotoMode('group'); } catch {}
    } else {
      deps.toast?.(`${npcName}已在身旁摆好姿势，按 P 键即可拍摄双人合影`, 2800);
    }
    return;
  }
  if (act === 'lantern') {
    try {
      launchSkyLantern(`与${npc?.name || '你'}在大丰并肩同行`);
    } catch {}
    return;
  }
  if (act === 'open-hub') {
    const targetId = activeDate.npcId;
    closeDateOverlay(true);
    openRomanceHub(targetId);
    return;
  }
  if (act === 'leave') {
    closeDateOverlay(false);
  }
}

// =========================================================================
// 10. Apple-Light 「心动日志」 2-Column Gallery Modal
// =========================================================================
function renderDatesSection(npc) {
  const doneMap = save.datesCompleted[npc.id] || {};
  return `
    <div class="dfr-cards-2">
      ${ROMANCE_VENUES.map(v => {
        const count = doneMap[v.id] || 0;
        const statusBadge = count > 0
          ? `<span class="dfr-badge-pill done">${iconSvg('check', 11)} 已赴约 ×${count}</span>`
          : `<span class="dfr-badge-pill">${esc(v.timeLabel)}</span>`;
        return `
          <article class="dfr-card">
            <div>
              <div class="dfr-card-head">
                <h4 class="dfr-card-title">${iconSvg(v.icon, 15)}<span>${esc(v.name)}</span></h4>
                ${statusBadge}
              </div>
              <p class="dfr-card-desc">${esc(v.desc)}</p>
              <div class="dfr-card-meta">${iconSvg('pin', 12)}<span>${esc(v.locationLabel)}</span></div>
              ${v.badgeUnlock ? `<div class="dfr-card-meta" style="color:#0066cc;font-weight:500">${iconSvg('medal', 12)}<span>首次完成解锁专属「大丰心动纪念章」</span></div>` : ''}
            </div>
            <div class="dfr-card-foot">
              <span class="dfr-gain-tag"><span class="dfr-heart-icon">${iconSvg('heart', 13, true)}</span>+${v.affinityGain} 心动值</span>
              <button type="button" class="dfr-btn primary" data-ract="date" data-npc="${esc(npc.id)}" data-venue="${esc(v.id)}">邀约前往</button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderGiftsSection(npc) {
  const coins = readPlayerCoins();
  const knownFavs = save.favoriteDiscovered[npc.id] || [];
  const lastQuote = save.lastGiftQuote[npc.id];

  const quoteHtml = lastQuote
    ? `<div class="dfr-quote-box"><strong>${esc(npc.name)}的心意回应：</strong>${esc(lastQuote)}</div>`
    : `<div class="dfr-quote-box" style="color:#6e6e73">挑选一份地道大丰心意赠给 ${esc(npc.name)}：投其所好可获得 <strong>+28</strong> 心动值与专属回应，其他心意也可获得 +14 心动值。</div>`;

  const gridHtml = ROMANCE_GIFTS.map(g => {
    const discoveredFav = knownFavs.includes(g.id);
    const affordable = coins >= g.price;
    return `
      <article class="dfr-gift-card${discoveredFav ? ' fav-known' : ''}">
        <div>
          <div class="dfr-gift-name">
            <span>${esc(g.name)}</span>
            ${discoveredFav
              ? `<span class="dfr-tier-pill high" style="display:inline-flex;align-items:center;gap:3px"><span class="dfr-heart-icon">${iconSvg('heart', 11, true)}</span>最爱 +28</span>`
              : `<span class="dfr-badge-pill">${g.price} 渔币</span>`
            }
          </div>
          <div class="dfr-gift-src">${esc(g.source)}</div>
          <p class="dfr-gift-desc">${esc(g.desc)}</p>
        </div>
        <div class="dfr-card-foot">
          <span style="font-size:12px;color:${affordable ? '#6e6e73' : '#d6336c'}">${g.price} 渔币${affordable ? '' : ' · 余额不足'}</span>
          <button type="button" class="dfr-btn primary" data-ract="gift" data-npc="${esc(npc.id)}" data-gift="${esc(g.id)}">送出心意</button>
        </div>
      </article>
    `;
  }).join('');

  return `${quoteHtml}<div class="dfr-gift-grid">${gridHtml}</div>`;
}

function renderLettersSection(npc, tier) {
  const hasBadge = !!save.badges[npc.id];
  const badgeHtml = `
    <div class="dfr-letter-card${hasBadge ? '' : ' locked'}">
      <div class="dfr-letter-head">
        <div class="dfr-letter-title">
          ${iconSvg('medal', 15)}
          <span>${esc(npc.commemorativeBadge.name)}</span>
        </div>
        <span class="dfr-badge-pill${hasBadge ? ' done' : ''}">${hasBadge ? '已珍藏' : '星光烟花夜解锁'}</span>
      </div>
      <p class="dfr-letter-body">${hasBadge ? esc(npc.commemorativeBadge.note) : `邀请 ${esc(npc.name)} 共赴「星光烟花 · 专属浪漫夜」，在漫天 3D 烟花与孔明灯下解锁这枚专属纪念章。`}</p>
    </div>
  `;

  const lettersHtml = npc.letters.map(lt => {
    const unlocked = tier.level >= lt.tier;
    const reqTier = ROMANCE_TIERS[lt.tier];
    return `
      <article class="dfr-letter-card${unlocked ? '' : ' locked'}">
        <div class="dfr-letter-head">
          <div class="dfr-letter-title">
            ${iconSvg('mail', 15)}
            <span>${unlocked ? esc(lt.title) : `未拆封信笺 · ${esc(reqTier.label)}解锁`}</span>
          </div>
          <span class="dfr-badge-pill${unlocked ? ' done' : ''}">${unlocked ? `已解锁 · ${esc(reqTier.label)}` : `需 ${reqTier.min} 心动值`}</span>
        </div>
        <p class="dfr-letter-body">${unlocked ? esc(lt.body) : `继续向 ${esc(npc.name)} 赠送大丰心意或相约浪漫约会，心动值达到 ${reqTier.min} 即可拆阅这封亲笔信笺。`}</p>
      </article>
    `;
  }).join('');

  return `<div class="dfr-letter-list">${badgeHtml}${lettersHtml}</div>`;
}

function renderHub() {
  if (!hubOpen || typeof document === 'undefined') return;
  injectStyles();
  if (!hubOverlayEl) {
    hubOverlayEl = document.createElement('div');
    hubOverlayEl.className = 'dfr-backdrop';
    hubOverlayEl.addEventListener('click', e => {
      if (e.target === hubOverlayEl) closeRomanceHub();
    });
    hubOverlayEl.addEventListener('click', onHubClick);
    document.body.appendChild(hubOverlayEl);
  }

  const npc = ROMANCE_BY_ID[selectedNpcId] || ROMANCE_NPCS[0];
  const pts = save.affinity[npc.id] || 0;
  const tier = getTierForAffinity(pts);
  const coins = readPlayerCoins();
  const badgesCount = ROMANCE_NPCS.filter(n => save.badges[n.id]).length;
  const pct = clamp(Math.round((pts / 120) * 100), 0, 100);

  const sidebarCards = ROMANCE_NPCS.map(c => {
    const cPts = save.affinity[c.id] || 0;
    const cTier = getTierForAffinity(cPts);
    const cPct = clamp(Math.round((cPts / 120) * 100), 0, 100);
    const isSel = c.id === npc.id;
    return `
      <button type="button" class="dfr-char-card${isSel ? ' active' : ''}" data-ract="select" data-npc="${esc(c.id)}">
        <div class="dfr-char-top">
          <div class="dfr-avatar">${esc(c.monogram)}</div>
          <div class="dfr-char-meta">
            <div class="dfr-char-name-row">
              <span class="dfr-char-name">${esc(c.name)}</span>
              <span class="dfr-tier-pill${cTier.level >= 2 ? ' high' : ''}">${esc(cTier.label)}</span>
            </div>
            <div class="dfr-char-role">${esc(c.role)}</div>
          </div>
        </div>
        <div class="dfr-mini-bar-wrap">
          <div class="dfr-bar-track"><div class="dfr-bar-fill" style="width:${cPct}%"></div></div>
          <span class="dfr-mini-pts"><span class="dfr-heart-icon">${iconSvg('heart', 12, cPts > 0)}</span>${cPts}</span>
        </div>
      </button>
    `;
  }).join('');

  const stepperHtml = ROMANCE_TIERS.map(t => {
    const reached = tier.level >= t.level;
    return `
      <div class="dfr-step${reached ? ' reached' : ''}">
        <span>${esc(t.label)}</span>
        <span>${t.min}+</span>
      </div>
    `;
  }).join('');

  const unlockedLetters = npc.letters.filter(lt => tier.level >= lt.tier).length;
  const tabContent =
    activeDetailTab === 'dates' ? renderDatesSection(npc) :
    activeDetailTab === 'gifts' ? renderGiftsSection(npc) :
    renderLettersSection(npc, tier);

  hubOverlayEl.innerHTML = `
    <div class="dfr-modal" role="dialog" aria-modal="true" aria-label="大丰心动日志">
      <header class="dfr-head">
        <div>
          <div class="dfr-kicker">Dafeng Urban Romance Journal</div>
          <h2 class="dfr-title"><span class="dfr-heart-icon">${iconSvg('heart', 19, true)}</span><span>大丰心动日志</span></h2>
        </div>
        <div class="dfr-head-right">
          <div class="dfr-chip"><span>渔币</span> ${coins}</div>
          <div class="dfr-chip"><span>纪念章</span> ${badgesCount}/${ROMANCE_NPCS.length}</div>
          <div class="dfr-chip"><span>约会次数</span> ${save.totalDates}</div>
          <button type="button" class="dfr-close" data-ract="close" aria-label="关闭">${iconSvg('close', 16)}</button>
        </div>
      </header>

      <div class="dfr-grid">
        <aside class="dfr-sidebar" aria-label="大丰同行人物">
          <div class="dfr-sidebar-note">6 位生活在大丰城里的独立创作者与城市同行者 · 送出地道大丰心意或相约四季浪漫约会</div>
          ${sidebarCards}
        </aside>

        <section class="dfr-detail">
          <div class="dfr-profile-box">
            <div class="dfr-profile-top">
              <div>
                <h3 class="dfr-profile-name">${esc(npc.name)}</h3>
                <div class="dfr-profile-sub">
                  <span>${esc(npc.role)}</span>
                  <span>·</span>
                  <span style="display:inline-flex;align-items:center;gap:4px">${iconSvg('pin', 12)}${esc(npc.locationName)}</span>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:8px">
                <span class="dfr-tier-pill${tier.level >= 2 ? ' high' : ''}">${esc(tier.label)}</span>
                <span class="dfr-mini-pts" style="font-size:14px"><span class="dfr-heart-icon">${iconSvg('heart', 15, true)}</span>${pts} / 120</span>
              </div>
            </div>
            <p class="dfr-profile-bio">${esc(npc.bio)}</p>
            <div class="dfr-bar-track" style="height:6px"><div class="dfr-bar-fill" style="width:${pct}%"></div></div>
            <div class="dfr-stepper">${stepperHtml}</div>
          </div>

          <div class="dfr-seg-row">
            <div class="dfr-segmented" role="tablist">
              <button type="button" role="tab" aria-selected="${activeDetailTab === 'dates'}" class="dfr-seg-btn${activeDetailTab === 'dates' ? ' active' : ''}" data-ract="tab" data-tab="dates">${iconSvg('calendar', 14)}<span>邀约浪漫约会 (4)</span></button>
              <button type="button" role="tab" aria-selected="${activeDetailTab === 'gifts'}" class="dfr-seg-btn${activeDetailTab === 'gifts' ? ' active' : ''}" data-ract="tab" data-tab="gifts">${iconSvg('gift', 14)}<span>送一份大丰心意</span></button>
              <button type="button" role="tab" aria-selected="${activeDetailTab === 'letters'}" class="dfr-seg-btn${activeDetailTab === 'letters' ? ' active' : ''}" data-ract="tab" data-tab="letters">${iconSvg('mail', 14)}<span>信笺与纪念章 (${unlockedLetters}/${npc.letters.length})</span></button>
            </div>
          </div>

          ${tabContent}
        </section>
      </div>
    </div>
  `;
}

function onHubClick(e) {
  const btn = e.target?.closest?.('[data-ract]');
  if (!btn) return;
  const act = btn.getAttribute('data-ract');

  if (act === 'close') {
    closeRomanceHub();
    return;
  }
  if (act === 'select') {
    const id = btn.getAttribute('data-npc');
    if (ROMANCE_BY_ID[id]) {
      selectedNpcId = id;
      renderHub();
    }
    return;
  }
  if (act === 'tab') {
    const tab = btn.getAttribute('data-tab');
    if (tab === 'dates' || tab === 'gifts' || tab === 'letters') {
      activeDetailTab = tab;
      renderHub();
    }
    return;
  }
  if (act === 'gift') {
    const npcId = btn.getAttribute('data-npc');
    const giftId = btn.getAttribute('data-gift');
    sendRomanceGift(npcId, giftId);
    return;
  }
  if (act === 'date') {
    const npcId = btn.getAttribute('data-npc');
    const venueId = btn.getAttribute('data-venue');
    startScenicDate(npcId, venueId);
  }
}

function onGlobalKeyDown(e) {
  if (e.code !== 'Escape') return;
  if (hubOpen) {
    e.preventDefault();
    e.stopPropagation();
    closeRomanceHub();
  } else if (activeDate) {
    e.preventDefault();
    e.stopPropagation();
    closeDateOverlay(false);
  }
}

// =========================================================================
// 11. Per-Frame 3D Animation Update (Partner Pose, Swan Boat, 105m Balloon, Sparkles)
// =========================================================================
function update3DScene(dt, p) {
  let needsDirty = false;

  // 1. Update spawned date partner gentle idle & gaze towards player
  if (datePartnerActor) {
    const actor = datePartnerActor;
    actor.seed += dt;
    if (!activeDate) {
      actor.stayTimer -= dt;
      if (actor.stayTimer <= 0) {
        clearDatePartner();
        clearVenueProps();
        return;
      }
    }
    if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) {
      const targetYaw = Math.atan2(p.x - actor.x, p.z - actor.z);
      const diff = Math.atan2(Math.sin(targetYaw - actor.yaw), Math.cos(targetYaw - actor.yaw));
      actor.yaw += diff * clamp(dt * 4.5, 0, 1);
      actor.rig.mesh.rotation.y = actor.yaw;
    }
    actor.rig.studioPose(actor.pose, actor.seed, 0, 0);
    needsDirty = true;
  }

  // 2. Update venue 3D props
  if (venuePropGroup && venuePropMeta) {
    venuePropMeta.time += dt;
    const t = venuePropMeta.time;
    if (venuePropKind === 'swan_boat' && venuePropMeta.boat) {
      venuePropMeta.boat.position.y = venuePropMeta.baseY + Math.sin(t * 1.8) * 0.08;
      venuePropMeta.boat.rotation.z = Math.sin(t * 1.3) * 0.035;
      venuePropMeta.boat.rotation.x = Math.cos(t * 1.1) * 0.025;
      needsDirty = true;
    } else if (venuePropKind === 'balloon_sunset' && venuePropMeta.balloon) {
      // Smoothly ascend up to ~105m scenic height above 二卯酉河畔
      const rise = Math.min(venuePropMeta.maxRise, t * 2.1);
      const bob = Math.sin(t * 0.9) * 0.55;
      venuePropMeta.balloon.position.y = venuePropMeta.baseY + rise + bob;
      venuePropMeta.balloon.position.x = venuePropMeta.baseX + Math.sin(t * 0.35) * 1.6;
      venuePropMeta.balloon.rotation.y = Math.sin(t * 0.25) * 0.2;
      if (venuePropMeta.flame) {
        const flick = 0.85 + Math.sin(t * 18) * 0.22;
        venuePropMeta.flame.scale.set(0.9 * flick, 1.15 * flick, 0.9 * flick);
      }
      needsDirty = true;
    } else if (venuePropKind === 'river_walk' && Array.isArray(venuePropMeta.orbs)) {
      for (const o of venuePropMeta.orbs) {
        o.mesh.position.y = o.baseY + Math.sin(t * 1.5 + o.phase) * 0.28;
      }
      needsDirty = true;
    }
  }

  // 3. Update floating rose/gold sparkle particles
  for (let i = sparkleParticles.length - 1; i >= 0; i--) {
    const sp = sparkleParticles[i];
    sp.age += dt;
    if (sp.age >= sp.life) {
      if (sp.mesh.parent) sp.mesh.parent.remove(sp.mesh);
      sp.mesh.material.dispose?.();
      sparkleParticles.splice(i, 1);
      continue;
    }
    sp.mesh.position.x += sp.vx * dt;
    sp.mesh.position.y += sp.vy * dt;
    sp.mesh.position.z += sp.vz * dt;
    sp.mesh.rotation.y += dt * 3.2;
    const u = sp.age / sp.life;
    sp.mesh.material.opacity = clamp(1 - u, 0, 1) * 0.92;
    const sc = 0.75 + Math.sin(u * PI) * 0.65;
    sp.mesh.scale.setScalar(sc);
    needsDirty = true;
  }

  if (needsDirty) deps.dirty?.();
}

// =========================================================================
// 12. Public Exported API
// =========================================================================
export function initCityRomance(options = {}) {
  deps = { ...deps, ...(options || {}) };
  ensureSceneRoot();
  if (!initialized) {
    initialized = true;
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onGlobalKeyDown, true);
    }
  }
  return cityRomanceState();
}

export function cityRomanceFrame(dt, p, sim) {
  if (!initialized) initCityRomance({ p, scene: defaultScene });
  if (p) deps.p = p;
  if (sim) deps.sim = sim;
  const stepDt = clamp(Number(dt) || 0, 0, 0.1);
  if (stepDt <= 0) return;
  update3DScene(stepDt, p || deps.p);
}

export function openRomanceHub(npcId) {
  if (!initialized) initCityRomance({ scene: defaultScene });
  if (npcId && ROMANCE_BY_ID[npcId]) {
    selectedNpcId = npcId;
  }
  if (activeDate) closeDateOverlay(true);
  hubOpen = true;
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock(); } catch {}
  }
  try { deps.onOpen?.(); } catch {}
  renderHub();
}

export function closeRomanceHub() {
  if (!hubOpen) return;
  hubOpen = false;
  if (hubOverlayEl) {
    hubOverlayEl.remove();
    hubOverlayEl = null;
  }
  try { deps.onClose?.(); } catch {}
}

export function romanceModalOpen() {
  return hubOpen || Boolean(activeDate);
}

export function cityRomanceState() {
  const characters = ROMANCE_NPCS.map(n => {
    const pts = save.affinity[n.id] || 0;
    const tier = getTierForAffinity(pts);
    return {
      id: n.id,
      name: n.name,
      role: n.role,
      affinity: pts,
      tier: tier.label,
      tierLevel: tier.level,
      hasBadge: !!save.badges[n.id],
      datesCompleted: Object.keys(save.datesCompleted[n.id] || {}).length
    };
  });
  return {
    initialized,
    modalOpen: hubOpen,
    dateActive: Boolean(activeDate),
    activeDate: activeDate ? { npcId: activeDate.npcId, venueId: activeDate.venueId, phase: activeDate.phase } : null,
    selectedNpcId,
    totalGifts: save.totalGifts || 0,
    totalDates: save.totalDates || 0,
    badgesUnlocked: characters.filter(c => c.hasBadge).length,
    characters
  };
}
