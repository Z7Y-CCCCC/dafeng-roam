// Dafeng Roam — CC0 1.0 Japanese Anime Showcase VRM Character Catalog & DNA Schema
// 100% Pure ES Module, offline-packed showcase heroes with real 160x160 WebP portrait thumbnails
import { ZA_SHOWCASE_MODELS } from '../zaShowcase.asset.js';

const HERO_PROFILES = {
  pink_street: {
    zh: '樱粉羽绒潮搭',
    sub: '白羽绒 · 奶油针织 · 百褶裙',
    targetHeight: 1.66,
    defaultSkinToneId: 'original',
    defaultExpression: 'neutral',
    swatches: ['#F6F4F8', '#F2B8CC', '#E8C9B0', '#24242A'],
  },
  shino_campus: {
    zh: '黑长直学妹',
    sub: '姬发黑长直 · 宝石琥珀瞳 · 学院西装',
    targetHeight: 1.65,
    defaultSkinToneId: 'original',
    defaultExpression: 'neutral',
    swatches: ['#20263A', '#3D4863', '#D99E44', '#508CE0'],
  },
  fumiriya_boy: {
    zh: '清爽学院男主',
    sub: '暖棕层次发 · 蓝宝石瞳 · 学院西装',
    targetHeight: 1.73,
    defaultSkinToneId: 'original',
    defaultExpression: 'neutral',
    swatches: ['#8A5A44', '#2E3C5C', '#F2F4F8', '#3B78DA'],
  },
  victoria_idol: {
    zh: '甜心侧马尾',
    sub: '粉金侧马尾 · 祖母绿丝带 · 晴空星眸',
    targetHeight: 1.65,
    defaultSkinToneId: 'original',
    defaultExpression: 'neutral',
    swatches: ['#F0D6A8', '#F2B2C8', '#44B896', '#66B6F2'],
  },
};

export const SHOWCASE_HEROES = ZA_SHOWCASE_MODELS.map((m) => {
  const profile = HERO_PROFILES[m.id] || HERO_PROFILES.pink_street;
  return {
    id: m.id,
    zh: profile.zh || m.name,
    name: m.name,
    sub: profile.sub || m.sub,
    gender: m.gender || 'female',
    vrmVersion: m.vrmVersion || '0.x',
    license: m.license || 'CC0 1.0',
    source: m.source || '',
    thumb: m.thumb || '',
    targetHeight: profile.targetHeight,
    defaultSkinToneId: profile.defaultSkinToneId,
    defaultExpression: profile.defaultExpression,
    swatches: profile.swatches,
  };
});

// 6 Natural Skin Tones — 'original' keeps artist's authentic MToon skin 100% untinted
export const SKIN_TONES = [
  {
    id: 'original',
    zh: '原色默认',
    hex: '#FFFFFF',
    isOriginal: true,
    tint: '#FFFFFF',
    shadeTint: '#FFFFFF',
    albedo: '#FADFD2',
    sssShadow: '#DC9A8D',
    sssTerminator: '#EE8F7D',
    defaultBlush: '#F3949A',
  },
  {
    id: 'porcelain',
    zh: '瓷白',
    hex: '#FFF3EC',
    tint: '#FFF9F6',
    shadeTint: '#F6E7E3',
    albedo: '#FDECE2',
    sssShadow: '#E5A89C',
    sssTerminator: '#F49D8B',
    defaultBlush: '#F49AA4',
  },
  {
    id: 'rosy',
    zh: '粉润',
    hex: '#FADBD7',
    tint: '#FFE9E7',
    shadeTint: '#F2CED0',
    albedo: '#FADCD6',
    sssShadow: '#DC9690',
    sssTerminator: '#EE8C84',
    defaultBlush: '#F3909A',
  },
  {
    id: 'ivory',
    zh: '自然象牙',
    hex: '#F6DEC7',
    tint: '#FBF0E1',
    shadeTint: '#E9D3BC',
    albedo: '#F7D9C4',
    sssShadow: '#D4947F',
    sssTerminator: '#E78B6E',
    defaultBlush: '#F0908A',
  },
  {
    id: 'apricot',
    zh: '暖杏',
    hex: '#EDC4A0',
    tint: '#EED0B4',
    shadeTint: '#D8AC8A',
    albedo: '#F0C5A4',
    sssShadow: '#C7856A',
    sssTerminator: '#DD7D5D',
    defaultBlush: '#E8847A',
  },
  {
    id: 'sunlit',
    zh: '阳光小麦',
    hex: '#D69E76',
    tint: '#D4A884',
    shadeTint: '#B47F5B',
    albedo: '#D99E76',
    sssShadow: '#A8694B',
    sssTerminator: '#C26742',
    defaultBlush: '#D67468',
  },
];

