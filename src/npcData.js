// Dafeng Roam — 28 Handcrafted Local NPCs (including 2 adorable interactable animals!),
// 12 Collectible Water Margin Hero Cards, 3D Timed Ring Challenges, Dialect & Music Quizzes,
// Cross-NPC Warm Delivery Chains, Blind Boxes, Sketch Cards & Souvenir Badges.
// Every spawn coordinate and teleport drop-in point is programmatically validated against
// town.js / layout.js / fishingSpots.js / hongjiPlan.js / remoteAttractions.js (dry, off-road, collision-free).

export const NPC_ZONES = [
  { id: 'all', label: '全部街坊' },
  { id: 'campus', label: '丰中校园' },
  { id: 'downtown', label: '老城与商业' },
  { id: 'culture', label: '文博与花海' },
  { id: 'coast', label: '海港与远郊' }
];

// ---------- 12 Collectible Retro Dafeng Water Margin Hero Cards (小卖部张阿姨) ----------
export const WATER_MARGIN_CARDS = [
  {
    id: 'wm_songjiang',
    no: '01',
    star: '天魁星',
    nickname: '及时雨',
    name: '宋江',
    weapon: '聚义令旗',
    rarity: 'SSR',
    color: '#d98a36',
    accent: '#ffd875',
    quote: '替天行道聚忠义，白驹盐风颂侠名。',
    desc: '梁山第一把交椅，施耐庵笔下重情重义的江湖领袖。'
  },
  {
    id: 'wm_linchong',
    no: '02',
    star: '天雄星',
    nickname: '豹子头',
    name: '林冲',
    weapon: '丈八蛇矛',
    rarity: 'SSR',
    color: '#3f7ea6',
    accent: '#8cd5ff',
    quote: '风雪山神庙一夜，花枪挑尽世间霜。',
    desc: '八十万禁军教头，隐忍半生终在漫天大雪里绝地反击。'
  },
  {
    id: 'wm_luzhishen',
    no: '03',
    star: '天孤星',
    nickname: '花和尚',
    name: '鲁智深',
    weapon: '水磨禅杖',
    rarity: 'SR',
    color: '#b84b3e',
    accent: '#ff9b85',
    quote: '倒拔垂杨柳，拳打镇关西，快意恩仇真豪杰！',
    desc: '侠肝义胆的洒脱行者，见不平事必拔刀相助。'
  },
  {
    id: 'wm_wusong',
    no: '04',
    star: '天伤星',
    nickname: '行者',
    name: '武松',
    weapon: '雪花镔铁双戒刀',
    rarity: 'SSR',
    color: '#c95c3c',
    accent: '#ffb978',
    quote: '三碗不过景阳冈，赤手空拳伏猛虎。',
    desc: '威震江湖的打虎英雄，快意凛然、一身正气。'
  },
  {
    id: 'wm_yanqing',
    no: '05',
    star: '天巧星',
    nickname: '浪子',
    name: '燕青',
    weapon: '川弩与相扑绝技',
    rarity: 'SR',
    color: '#3c8d84',
    accent: '#7ef2e2',
    quote: '吹箫弄笛皆通晓，急流勇退最逍遥。',
    desc: '才艺双绝的机敏才子，相扑天下一绝，深谙进退之道。'
  },
  {
    id: 'wm_wuyong',
    no: '06',
    star: '天机星',
    nickname: '智多星',
    name: '吴用',
    weapon: '羽扇铜链',
    rarity: 'SR',
    color: '#5a6cb5',
    accent: '#a9b9ff',
    quote: '羽扇轻摇定奇计，黄泥冈上巧取纲。',
    desc: '梁山首席军师，运筹帷幄，足智多谋。'
  },
  {
    id: 'wm_likui',
    no: '07',
    star: '天杀星',
    nickname: '黑旋风',
    name: '李逵',
    weapon: '两柄板斧',
    rarity: 'R',
    color: '#4e555e',
    accent: '#c2ccd6',
    quote: '排头砍去浑不怕，赤子憨直一片心。',
    desc: '性烈如火却率真孝顺的铁牛汉子，双斧生风。'
  },
  {
    id: 'wm_huarong',
    no: '08',
    star: '天英星',
    nickname: '小李广',
    name: '花荣',
    weapon: '银枪神弓',
    rarity: 'SR',
    color: '#348573',
    accent: '#82f0cf',
    quote: '百步穿杨箭无虚发，银甲白马照清风。',
    desc: '神射无双的儒雅武将，箭术令群雄惊叹。'
  },
  {
    id: 'wm_sunerniang',
    no: '09',
    star: '地壮星',
    nickname: '母夜叉',
    name: '孙二娘',
    weapon: '双刃柳叶刀',
    rarity: 'R',
    color: '#a64d6d',
    accent: '#ffa3c4',
    quote: '十字坡前迎四海，飒爽红裙胜须眉。',
    desc: '豪爽泼辣的江湖女掌柜，巾帼不让须眉。'
  },
  {
    id: 'wm_husanniang',
    no: '10',
    star: '地慧星',
    nickname: '一丈青',
    name: '扈三娘',
    weapon: '日月双刀红锦索',
    rarity: 'SR',
    color: '#b84f78',
    accent: '#ffadd0',
    quote: '海棠铠甲翻飞影，双刀惊雪映长空。',
    desc: '梁山第一女将，马术精湛、双刀如电。'
  },
  {
    id: 'wm_shixiu',
    no: '11',
    star: '天慧星',
    nickname: '拼命三郎',
    name: '石秀',
    weapon: '锐利单刀',
    rarity: 'R',
    color: '#7a5c3e',
    accent: '#e5bc8a',
    quote: '孤身劫法场，重义轻生死，胆气冲九霄！',
    desc: '精明果敢、路见不平敢以命相搏的铁血好汉。'
  },
  {
    id: 'wm_lujunyi',
    no: '12',
    star: '天罡星',
    nickname: '玉麒麟',
    name: '卢俊义',
    weapon: '麒麟黄金矛',
    rarity: 'SSR',
    color: '#c49635',
    accent: '#ffe994',
    quote: '河北三绝天下闻，棍棒无双玉麒麟。',
    desc: '武艺冠绝梁山的儒雅豪侠，气度轩昂、势不可挡。'
  }
];

// ---------- Dafeng Limited Trendy Blind Box Items (吾悦广场 Kiki) ----------
export const BLIND_BOX_ITEMS = [
  {
    id: 'bb_milu',
    name: '黄海麋鹿毛绒公仔',
    rarity: '常规限定',
    color: '#59b87a',
    desc: '圆滚滚的奶咖色小麋鹿，头顶软萌小鹿角，捏一下还会轻轻啾啾响！'
  },
  {
    id: 'bb_tulip',
    name: '荷兰花海郁金香胸针',
    rarity: '人气限定',
    color: '#e86688',
    desc: '鎏金珐琅红黄渐变郁金香胸针，别在帆布包上回头率直接拉满。'
  },
  {
    id: 'bb_lighthouse',
    name: '大丰港红白灯塔钥匙扣',
    rarity: '海港限定',
    color: '#3ca3e0',
    desc: '还原大丰港 36 米红白条纹灯塔，按顶部小按钮还会亮起暖黄海光！'
  },
  {
    id: 'bb_fz_magnet',
    name: '丰中明德红墙冰箱贴',
    rarity: '青春限定',
    color: '#d96b4e',
    desc: '立体浮雕大丰中学南门与明德楼剪影，背面刻着「明德至善」校训。'
  },
  {
    id: 'bb_gold_milu',
    name: '隐藏款 · 金角夜光麋鹿手办',
    rarity: 'SSR 隐藏',
    color: '#f5c24c',
    desc: '1/12 欧皇隐藏款！暗夜里鹿角会泛出梦幻黄海星潮荧光！'
  }
];

// ---------- Cross-NPC Warm Delivery Chains (跨 NPC 暖心跑腿彩蛋) ----------
export const CROSS_NPC_DELIVERIES = [
  {
    id: 'deliv_soup',
    itemName: '热乎大丰鱼汤面',
    fromNpc: 'wangayi',
    toNpc: 'laozhou',
    rewardCoins: 150,
    rewardBadge: 'badge_warm_neighbor',
    pickLabel: '帮王阿姨给丰中老周叔带一碗热乎鱼汤面',
    pickReply: '哎呀太贴心了！老周大清早守南门风大，总舍不得离岗吃口热的。这碗刚出锅的大丰奶白鱼汤面我用保温桶装好了，麻烦你帮阿姨捎到丰中南门给老周叔，趁热喝最鲜！',
    deliverLabel: '把王阿姨托带的「热乎大丰鱼汤面」递给老周叔！',
    deliverReply: '诶哟！这不是建业南路王阿姨家熬的奶白鱼汤面吗？盖子一掀开葱花胡椒香扑鼻而来！她老人家还惦记着我值早班呢……小同学，大老远跑腿辛苦你了！这枚「大丰暖心邻里」隐藏徽章和 150 渔币你一定收下，咱大丰人情味儿最暖和！'
  },
  {
    id: 'deliv_chestnut',
    itemName: '热乎糖炒栗子',
    fromNpc: 'aqiang',
    toNpc: 'linxia',
    rewardCoins: 150,
    rewardBadge: 'badge_campus_chestnut',
    pickLabel: '带一袋热乎糖炒栗子给丰中明德广场的林夏',
    pickReply: '嘿，去丰中逛的话顺手帮我带这一小袋刚出锅的开口油栗给林夏学姐吧！以前高中晚自习前，她和同桌老跑我这儿买五块钱栗子揣校服兜里暖手。趁热拿去，肯定让她惊喜！',
    deliverLabel: '把阿强现炒的热乎「糖炒栗子」分给林夏！',
    deliverReply: '哇！！居然是海俊板栗摊刚出锅的糖炒栗子！连纸袋子都是烫乎乎的！剥开一颗好甜好糯——瞬间想起高三秋夜里，一边剥栗子一边和同桌分耳机听许嵩的晚风……谢谢你专门送来！这枚「青春板栗香」隐藏徽章送你留念！'
  },
  {
    id: 'deliv_tea',
    itemName: '湿地元气花茶',
    fromNpc: 'laoli',
    toNpc: 'shilao',
    rewardCoins: 180,
    rewardBadge: 'badge_story_tea',
    pickLabel: '替花匠老李捎一壶「湿地元气花茶」给施老先生',
    pickReply: '你要去白驹中华水浒园听书呀？正好！我刚用花海里的洋甘菊、桂花和湿地薄荷配了一壶「湿地元气花茶」，润嗓子最灵了！麻烦帮我捎给忠义堂前的施老先生，他说书讲久了最费嗓子！',
    deliverLabel: '奉上花匠老李托带的「湿地元气花茶」！',
    deliverReply: '哈哈哈！老李这花茶一揭盖，满堂生香！抿上一口清甜回甘，嗓门顿时亮堂三分！好小友，老夫额外赠你一段秘闻：当年施耐庵先生在白驹著书累了，也是推窗赏苇风、饮一盏清茶。这枚「茶香听书客」隐藏徽章与 180 渔币，敬你的侠义热心肠！'
  }
];

// ---------- 3 Real 3D Timed Ring / Checkpoint Challenges ----------
export const RING_CHALLENGES = {
  track_400m: {
    id: 'track_400m',
    npcId: 'tiyulaoshi',
    title: '丰中操场 400m 冲刺光柱',
    timeLimit: 42,
    autoJetpack: false,
    pillar: true,
    rewardCoins: 160,
    rewardBadge: 'badge_fz_bolt',
    accent: '#ff9d3b',
    startToast: '丰中 400m 冲刺开始！按住 Shift 狂奔穿过全部 4 道金色光柱！',
    rings: [
      { x: -253.0, y: 1.8, z: -112.0, r: 4.3, label: '东直道起跑门' },
      { x: -291.0, y: 1.8, z: -150.5, r: 4.6, label: '北弯道顶点' },
      { x: -329.0, y: 1.8, z: -83.1, r: 4.6, label: '西直道加速门' },
      { x: -253.0, y: 1.8, z: -56.0, r: 4.8, label: '终点冲刺线' }
    ]
  },
  jetpack_rings: {
    id: 'jetpack_rings',
    npcId: 'chengbo',
    title: '火箭背包高空穿 5 环',
    timeLimit: 65,
    autoJetpack: true,
    pillar: false,
    rewardCoins: 200,
    rewardBadge: 'badge_sky_rings',
    accent: '#59a6ff',
    startToast: '火箭背包升空！长按空格爬升，连续穿过空中 5 个发光金环！',
    rings: [
      { x: 1854.0, y: 16.0, z: -912.0, r: 5.5, label: '1号爬升环' },
      { x: 1884.0, y: 26.0, z: -922.0, r: 5.5, label: '2号东翼环' },
      { x: 1866.0, y: 36.0, z: -954.0, r: 5.5, label: '3号云端顶环' },
      { x: 1826.0, y: 38.0, z: -942.0, r: 5.5, label: '4号西翼俯冲环' },
      { x: 1850.0, y: 22.0, z: -904.0, r: 5.8, label: '5号终点回归环' }
    ]
  },
  parkour_dash: {
    id: 'parkour_dash',
    npcId: 'lufei',
    title: '街头跑酷护栏打卡赛',
    timeLimit: 36,
    autoJetpack: false,
    pillar: true,
    rewardCoins: 150,
    rewardBadge: 'badge_parkour_dash',
    accent: '#e65a47',
    startToast: '街头跑酷计时开启！翻越护栏穿过健康东路 4 个发光打卡点！',
    rings: [
      { x: 2548.0, y: 1.8, z: 478.0, r: 4.0, label: '南侧起步点' },
      { x: 2564.0, y: 1.8, z: 461.5, r: 4.2, label: '跨护栏北翼点' },
      { x: 2588.0, y: 1.8, z: 462.5, r: 4.2, label: '东口折返点' },
      { x: 2576.0, y: 1.8, z: 479.0, r: 4.5, label: '飞檐冲线点' }
    ]
  }
};

// ---------- Extra Achievement Badges (Deliveries, Challenges, Card Set, Quizzes) ----------
export const EXTRA_BADGES = {
  badge_warm_neighbor: {
    id: 'badge_warm_neighbor',
    name: '大丰暖心邻里',
    icon: 'bowl',
    color: '#f29f4b',
    desc: '帮王阿姨把热乎大丰鱼汤面送到丰中南门老周手中的暖心隐藏徽章。'
  },
  badge_campus_chestnut: {
    id: 'badge_campus_chestnut',
    name: '青春板栗香',
    icon: 'flame',
    color: '#d97e38',
    desc: '替阿强把刚出锅的糖炒栗子分享给林夏的青春隐藏徽章。'
  },
  badge_story_tea: {
    id: 'badge_story_tea',
    name: '茶香听书客',
    icon: 'leaf',
    color: '#57b887',
    desc: '替花匠老李送上一壶湿地元气花茶给施老先生的文雅隐藏徽章。'
  },
  badge_sky_rings: {
    id: 'badge_sky_rings',
    name: '云端穿环王',
    icon: 'rocket',
    color: '#59a6ff',
    desc: '驾驭火箭背包在吾悦广场高空限时穿过 5 个发光金环的王牌徽章。'
  },
  badge_parkour_dash: {
    id: 'badge_parkour_dash',
    name: '街头跑酷冠军',
    icon: 'bolt',
    color: '#ff6b52',
    desc: '在健康东路限时跑酷打卡赛中翻越护栏冲线夺冠的街头徽章。'
  },
  badge_wm_collector: {
    id: 'badge_wm_collector',
    name: '梁山集卡大满贯',
    icon: 'card',
    color: '#f5be48',
    desc: '在丰中门口怀旧小卖部集齐全部 12 张大丰水浒英雄卡的传奇印记！'
  },
  badge_mp3_master: {
    id: 'badge_mp3_master',
    name: '2010s 校园歌神',
    icon: 'music',
    color: '#54c9b8',
    desc: '在林夏的 2010s 校园听歌猜曲挑战中展现惊人青春旋律记忆。'
  },
  badge_folk_ears: {
    id: 'badge_folk_ears',
    name: '日月湖金耳朵',
    icon: 'music',
    color: '#f2b852',
    desc: '在顾小满的日月湖民谣电音听歌猜曲中精准识曲的知音徽章。'
  }
};