// Backward-compatible alias map for legacy saved skinToneIds
const LEGACY_SKIN_ALIAS = {
  ivory_porcelain: 'original',
  porcelain_rose: 'original',
  warm_ivory: 'ivory',
  peach_cream: 'apricot',
  honey_beige: 'sunlit',
};

// Hair color tint swatches — 'original' keeps artist's authentic MToon hair 100% untinted
export const HAIR_TINT_SWATCHES = [
  { id: 'original', zh: '原色默认', hex: '#FFFFFF', isOriginal: true },
  { id: 'sakura_mist', zh: '樱雾浅粉', hex: '#F6B2CA' },
  { id: 'champagne_gold', zh: '香槟浅金', hex: '#F0D59C' },
  { id: 'moon_silver', zh: '月光冷银', hex: '#CFD8E8' },
  { id: 'chestnut_warm', zh: '暖栗焦棕', hex: '#9A634A' },
  { id: 'midnight_blue', zh: '午夜深蓝', hex: '#3D5282' },
  { id: 'prism_mint', zh: '棱镜青绿', hex: '#62DFC2' },
  { id: 'lavender_dusk', zh: '暮光堇紫', hex: '#A27CE2' },
  { id: 'sunset_coral', zh: '落日蜜橘', hex: '#E88B5E' },
  { id: 'obsidian_ink', zh: '曜石浓墨', hex: '#2B2D38' },
];

// Outfit primary color tint swatches — 'original' keeps 3D layered jacket/blazer 100% untinted
export const OUTFIT_TINT_SWATCHES = [
  { id: 'original', zh: '原色默认', hex: '#FFFFFF', isOriginal: true },
  { id: 'pearl_white', zh: '珍珠云白', hex: '#F2F4F8' },
  { id: 'sky_mist', zh: '海盐晴蓝', hex: '#8ABCE8' },
  { id: 'sakura_cream', zh: '樱花奶油', hex: '#F5C4D6' },
  { id: 'campus_navy', zh: '学院藏青', hex: '#3D568A' },
  { id: 'oat_camel', zh: '燕麦驼色', hex: '#D8C0A2' },
  { id: 'crimson_rose', zh: '落日绯红', hex: '#D85064' },
  { id: 'forest_pine', zh: '森屿松绿', hex: '#4C987C' },
  { id: 'iris_violet', zh: '星云浅紫', hex: '#8872C2' },
  { id: 'graphite_ink', zh: '暗夜石墨', hex: '#383C48' },
];

// Eye iris color tint swatches — 'original' keeps authentic anime eye textures 100% untinted
export const EYE_TINT_SWATCHES = [
  { id: 'original', zh: '原色默认', hex: '#FFFFFF', isOriginal: true },
  { id: 'harbor_aqua', zh: '海湾晴青', hex: '#50CEDE' },
  { id: 'sapphire_blue', zh: '宝石蔚蓝', hex: '#4A84EA' },
  { id: 'amber_gold', zh: '琥珀鎏金', hex: '#ECA83C' },
  { id: 'rose_quartz', zh: '蔷薇晶粉', hex: '#EC7EA8' },
  { id: 'emerald_prism', zh: '棱镜翠绿', hex: '#40CC9A' },
  { id: 'amethyst_gem', zh: '暮紫水晶', hex: '#9A72EA' },
  { id: 'crimson_ruby', zh: '绯红宝石', hex: '#E04C5E' },
  { id: 'silver_frost', zh: '银霜冷灰', hex: '#AEBBD0' },
];

// 3D Layered Wearables & Shoulder Pals (matching ZAAccessoryManager IDs in zaAccessories.js)
export const SHOULDER_PAL_STYLES = [
  { id: 'none', zh: '无伴宠' },
  { id: 'mini_cat', zh: '迷你胖大橘' },
  { id: 'mini_milu', zh: '迷你小麋鹿' },
  { id: 'floating_star', zh: '飘浮星光精灵' },
];

export const HAIR_ACC_STYLES = [
  { id: 'none', zh: '无发饰' },
  { id: 'ribbon_bow', zh: '丝带蝴蝶结' },
  { id: 'cat_ears', zh: '毛绒猫耳发箍' },
  { id: 'milu_antlers', zh: '大丰麋鹿角' },
];

export const HEADWEAR_STYLES = [
  { id: 'none', zh: '无头饰' },
  { id: 'beret', zh: '复古贝雷帽' },
  { id: 'bucket_hat', zh: '晴空渔夫帽' },
  { id: 'headphones', zh: '无线耳机' },
  { id: 'cap', zh: '棒球帽' },
  { id: 'beanie', zh: '针织冷帽' },
];

export const EYEWEAR_STYLES = [
  { id: 'none', zh: '无眼镜' },
  { id: 'round_wire', zh: '圆框学院镜' },
  { id: 'half_rim', zh: '精致半框镜' },
  { id: 'square', zh: '摩登方框' },
  { id: 'shades', zh: '酷飒墨镜' },
];

export const NECKWEAR_STYLES = [
  { id: 'none', zh: '无颈饰' },
  { id: 'knit_scarf', zh: '立体学院围巾' },
  { id: 'vintage_camera', zh: '复古胶片相机' },
  { id: 'school_lanyard', zh: '大丰校徽工牌' },
  { id: 'star_necklace', zh: '星月锁骨链' },
];

export const BAG_STYLES = [
  { id: 'none', zh: '无背饰' },
  { id: 'crossbody_bag', zh: '斜挎潮包' },
  { id: 'campus_backpack', zh: '学院双肩包' },
  { id: 'bear_backpack', zh: '毛绒小熊背包' },
  { id: 'angel_wings', zh: '轻盈天使小翼' },
];

export const EARRING_STYLES = [
  { id: 'none', zh: '无耳饰' },
  { id: 'prism_stud', zh: '棱镜耳钉' },
  { id: 'gold_hoop', zh: '法式金圈' },
  { id: 'keystone_drop', zh: '钥石吊坠' },
  { id: 'star_dangle', zh: '星芒垂坠' },
];

export const ACCESSORY_COLORS = [
  ['#C83B4A', '学院绯红'],
  ['#2B4C82', '海军藏青'],
  ['#252936', '曜石黑'],
  ['#D94A6B', '樱花莓红'],
  ['#178E88', '海盐松石'],
  ['#C89A5B', '暖沙驼色'],
  ['#ECEFF5', '象牙白'],
  ['#6E3DD6', '香芋堇紫'],
];

export const HEADWEAR_COLORS = [
  ['#252936', '曜石黑'],
  ['#C83B4A', '绯红'],
  ['#2E3A59', '深海蓝'],
  ['#E86C9B', '樱花粉'],
  ['#178E88', '海盐青'],
  ['#D9B66B', '香槟金'],
  ['#ECEFF5', '霜雪白'],
  ['#6E3DD6', '堇紫'],
];