export const NPC_LIST = [
  // ==================== ORIGINAL 16 DAFENG LOCALS (PRESERVED + ENRICHED) ====================

  // 1. 老周 · 丰中门卫大叔
  {
    id: 'laozhou',
    name: '老周',
    role: '丰中门卫大叔',
    title: '老周 · 丰中门卫大叔',
    zone: 'campus',
    zoneLabel: '丰中校园',
    locationName: '大丰中学南门广场',
    x: 14.2,
    z: 7.8,
    yaw: 3.442,
    minGroundY: 0,
    teleportPoint: { x: 13.46, z: 10.19, yaw: 0.3, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'wave',
    appearance: {
      female: false,
      top: '#2e4e6e',
      pants: '#25313e',
      faceSlot: 0,
      scale: 1.01,
      accent: '#3d8cb8',
      icon: 'shield',
      idlePose: 'armsCrossed',
      glasses: false,
      coat: '深蓝门卫执勤服',
      hairNote: '寸头微霜'
    },
    souvenirBadge: {
      id: 'badge_fz_alumni',
      name: '丰中校友徽章',
      icon: 'crest',
      color: '#3d8cb8',
      desc: '老周亲手递来的铜质南门纪念徽章，背面刻着「明德笃行」。'
    },
    greeting: {
      day: '小同学，回来逛逛呀？南门石球前刚扫得干干净净，阳光正照在明德楼牌匾上呢。',
      dusk: '黄昏这会儿风最舒服，当年晚自习前，一排排单车就是这么叮铃铃往门里拐的。',
      night: '这么晚还来丰中转转呀？门房灯一直亮着，校园里路灯也全开着，慢点走。',
      rain: '下雨天石板滑，快进门洞避一避！以前一落雨，南门口全是家长送伞的雨衣。',
      revisit: '又来转啦？母校大门常开着，西头张阿姨小卖部还热乎着，里头胖橘大橘也在晒太阳呢。'
    },
    action: {
      type: 'claimGift',
      label: '领取「丰中校友徽章」',
      giftId: 'gift_laozhou_badge',
      badgeId: 'badge_fz_alumni',
      coins: 80
    },
    dialogueTree: [
      {
        id: 'history',
        label: '聊聊丰中校史和南门老记忆',
        reply: '大丰中学打 1956 年创办起，搬过几回新址，如今这片幸福西大街北侧的大校园，光南门迎宾大道就气派得很。西边门口张阿姨那儿还能抽小时候的水浒英雄卡呢！',
        followUp: '你要是有空，记得去明德广场找林夏聊两句，顺路去草坪边撸一撸校猫大橘！'
      },
      {
        id: 'campus_guide',
        label: '校园里有哪些值得打卡的地方？',
        reply: '往正北走就是明德广场和明德楼，西边湖畔草坪常卧着胖橘猫「大橘」，再往西是 400 米标准田径场，王教练正在那儿摆冲刺光柱挑战呢！',
        action: {
          type: 'teleport',
          label: '去明德广场看看',
          target: { x: -9, z: -54, yaw: 0.135, pitch: 0.08 }
        }
      },
      {
        id: 'gift',
        label: '老周叔，今天有校门纪念章吗？',
        tag: '赠礼',
        reply: '早给你留着啦！这枚「丰中校友徽章」收好，再顺手添点零花渔币，去西头小卖部抽两张水浒卡或者去湖边买杯热饮。',
        claimedReply: '徽章已经别在你「大丰见闻」里啦，什么时候想回母校看看，老周都在这儿守着。',
        action: {
          type: 'claimGift',
          giftId: 'gift_laozhou_badge',
          badgeId: 'badge_fz_alumni',
          coins: 80
        }
      }
    ]
  },

  // 2. 林夏 · 丰中高三学姐
  {
    id: 'linxia',
    name: '林夏',
    role: '丰中高三学姐',
    title: '林夏 · 丰中高三学姐',
    zone: 'campus',
    zoneLabel: '丰中校园',
    locationName: '丰中 · 明德广场',
    x: -6.5,
    z: -58.5,
    yaw: 2.822,
    minGroundY: 0,
    teleportPoint: { x: -5.71, z: -56.13, yaw: -0.322, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#4e8f8c',
      pants: '#34475e',
      faceSlot: 0,
      scale: 0.96,
      accent: '#54b5a6',
      icon: 'music',
      idlePose: 'peace',
      glasses: false,
      coat: '蓝白校风针织衫',
      hairNote: '清透齐肩发'
    },
    souvenirBadge: {
      id: 'badge_mingde_film',
      name: '明德时光胶片',
      icon: 'camera',
      color: '#54b5a6',
      desc: '印着丰中明德广场倒影的拍立得胶片，背面写着十年前的歌单。'
    },
    miniQuest: {
      id: 'quest_campus_photo',
      title: '在丰中拍一张打卡照',
      desc: '接受林夏的合影邀请，或在丰中校园打开漫游相机定格青春瞬间。',
      rewardCoins: 100,
      rewardBadge: 'badge_mingde_film'
    },
    musicQuiz: {
      id: 'quiz_linxia_mp3',
      title: '2010s 校园听歌猜曲',
      passScore: 3,
      rewardCoins: 120,
      rewardBadge: 'badge_mp3_master',
      questions: [
        {
          q: '第一曲【古风细雨前奏】：古筝轻拨配细腻钢琴，漫步江南断桥烟雨——这首校园 MP3 必存古风曲风对应哪位「QQ音乐三巨头」？',
          previewTrack: 'xusong_rain',
          options: ['许嵩风 ·《断桥细雨》', '汪苏泷风 ·《有点甜》', 'Owl City 风 ·《萤火之夜》', 'Avicii 风 ·《觉醒之路》'],
          answer: 0,
          explain: '答对啦！一听那标志性的古筝与清冷吟唱氛围，满满都是许嵩《断桥残雪》时代的校园回忆！'
        },
        {
          q: '第二曲【甜甜青春校园律动】：明快电钢和轻盈鼓点一响，放学走廊的风都带了草莓味——这是哪首经典风格？',
          previewTrack: 'wangsulong_sweet',
          options: ['许嵩风 ·《雪落青石》', '汪苏泷风 ·《有点甜》', '徐良风 ·《校园午后》', '夏日海风 ·《加州微风》'],
          answer: 1,
          explain: 'bingo！《有点甜》的前奏一出来，全班同学都会跟着轻轻点头打拍子！'
        },
        {
          q: '第三曲【怀旧说唱对唱课间风】：略带俏皮的 R&B 节奏和青涩校园告白氛围，当年 MP3 里常和许嵩、汪苏泷并称「三巨头」的是？',
          previewTrack: 'xuliang_campus',
          options: ['徐良风 ·《校园午后》', '夜空霓虹 ·《星夜微光》', '日落大道 ·《黄昏电台》', '自由漫步 ·《大丰序曲》'],
          answer: 0,
          explain: '太懂行了！当年晚自习下课一人塞一只耳机循环许嵩、汪苏泷、徐良，简直是整代人的青春暗号！'
        },
        {
          q: '第四题【丰中彩蛋题】：如果现在把漫游电台切到温柔的冬日古风旋律《雪落青石》，最适合搭配丰中校园哪个季节拍照？',
          previewTrack: 'xusong_snow',
          options: ['冬季飘雪的北园荷塘与红墙', '盛夏正午的田径场', '暴雨中的集装箱码头', '深夜的菜市场'],
          answer: 0,
          explain: '满分氛围感！雪落丰中红墙配上清冷古风旋律，随手一拍就是电影海报！'
        }
      ]
    },
    greeting: {
      day: '嗨！正巧课间出来晒会儿太阳，风从南湖吹过来，连作业纸都沙沙响呢。',
      dusk: '晚霞把明德楼的红墙染得特别温柔——以前大课间放的歌，一听就能想起这片天空。',
      night: '晚自习刚下课！教学楼还亮着暖黄的灯，戴上耳机在广场慢慢散步最解压了。',
      rain: '下细雨的时候听《断桥细雨》最有感觉啦，连地砖倒影都像老电影画面。',
      revisit: '又见面啦！今天想挑战「2010s 听歌猜曲」，还是我们一起在明德广场拍张合影？'
    },
    action: {
      type: 'openPhotoMode',
      label: '与林夏合影打卡',
      mode: 'group',
      completeQuest: 'quest_campus_photo'
    },
    dialogueTree: [
      {
        id: 'mp3_quiz',
        label: '挑战「2010s 校园听歌猜曲」(奖 120 渔币)',
        tag: '猜歌',
        reply: '来咯！我放几段 2010s 校园 MP3 经典前奏旋律，答对 3 题以上就能拿下「2010s 校园歌神」徽章！',
        action: {
          type: 'startMusicQuiz'
        }
      },
      {
        id: 'mp3_xusong',
        label: '点播许嵩风《断桥细雨》/ 汪苏泷风《有点甜》',
        tag: '音乐',
        reply: '懂行！我这就把漫游电台切到《断桥细雨》，前奏一起是不是瞬间回到丰中晚自习课间？',
        action: {
          type: 'setMusic',
          trackId: 'xusong_rain',
          trackName: '断桥细雨 (许嵩风)'
        }
      },
      {
        id: 'photo_invite',
        label: '和林夏一起在明德广场拍合影！',
        tag: '合影',
        reply: '好呀！我摆好剪刀手定格 25 秒——把明德广场和教学楼一起框进小红书打卡照吧！',
        action: {
          type: 'groupPhoto',
          mode: 'group',
          completeQuest: 'quest_campus_photo'
        }
      }
    ]
  },

  // 3. 陈伯 · 二卯酉河老钓友
  {
    id: 'chenbo',
    name: '陈伯',
    role: '二卯酉河老钓友',
    title: '陈伯 · 二卯酉河老钓友',
    zone: 'downtown',
    zoneLabel: '二卯酉河',
    locationName: '二卯酉河 · 人民桥东钓台',
    x: 2786.78,
    z: 874.75,
    yaw: 1.728,
    minGroundY: 0,
    teleportPoint: { x: 2789.25, z: 875.14, yaw: -1.414, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'cheer',
    appearance: {
      female: false,
      top: '#6e6549',
      pants: '#3a423b',
      faceSlot: 1,
      scale: 0.99,
      accent: '#d89b44',
      icon: 'fish',
      idlePose: 'neutral',
      glasses: false,
      coat: '卡其垂钓马甲',
      hairNote: '花白短发'
    },
    souvenirBadge: {
      id: 'badge_ermy_angler',
      name: '卯酉老钓友帖',
      icon: 'fish',
      color: '#d89b44',
      desc: '陈伯手绘的二卯酉河水文与鱼王时刻表，满纸江湖气。'
    },
    greeting: {
      day: '小友，来甩两竿呐？二卯酉河这口深槽水活，西边步道上那只柴犬阿黄老盯着我鱼护流口水呢！',
      dusk: '日头一偏西，鱼口就开了！黄昏到入夜这段时间，传闻里的「二卯酉河灵鲤」最容易露面！',
      night: '河灯亮起来真俊呐！夜钓黄颡鱼、大青鳗和灵鲤全靠这一口，浮漂一抖就得提竿！',
      rain: '毛毛细雨鱼最不警觉，打一勺酒米下去，大青鳗和甲鱼都敢靠岸咬钩！',
      revisit: '手痒啦？旁边木钓台腾好位置咯，按 F 就能甩竿开钓！'
    },
    action: {
      type: 'claimGift',
      label: '领鱼饵与 120 渔币',
      giftId: 'gift_chenbo_bait',
      badgeId: 'badge_ermy_angler',
      coins: 120,
      baits: { earthworm: 6, wild: 4 }
    },
    dialogueTree: [
      {
        id: 'tips',
        label: '请教星露谷式垂钓和遛鱼秘诀',
        reply: '记住三句话：第一，按住蓄力尽量拉到绿区 MAX，抛得远品质高还容易出稀有鱼；第二，控绿条别死按不放，要像拍皮球一样点按消掉惯性；第三，遇到宝箱稳住绿条框住它，珍宝全在里头！',
        followUp: '要是钓上了大鱼，别忘了去大丰港码头找老伙计「孙船长」，他正发双倍垂钓悬赏令呢！'
      },
      {
        id: 'gift_bait',
        label: '陈伯，新手能讨点好鱼饵和渔币吗？',
        tag: '赠礼',
        reply: '爽快！这包活蹦乱跳的红蚯蚓、半罐我秘制的发酵酒米，再加 120 渔币拿去买支玻璃钢溪流竿！咱们大丰钓友讲究见者有份！',
        claimedReply: '鱼饵和 120 渔币刚才都装进你钓箱啦！快升级鱼竿挂上酒米试试手感。',
        action: {
          type: 'claimGift',
          giftId: 'gift_chenbo_bait',
          badgeId: 'badge_ermy_angler',
          coins: 120,
          baits: { earthworm: 6, wild: 4 }
        }
      },
      {
        id: 'open_fishing',
        label: '查看大丰鱼类图鉴与渔具商店',
        tag: '垂钓',
        reply: '来，翻开咱们大丰全域 17 处钓点和 26 种鱼类图鉴，想换竿买饵或者直飞港区海钓都方便得很！',
        action: {
          type: 'openFishingHub',
          tab: 'shop'
        }
      }
    ]
  },

  // 4. 王阿姨 · 随缘早餐店老板娘
  {
    id: 'wangayi',
    name: '王阿姨',
    role: '随缘早餐店老板娘',
    title: '王阿姨 · 随缘早餐店老板娘',
    zone: 'downtown',
    zoneLabel: '大丰老城',
    locationName: '建业南路 · 随缘早餐店门口',
    x: 2301.81,
    z: 287.15,
    yaw: 0.0,
    minGroundY: 0,
    teleportPoint: { x: 2304.21, z: 287.35, yaw: -1.488, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'wave',
    appearance: {
      female: true,
      top: '#c46a52',
      pants: '#3f3d42',
      faceSlot: 2,
      scale: 0.97,
      accent: '#e07a52',
      icon: 'bowl',
      idlePose: 'neutral',
      glasses: false,
      coat: '暖橘格子围裙衫',
      hairNote: '利落短卷发'
    },
    souvenirBadge: {
      id: 'badge_breakfast_foodie',
      name: '早茶食客',
      icon: 'bowl',
      color: '#e07a52',
      desc: '随缘早餐店的热乎食客印章，藏着大丰清晨最踏实的烟火味。'
    },
    greeting: {
      day: '乖乖，吃早饭没呀？锅里鱼汤刚熬成奶白色，面条一烫就好，热乎着呢！',
      dusk: '傍晚路过闻见香味了吧？明天早点来，阿姨给你多卧一个溏心蛋！',
      night: '这么晚还在老城区逛呀？店里刚收摊，锅里还温着一碗给熟客留的热鱼汤。',
      rain: '下着雨身上寒气重，快喝碗滚烫的大丰鱼汤面，撒把胡椒粉浑身立刻暖烘烘的！',
      revisit: '回来啦小家伙？今天想点鱼汤面、鸡蛋饼，还是顺路帮阿姨给丰中老周叔带碗热面？'
    },
    action: {
      type: 'claimGift',
      label: '点一碗大丰招牌早餐',
      giftId: 'gift_wangayi_meal',
      badgeId: 'badge_breakfast_foodie',
      coins: 60
    },
    dialogueTree: [
      {
        id: 'order_noodle',
        label: '来一碗招牌奶白大丰鱼汤面！',
        tag: '点餐',
        reply: '好嘞！鲫鱼、鳝骨加猪筒骨文火熬足三个钟头，汤白得像牛奶，浇在细滑手工面上再撒一把青翠葱花——吃进肚里鲜得直眉毛翘！这枚「早茶食客」徽章送你留念！',
        action: {
          type: 'claimGift',
          giftId: 'gift_wangayi_meal',
          badgeId: 'badge_breakfast_foodie',
          coins: 60
        }
      },
      {
        id: 'order_pancake',
        label: '阿姨，加份脆皮鸡蛋饼和嫩豆腐脑！',
        tag: '点餐',
        reply: '现摊的薄脆鸡蛋饼，刷一点甜面酱夹根油条，配一碗滑溜溜的咸豆腐脑——多少丰中、三中娃儿都是吃着这一口长大的！',
        action: {
          type: 'claimGift',
          giftId: 'gift_wangayi_meal',
          badgeId: 'badge_breakfast_foodie',
          coins: 60
        }
      },
      {
        id: 'order_shrimp',
        label: '听说大丰麻虾特别鲜？',
        reply: '那可不！咱们大丰靠黄海滩涂，麻虾虽小却壳软肉甜，老盐城人拿来炖鸡蛋或者爆炒韭菜，一上桌连汤汁都得拌两碗大米饭！有空顺路去大华路茶馆找赵大爷聊聊方言，可逗啦！'
      }
    ]
  },

  // 5. 阿强 · 海俊板栗摊主
  {
    id: 'aqiang',
    name: '阿强',
    role: '海俊板栗摊主',
    title: '阿强 · 海俊板栗摊主',
    zone: 'downtown',
    zoneLabel: '大丰老城',
    locationName: '健康东路 · 海俊板栗店门口',
    x: 2120.18,
    z: 537.81,
    yaw: 1.58,
    minGroundY: 0,
    teleportPoint: { x: 2119.98, z: 540.21, yaw: 0.083, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'hip',
    appearance: {
      female: false,
      top: '#9c5c34',
      pants: '#34363c',
      faceSlot: 4,
      scale: 1.0,
      accent: '#d6823a',
      icon: 'flame',
      idlePose: 'hip',
      glasses: false,
      coat: '焦糖色棉麻短褂',
      hairNote: '精神短发'
    },
    souvenirBadge: {
      id: 'badge_hot_chestnut',
      name: '热乎糖炒栗子',
      icon: 'flame',
      color: '#d6823a',
      desc: '油亮开口的纸袋糖炒板栗纪念徽章，捧在手里暖呼呼的。'
    },
    greeting: {
      day: '刚出锅的热乎板栗咯！黑砂锅里现炒的，颗颗开口笑，甜糯不粘壳！',
      dusk: '傍晚放学下班的人最多，大老远拐进健康东路就能闻着这股焦糖栗子香。',
      night: '夜市灯一亮，拎一袋热栗子去大华路找老马再来份烤冷面，碳水快乐双倍起飞！',
      rain: '越是阴雨天越要吃口热的，捧着热纸袋子暖手又解馋！',
      revisit: '老顾客来啦！这锅刚翻匀，要不要趁热揣一袋去逛商业街？'
    },
    action: {
      type: 'claimGift',
      label: '领取「热乎糖炒栗子」纪念品',
      giftId: 'gift_aqiang_chestnut',
      badgeId: 'badge_hot_chestnut',
      coins: 60
    },
    dialogueTree: [
      {
        id: 'chestnut_gift',
        label: '来一袋刚出锅的糖炒栗子！',
        tag: '赠礼',
        reply: '接稳喽，烫手！挑的都是迁西油栗，麦芽糖一收汁壳脆肉糯。头一回见你这么投缘，这袋「热乎糖炒栗子」纪念品算哥请客！',
        claimedReply: '纪念徽章已经收好啦，吃完了随时回来找阿强续一袋！',
        action: {
          type: 'claimGift',
          giftId: 'gift_aqiang_chestnut',
          badgeId: 'badge_hot_chestnut',
          coins: 60
        }
      },
      {
        id: 'stroll_guide',
        label: '附近大华路和鸿基汇金怎么逛最地道？',
        reply: '往东过人民南路就是鸿基汇金六角星广场，李大妈正带大家跳广场舞，苏瑶在拍日落！再往南拐到大华路，老马的铁板烤冷面和赵大爷茶馆全在一条街上！',
        action: {
          type: 'teleport',
          label: '去鸿基汇金广场逛逛',
          target: { x: 2795.12, z: 696.92, yaw: -0.251, pitch: 0.06 }
        }
      },
      {
        id: 'secret',
        label: '炒栗子最讲究什么火候？',
        reply: '全看铁砂温度和翻铲节奏！砂子得先炒透，糖稀晚十秒下锅壳就苦，早十秒又不脆。咱大丰老街生意不图快，图的就是街坊回头再买那一句话：还是老味道。'
      }
    ]
  },

  // 6. 苏瑶 · 城市街拍摄影师
  {
    id: 'suyao',
    name: '苏瑶',
    role: '城市街拍摄影师',
    title: '苏瑶 · 城市街拍摄影师',
    zone: 'downtown',
    zoneLabel: '商业中心',
    locationName: '鸿基汇金购物公园 · 广场',
    x: 2794.5,
    z: 694.5,
    yaw: 2.892,
    minGroundY: 0,
    teleportPoint: { x: 2795.12, z: 696.92, yaw: -0.251, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'hip',
    appearance: {
      female: true,
      top: '#323f4d',
      pants: '#5c554d',
      faceSlot: 0,
      scale: 0.98,
      accent: '#f09d51',
      icon: 'camera',
      idlePose: 'hip',
      glasses: true,
      coat: '炭灰机能摄影外套',
      hairNote: '利落马尾'
    },
    souvenirBadge: {
      id: 'badge_golden_frame',
      name: '黄金时刻取景框',
      icon: 'camera',
      color: '#f09d51',
      desc: '苏瑶私藏的大丰黄金日落与蓝调机位手账。'
    },
    greeting: {
      day: '嗨！正午光影硬朗，拍鸿基汇金的弧形建筑线条很干净，不过我最等的还是傍晚那二十分钟！',
      dusk: '太棒了，正是黄金日落时刻！人民桥斜拱和二卯酉河面的逆光现在绝美，快举起相机！',
      night: '蓝调转入星夜啦！人民桥彩虹灯和商业街橱窗全亮了，拍人像氛围感直接拉满。',
      rain: '雨后地面像一面镜子，把街角霓虹拉成流动色带，摄影师最爱这种天气！',
      revisit: '又来扫街啦？需要我帮你调成黄金日落，或者我们一起摆 Pose 合拍一张？'
    },
    action: {
      type: 'timePreset',
      label: '切换橘海黄昏时刻',
      preset: 2
    },
    dialogueTree: [
      {
        id: 'golden_hour',
        label: '一键切换「黄金日落」光影！',
        tag: '光影',
        reply: '看好了，我帮你把天色拨到橘海黄昏！斜阳拉长了整条步行街的影子，这枚「黄金时刻取景框」徽章也一并送你！',
        action: {
          type: 'timePreset',
          preset: 2,
          giftId: 'gift_suyao_frame',
          badgeId: 'badge_golden_frame'
        }
      },
      {
        id: 'blue_night',
        label: '一键切换「蓝调星夜」拍霓虹！',
        tag: '光影',
        reply: '星夜灯火已就位！往前走几步到人民桥西侧还能遇到写生画家周墨，彩虹桥拱和水面倒影一起框进去绝美。',
        action: {
          type: 'timePreset',
          preset: 3,
          giftId: 'gift_suyao_frame',
          badgeId: 'badge_golden_frame'
        }
      },
      {
        id: 'open_cam',
        label: '和苏瑶一起摆 Pose 拍街拍合影！',
        tag: '合影',
        reply: '我摆好单手叉腰街拍 Pose 定格 25 秒——试试三分法构图，把整条鸿基汇金弧形廊街收进画幅！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 7. 陆飞 · 街头跑酷教练 (UPGRADED WITH 3D TIMED RING CHALLENGE!)
  {
    id: 'lufei',
    name: '陆飞',
    role: '街头跑酷教练',
    title: '陆飞 · 街头跑酷教练',
    zone: 'downtown',
    zoneLabel: '商业中心',
    locationName: '健康东路 · 人民路护栏街角',
    x: 2532.01,
    z: 478.51,
    yaw: 0.03,
    minGroundY: 0,
    teleportPoint: { x: 2534.51, z: 478.71, yaw: -1.491, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'cheer',
    appearance: {
      female: false,
      top: '#d95341',
      pants: '#252b34',
      faceSlot: 0,
      scale: 1.03,
      accent: '#e65a47',
      icon: 'bolt',
      idlePose: 'hip',
      glasses: false,
      coat: '赤红街头运动卫衣',
      hairNote: '利落短发'
    },
    souvenirBadge: {
      id: 'badge_street_parkour',
      name: '街角飞檐徽章',
      icon: 'bolt',
      color: '#e65a47',
      desc: '完成城市护栏翻越或攀爬屋顶挑战的街头跑酷认证。'
    },
    miniQuest: {
      id: 'quest_parkour_climb',
      title: '完成一次翻越或爬屋顶',
      desc: '靠近马路中央护栏或低矮花坛/平顶商铺，按空格或 F 完成一次帅气翻越或攀爬！',
      rewardCoins: 120,
      rewardBadge: 'badge_street_parkour'
    },
    greeting: {
      day: '哟，节奏感不错嘛！前面就是健康东路中央护栏，想来一场真刀真枪的「3D 街头跑酷打卡赛」吗？',
      dusk: '傍晚凉快了最适合练动作！在晚霞里翻过护栏穿过发光金环，简直燃爆！',
      night: '夜跑刚热完身！我刚在街口布好了 4 个发光跑酷打卡光柱，36 秒内敢不敢冲一趟？',
      rain: '雨天落地稳住重心，借势一个前冲翻越护栏，水花四溅特别帅！',
      revisit: '回来复训啦？要不要再刷新一下你的街头跑酷打卡最快纪录？'
    },
    action: {
      type: 'startRingChallenge',
      label: '开启「街头跑酷打卡赛」(3D限时穿环)',
      challengeId: 'parkour_dash'
    },
    dialogueTree: [
      {
        id: 'parkour_ring_go',
        label: '开始「街头跑酷护栏打卡赛」(36秒 · 奖150渔币)',
        tag: '3D挑战',
        reply: '燃起来了！我已在健康东路两侧生成 4 道发光金环——快翻越中央护栏冲刺穿过全部打卡点，拿下「街头跑酷冠军」徽章！',
        action: {
          type: 'startRingChallenge',
          challengeId: 'parkour_dash'
        }
      },
      {
        id: 'tutorial',
        label: '教我怎么翻越马路护栏和爬屋顶！',
        reply: '超简单！第一招【翻越护栏】：步行靠近马路中间的白色护栏、花坛或矮墙，按「空格 Space」或「F 键」就能单手撑越过去！第二招【跳抓爬顶】：对着 4 米以内的低矮平顶门面起跳，空中再按空格/F，人物会自动双手扒沿撑上屋顶！',
        followUp: '完成一次翻越或攀爬后，立刻自动解锁「街角飞檐徽章」和 120 渔币！'
      },
      {
        id: 'check_quest',
        label: '验收我的「翻越/爬屋顶」支线进度',
        tag: '验收',
        reply: '让我瞧瞧你的身手记录——动作干净利落，落地稳得像猫！',
        action: {
          type: 'checkQuest',
          questId: 'quest_parkour_climb'
        }
      }
    ]
  },

  // 8. 老吴 · 1路公交老司机
  {
    id: 'laowu',
    name: '老吴',
    role: '1路公交老司机',
    title: '老吴 · 1路公交老司机',
    zone: 'downtown',
    zoneLabel: '商业中心',
    locationName: '人民南路 · 中心公交站台旁',
    x: 2627.4,
    z: 791.2,
    yaw: 1.55,
    minGroundY: 0,
    teleportPoint: { x: 2627.2, z: 788.7, yaw: 3.062, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'wave',
    appearance: {
      female: false,
      top: '#1e6e72',
      pants: '#283640',
      faceSlot: 1,
      scale: 1.0,
      accent: '#1f9d99',
      icon: 'bus',
      idlePose: 'neutral',
      glasses: false,
      coat: '青绿公交制服衬衫',
      hairNote: '整齐偏分'
    },
    souvenirBadge: {
      id: 'badge_bus_pass',
      name: '大丰公交纪念卡',
      icon: 'bus',
      color: '#1f9d99',
      desc: '印着大丰 1–5 路城市环线图的经典公交纪念卡。'
    },
    greeting: {
      day: '上来坐坐不？趁班次间隙歇两分钟，我开大丰 1 路环线十几年了，哪条街的早高峰都摸得门儿清！',
      dusk: '晚霞把人民桥照得金灿灿的，坐在公交靠窗座里吹着风看街景，最舒服不过。',
      night: '夜班车也要把大家稳稳送回家！车厢里暖黄灯一开，看着窗外流光特别治愈。',
      rain: '下雨天最适合坐公交环城逛啦，听着雨点敲车窗，一站一站看遍大丰城。',
      revisit: '又来乘车啦？1 路环线随时发车，坐上靠窗观景座还能按 E 换座位呢！'
    },
    action: {
      type: 'startBus',
      label: '一键乘坐 1 路城区环线',
      lineId: 'city-ring'
    },
    dialogueTree: [
      {
        id: 'board_bus1',
        label: '吴师傅，带我坐一趟 1 路公交环线！',
        tag: '发车',
        reply: '坐稳扶好，发车咯！1 路环线串联丰中、中医院、图书馆、吾悦、大润发、恒达、恒生和三中，上车后还能按 Q 起身走动、按 E 换靠窗座！这张「大丰公交纪念卡」送你留念！',
        action: {
          type: 'startBus',
          lineId: 'city-ring',
          giftId: 'gift_laowu_bus',
          badgeId: 'badge_bus_pass'
        }
      },
      {
        id: 'lines_intro',
        label: '大丰 1 到 5 路公交各走哪片风景？',
        reply: '1 路是城区黄金环线；2 路走城东文博和老城商街；3 路带你串联施耐庵公园、东方湿地、银杏湖一路到荷兰花海；4 路直奔知青馆、日月湖和大丰港；5 路最长，一趟看遍恒北梨园、中华麋鹿园和白驹水浒园！',
        followUp: '打开手机里的「盐城公交」，五条线路随时都能叫车体验！'
      },
      {
        id: 'bus_card',
        label: '能留一张公交纪念卡吗？',
        tag: '赠礼',
        reply: '必须安排！收好这张「大丰公交纪念卡」，以后走到哪儿累了，挥挥手就能坐咱大丰观光巴士歇脚。',
        claimedReply: '纪念卡已经在你「大丰见闻」里躺好啦，随时欢迎再来坐 1 路！',
        action: {
          type: 'claimGift',
          giftId: 'gift_laowu_bus',
          badgeId: 'badge_bus_pass',
          coins: 50
        }
      }
    ]
  },

  // 9. 程博士 · 火箭背包工程师 (UPGRADED WITH 5 AERIAL GOLDEN RINGS CHALLENGE!)
  {
    id: 'chengbo',
    name: '程博士',
    role: '火箭背包工程师',
    title: '程博士 · 火箭背包工程师',
    zone: 'downtown',
    zoneLabel: '吾悦广场',
    locationName: '吾悦广场 · 外广场东侧',
    x: 1848.5,
    z: -931.5,
    yaw: 2.792,
    minGroundY: 0,
    teleportPoint: { x: 1849.36, z: -929.15, yaw: -0.351, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#e4e8ec',
      pants: '#2d3b4d',
      faceSlot: 0,
      scale: 1.02,
      accent: '#59a6ff',
      icon: 'rocket',
      idlePose: 'armsCrossed',
      glasses: true,
      coat: '银白科研飞行夹克',
      hairNote: '略带卷曲短发'
    },
    souvenirBadge: {
      id: 'badge_sky_walker',
      name: '云端漫步者',
      icon: 'rocket',
      color: '#59a6ff',
      desc: '成功驾驭火箭背包飞跃 35 米高空俯瞰大丰天际线的试飞勋章。'
    },
    miniQuest: {
      id: 'quest_jetpack_35m',
      title: '飞上 35m 高空俯瞰大丰',
      desc: '装备程博士调校的火箭背包，按住空格攀升至 35 米以上高空俯瞰全城！',
      rewardCoins: 150,
      rewardBadge: 'badge_sky_walker'
    },
    greeting: {
      day: '太巧了！我刚在吾悦广场高空布好了 5 个全息发光金环，要不要穿上火箭背包来一趟「高空穿环挑战」？',
      dusk: '黄金时刻升空穿环俯瞰大丰城，整片河网都在脚下泛金光——想试飞吗？',
      night: '夜空里两道蓝金尾焰穿过 5 个旋转金环，绝对是全城最燃的飞行秀！',
      rain: '放心，我的推进器全防水抗侧风，雨幕里冲云霄穿金环一样稳如泰山！',
      revisit: '王牌试飞员回来啦！今天要不要再挑战刷新高空穿 5 环纪录？'
    },
    action: {
      type: 'startRingChallenge',
      label: '开启「火箭背包高空穿 5 环」',
      challengeId: 'jetpack_rings'
    },
    dialogueTree: [
      {
        id: 'jetpack_ring_challenge',
        label: '开始「火箭背包高空穿 5 环」挑战！(奖 200 渔币)',
        tag: '3D挑战',
        reply: '引擎点火！我已自动为你装备火箭背包并在吾悦上空激活 5 个旋转发光金环——长按「空格」爬升、WASD 转向、Shift 加速，65 秒内全部穿过即可赢取「云端穿环王」徽章！',
        action: {
          type: 'startRingChallenge',
          challengeId: 'jetpack_rings'
        }
      },
      {
        id: 'launch_jetpack',
        label: '自由试飞：只装备火箭背包随心翱翔',
        tag: '起飞',
        reply: '引擎预热完毕！长按「空格 Space」垂直升空，WASD 空中巡航，按「Shift」开启超音速喷射——冲上 35 米高空还能顺带完成试飞支线哦！',
        action: {
          type: 'equipJetpack',
          rideMode: 5,
          questId: 'quest_jetpack_35m'
        }
      },
      {
        id: 'quest_status',
        label: '查看「35m 高空试飞」挑战状态',
        tag: '验收',
        reply: '高度计数据传回来了——让我核对一下你的最高飞行海拔！',
        action: {
          type: 'checkQuest',
          questId: 'quest_jetpack_35m'
        }
      }
    ]
  },

  // 10. 小雨 · 图书馆志愿管理员
  {
    id: 'xiaoyu',
    name: '小雨',
    role: '图书馆志愿管理员',
    title: '小雨 · 图书馆志愿管理员',
    zone: 'culture',
    zoneLabel: '城东文博',
    locationName: '大丰图书馆外广场',
    x: 5752.5,
    z: 384.0,
    yaw: -1.45,
    minGroundY: 0,
    teleportPoint: { x: 5750.02, z: 383.7, yaw: 1.691, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#6e76b8',
      pants: '#343b4e',
      faceSlot: 0,
      scale: 0.95,
      accent: '#8f84f2',
      icon: 'book',
      idlePose: 'neutral',
      glasses: true,
      coat: '丁香紫针织开衫',
      hairNote: '温柔长发'
    },
    souvenirBadge: {
      id: 'badge_erudite_yancheng',
      name: '博学盐城',
      icon: 'book',
      color: '#8f84f2',
      desc: '满分通关大丰地方志冷知识三连问答的荣誉藏书章。'
    },
    miniQuest: {
      id: 'quest_library_trivia',
      title: '大丰冷知识趣味问答 (3题)',
      desc: '答对小雨准备的 3 道大丰地方志趣味题，赢取「博学盐城」徽章与 200 渔币！',
      rewardCoins: 200,
      rewardBadge: 'badge_erudite_yancheng'
    },
    trivia: [
      {
        q: '第一题：大丰境内的千年海堤「范公堤」，最初是由北宋哪位名臣主持修筑的？',
        options: ['范仲淹', '欧阳修', '苏轼', '王安石'],
        answer: 0,
        explain: '答对啦！北宋天圣年间，范仲淹任西溪盐官时力主修筑捍海堰，绵延数百里护佑盐阜百姓，世称「范公堤」。'
      },
      {
        q: '第二题：古典名著《水浒传》的作者施耐庵，曾隐居著书于今天大丰的哪个古镇？',
        options: ['新丰镇', '白驹镇', '斗龙港', '草堰镇'],
        answer: 1,
        explain: '没错！正是大丰白驹镇！如今白驹北街区的中华水浒园里还专门建有忠义堂和施耐庵文化亭台。'
      },
      {
        q: '第三题：大丰被誉为「中国麋鹿之乡」，1986 年首批回归祖国放养在大丰保护区的麋鹿共有多少头？',
        options: ['12 头', '39 头', '88 头', '108 头'],
        answer: 1,
        explain: '太厉害了！1986 年 39 头麋鹿漂洋过海回到黄海湿地故里，如今种群已经繁衍到数千头，成了世界野生动物保护的奇迹！'
      }
    ],
    greeting: {
      day: '欢迎来到大丰图书馆！今天阳光透进三层阅览室特别安静，有兴趣挑战我的「大丰冷知识问答」吗？',
      dusk: '傍晚阅览室灯带刚亮起来，旁边就是卯酉书局和大丰博物馆，整片环湖南路书香十足。',
      night: '夜读时间到啦！城东水岸风很轻，适合听几个大丰地方志里的有趣冷知识。',
      rain: '听着窗外细雨翻一卷盐阜旧志，是最棒的度日方式。要来答三道趣味题吗？',
      revisit: '书友又来啦！要不要再来重温大丰地方志冷知识？'
    },
    action: {
      type: 'startTrivia',
      label: '挑战「大丰冷知识问答」(奖 200 渔币)',
      questId: 'quest_library_trivia'
    },
    dialogueTree: [
      {
        id: 'start_quiz',
        label: '开始 3 题「大丰冷知识趣味问答」',
        tag: '问答',
        reply: '好呀！一共三道关于大丰历史与风物的趣味选择题，全部答对我就送你「博学盐城」藏书徽章和 200 渔币！准备好了吗？',
        action: {
          type: 'startTrivia',
          questId: 'quest_library_trivia'
        }
      },
      {
        id: 'local_lore',
        label: '讲一个大丰地名里的冷知识吧',
        reply: '你知道「二卯酉河」和「卯酉书局」里的「卯酉」是什么意思吗？古代星象与地理以卯为正东、酉为正西，大丰早年垦殖规划讲究方正渠网，东西走向的主干河道就叫「卯酉河」，南北叫「子午河」，是不是特别有东方几何美感？'
      },
      {
        id: 'nearby_museum',
        label: '附近还有哪些文化场馆可以顺路逛？',
        reply: '往西南走几十步就是大丰博物馆，许馆长就在外广场讲范公堤和海盐文化；北侧那座精致的圆形建筑则是卯酉书局，都很值得一逛！',
        action: {
          type: 'teleport',
          label: '步行去大丰博物馆广场',
          target: { x: 5727.64, z: 401.65, yaw: 2.791, pitch: 0.06 }
        }
      }
    ]
  },

  // 11. 许馆长 · 博物馆讲解员
  {
    id: 'xuguan',
    name: '许馆长',
    role: '博物馆讲解员',
    title: '许馆长 · 博物馆讲解员',
    zone: 'culture',
    zoneLabel: '城东文博',
    locationName: '大丰博物馆外景广场',
    x: 5728.5,
    z: 404.0,
    yaw: -0.35,
    minGroundY: 0,
    teleportPoint: { x: 5727.64, z: 401.65, yaw: 2.791, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#524943',
      pants: '#2b2c30',
      faceSlot: 1,
      scale: 1.0,
      accent: '#c9a66b',
      icon: 'scroll',
      idlePose: 'neutral',
      glasses: true,
      coat: '暖褐中山文博外套',
      hairNote: '儒雅银灰鬓角'
    },
    souvenirBadge: {
      id: 'badge_fangong_dike',
      name: '范公堤纪念章',
      icon: 'scroll',
      color: '#c9a66b',
      desc: '镌刻宋代捍海长堤与古盐场纹样的大丰博物馆青铜纪念章。'
    },
    greeting: {
      day: '远道而来辛苦了！这座大丰博物馆浓缩了咱们从煮海为盐到黄海湿地名城的千年脉络。',
      dusk: '斜阳打在博物馆幕墙上，恰如古人笔下「海天暮色染盐烟」的景致。',
      night: '馆外广场夜晚格外静谧，正好听我讲讲范公堤和张謇垦牧的往事。',
      rain: '听雨思古，千年前范仲淹冒雨巡视海堤、为民筑堰的场景仿佛就在眼前。',
      revisit: '又来听故事啦？历史就像河水，每次回望都有新的回响。'
    },
    action: {
      type: 'claimGift',
      label: '领取「范公堤纪念章」',
      giftId: 'gift_xuguan_dike',
      badgeId: 'badge_fangong_dike',
      coins: 80
    },
    dialogueTree: [
      {
        id: 'fangong',
        label: '讲讲范公堤与围海造田的传奇',
        reply: '北宋以前，黄海大潮动辄倒灌盐田农舍。范仲淹筑起范公堤后，堤西成良田、堤东产海盐，奠定了盐阜大地千年丰饶。到了民国，实业家张謇又在斗龙港一带兴办大丰盐垦公司，「大丰」这个充满希望的名字便由此流传至今！'
      },
      {
        id: 'salt_culture',
        label: '古时候大丰的海盐是怎么熬出来的？',
        reply: '早年叫「煎盐」，靠大片芦苇荡作柴薪，把刮来的咸泥淋出卤水，在大铁盘里昼夜熬煮成雪白淮盐；后来演进为「晒盐」，盐池如镜映照长空。我们在二卯酉河与古盐场遗址里，至今还能找到清代盐商的铜钱和青瓷片呢。'
      },
      {
        id: 'dike_badge',
        label: '许馆长，想收藏一枚「范公堤纪念章」',
        tag: '赠礼',
        reply: '难得年轻人对地方文史这么有心！这枚青铜色「范公堤纪念章」赠你惠存，再添 80 渔币，祝你在大丰的每一步都满载见闻。',
        claimedReply: '「范公堤纪念章」已妥善收入你的见闻录，常回城东文博片区走走！',
        action: {
          type: 'claimGift',
          giftId: 'gift_xuguan_dike',
          badgeId: 'badge_fangong_dike',
          coins: 80
        }
      }
    ]
  },

  // 12. 花匠老李 · 荷兰花海园丁
  {
    id: 'laoli',
    name: '花匠老李',
    role: '荷兰花海园丁',
    title: '花匠老李 · 荷兰花海园丁',
    zone: 'culture',
    zoneLabel: '荷兰花海',
    locationName: '新丰 · 荷兰花海入口',
    x: 522.8,
    z: -6747.5,
    yaw: 2.55,
    minGroundY: 0,
    teleportPoint: { x: 524.19, z: -6745.42, yaw: -0.589, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'wave',
    appearance: {
      female: false,
      top: '#3f7d58',
      pants: '#4d4134',
      faceSlot: 4,
      scale: 0.99,
      accent: '#e86688',
      icon: 'flower',
      idlePose: 'neutral',
      glasses: false,
      coat: '苔绿园艺帆布衫',
      hairNote: '晒黑爽朗面庞'
    },
    souvenirBadge: {
      id: 'badge_tulip_gardener',
      name: '郁金香花匠印',
      icon: 'flower',
      color: '#e86688',
      desc: '花匠老李亲手压制的郁金香花瓣蜡封，四季皆有春意。'
    },
    greeting: {
      day: '欢迎光临中国郁金香第一花海！空气里是不是全是泥土和花香？里面花坛还有汉服姑娘清婉在取景呢！',
      dusk: '晚霞洒在风车和花田上，红黄紫白的郁金香像油画一样！',
      night: '夜里风凉，花瓣儿都轻轻合拢休息啦，明天太阳一升又是一片彩海。',
      rain: '春雨贵如油，下完这场细雨，花瓣上挂着露珠更水灵！',
      seasons: [
        '【春】来得太巧啦！三四月正是荷兰花海最盛的郁金香季，三千万株各色郁金香和风车同框，园内花坛边清婉正拍古风照呢！',
        '【夏】盛夏里郁金香球茎已收进冷库休眠，眼下满园是热烈的百合、向日葵和绿荫水岸，要不要我帮你切回春季赏花？',
        '【秋】秋风起咯！百合花海和粉黛乱子草正温柔摇曳，我这会儿正忙着翻土，准备给来年的郁金香种球铺新床！',
        '【冬】冬日虽有霜雪，可地底下几十万颗郁金香种球正憋着春化劲儿呢！想看满园盛放，我这就帮你一键切到春季晴空！'
      ],
      revisit: '又来看花啦？记住，只要想看最灿烂的郁金香，老李随时帮你召唤春天！'
    },
    action: {
      type: 'springBloom',
      label: '一键切换「春季晴空」赏郁金香'
    },
    dialogueTree: [
      {
        id: 'spring_magic',
        label: '老李叔，帮我切换「春季晴空」赏花！',
        tag: '四季',
        reply: '好嘞，看老花匠的魔法——春风拂面，新绿初绽，晴空正好！顺手收下这枚「郁金香花匠印」，祝你一路生花！',
        action: {
          type: 'springBloom',
          giftId: 'gift_laoli_tulip',
          badgeId: 'badge_tulip_gardener'
        }
      },
      {
        id: 'tulip_care',
        label: '荷兰花海一年四季都是怎么养护的？',
        reply: '讲究得很！咱们新丰这片地原本是民国荷兰水利专家特莱克规划的农垦区，土壤疏松微碱。冬天要给种球低温春化，春天三百多个品种接力盛开，夏秋再轮作百合和欧月，一年四季绝不冷场！'
      },
      {
        id: 'photo_tip',
        label: '花海里哪儿拍照最出片？',
        reply: '顺着主轴往里走过牌坊，就能遇上汉服摄影搭子「清婉」，她最懂郁金香花田和荷兰风车的黄金构图，找她合拍绝不踩雷！',
        action: {
          type: 'teleport',
          label: '去园内找清婉赏花',
          target: { x: 529.1, z: -6817.0, yaw: 1.571, pitch: 0.06 }
        }
      }
    ]
  },

  // 13. 阿海 · 大丰港灯塔守望员
  {
    id: 'ahai',
    name: '阿海',
    role: '大丰港灯塔守望员',
    title: '阿海 · 大丰港灯塔守望员',
    zone: 'coast',
    zoneLabel: '大丰港',
    locationName: '大丰港 · 观海栈桥码头',
    x: 33163.0,
    z: -5157.5,
    yaw: -1.57,
    minGroundY: 0.38,
    teleportPoint: { x: 33160.5, z: -5157.5, yaw: 1.571, pitch: 0.06, level: 0.38 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#244f73',
      pants: '#222e3a',
      faceSlot: 0,
      scale: 1.03,
      accent: '#3ca3e0',
      icon: 'anchor',
      idlePose: 'armsCrossed',
      glasses: false,
      coat: '深海蓝防风航海夹克',
      hairNote: '海风微乱短发'
    },
    souvenirBadge: {
      id: 'badge_port_lighthouse',
      name: '黄海灯塔守望徽',
      icon: 'anchor',
      color: '#3ca3e0',
      desc: '大丰港红白灯塔守望员赠予的黄铜航海罗盘徽章。'
    },
    greeting: {
      day: '海风真带劲儿！欢迎来到大丰港深水码头，旁边东侧那位叼着烟斗的是孙船长，正张罗海钓悬赏令呢！',
      dusk: '黄海落日照在货轮和集装箱上，一片苍茫壮阔——也是海鲈鱼随潮靠岸的好时候！',
      night: '东边 36 米高的红白灯塔亮起来啦，给进出深水泊位的船只指明航道，站在这儿听涛声最解压。',
      rain: '暴雨涨大潮！听我一句劝——雨天正是传说鱼王「黄海潮汐巨鲈」最活跃的黄金窗口！',
      revisit: '又来栈桥吹海风啦？旁边就是观海海钓点，今天手感怎么样？'
    },
    action: {
      type: 'claimGift',
      label: '领取寻宝磁饵 x5 + 100 渔币',
      giftId: 'gift_ahai_magnet',
      badgeId: 'badge_port_lighthouse',
      coins: 100,
      baits: { magnet: 5 }
    },
    dialogueTree: [
      {
        id: 'legend_bass',
        label: '揭秘传说鱼王「黄海潮汐巨鲈」钓法！',
        reply: '那家伙可是咱黄海深水区的霸主！想钓到「黄海潮汐巨鲈」，记住三个要点：第一，至少装备「大丰海河大师竿」或「铱金传奇神竿」；第二，站在这座观海栈桥海钓点，挂上「大丰秘制酒米」；第三，最好挑雨天满蓄力 MAX 抛竿——一旦咬钩稳住呼吸死咬绿条！'
      },
      {
        id: 'gift_magnet',
        label: '阿海哥，听说你有港区特制鱼饵？',
        tag: '赠礼',
        reply: '没的说！这 5 枚「寻宝磁饵」和 100 渔币收好，挂上磁饵在这深水码头垂钓，宝箱出现率飙升，能吸上来「黄海虹彩珍珠贝」和古币！这枚「黄海灯塔守望徽」也送你做伴。',
        claimedReply: '寻宝磁饵和灯塔徽章都交给你啦，去旁边栈桥栏杆边按 F 试试海钓吧！',
        action: {
          type: 'claimGift',
          giftId: 'gift_ahai_magnet',
          badgeId: 'badge_port_lighthouse',
          coins: 100,
          baits: { magnet: 5 }
        }
      },
      {
        id: 'fishing_hub',
        label: '打开海钓图鉴与渔具箱',
        tag: '垂钓',
        reply: '来，看看你已经点亮多少海河鱼种，别忘了装备上刚才的寻宝磁饵！',
        action: {
          type: 'openFishingHub',
          tab: 'dex'
        }
      }
    ]
  },

  // 14. 白鹿 · 麋鹿保护区护林员
  {
    id: 'bailu',
    name: '白鹿',
    role: '麋鹿保护区护林员',
    title: '白鹿 · 麋鹿保护区护林员',
    zone: 'coast',
    zoneLabel: '黄海湿地',
    locationName: '中华麋鹿园 · 鹿角牌楼旁',
    x: 33858.8,
    z: 27165.5,
    yaw: -2.55,
    minGroundY: 0.065,
    teleportPoint: { x: 33857.41, z: 27167.58, yaw: 0.589, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#3e7356',
      pants: '#474337',
      faceSlot: 0,
      scale: 0.98,
      accent: '#59b87a',
      icon: 'leaf',
      idlePose: 'neutral',
      glasses: false,
      coat: '林野绿湿地巡护服',
      hairNote: '清爽高马尾'
    },
    souvenirBadge: {
      id: 'badge_wetland_guardian',
      name: '湿地守护者',
      icon: 'leaf',
      color: '#59b87a',
      desc: '中华麋鹿园生态巡护印记，致敬黄海世界自然遗产。'
    },
    greeting: {
      day: '欢迎来到中华麋鹿园！抬头看那座巨大的鹿角牌楼，跨进去就是连绵千顷的黄海湿地与九曲木栈道。',
      dusk: '夕阳西沉时，成群麋鹿踩着浅水走过芦苇荡，剪影美得让人屏住呼吸。',
      night: '夜里的湿地静极了，只有苇风和蛙声，保护区灯光故意调得很柔，不打扰鹿群休息。',
      rain: '麋鹿天生亲水，下点小雨它们反而更欢实，喜欢在荷塘泥地里踩水撒欢呢！',
      revisit: '护林伙伴又来啦！今天要不要去九曲木栈道和望鹿楼看看鹿群？'
    },
    action: {
      type: 'claimGift',
      label: '领取「湿地守护者」生态印记',
      giftId: 'gift_bailu_wetland',
      badgeId: 'badge_wetland_guardian',
      coins: 80
    },
    dialogueTree: [
      {
        id: 'milu_story',
        label: '讲讲麋鹿回归大丰故里的暖心故事',
        reply: '麋鹿俗称「四不像」，原本就是咱们中国长江中下游与黄海湿地的原生精灵，百年前曾一度在本土绝迹。1986 年，39 头麋鹿从英国乌邦寺跨越万里回到盐城大丰，如今这里已建成全球最大的麋鹿自然保护区，也是世界自然遗产「中国黄（渤）海候鸟栖息地」的核心瑰宝！'
      },
      {
        id: 'goto_tower',
        label: '带我去「望鹿楼」观景台俯瞰湿地！',
        tag: '导览',
        reply: '走，顺着九曲木栈道一路向北就是三层八角木塔「望鹿楼」！站上观景台，荷塘、鹿群和远处的湿地湖泊一览无余，木栈道西侧还有「湿地荷塘栈台」可以邂逅传说鱼王哦！',
        action: {
          type: 'teleport',
          target: { x: 33850, z: 27055, yaw: 0, pitch: 0.08, level: 0.34 }
        }
      },
      {
        id: 'guardian_badge',
        label: '我想领取一枚「湿地守护者」印记',
        tag: '赠礼',
        reply: '谢谢你爱护这片碧水绿滩！这枚「湿地守护者」生态印记和 80 渔币送给你，愿我们一起守住鹿鸣鹤舞的黄海湿地。',
        claimedReply: '「湿地守护者」印记已经点亮在你的见闻录里啦！',
        action: {
          type: 'claimGift',
          giftId: 'gift_bailu_wetland',
          badgeId: 'badge_wetland_guardian',
          coins: 80
        }
      }
    ]
  },

  // 15. 施老先生 · 水浒说书人
  {
    id: 'shilao',
    name: '施老先生',
    role: '水浒说书人',
    title: '施老先生 · 水浒说书人',
    zone: 'coast',
    zoneLabel: '白驹水浒',
    locationName: '中华水浒园 · 忠义堂前',
    x: -12422.2,
    z: 13161.5,
    yaw: -2.65,
    minGroundY: 0.076,
    teleportPoint: { x: -12423.38, z: 13163.7, yaw: 0.492, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#6e342d',
      pants: '#2e2b2a',
      faceSlot: 1,
      scale: 0.98,
      accent: '#d45a46',
      icon: 'scroll',
      idlePose: 'armsCrossed',
      glasses: false,
      coat: '绛红盘扣中式长衫',
      hairNote: '银须精神老者'
    },
    souvenirBadge: {
      id: 'badge_zhongyi_slip',
      name: '忠义堂竹签',
      icon: 'scroll',
      color: '#d45a46',
      desc: '施老先生赠予的说书醒木纹竹签，对完三题水浒灯谜方可折桂。'
    },
    miniQuest: {
      id: 'quest_shuihu_riddle',
      title: '忠义堂水浒灯谜对诗 (3题)',
      desc: '答对施老先生出的 3 道水浒灯谜与典故，赢取「忠义堂竹签」与 160 渔币！',
      rewardCoins: 160,
      rewardBadge: 'badge_zhongyi_slip'
    },
    trivia: [
      {
        q: '第一谜：「风雪山神庙，草料场起火，一杆花枪挑尽世间不平」——猜梁山哪位好汉？',
        options: ['豹子头林冲', '花和尚鲁智深', '行者武松', '青面兽杨志'],
        answer: 0,
        explain: '啪！惊堂木一拍——正是八十万禁军教头、豹子头林冲！风雪夜那一回写得荡气回肠。'
      },
      {
        q: '第二对：《水浒传》开篇词云「试看书林隐处，几多俊逸儒流」，施耐庵先生正是借咱白驹水乡风光写就百单八将，梁山泊聚义大旗上绣着哪四个大字？',
        options: ['忠肝义胆', '替天行道', '四海兄弟', '浩气长存'],
        answer: 1,
        explain: '好对！杏黄大旗迎风猎猎，「替天行道」四字写尽草莽侠义风骨！'
      },
      {
        q: '第三谜：「景阳冈上三碗不过冈，赤手降猛虎」——这位好汉排行第十四，外号是什么？',
        options: ['黑旋风', '智多星', '行者', '小李广'],
        answer: 2,
        explain: '满堂喝彩！正是行者武松！三题全中，小友确是饱读水浒的知音客！'
      }
    ],
    greeting: {
      day: '啪！醒木一响，客官请留步！这白驹古镇忠义堂前，正缺一位懂江湖、爱听书的知音客！',
      dusk: '残阳映照宋代灰砖城门，正合那句「滚滚潮声古盐场，一卷水浒百年传」。',
      night: '水浒古街的红灯笼全挑起来喽！听一段忠义评话，再猜几道灯谜可好？',
      rain: '细雨打芭蕉，最宜听老夫讲一回白驹先贤施耐庵的笔下风云。',
      revisit: '侠客又回忠义堂听书来啦？丰中门口张阿姨那儿的水浒英雄卡，你集齐几张了？'
    },
    action: {
      type: 'startTrivia',
      label: '挑战「水浒灯谜对诗」(奖 160 渔币)',
      questId: 'quest_shuihu_riddle'
    },
    dialogueTree: [
      {
        id: 'start_riddle',
        label: '来！挑战 3 题「水浒灯谜与对诗」',
        tag: '灯谜',
        reply: '痛快！老夫备下三道水浒灯谜典故，若是三题全中，这枚「忠义堂竹签」和 160 渔币奉上，敬你一杯英雄茶！',
        action: {
          type: 'startTrivia',
          questId: 'quest_shuihu_riddle'
        }
      },
      {
        id: 'baiju_origin',
        label: '讲讲施耐庵和大丰白驹镇的渊源',
        reply: '元末明初，大文豪施耐庵避乱隐居于盐城大丰白驹场，设馆授徒、静心著述。咱白驹水网密布、芦苇连天、盐民豪爽，正是《水浒传》里八百里水泊的灵感底色！南边古街和护城石桥，处处留着那份宋韵遗风。'
      },
      {
        id: 'ancient_street',
        label: '园子里还有哪处景致最有古风韵味？',
        reply: '沿着正南走过宋代石拱桥，再往南便是挂满红灯笼的「水浒古街」，东西两侧荷塘中还矗立着「施耐庵文化亭台」，傍晚拍照古色古香，极有味道！'
      }
    ]
  },

  // 16. 顾小满 · 日月湖吉他弹唱女孩
  {
    id: 'xiaoman',
    name: '顾小满',
    role: '日月湖吉他弹唱女孩',
    title: '顾小满 · 日月湖吉他弹唱女孩',
    zone: 'coast',
    zoneLabel: '日月湖畔',
    locationName: '大丰港城 · 日月湖亲水广场',
    x: 26701.5,
    z: -2914.6,
    yaw: 2.35,
    minGroundY: 0.08,
    teleportPoint: { x: 26703.28, z: -2912.84, yaw: -0.791, pitch: 0.06, level: 0.08 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#d99848',
      pants: '#3a546d',
      faceSlot: 2,
      scale: 0.96,
      accent: '#f0b854',
      icon: 'music',
      idlePose: 'peace',
      glasses: false,
      coat: '暖杏民谣针织衫',
      hairNote: '微卷长发随风扬'
    },
    souvenirBadge: {
      id: 'badge_daymoon_pick',
      name: '日月湖民谣拨片',
      icon: 'music',
      color: '#f0b854',
      desc: '刻着弯月与白帆图案的木质吉他拨片，珍藏湖畔晚风与旋律。'
    },
    musicQuiz: {
      id: 'quiz_xiaoman_folk',
      title: '2010s 欧美民谣/电音听歌猜曲',
      passScore: 2,
      rewardCoins: 120,
      rewardBadge: 'badge_folk_ears',
      questions: [
        {
          q: '第一曲【星夜合成器萤火前奏】：晶莹剔透的电子音色像千万只萤火虫绕着湖面起舞——猜猜这首 2010s 梦幻神曲原型？',
          previewTrack: 'eng_fireflies',
          options: ['Owl City ·《Fireflies》(萤火之夜)', 'Avicii ·《Wake Me Up》(觉醒之路)', 'Calvin Harris ·《Summer》', 'The Chainsmokers ·《Closer》'],
          answer: 0,
          explain: '超准！2009-2010 年火遍大街小巷的《Fireflies》，在日月湖星夜下听简直会发光！'
        },
        {
          q: '第二曲【木吉他扫弦 × 热血电音副歌】：清脆民谣吉他推进后突然爆发自由节拍——这是哪首传世电音民谣？',
          previewTrack: 'eng_wake',
          options: ['Avicii ·《Wake Me Up》(觉醒之路)', 'Owl City ·《Good Time》', '许嵩 ·《素颜》', '汪苏泷 ·《不分手的恋爱》'],
          answer: 0,
          explain: '太棒了！《Wake Me Up》一响起来，瞬间想沿着日月湖东岸骑车迎风狂奔！'
        },
        {
          q: '第三曲【海风轻快夏日节拍】：阳光、白帆、落日余晖，一听就想戴上墨镜去大丰港吹海风——对应哪首电台曲目？',
          previewTrack: 'eng_summer',
          options: ['《加州微风 / 夏日电音风》', '《断桥细雨 / 古风》', '《雪落青石 / 冬季》', '《静音模式》'],
          answer: 0,
          explain: '听觉满分！你就是日月湖畔最懂旋律的金耳朵知音！'
        }
      ]
    },
    greeting: {
      day: '嗨～正好在湖边调琴呢！1800 亩日月湖蓝得像海，白色斜拉桥当背景，弹民谣太舒服了。',
      dusk: '晚风把湖面吹起金色涟漪，这时候弹一曲《Fireflies》或者《Wake Me Up》，整个人都会发亮！',
      night: '日月湖的夜空能看见星星，琴弦轻轻拨响，好像回到了十年前的夏天夜晚。',
      rain: '湖面落雨像无数小音符，听着雨声哼一段不插电民谣，烦恼全飘走啦。',
      revisit: '听众回来啦！今天想挑战湖畔听歌猜曲，还是在白帆桥前一起合张影？'
    },
    action: {
      type: 'setMusic',
      label: '点播《萤火之夜》(Fireflies 风)',
      trackId: 'eng_fireflies',
      trackName: '萤火之夜 (Fireflies 风)'
    },
    dialogueTree: [
      {
        id: 'xiaoman_quiz',
        label: '挑战「日月湖 2010s 听歌猜曲」(奖 120 渔币)',
        tag: '猜歌',
        reply: '我抱起吉他弹几段 2010s 经典欧美电音民谣前奏，答对 2 题以上就送你「日月湖金耳朵」徽章！',
        action: {
          type: 'startMusicQuiz'
        }
      },
      {
        id: 'play_fireflies',
        label: '点播梦幻电音民谣《萤火之夜》+ 领拨片',
        tag: '音乐',
        reply: '好眼光！这首灵感来自 Owl City《Fireflies》的梦幻星夜旋律，配日月湖波光绝了——再送你一枚「日月湖民谣拨片」留念！',
        action: {
          type: 'setMusic',
          trackId: 'eng_fireflies',
          trackName: '萤火之夜 (Fireflies 风)',
          giftId: 'gift_xiaoman_pick',
          badgeId: 'badge_daymoon_pick'
        }
      },
      {
        id: 'lakeside_photo',
        label: '和顾小满在白帆桥前摆 Pose 合影！',
        tag: '合影',
        reply: '耶！我摆好民谣比耶 Pose 定格 25 秒——把后面白色斜拉桥和澄澈湖面一起框进来吧！',
        action: {
          type: 'groupPhoto',
          mode: 'group',
          giftId: 'gift_xiaoman_pick',
          badgeId: 'badge_daymoon_pick'
        }
      }
    ]
  },

  // ==================== 12 VIBRANT NEW DAFENG NPCS (17 – 28) ====================

  // 17. 校猫「大橘」· 丰中胖橘猫 (3D Stylized Cat Mesh!)
  {
    id: 'daju',
    name: '校猫「大橘」',
    role: '丰中胖橘猫',
    title: '校猫「大橘」· 丰中胖橘猫',
    species: 'cat',
    zone: 'campus',
    zoneLabel: '丰中校园',
    locationName: '丰中 · 明德湖畔草坪',
    x: -25.5,
    z: -34.0,
    yaw: 1.571,
    minGroundY: 0,
    teleportPoint: { x: -23.1, z: -34.0, yaw: -1.571, pitch: 0.14 },
    canGroupPhoto: true,
    photoPose: 'pose',
    appearance: {
      species: 'cat',
      female: false,
      top: '#eb9338',
      pants: '#fff0d6',
      faceSlot: 0,
      scale: 1.0,
      accent: '#f5a142',
      icon: 'paw',
      idlePose: 'idle'
    },
    souvenirBadge: {
      id: 'badge_daju_cat',
      name: '丰中撸猫大师',
      icon: 'paw',
      color: '#f5a142',
      desc: '被丰中校猫「大橘」翻肚皮认证的幸运两脚兽，附赠光滑湖畔幸运石一颗。'
    },
    greeting: {
      day: '喵呜～（一只圆滚滚的丰中胖橘猫正摊在明德湖畔草坪上晒肚皮，耳朵一抖一抖地打量着你，尾巴尖慢悠悠地晃着！）',
      dusk: '呼噜呼噜～（夕阳把大橘的毛照成了金橘色面包，它迈着外八字小短腿凑过来蹭了蹭你的裤脚！）',
      night: '喵～（大橘蹲在路灯暖光下，圆溜溜的大眼睛亮晶晶的，好像在等晚自习下课的同学分它一根火腿肠。）',
      rain: '咪嗷！（大橘甩了甩沾了雨珠的胖尾巴，冲你软软叫了一声，显然想蹭你手心的温暖！）',
      revisit: '喵呜～！（熟人来了！大橘远远听见你的脚步声就摇着大尾巴小跑过来，一屁股坐下露出雪白小下巴！）'
    },
    action: {
      type: 'petAnimal',
      mode: 'chin',
      label: '轻挠大橘胖下巴'
    },
    dialogueTree: [
      {
        id: 'pet_chin',
        label: '轻挠大橘肉乎乎的下巴（撸猫！）',
        tag: '撸猫',
        reply: '呼噜呼噜呼噜——！！大橘舒服得眯成两条弯弯缝，小脑袋拼命往你手心里顶，头顶飘出一串粉金色小爱心！它用肉垫从草丛里扒拉出一颗亮晶晶的「湖畔幸运小石子」送你（+60 渔币）！',
        action: {
          type: 'petAnimal',
          mode: 'chin',
          giftId: 'gift_daju_pebble',
          coins: 60
        }
      },
      {
        id: 'feed_fish',
        label: '投喂大橘一条鲜美小鱼干！',
        tag: '投喂',
        reply: '喵呜！！大橘两眼放光，三口炫完小鱼干后激动地就地打滚翻出软乎乎的大肚皮，四只白袜小爪子在空中快乐乱蹬！恭喜获得「丰中撸猫大师」徽章 + 80 渔币！',
        claimedReply: '大橘美滋滋舔着胡须，又冲你翻出毛茸茸的大肚皮蹭了好几下，满眼都是小爱心！',
        action: {
          type: 'petAnimal',
          mode: 'feed',
          giftId: 'gift_daju_fish',
          badgeId: 'badge_daju_cat',
          coins: 80
        }
      },
      {
        id: 'cat_photo',
        label: '和胖橘大橘一起拍萌宠合影！',
        tag: '合影',
        reply: '喵！（大橘超配合地坐得笔直，抬起一只白袜胖爪子朝镜头比了个「招财猫 Pose」，定格 25 秒等你按快门！）',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      },
      {
        id: 'cat_lore',
        label: '悄悄观察大橘的丰中校霸日常',
        reply: '据南门老周和明德楼学姐爆料：大橘早上在食堂门口检阅早饭，中午在明德湖畔晒太阳，下午去操场看体育生跑圈，体重已经稳居丰中生物链顶端——但每次考试前摸摸它的圆脑门，据说特别灵验！'
      }
    ]
  },

  // 18. 阿黄 · 二卯酉河边柴犬 (3D Stylized Shiba Inu Mesh!)
  {
    id: 'xiaochai',
    name: '阿黄',
    role: '二卯酉河边柴犬',
    title: '阿黄 · 二卯酉河边柴犬',
    species: 'dog',
    zone: 'downtown',
    zoneLabel: '二卯酉河',
    locationName: '二卯酉河 · 滨河步道',
    x: 2736.0,
    z: 874.5,
    yaw: 3.142,
    minGroundY: 0,
    teleportPoint: { x: 2736.0, z: 876.9, yaw: 0.0, pitch: 0.14 },
    canGroupPhoto: true,
    photoPose: 'pose',
    appearance: {
      species: 'dog',
      female: false,
      top: '#d98a42',
      pants: '#faf0dc',
      faceSlot: 0,
      scale: 1.0,
      accent: '#e89c4a',
      icon: 'paw',
      idlePose: 'idle'
    },
    souvenirBadge: {
      id: 'badge_river_shiba',
      name: '河畔好朋友',
      icon: 'paw',
      color: '#e89c4a',
      desc: '二卯酉河畔柴犬「阿黄」最信任的人类玩伴，走哪儿都摇尾巴迎接！'
    },
    greeting: {
      day: '汪呜！（一只挂着红项圈金铃铛的笑脸柴犬正蹲在二卯酉河步道旁，豆豆眉一挑，卷尾巴像螺旋桨一样摇个不停！）',
      dusk: '汪！汪！（晚风吹过河岸，阿黄开心地歪着毛茸茸的脑袋看你，嘴角自带标准柴犬治愈微笑！）',
      night: '呜汪～（河畔灯光亮起，阿黄脖上的小金铃叮铃铃直响，兴奋地在你面前原地小踏步！）',
      rain: '汪！（细雨里阿黄抖了抖一身蓬松毛发，吐着粉色小舌头求摸头！）',
      revisit: '汪汪！！（阿黄认出你啦！开心得原地转了两个圈，把脑袋凑到你手边求互动！）'
    },
    action: {
      type: 'petAnimal',
      mode: 'head',
      label: '摸摸阿黄的脑袋'
    },
    dialogueTree: [
      {
        id: 'pet_head',
        label: '摸摸阿黄毛茸茸的柴犬大脸盘！',
        tag: '撸狗',
        reply: '汪呜～！阿黄把两只小三角耳向后抿成「飞机耳」，眯起眼睛露出超治愈的微笑，卷尾巴摇出残影，冒出一大片粉金色爱心！',
        action: {
          type: 'petAnimal',
          mode: 'head',
          giftId: 'gift_xiaochai_pet',
          coins: 50
        }
      },
      {
        id: 'throw_stick',
        label: '丢一根柳树枝陪阿黄玩捡回游戏！',
        tag: '玩耍',
        reply: '嗖——！树枝刚飞出去，阿黄像颗金色小炮弹一样兴奋转圈起跳，得意洋洋叼回树枝放到你脚边，还顺带从河岸草丛里叼回几枚闪亮渔币（+70 渔币）！',
        action: {
          type: 'petAnimal',
          mode: 'spin',
          giftId: 'gift_xiaochai_stick',
          coins: 70
        }
      },
      {
        id: 'feed_shrimp',
        label: '投喂阿黄几只二卯酉河青壳河虾！',
        tag: '投喂',
        reply: '汪汪汪！！阿黄吃得超级香，原地开心地连转三圈跳起来给你比了个大大的柴犬笑脸！解锁「河畔好朋友」专属徽章 + 80 渔币！',
        claimedReply: '阿黄开心地蹭着你的手心，金铃铛叮当作响，永远是你二卯酉河边最忠实的好朋友！',
        action: {
          type: 'petAnimal',
          mode: 'feed',
          giftId: 'gift_xiaochai_shrimp',
          badgeId: 'badge_river_shiba',
          coins: 80
        }
      },
      {
        id: 'dog_photo',
        label: '和阿黄在二卯酉河畔拍合影！',
        tag: '合影',
        reply: '汪！（阿黄立刻端正坐好，竖起两只小尖耳露出最灿烂的柴犬招牌微笑，定格 25 秒陪你拍大片！）',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 19. 张阿姨 · 丰中门口怀旧小卖部 (12 Water Margin Cards Gacha + Nostalgic Snacks!)
  {
    id: 'xiaomaibu',
    name: '张阿姨',
    role: '丰中门口怀旧小卖部',
    title: '张阿姨 · 丰中门口怀旧小卖部',
    zone: 'campus',
    zoneLabel: '丰中校园',
    locationName: '丰中南门西侧 · 怀旧小卖部',
    x: -15.2,
    z: 7.8,
    yaw: 2.82,
    minGroundY: 0,
    teleportPoint: { x: -14.4, z: 10.2, yaw: -0.322, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'wave',
    appearance: {
      female: true,
      top: '#d45c5c',
      pants: '#34414f',
      faceSlot: 2,
      scale: 0.96,
      accent: '#f07167',
      icon: 'card',
      idlePose: 'wave',
      glasses: false,
      coat: '复古绛红小卖部开衫',
      hairNote: '亲切短发'
    },
    souvenirBadge: {
      id: 'badge_snack_memory',
      name: '五毛青春小卖部',
      icon: 'card',
      color: '#f07167',
      desc: '藏着干脆面、五毛冰袋与 12 张大丰水浒英雄卡的校门口童年记忆。'
    },
    greeting: {
      day: '放学啦小同学！阿姨这儿刚进了一整箱带「大丰水浒英雄卡」的干脆面，五毛钱一包青春盲盒，来抽一张不？',
      dusk: '晚自习前最热闹啦！辣条、脆司令、5 毛冰袋全在冰柜里码着呢，顺手抽张梁山好汉卡再去教室吧！',
      night: '下晚自习饿了吧？阿姨留着灯呢！来包干脆面拆张水浒卡，或者抽支明日考试好运签！',
      rain: '下雨天来小卖部棚子下避避雨，拆一包小浣熊水浒卡，保准你手气爆棚出 SSR！',
      revisit: '又来集水浒卡啦？全套 12 张大丰施耐庵故里限定卡，集齐还有「梁山集卡大满贯」隐藏大奖呢！'
    },
    action: {
      type: 'drawWaterMarginCard',
      label: '抽一张「大丰水浒英雄卡」'
    },
    dialogueTree: [
      {
        id: 'draw_wm_card',
        label: '抽一张「大丰水浒英雄卡」（12 张图鉴）',
        tag: '抽卡',
        reply: '咔嚓撕开包装袋——金光一闪！看看今天是哪位梁山好汉来赴大丰之约！',
        action: {
          type: 'drawWaterMarginCard'
        }
      },
      {
        id: 'nostalgic_snack',
        label: '来一份怀旧 5 毛零食彩蛋（干脆面/冰袋/辣条）',
        tag: '彩蛋',
        reply: '哈哈，小时候攒两块钱零花钱就能当全班大款！来，阿姨给你抓一把回忆杀！',
        action: {
          type: 'snackEasterEgg'
        }
      },
      {
        id: 'daily_fortune',
        label: '抽一支「今日丰中青春运势签」',
        tag: '运势',
        reply: '摇一摇竹签筒——叮当落出一支红头好运签！',
        action: {
          type: 'drawFortuneSlip'
        }
      },
      {
        id: 'open_album',
        label: '翻开我的「水浒集卡册」看看收集进度',
        tag: '图鉴',
        reply: '来，翻开大丰见闻里的「水浒集卡册」，看看 12 位好汉点亮了多少位！',
        action: {
          type: 'openDirectoryTab',
          tab: 'cards'
        }
      }
    ]
  },

  // 20. 赵大爷 · 老城区茶馆掌柜 (5-Question Authentic Yancheng/Dafeng Dialect Challenge!)
  {
    id: 'fangyan',
    name: '赵大爷',
    role: '老城区茶馆掌柜',
    title: '赵大爷 · 老城区茶馆掌柜',
    zone: 'downtown',
    zoneLabel: '大丰老城',
    locationName: '大华路与人民路 · 老街茶馆口',
    x: 2656.0,
    z: 807.5,
    yaw: -1.571,
    minGroundY: 0,
    teleportPoint: { x: 2658.4, z: 807.5, yaw: 1.571, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#59483b',
      pants: '#2b2d30',
      faceSlot: 1,
      scale: 0.98,
      accent: '#d99e4e',
      icon: 'chat',
      idlePose: 'armsCrossed',
      glasses: true,
      coat: '深褐斜襟茶馆对襟衫',
      hairNote: '慈祥花白发'
    },
    souvenirBadge: {
      id: 'badge_dafeng_dialect',
      name: '地道大丰通',
      icon: 'chat',
      color: '#d99e4e',
      desc: '通关赵大爷「盐城大丰地道方言 5 题大挑战」的荣誉乡音徽章。'
    },
    miniQuest: {
      id: 'quest_dafeng_dialect',
      title: '盐城大丰地道方言大挑战 (5题)',
      desc: '答对赵大爷出的 5 道盐城大丰方言趣味题（答对 4 题即过关），赢取「地道大丰通」与 180 渔币！',
      rewardCoins: 180,
      rewardBadge: 'badge_dafeng_dialect'
    },
    quizPassScore: 4,
    trivia: [
      {
        q: '第一题：大丰老街坊惊叹「乖乖隆地咚，韭菜炒大葱！」时，这里的「乖乖隆地咚」最地道的意思是？',
        options: ['表示极度惊讶、赞叹（天哪/不得了）', '形容走路摔了一跤', '催人赶紧回家吃饭', '指代一种地方乐器'],
        answer: 0,
        explain: '正宗！江淮官话里最传神的感叹词「乖乖隆地咚」，听见这五个字就像一秒回到盐城大丰老茶馆！'
      },
      {
        q: '第二题：在大丰跟老友约「明早去吃早茶，点一盘烫干丝」，这里的「干丝」是用什么做的经典早茶名点？',
        options: ['白豆腐干细切成丝，配虾米姜丝麻油拌烫', '晒干的萝卜丝炒肉', '挂面下锅焖干', '晒干的海苔丝'],
        answer: 0,
        explain: '讲究！嫩白豆腐干片成薄片再切极细丝，滚水烫透浇上鲜酱油与小磨麻油，配一壶绿茶，大丰早茶魂就齐了！'
      },
      {
        q: '第三题：如果大丰人竖起大拇指夸你「小伙子/小姑娘蛮老卵的嘛！」，这里的「老卵」通常夸你什么？',
        options: ['特别厉害、有本事、很神气', '年纪已经很老了', '鸡蛋煮得太老了', '做事磨磨蹭蹭'],
        answer: 0,
        explain: '哈哈哈哈没错！夸人有排面、有本事、够厉害就会说「老卵」，有时也带点老友间调侃的劲儿！'
      },
      {
        q: '第四题：老辈人笑称调皮机灵的熊孩子是「小巴辣子」，这个词带有怎样的语气？',
        options: ['带点宠溺或打趣说小孩子古灵精怪、初出茅庐', '指一种特别辣的大丰辣椒', '指刚学会游泳的小鸭子', '指菜市场的小推车'],
        answer: 0,
        explain: '太地道啦！长辈嘴上喊「你这个小巴辣子」，其实往往笑眯眯的，满满都是江南苏北烟火气！'
      },
      {
        q: '第五题：茶馆里两老头坐一下午「韶得停不下来」，在咱盐城大丰话里「韶」是什么意思？',
        options: ['痛快唠嗑、话多爱聊天', '大口喝热茶', '专心下象棋', '跟着唱淮剧'],
        answer: 0,
        explain: '绝了！「韶」就是爱唠嗑、能聊会侃！答完这五道，你妥妥是能和大丰茶馆老客打成一片的「地道大丰通」！'
      }
    ],
    greeting: {
      day: '乖乖隆地咚，进来喝杯早茶歇歇脚！老茶馆里刚烫好干丝，敢不敢挑战大爷的「盐城大丰地道方言 5 连考」？',
      dusk: '傍晚这会儿街坊都爱来门口搬张小竹椅「韶」两句，你也来坐坐？',
      night: '大华路夜市开张喽！喝口热茶醒醒神，猜几句咱大丰老话多有意思！',
      rain: '落雨天最宜躲进老茶馆听淮剧、泡绿茶、聊乡音，快坐！',
      revisit: '小友又来茶馆坐啦？上回那几句大丰方言还记得牢不？'
    },
    action: {
      type: 'startTrivia',
      label: '挑战「大丰方言 5 题」(奖 180 渔币)',
      questId: 'quest_dafeng_dialect'
    },
    dialogueTree: [
      {
        id: 'start_dialect',
        label: '来！挑战 5 题「盐城大丰地道方言大挑战」',
        tag: '方言考',
        reply: '好嘞！五道全是咱大丰街坊天天挂在嘴边的地道乡音，答对 4 题以上就算通关，奖你「地道大丰通」徽章和 180 渔币！',
        action: {
          type: 'startTrivia',
          questId: 'quest_dafeng_dialect'
        }
      },
      {
        id: 'teahouse_story',
        label: '大爷，聊聊大丰老街茶馆和淮剧故事',
        reply: '早些年大华路和人民路交叉这一片最热闹，早上五六点茶炉就冒白气，街坊们端一盘烫干丝、两个蟹黄包，收音机里咿咿呀呀唱着淮剧，一坐就是一上午——那才叫慢生活！'
      },
      {
        id: 'fangyan_photo',
        label: '和赵大爷在老茶馆门口合张影！',
        tag: '合影',
        reply: '哈哈，大爷背起手给你摆个老掌柜架势，定格 25 秒，拍一张最有大丰烟火气的街坊照！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 21. 周墨 · 二卯酉河畔速写画家 (Procedural Watercolor Sketch Card!)
  {
    id: 'huajia',
    name: '周墨',
    role: '二卯酉河畔速写画家',
    title: '周墨 · 二卯酉河畔速写画家',
    zone: 'downtown',
    zoneLabel: '二卯酉河',
    locationName: '二卯酉河 · 人民桥西侧河畔',
    x: 2595.0,
    z: 874.0,
    yaw: 3.142,
    minGroundY: 0,
    teleportPoint: { x: 2595.0, z: 876.4, yaw: 0.0, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'hip',
    appearance: {
      female: false,
      top: '#3b6478',
      pants: '#453e38',
      faceSlot: 0,
      scale: 1.0,
      accent: '#59b5c9',
      icon: 'palette',
      idlePose: 'neutral',
      glasses: true,
      coat: '靛青亚麻画师风衣',
      hairNote: '微长文艺碎发'
    },
    souvenirBadge: {
      id: 'badge_river_sketch',
      name: '卯酉水彩速写',
      icon: 'palette',
      color: '#59b5c9',
      desc: '周墨在二卯酉河畔为你即兴手绘的水彩明信片，落款朱红印章「周墨写生」。'
    },
    greeting: {
      day: '嘘——你看人民桥西侧这片水面，垂柳倒影和蓝拱线条刚好构成黄金分割！要我给你现场画一张专属「大丰水彩速写签名卡」吗？',
      dusk: '橘红晚霞溶在二卯酉河里，水彩纸上只要轻扫两笔赭石和群青就美极了！',
      night: '夜晚的河灯像撒在水面上的碎金子，最适合画一幅蓝调淡彩夜景速写。',
      rain: '微雨氤氲，水彩在画纸上自然晕染开来的笔触，和大丰江南烟雨简直绝配。',
      revisit: '又来河畔看画啦？今天的天色跟上回不一样，要不要再收一张限定天色速写卡？'
    },
    action: {
      type: 'makeSketchCard',
      label: '手绘专属「大丰水彩速写卡」'
    },
    dialogueTree: [
      {
        id: 'draw_sketch',
        label: '请周墨现场画一张「大丰水彩速写签名卡」！',
        tag: '手绘',
        reply: '别动，保持嘴角那一点笑意——沙沙沙几笔勾勒桥拱、垂柳与此刻天色，再盖上我的朱红「周墨写生」小印！专属速写卡画好啦，还能直接保存成图片呢！',
        action: {
          type: 'makeSketchCard'
        }
      },
      {
        id: 'sketch_spots',
        label: '二卯酉河哪几个机位写生和拍照最绝？',
        reply: '第一就是我站的人民桥西侧南岸，能同时收进桥拱、柳丝和老城天际线；第二是往东走过桥到人行小桥中段，夜晚俯拍两侧灯带倒影简直绝杀；第三是去荷兰花海或东方湿地公园水亭，色彩层次特别丰富！'
      },
      {
        id: 'huajia_photo',
        label: '和周墨在二卯酉河畔一起合影！',
        tag: '合影',
        reply: '好呀！画架一收，咱们背靠二卯酉河与人民桥，定格 25 秒拍一张文艺氛围感合影！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 22. 老马 · 大华路夜市烤冷面摊主 (Interactive Build-Your-Own Street Food Mini-Game!)
  {
    id: 'yeshi',
    name: '老马',
    role: '大华路夜市烤冷面摊主',
    title: '老马 · 大华路夜市烤冷面摊主',
    zone: 'downtown',
    zoneLabel: '大丰老城',
    locationName: '大华路商业街 · 夜市铁板摊',
    x: 2755.0,
    z: 809.5,
    yaw: -1.571,
    minGroundY: 0,
    teleportPoint: { x: 2757.4, z: 809.5, yaw: 1.571, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'cheer',
    appearance: {
      female: false,
      top: '#bf4b32',
      pants: '#2b2e33',
      faceSlot: 4,
      scale: 1.02,
      accent: '#ff7b47',
      icon: 'flame',
      idlePose: 'hip',
      glasses: false,
      coat: '赤焰铁板围裙卫衣',
      hairNote: '豪爽圆寸'
    },
    souvenirBadge: {
      id: 'badge_night_noodle',
      name: '深夜碳水快乐',
      icon: 'flame',
      color: '#ff7b47',
      desc: '大华路夜市老马铁板烤冷面认证老饕，解锁加蛋加肠芝士暴击的深夜治愈！'
    },
    greeting: {
      day: '滋啦——铁板烧热喽！别管几点，想吃口焦香软糯的大华路烤冷面，老马随时给你现摊！加蛋加肠还是来份芝士拉丝？',
      dusk: '下班放学第一站必须来大华路整份烤冷面！刷秘制酸甜酱撒白芝麻，香迷糊半条街！',
      night: '夜市黄金时间到！滋啦一声打俩鸡蛋，再来根脆皮烤肠，这就是咱大丰人的「深夜碳水快乐」！',
      rain: '下着小雨捧一盒冒热气的烤冷面，一口下去酸甜焦香，啥烦恼都秒没！',
      revisit: '老铁又馋这一口啦？今天想换啥神仙配料组合，自己点，老马给你现铲！'
    },
    action: {
      type: 'startColdNoodleGame',
      label: '互动点餐：现摊烤冷面'
    },
    dialogueTree: [
      {
        id: 'order_cold_noodle',
        label: '现摊一份「自定义配料烤冷面」',
        tag: '点餐',
        reply: '铁板滋啦刷油！蛋、肉、酱料全按你心意自选，看看老马给你的灵魂搭配打几分！',
        action: {
          type: 'startColdNoodleGame'
        }
      },
      {
        id: 'night_market_lore',
        label: '聊聊大华路夜市的烟火记忆',
        reply: '大华路挨着鸿基汇金和二卯酉河，一到夏夜那叫一个热闹！这边铁板烤冷面滋滋响，那边冰粉、炸串、小龙虾香气混在一起，逛完商业街走几步还能到河边吹风消食，幸福感不要太高！'
      },
      {
        id: 'yeshi_photo',
        label: '和老马在夜市烤冷面摊前合影',
        tag: '合影',
        reply: '好嘞！看哥举起铁铲给你比个热血欢呼 Pose，定格 25 秒，拍出最香的夜市打卡照！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 23. 王教练 · 丰中田径场体育老师 (3D 400m Track Sprint Light-Pillar Challenge!)
  {
    id: 'tiyulaoshi',
    name: '王教练',
    role: '丰中田径场体育老师',
    title: '王教练 · 丰中田径场体育老师',
    zone: 'campus',
    zoneLabel: '丰中校园',
    locationName: '丰中 · 标准400m田径场东侧',
    x: -246.5,
    z: -78.0,
    yaw: -1.571,
    minGroundY: 0,
    teleportPoint: { x: -244.1, z: -78.0, yaw: 1.571, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'cheer',
    appearance: {
      female: false,
      top: '#244b7a',
      pants: '#1f262e',
      faceSlot: 0,
      scale: 1.04,
      accent: '#ff9d3b',
      icon: 'trophy',
      idlePose: 'armsCrossed',
      glasses: false,
      coat: '藏蓝体育运动教练服',
      hairNote: '干练平头'
    },
    souvenirBadge: {
      id: 'badge_fz_bolt',
      name: '丰中博尔特',
      icon: 'trophy',
      color: '#ff9d3b',
      desc: '在 42 秒内绕丰中田径场冲过全部 4 道金色光柱的校园飞人勋章！'
    },
    miniQuest: {
      id: 'quest_fz_400m',
      title: '丰中操场 400m 冲刺光柱挑战',
      desc: '在 42 秒内沿丰中塑胶跑道依次冲过全部 4 道 3D 金色光柱！',
      rewardCoins: 160,
      rewardBadge: 'badge_fz_bolt'
    },
    greeting: {
      day: '集合！今天体育课我不生病、也不被数学老师占课！敢不敢来一趟「丰中操场 400m 冲刺光柱限时挑战」？',
      dusk: '傍晚微风吹过红色塑胶跑道，最适合放开步子冲一圈 400 米！秒表已经捏手里啦！',
      night: '操场探照灯全亮着呢！夜跑一圈冲刺光柱，出完汗浑身舒坦！',
      rain: '毛毛细雨不影响热身！只要脚下稳，雨中冲刺更有青春电影那味儿！',
      revisit: '飞人回来啦？今天准备把丰中 400 米冲刺纪录再刷快几秒？'
    },
    action: {
      type: 'startRingChallenge',
      label: '开启「丰中 400m 冲刺光柱挑战」',
      challengeId: 'track_400m'
    },
    dialogueTree: [
      {
        id: 'start_400m',
        label: '开始「丰中操场 400m 冲刺光柱限时挑战」(42秒)',
        tag: '3D挑战',
        reply: '预备——跑！！4 道 3D 金色冲刺光柱已在塑胶跑道四面亮起，按住「Shift」全速冲刺依次穿过全部光柱，冲线赢取「丰中博尔特」徽章 + 160 渔币！',
        action: {
          type: 'startRingChallenge',
          challengeId: 'track_400m'
        }
      },
      {
        id: 'pe_memory',
        label: '聊聊当年丰中跑操和体测 800/1000 米往事',
        reply: '哈哈，当年谁还没在体测前偷偷拜过操场？其实只要起跑别猛冲、弯道摆臂稳住呼吸，最后一百米咬牙加速，冲过终点那一刻听见全班喊加油，一辈子都忘不了！'
      },
      {
        id: 'coach_photo',
        label: '和王教练在 400 米跑道旁拍合影！',
        tag: '合影',
        reply: '来！精神抖擞双臂欢呼定格 25 秒——把咱们丰中气派的红蓝田径场一起框进镜头！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 24. 李大妈 · 丰华广场舞领队 (Dancing Idle Animation + Rhythm Tap Mini-Game!)
  {
    id: 'guangchangwu',
    name: '李大妈',
    role: '丰华广场舞领队',
    title: '李大妈 · 丰华广场舞领队',
    zone: 'downtown',
    zoneLabel: '商业中心',
    locationName: '鸿基汇金 · 六角星广场',
    x: 2806.5,
    z: 686.5,
    yaw: 1.07,
    minGroundY: 0,
    teleportPoint: { x: 2804.3, z: 687.7, yaw: -2.071, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'cheer',
    isDancer: true,
    appearance: {
      female: true,
      top: '#d94c7a',
      pants: '#283447',
      faceSlot: 2,
      scale: 0.97,
      accent: '#ff6699',
      icon: 'sparkle',
      idlePose: 'cheer',
      glasses: false,
      coat: '玫红活力广场舞运动衫',
      hairNote: '精神烫卷短发'
    },
    souvenirBadge: {
      id: 'badge_plaza_rhythm',
      name: '广场节奏之星',
      icon: 'sparkle',
      color: '#ff6699',
      desc: '在鸿基汇金六角星广场完美踩中李大妈 4 拍动感节拍的舞林勋章！'
    },
    greeting: {
      day: '一二三四、二二三四！年轻人别光低头看手机呀，来六角星广场跟着大妈晃两下活动筋骨！',
      dusk: '黄金时段到咯！音响一开全广场最靓的仔就是咱！要不要切首动感神曲玩一把节拍挑战？',
      night: '星光广场灯一亮，咱丰华舞队气场两米八！来，跟我踩准四个节拍试试！',
      rain: '毛毛细雨也挡不住咱的热情！心里有节拍，哪儿都是舞台！',
      revisit: '小舞王回来啦！今天再来一局动感节拍，还是直接点播广场神曲？'
    },
    action: {
      type: 'startRhythmGame',
      label: '玩一把「广场舞 4 拍节拍挑战」'
    },
    dialogueTree: [
      {
        id: 'play_rhythm',
        label: '挑战「广场舞 4 拍节奏互动」（奖 100 渔币）',
        tag: '节拍',
        reply: '音乐起——盯紧节拍条里的蓝色高光区，连续精准踩中 3 次拍点，大妈立刻颁给你「广场节奏之星」徽章！',
        action: {
          type: 'startRhythmGame'
        }
      },
      {
        id: 'play_banger',
        label: '切换广场动感神曲',
        tag: '音乐',
        reply: '好嘞！大功率音响切到热血动感神曲《觉醒之路》，节奏一起连广场鸽都要跟着抖腿！',
        action: {
          type: 'setMusic',
          trackId: 'eng_wake',
          trackName: '觉醒之路 (动感神曲)'
        }
      },
      {
        id: 'dama_photo',
        label: '和李大妈在星光广场合影',
        tag: '合影',
        reply: '哎呀太好啦！看大妈双手比出最神气的胜利 Pose，定格 25 秒等你拍大片！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 25. Kiki · 吾悦广场潮玩店长 (Dafeng Limited Cultural Blind Box!)
  {
    id: 'chaowan',
    name: 'Kiki',
    role: '吾悦广场潮玩店长',
    title: 'Kiki · 吾悦广场潮玩店长',
    zone: 'downtown',
    zoneLabel: '吾悦广场',
    locationName: '吾悦广场 · 外广场潮玩角',
    x: 1866.0,
    z: -931.5,
    yaw: 3.5,
    minGroundY: 0,
    teleportPoint: { x: 1865.1, z: -929.1, yaw: 0.359, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#7d5cc6',
      pants: '#2c3140',
      faceSlot: 0,
      scale: 0.96,
      accent: '#a78bfa',
      icon: 'gift',
      idlePose: 'peace',
      glasses: false,
      coat: '香芋紫潮酷拼接卫衣',
      hairNote: '潮流齐肩短发'
    },
    souvenirBadge: {
      id: 'badge_dafeng_blindbox',
      name: '大丰潮玩收藏家',
      icon: 'gift',
      color: '#a78bfa',
      desc: '在吾悦广场 Kiki 潮玩角亲手摇盒拆出大丰城市限定文创的欧皇徽章。'
    },
    greeting: {
      day: '哈喽宝子！吾悦广场刚上架全新「大丰限定文创盲盒」——麋鹿公仔、郁金香胸针、灯塔钥匙扣、丰中红墙冰箱贴，还有 SSR 夜光金角隐藏款哦！',
      dusk: '傍晚吾悦广场的粉色拱廊灯光超梦幻，旁边程博士还在搞高空火箭背包穿环秀呢！',
      night: '晚上逛完吾悦来摇一盒限定盲盒吧！听说夜里手气最欧，一发入魂隐藏款！',
      rain: '下雨天最适合躲进吾悦逛潮玩店喝奶茶啦，要不要免费试摇一盒大丰限定盲盒？',
      revisit: '欧皇回来啦！今天要不要再摇一盒，把大丰限定文创系列全部收入展示柜？'
    },
    action: {
      type: 'openBlindBox',
      label: '摇一盒「大丰限定文创盲盒」'
    },
    dialogueTree: [
      {
        id: 'pull_blindbox',
        label: '摇一盒「大丰限定文创盲盒」（含隐藏款）',
        tag: '盲盒',
        reply: '咔哒晃两下听听重量——哇，盒身好沉！拆开看看今天抽中哪款大丰限定周边！',
        action: {
          type: 'openBlindBox'
        }
      },
      {
        id: 'wuyue_guide',
        label: '打听吾悦广场周边打卡玩法',
        reply: '门口西侧就是程博士的火箭背包高空穿环挑战，飞上天空能一眼把吾悦整个屋顶和城市天际线尽收眼底！逛累了还能直接坐 1 路公交环城回去～'
      },
      {
        id: 'kiki_photo',
        label: '和 Kiki 在吾悦外广场合影',
        tag: '合影',
        reply: '必须的！我摆好潮酷比耶 Pose 定格 25 秒——发小红书记得 @ 吾悦潮玩角哦！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 26. 清婉 · 荷兰花海汉服摄影搭子
  {
    id: 'hanfu',
    name: '清婉',
    role: '荷兰花海汉服摄影搭子',
    title: '清婉 · 荷兰花海汉服摄影搭子',
    zone: 'culture',
    zoneLabel: '荷兰花海',
    locationName: '荷兰花海 · 郁金香主轴花坛',
    x: 531.5,
    z: -6817.0,
    yaw: -1.571,
    minGroundY: 0,
    teleportPoint: { x: 529.1, z: -6817.0, yaw: 1.571, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'peace',
    appearance: {
      female: true,
      top: '#d97a92',
      pants: '#e8d8c5',
      faceSlot: 0,
      scale: 0.96,
      accent: '#f48fb1',
      icon: 'flower',
      idlePose: 'peace',
      glasses: false,
      coat: '烟粉齐胸古风汉服衫',
      hairNote: '温婉长发'
    },
    souvenirBadge: {
      id: 'badge_hanfu_petal',
      name: '花海霓裳留影',
      icon: 'flower',
      color: '#f48fb1',
      desc: '与汉服摄影搭子清婉在荷兰花海郁金香花田中定格的春日古风纪念章。'
    },
    greeting: {
      day: '有缘相逢呀！穿一袭汉服走在荷兰花海的彩色郁金香与风车之间，中西合璧居然意外地梦幻！要不要我摆个古风 Pose 陪你合拍？',
      dusk: '斜阳染透云霞，花田泛着柔金光晕，正是拍逆光发丝古风照的绝佳时刻！',
      night: '夜风带着郁金香暗香，花海灯火点点，像闯进了诗经里的春夜秘境。',
      rain: '撑一把油纸伞走过湿润花径，烟雨配霓裳，意境比晴天还要婉约三分呢。',
      revisit: '又在花海遇见你啦！今天想切春季晴空，还是立刻开漫游相机一起合拍？'
    },
    action: {
      type: 'groupPhoto',
      label: '一键摆古风 Pose 陪你合拍！',
      mode: 'group',
      giftId: 'gift_hanfu_photo',
      badgeId: 'badge_hanfu_petal',
      coins: 80
    },
    dialogueTree: [
      {
        id: 'hanfu_pose_photo',
        label: '一键摆古风 Pose 陪你合拍！(领花海徽章)',
        tag: '合拍',
        reply: '好呀！我盈盈转身摆好古风回眸 Pose 定格 25 秒——收下这枚「花海霓裳留影」徽章，快按快门定格郁金香与风车吧！',
        action: {
          type: 'groupPhoto',
          mode: 'group',
          giftId: 'gift_hanfu_photo',
          badgeId: 'badge_hanfu_petal',
          coins: 80
        }
      },
      {
        id: 'hanfu_comp',
        label: '请教古风花海拍照构图与滤镜秘籍',
        reply: '记住三个小诀窍：第一，机位略低，让前景郁金香虚化成彩色花毯，人物站在画面三分线处；第二，把远处大风车或水桥当背景纵深；第三，如果现在不是春天，我也能帮你一键切回「春季晴空」哦！'
      },
      {
        id: 'hanfu_spring',
        label: '切到「春季晴空」让满园郁金香瞬间盛放！',
        tag: '春光',
        reply: '春风已至，满园郁金香如约盛开——现在按快门每一张都是封面级大片！',
        action: {
          type: 'springBloom'
        }
      }
    ]
  },

  // 27. 孙船长 · 大丰港海钓老船长 (Live Daily Fishing Bounty!)
  {
    id: 'chuanzhang',
    name: '孙船长',
    role: '大丰港海钓老船长',
    title: '孙船长 · 大丰港海钓老船长',
    zone: 'coast',
    zoneLabel: '大丰港',
    locationName: '大丰港 · 观海栈桥东侧码头',
    x: 33168.5,
    z: -5163.5,
    yaw: -1.571,
    minGroundY: 0.38,
    teleportPoint: { x: 33166.1, z: -5163.5, yaw: 1.571, pitch: 0.06, level: 0.38 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#1e3d59',
      pants: '#28313b',
      faceSlot: 1,
      scale: 1.03,
      accent: '#2ec4b6',
      icon: 'anchor',
      idlePose: 'armsCrossed',
      glasses: false,
      coat: '深靛老船长航海毛衣',
      hairNote: '海风银霜短发'
    },
    souvenirBadge: {
      id: 'badge_port_captain',
      name: '黄海悬赏船长徽',
      icon: 'anchor',
      color: '#2ec4b6',
      desc: '完成大丰港孙船长「今日垂钓悬赏令」赢得双倍赏金的航海荣誉徽章。'
    },
    miniQuest: {
      id: 'quest_captain_bounty',
      title: '今日垂钓悬赏令（精良/稀有鱼双倍赏金）',
      desc: '接取孙船长的悬赏令，钓到任意精良/稀有/史诗/传说级大鱼后回来领取双倍赏金！',
      rewardCoins: 240,
      rewardBadge: 'badge_port_captain'
    },
    greeting: {
      day: '哈哈，又见一位有海风味儿的年轻人！我在黄海跑了三十年海钓船，今天特发一张「垂钓悬赏令」——钓到稀有或精良大鱼来找我，双倍赏金现结！',
      dusk: '涨潮前这半小时最出大货！花鲈、黄海梭子蟹还有传说巨鲈全顺着深水涌道靠岸呢！',
      night: '夜海灯火映波涛，深水码头旁边就能直接甩竿，钓条大货来领老船长的悬赏金吧！',
      rain: '越刮风下雨大鱼越疯！这会儿挂酒米或者磁饵甩竿，绝对有惊喜！',
      revisit: '小钓手回来啦？鱼护里有没有装满精良大鱼，快拿来让老船长验货发双倍赏金！'
    },
    action: {
      type: 'captainBounty',
      label: '接取 / 验收「今日垂钓悬赏令」'
    },
    dialogueTree: [
      {
        id: 'bounty_check',
        label: '接取或验收「今日垂钓悬赏令」（奖 240 渔币）',
        tag: '悬赏',
        reply: '好胆量！悬赏令规矩很简单：只要你图鉴或鱼护里有任意精良/稀有/史诗/传说级大鱼（或者接令后再钓一条回来），老船长直接拍出 240 渔币 + 3 枚寻宝磁饵 +「黄海悬赏船长徽」！',
        action: {
          type: 'captainBounty'
        }
      },
      {
        id: 'sea_fish_tips',
        label: '请教大丰港海鱼潮汐与大鱼出没规律',
        reply: '听老船长一句真经：普通河鲫白条浅水都有，但想出「花鲈」「黄海梭子蟹」「江刀鱼」乃至「黄海潮汐巨鲈」，就得站在咱这座观海栈桥东侧深水区！先攒渔币把竹竿升到碳素竿以上，挂酒米拉满绿区 MAX 抛竿，大货咬钩瞬间手感炸裂！'
      },
      {
        id: 'open_port_hub',
        label: '打开海钓图鉴 / 买鱼竿鱼饵',
        tag: '垂钓',
        reply: '来，看看你已经收了多少种海河鱼货，准备好了就在旁边栈桥栏杆边按 F 甩竿！',
        action: {
          type: 'openFishingHub',
          tab: 'dex'
        }
      },
      {
        id: 'captain_photo',
        label: '和孙船长在深水海港码头合影！',
        tag: '合影',
        reply: '哈哈来！老船长双手抱胸面朝黄海定格 25 秒，背后就是巨型集装箱岸桥和深水泊位！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  },

  // 28. 钱伯 · 湿地公园象棋高手 (Endgame Brain-Teasers & History Riddles!)
  {
    id: 'qiyou',
    name: '钱伯',
    role: '湿地公园象棋高手',
    title: '钱伯 · 湿地公园象棋高手',
    zone: 'culture',
    zoneLabel: '东方湿地',
    locationName: '东方湿地公园 · 荷塘凉亭旁',
    x: 4286.0,
    z: -1009.0,
    yaw: -1.571,
    minGroundY: 0,
    teleportPoint: { x: 4283.6, z: -1009.0, yaw: 1.571, pitch: 0.06 },
    canGroupPhoto: true,
    photoPose: 'armsCrossed',
    appearance: {
      female: false,
      top: '#4e6352',
      pants: '#2f3533',
      faceSlot: 1,
      scale: 0.99,
      accent: '#78b88a',
      icon: 'chess',
      idlePose: 'armsCrossed',
      glasses: true,
      coat: '松青棉布太极盘扣衫',
      hairNote: '儒雅花白寸头'
    },
    souvenirBadge: {
      id: 'badge_wetland_chess',
      name: '湿地棋圣',
      icon: 'chess',
      color: '#78b88a',
      desc: '在东方湿地公园凉亭旁破解钱伯三道象棋残局与历史灯谜的智者印章。'
    },
    miniQuest: {
      id: 'quest_wetland_chess',
      title: '湿地凉亭残局与历史灯谜 (3题)',
      desc: '破解钱伯设下的 3 道象棋残局脑筋急转弯与大丰历史灯谜，赢取「湿地棋圣」与 150 渔币！',
      rewardCoins: 150,
      rewardBadge: 'badge_wetland_chess'
    },
    trivia: [
      {
        q: '第一局【象棋趣味残局】：中国象棋里「马走日、象走田」，如果只剩孤单一只「过河卒」，它绝对不能往哪个方向走？',
        options: ['后退一步', '向左平移', '向右平移', '向前直进'],
        answer: 0,
        explain: '妙哉！「过河卒子顶半车，只能进横绝不退！」做人做事和逛大丰一样，勇往直前最有精气神！'
      },
      {
        q: '第二局【象棋脑筋急转弯】：棋盘正中横着一条「楚河汉界」，请问下面哪种棋子一辈子都绝不能跨过楚河汉界，只能守在己方半场？',
        options: ['相 / 象（还有士与帅/将）', '车（战车）', '炮（隔山打牛）', '马（日字奔袭）'],
        answer: 0,
        explain: '好眼力！相飞田不过河、士帅守九宫，各有职守才成就棋局平衡——就跟湿地里芦苇、水鸟与湖水相依相存一样！'
      },
      {
        q: '第三局【大丰历史灯谜】：「盐垦兴城张季直，一朝丰岁定嘉名」（打一近代给「大丰」命名并兴办盐垦公司的实业先贤）？',
        options: ['张謇（字季直）', '郑板桥', '沈括', '徐霞客'],
        answer: 0,
        explain: '满堂彩！清末状元、著名实业家张謇（字季直）在民国初年创办大丰盐垦公司，取「大熟丰年」之意，「大丰」之名便美传至今！'
      }
    ],
    greeting: {
      day: '哈哈，风过荷塘凉亭正清凉！棋盘刚摆好，小友要不要接我三道「残局脑筋急转弯与历史灯谜」？',
      dusk: '夕阳斜照湿地芦苇荡，白鹭低飞，在这里下两盘慢棋，比神仙还自在。',
      night: '湿地公园夜晚虫鸣蛙声一片，凉亭路灯柔柔的，正适合对弈聊古今。',
      rain: '听着雨打荷叶，正好在亭子边避雨猜两道象棋谜题！',
      revisit: '棋友又来东方湿地公园散步啦？要不要再来切磋三道残局灯谜？'
    },
    action: {
      type: 'startTrivia',
      label: '挑战「残局与历史灯谜」(奖 150 渔币)',
      questId: 'quest_wetland_chess'
    },
    dialogueTree: [
      {
        id: 'start_chess_quiz',
        label: '接招！破解 3 道「象棋残局 & 大丰灯谜」',
        tag: '对弈',
        reply: '请落子！三道轻松又考脑筋的残局与历史灯谜，全部答对便赠你「湿地棋圣」徽章与 150 渔币！',
        action: {
          type: 'startTrivia',
          questId: 'quest_wetland_chess'
        }
      },
      {
        id: 'wetland_changes',
        label: '钱伯，聊聊东方湿地公园和大丰这几十年的变迁',
        reply: '我打小就在大丰长大，早些年城东这片还都是低洼苇塘和农田，如今改造成了这么大气的东方湿地公园——南北两片湖面、木栈道、荷花池、水亭全连成一体，加上西边的施耐庵公园、南边的银杏湖，咱大丰真是推窗见绿、步步是景！'
      },
      {
        id: 'qiyou_photo',
        label: '和钱伯在湿地荷塘亭旁合影！',
        tag: '合影',
        reply: '善哉！老朽负手而立定格 25 秒，与背后湿地湖光凉亭同框留念！',
        action: {
          type: 'groupPhoto',
          mode: 'group'
        }
      }
    ]
  }
];

export const NPC_BY_ID = Object.fromEntries(NPC_LIST.map(n => [n.id, n]));

export function getNpcGreeting(npc, ctx = {}) {
  if (!npc?.greeting) return '你好呀，欢迎在大丰慢慢逛！';
  const g = npc.greeting;
  const season = Number.isInteger(ctx.season) ? ctx.season : 1;
  const weather = ctx.weather || 'clear';
  const phase = Number.isInteger(ctx.phase) ? ctx.phase : 0;

  // Season-specific dynamic greetings (e.g., 花匠老李 changes dialogue every season!)
  if (Array.isArray(g.seasons) && g.seasons[season]) {
    return g.seasons[season];
  }
  if (weather === 'rain' && g.rain) return g.rain;
  if (phase === 2 && g.night) return g.night;
  if (phase === 1 && g.dusk) return g.dusk;
  if (ctx.met && ctx.affinity >= 2 && g.revisit && Math.random() < 0.45) return g.revisit;
  return g.day || g.revisit || '你好呀，大丰欢迎你！';
}