export const EYEWEAR_COLORS = [
  ['#D4B474', '香槟金'],
  ['#252936', '曜石黑'],
  ['#A8B4C6', '月光银'],
  ['#8B5A3C', '琥珀玳瑁'],
  ['#C84862', '玫瑰金'],
  ['#2B4C82', '学院蓝'],
];

export const EXPRESSIONS = [
  { id: 'neutral', zh: '自然' },
  { id: 'smile', zh: '微笑' },
  { id: 'laugh', zh: '开心' },
  { id: 'wink', zh: 'Wink' },
  { id: 'soft', zh: '温柔' },
  { id: 'cool', zh: '酷飒' },
];

export const STUDIO_POSES = [
  { id: 'neutral', zh: '站姿' },
  { id: 'wave', zh: '挥手' },
  { id: 'peace', zh: '比耶' },
  { id: 'hip', zh: '叉腰' },
  { id: 'armsCrossed', zh: '酷姿' },
  { id: 'cheer', zh: '欢呼' },
];

const HERO_MAP = new Map(SHOWCASE_HEROES.map((h) => [h.id, h]));
const SKIN_MAP = new Map(SKIN_TONES.map((s) => [s.id, s]));
const HAIR_TINT_MAP = new Map(HAIR_TINT_SWATCHES.map((c) => [c.id, c]));
const OUTFIT_TINT_MAP = new Map(OUTFIT_TINT_SWATCHES.map((c) => [c.id, c]));
const EYE_TINT_MAP = new Map(EYE_TINT_SWATCHES.map((c) => [c.id, c]));

const EYEWEAR_ALIAS = {
  round: 'round_wire',
  sunglasses: 'shades',
};

export const STARTER_PRESETS = SHOWCASE_HEROES.map((hero) => ({
  id: hero.id,
  zh: hero.zh,
  sub: hero.sub,
  thumb: hero.thumb,
  vrmVersion: hero.vrmVersion,
  gender: hero.gender,
  swatches: hero.swatches,
  dna: createHeroDefaultDNA(hero.id),
}));

export function cloneDNA(val) {
  return JSON.parse(JSON.stringify(val));
}

export function getShowcaseHeroById(id) {
  return HERO_MAP.get(id) || SHOWCASE_HEROES[0];
}

export function getSkinToneById(id) {
  const mapped = LEGACY_SKIN_ALIAS[id] || id;
  return SKIN_MAP.get(mapped) || SKIN_TONES[0];
}

export function getHairTintById(id) {
  return HAIR_TINT_MAP.get(id) || HAIR_TINT_SWATCHES[0];
}

export function getOutfitTintById(id) {
  return OUTFIT_TINT_MAP.get(id) || OUTFIT_TINT_SWATCHES[0];
}

export function getEyeTintById(id) {
  return EYE_TINT_MAP.get(id) || EYE_TINT_SWATCHES[0];
}

// Backward-compatible stub if any module inspects getOutfitById
export function getOutfitById() {
  return { id: 'none', zh: '原装服饰', fabricClass: 'cotton', bottomsFabricClass: 'wool', shoesFabricClass: 'leather' };
}

export function createHeroDefaultDNA(modelId = 'pink_street') {
  const hero = HERO_MAP.get(modelId) || SHOWCASE_HEROES[0];
  return {
    version: 3,
    modelId: hero.id,
    expression: 'neutral',
    name: hero.zh,
    base: {
      skinToneId: hero.defaultSkinToneId || 'original',
      heightScale: 1.0,
      frameBuild: 0.0,
    },
    hair: {
      tintId: 'original',
      baseColor: '#FFFFFF',
    },
    eyes: {
      tintId: 'original',
      leftPrimaryColor: '#FFFFFF',
      rightPrimaryColor: '#FFFFFF',
    },
    fashion: {
      outfitId: 'none',
      tintId: 'original',
      primaryColor: '#FFFFFF',
      accentColor: '#0066CC',
      bottomsColor: '#24242A',
      shoesColor: '#24242A',
      headwearId: 'none',
      headwearColor: '#252936',
      showHatPreview: true,
      eyewearId: 'none',
      eyewearColor: '#D4B474',
      earringsId: 'none',
      earringsColor: '#E8C56E',
      neckwearId: 'none',
      neckwearColor: '#C83B4A',
      bagId: 'none',
      bagColor: '#C89A5B',
      hairAccId: 'none',
      hairAccColor: '#D94A6B',
      shoulderPalId: 'none',
    },
  };
}

export const DEFAULT_DNA = createHeroDefaultDNA('pink_street');

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function normalizeDNA(input) {
  const base = createHeroDefaultDNA('pink_street');
  if (!input || typeof input !== 'object') return base;

  // Reject legacy v1/v2 dummy DNA cleanly so users immediately see the untinted pink_street hero
  if (input.version !== 3 || !input.modelId || !HERO_MAP.has(input.modelId)) {
    return base;
  }

  const hero = HERO_MAP.get(input.modelId);
  const out = createHeroDefaultDNA(hero.id);
  if (typeof input.name === 'string' && input.name.trim()) out.name = input.name.trim();
  if (typeof input.expression === 'string' && EXPRESSIONS.some((e) => e.id === input.expression)) {
    out.expression = input.expression;
  }

  if (input.base && typeof input.base === 'object') {
    const rawSkin = input.base.skinToneId;
    const resolvedSkin = LEGACY_SKIN_ALIAS[rawSkin] || rawSkin;
    if (SKIN_MAP.has(resolvedSkin)) out.base.skinToneId = resolvedSkin;
    if (Number.isFinite(Number(input.base.heightScale))) {
      out.base.heightScale = clamp(Number(input.base.heightScale), 0.92, 1.08);
    }
    if (Number.isFinite(Number(input.base.frameBuild))) {
      out.base.frameBuild = clamp(Number(input.base.frameBuild), -0.25, 0.25);
    }
  }

  if (input.hair && typeof input.hair === 'object') {
    const tint = HAIR_TINT_MAP.get(input.hair.tintId);
    if (tint) {
      out.hair.tintId = tint.id;
      out.hair.baseColor = tint.hex;
    } else if (typeof input.hair.baseColor === 'string' && /^#[0-9a-f]{6}$/i.test(input.hair.baseColor)) {
      const matched = HAIR_TINT_SWATCHES.find((c) => c.hex.toLowerCase() === input.hair.baseColor.toLowerCase());
      out.hair.tintId = matched ? matched.id : (input.hair.baseColor.toUpperCase() === '#FFFFFF' ? 'original' : 'custom');
      out.hair.baseColor = input.hair.baseColor;
    }
  }

  if (input.eyes && typeof input.eyes === 'object') {
    const tint = EYE_TINT_MAP.get(input.eyes.tintId);
    if (tint) {
      out.eyes.tintId = tint.id;
      out.eyes.leftPrimaryColor = tint.hex;
      out.eyes.rightPrimaryColor = tint.hex;
    } else if (typeof input.eyes.leftPrimaryColor === 'string' && /^#[0-9a-f]{6}$/i.test(input.eyes.leftPrimaryColor)) {
      const matched = EYE_TINT_SWATCHES.find((c) => c.hex.toLowerCase() === input.eyes.leftPrimaryColor.toLowerCase());
      out.eyes.tintId = matched ? matched.id : (input.eyes.leftPrimaryColor.toUpperCase() === '#FFFFFF' ? 'original' : 'custom');
      out.eyes.leftPrimaryColor = input.eyes.leftPrimaryColor;
      out.eyes.rightPrimaryColor = input.eyes.leftPrimaryColor;
    }
  }

  if (input.fashion && typeof input.fashion === 'object') {
    const f = input.fashion;
    const oTint = OUTFIT_TINT_MAP.get(f.tintId);
    if (oTint) {
      out.fashion.tintId = oTint.id;
      out.fashion.primaryColor = oTint.hex;
    } else if (typeof f.primaryColor === 'string' && /^#[0-9a-f]{6}$/i.test(f.primaryColor)) {
      const matched = OUTFIT_TINT_SWATCHES.find((c) => c.hex.toLowerCase() === f.primaryColor.toLowerCase());
      out.fashion.tintId = matched ? matched.id : (f.primaryColor.toUpperCase() === '#FFFFFF' ? 'original' : 'custom');
      out.fashion.primaryColor = f.primaryColor;
    }

    // Always keep old dummy collar accents disabled on authentic 3D showcase models
    out.fashion.outfitId = 'none';

    const validStr = (val, list, fallback = 'none') =>
      list.some((x) => x.id === val) ? val : fallback;
    const validHex = (val, fallback) =>
      typeof val === 'string' && /^#[0-9a-f]{6}$/i.test(val) ? val : fallback;

    const rawEyewear = EYEWEAR_ALIAS[f.eyewearId] || f.eyewearId;

    out.fashion.headwearId = validStr(f.headwearId, HEADWEAR_STYLES);
    out.fashion.headwearColor = validHex(f.headwearColor, out.fashion.headwearColor);
    out.fashion.showHatPreview = f.showHatPreview !== false;
    out.fashion.eyewearId = validStr(rawEyewear, EYEWEAR_STYLES);
    out.fashion.eyewearColor = validHex(f.eyewearColor, out.fashion.eyewearColor);
    out.fashion.earringsId = validStr(f.earringsId, EARRING_STYLES);
    out.fashion.earringsColor = validHex(f.earringsColor, out.fashion.earringsColor);
    out.fashion.neckwearId = validStr(f.neckwearId, NECKWEAR_STYLES);
    out.fashion.neckwearColor = validHex(f.neckwearColor, out.fashion.neckwearColor);
    out.fashion.bagId = validStr(f.bagId, BAG_STYLES);
    out.fashion.bagColor = validHex(f.bagColor, out.fashion.bagColor);
    out.fashion.hairAccId = validStr(f.hairAccId, HAIR_ACC_STYLES);
    out.fashion.hairAccColor = validHex(f.hairAccColor, out.fashion.hairAccColor);
    out.fashion.shoulderPalId = validStr(f.shoulderPalId, SHOULDER_PAL_STYLES);
  }

  return out;
}

// Curated harmonious outfit archetypes for tasteful one-click unique player styling (never chaotic clashes!)
const CURATED_LOOK_ARCHETYPES = [
  {
    tag: '大丰麋鹿漫游客',
    heroes: ['pink_street', 'victoria_idol', 'shino_campus'],
    skins: ['original', 'porcelain', 'rosy', 'ivory'],
    hairTints: ['original', 'champagne_gold', 'chestnut_warm'],
    outfitTints: ['original', 'oat_camel', 'forest_pine'],
    eyeTints: ['original', 'amber_gold', 'emerald_prism'],
    hairAccId: 'milu_antlers',
    hairAccColor: '#178E88',
    neckwearId: 'vintage_camera',
    bagId: 'crossbody_bag',
    bagColor: '#C89A5B',
    shoulderPalId: 'mini_milu',
    eyewearId: 'none',
    headwearId: 'none',
  },
  {
    tag: '橘猫甜酷少女',
    heroes: ['pink_street', 'victoria_idol'],
    skins: ['original', 'porcelain', 'rosy'],
    hairTints: ['original', 'sakura_mist', 'moon_silver', 'sunset_coral'],
    outfitTints: ['original', 'sakura_cream', 'pearl_white'],
    eyeTints: ['original', 'amber_gold', 'rose_quartz'],
    hairAccId: 'cat_ears',
    hairAccColor: '#252936',
    bagId: 'bear_backpack',
    bagColor: '#C89A5B',
    shoulderPalId: 'mini_cat',
    neckwearId: 'star_necklace',
    eyewearId: 'none',
    headwearId: 'none',
  },
  {
    tag: '大丰学院摄影师',
    heroes: ['fumiriya_boy', 'shino_campus'],
    skins: ['original', 'ivory', 'apricot'],
    hairTints: ['original', 'chestnut_warm', 'midnight_blue'],
    outfitTints: ['original', 'campus_navy', 'oat_camel'],
    eyeTints: ['original', 'sapphire_blue', 'amber_gold'],
    headwearId: 'headphones',
    headwearColor: '#252936',
    eyewearId: 'round_wire',
    eyewearColor: '#D4B474',
    neckwearId: 'school_lanyard',
    neckwearColor: '#178E88',
    bagId: 'campus_backpack',
    bagColor: '#2B4C82',
    shoulderPalId: 'none',
    hairAccId: 'none',
  },
  {
    tag: '晴空星光漫游者',
    heroes: ['victoria_idol', 'pink_street', 'shino_campus'],
    skins: ['original', 'porcelain', 'ivory'],
    hairTints: ['original', 'moon_silver', 'lavender_dusk', 'prism_mint'],
    outfitTints: ['original', 'sky_mist', 'pearl_white', 'iris_violet'],
    eyeTints: ['original', 'harbor_aqua', 'amethyst_gem'],
    hairAccId: 'ribbon_bow',
    hairAccColor: '#2B4C82',
    bagId: 'angel_wings',
    bagColor: '#ECEFF5',
    neckwearId: 'star_necklace',
    shoulderPalId: 'floating_star',
    eyewearId: 'none',
    headwearId: 'none',
  },
  {
    tag: '海滨渔夫帽潮人',
    heroes: ['fumiriya_boy', 'pink_street', 'shino_campus'],
    skins: ['original', 'ivory', 'apricot', 'sunlit'],
    hairTints: ['original', 'chestnut_warm', 'obsidian_ink'],
    outfitTints: ['original', 'sky_mist', 'oat_camel', 'graphite_ink'],
    eyeTints: ['original', 'harbor_aqua', 'silver_frost'],
    headwearId: 'bucket_hat',
    headwearColor: '#ECEFF5',
    eyewearId: 'shades',
    eyewearColor: '#252936',
    neckwearId: 'vintage_camera',
    bagId: 'crossbody_bag',
    bagColor: '#252936',
    shoulderPalId: 'none',
    hairAccId: 'none',
  },
  {
    tag: '冬日贝雷文艺派',
    heroes: ['shino_campus', 'pink_street', 'victoria_idol'],
    skins: ['original', 'porcelain', 'rosy', 'ivory'],
    hairTints: ['original', 'chestnut_warm', 'sakura_mist'],
    outfitTints: ['original', 'crimson_rose', 'oat_camel', 'campus_navy'],
    eyeTints: ['original', 'amber_gold', 'crimson_ruby'],
    headwearId: 'beret',
    headwearColor: '#C83B4A',
    eyewearId: 'half_rim',
    eyewearColor: '#252936',
    neckwearId: 'knit_scarf',
    neckwearColor: '#C83B4A',
    bagId: 'crossbody_bag',
    bagColor: '#2B4C82',
    shoulderPalId: 'none',
    hairAccId: 'none',
  },
  {
    tag: '暖阳学园优等生',
    heroes: ['fumiriya_boy', 'shino_campus', 'victoria_idol'],
    skins: ['original', 'ivory', 'apricot', 'sunlit'],
    hairTints: ['original', 'chestnut_warm', 'champagne_gold'],
    outfitTints: ['original', 'campus_navy', 'forest_pine'],
    eyeTints: ['original', 'sapphire_blue', 'emerald_prism'],
    eyewearId: 'half_rim',
    eyewearColor: '#D4B474',
    neckwearId: 'school_lanyard',
    neckwearColor: '#2B4C82',
    bagId: 'campus_backpack',
    bagColor: '#252936',
    shoulderPalId: 'mini_cat',
    headwearId: 'none',
    hairAccId: 'none',
  },
  {
    tag: '森屿鹿影收藏家',
    heroes: ['fumiriya_boy', 'pink_street', 'victoria_idol', 'shino_campus'],
    skins: ['original', 'ivory', 'apricot', 'sunlit'],
    hairTints: ['original', 'prism_mint', 'chestnut_warm', 'champagne_gold'],
    outfitTints: ['original', 'forest_pine', 'oat_camel'],
    eyeTints: ['original', 'emerald_prism', 'amber_gold'],
    hairAccId: 'milu_antlers',
    hairAccColor: '#C89A5B',
    neckwearId: 'knit_scarf',
    neckwearColor: '#178E88',
    bagId: 'bear_backpack',
    bagColor: '#C89A5B',
    shoulderPalId: 'mini_milu',
    headwearId: 'none',
    eyewearId: 'none',
  },
];

const _pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateUniqueLook(preferDifferentFromModelId = null) {
  let pool = CURATED_LOOK_ARCHETYPES;
  if (preferDifferentFromModelId) {
    const filtered = pool.filter((a) => a.heroes.some((h) => h !== preferDifferentFromModelId));
    if (filtered.length) pool = filtered;
  }
  const arch = _pick(pool);
  const heroCandidates = preferDifferentFromModelId && arch.heroes.length > 1
    ? arch.heroes.filter((h) => h !== preferDifferentFromModelId)
    : arch.heroes;
  const modelId = _pick(heroCandidates.length ? heroCandidates : arch.heroes);

  const next = createHeroDefaultDNA(modelId);
  next.base.skinToneId = _pick(arch.skins);
  next.base.heightScale = Math.round((0.97 + Math.random() * 0.06) * 100) / 100;
  next.base.frameBuild = Math.round((-0.06 + Math.random() * 0.12) * 50) / 50;

  const hTint = getHairTintById(_pick(arch.hairTints));
  next.hair.tintId = hTint.id;
  next.hair.baseColor = hTint.hex;

  const oTint = getOutfitTintById(_pick(arch.outfitTints));
  next.fashion.tintId = oTint.id;
  next.fashion.primaryColor = oTint.hex;

  const eTint = getEyeTintById(_pick(arch.eyeTints));
  next.eyes.tintId = eTint.id;
  next.eyes.leftPrimaryColor = eTint.hex;
  next.eyes.rightPrimaryColor = eTint.hex;

  // Apply 1–3 curated non-clashing 3D wearables from the archetype
  next.fashion.headwearId = arch.headwearId || 'none';
  if (arch.headwearColor) next.fashion.headwearColor = arch.headwearColor;
  next.fashion.hairAccId = arch.hairAccId || 'none';
  if (arch.hairAccColor) next.fashion.hairAccColor = arch.hairAccColor;
  next.fashion.eyewearId = arch.eyewearId || 'none';
  if (arch.eyewearColor) next.fashion.eyewearColor = arch.eyewearColor;
  next.fashion.neckwearId = arch.neckwearId || 'none';
  if (arch.neckwearColor) next.fashion.neckwearColor = arch.neckwearColor;
  next.fashion.bagId = arch.bagId || 'none';
  if (arch.bagColor) next.fashion.bagColor = arch.bagColor;
  next.fashion.shoulderPalId = arch.shoulderPalId || 'none';

  // Optionally add subtle matching earrings on female showcase heroes
  const hero = getShowcaseHeroById(modelId);
  if (hero.gender !== 'male' && Math.random() < 0.45) {
    next.fashion.earringsId = _pick(['prism_stud', 'gold_hoop', 'star_dangle']);
  }

  next.expression = 'neutral';
  return {
    dna: normalizeDNA(next),
    tag: arch.tag,
    hero,
  };
}
