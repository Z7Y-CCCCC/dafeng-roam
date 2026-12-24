// Flagship desktop smartphone OS for 大丰漫游.
// Self-contained upright titanium hardware shell, living atmospheric wallpaper,
// Dynamic Island micro-status, dual live widgets, bespoke multi-layered SVG icons,
// interactive dock, and 7 native sub-apps + quick launchers.

let root = null;
let homeEl = null;
let contentEl = null;
let clockEl = null;
let islandEl = null;
let toast = () => {};
let dirty = () => {};
let hooks = {};
let listenersBound = false;

let activeApp = null;
let homePage = 0;
let suppressAppClick = false;
let draggingSlider = false;
let selectedWeatherKey = null;
let expandedBusLine = null;
let lastPlayedMusicId = '';
let galleryObjectUrls = [];

// Cached environment state to prevent 60fps DOM thrashing.
const env = {
  night: false,
  sunset: false,
  weather: 'clear',
  season: 1,
  clockMinutes: 560,
  solar: null,
};
let lastVisualKey = '';
let lastRenderedClockMin = -1;
let lastIslandKey = '';
let lastTilesKey = '';

const SEASON_META = [
  { id: 0, short: '春', title: '春 · 花开鸟鸣', sub: '新绿初绽 · 樱瓣微风与鸟语', accent: '#0066cc', tempBase: 17 },
  { id: 1, short: '夏', title: '夏 · 浓荫蝉声', sub: '盛夏晴空 · 浓荫清风与蝉鸣', accent: '#0066cc', tempBase: 28 },
  { id: 2, short: '秋', title: '秋 · 银杏金风', sub: '金叶满街 · 爽朗秋风与虫吟', accent: '#0066cc', tempBase: 19 },
  { id: 3, short: '冬', title: '冬 · 晴霜静雪', sub: '冬日疏枝 · 晴霜微雾与静雪', accent: '#0066cc', tempBase: 4 },
];

const WEATHER_CARDS = [
  { id: 'auto', name: '跟随季节', sub: '按当前季节自动匹配天色', tag: '自动' },
  { id: 'clear', name: '晴朗微风', sub: '通透蓝天 · 光影层次分明', tag: '晴' },
  { id: 'overcast', name: '多云阴天', sub: '柔和漫射光 · 舒缓静谧', tag: '阴' },
  { id: 'rain', name: '细雨绵绵', sub: '斜风细雨 · 湿润青石与雨声', tag: '小雨' },
  { id: 'mist', name: '水乡薄雾', sub: '轻纱笼城 · 远景朦胧诗意', tag: '薄雾' },
  { id: 'snow', name: '冬日小雪', sub: '细雪轻飘 · 静谧清冷氛围', tag: '小雪' },
];

const WEATHER_SHORT = {
  clear: '晴朗微风',
  overcast: '多云阴天',
  rain: '细雨绵绵',
  mist: '水乡薄雾',
  snow: '冬日小雪',
};

const TRACK_SUB = {
  wander: '随街区与天色自由变奏',
  campus: '明亮轻快 · 校园记忆旋律',
  park: '舒缓自然 · 绿意与水岸和弦',
  night: '低沉温暖 · 霓虹夜行氛围',
  mute: '关闭背景旋律，保留环境声',
};

const HOME_PAGES = [
  // Page 1: 核心漫游与海陆空 (12 apps, 3x4 grid)
  [
    { id: 'ride', label: '大丰出行' },
    { id: 'bus', label: '盐城公交' },
    { id: 'camera', label: '漫游相机' },
    { id: 'avatar', label: '角色工坊' },
    { id: 'watercraft', label: '水上乐园' },
    { id: 'glider', label: '高空滑翔' },
    { id: 'drone', label: '航拍穿越机' },
    { id: 'fishing', label: '河畔垂钓' },
    { id: 'npcs', label: '大丰见闻' },
    { id: 'romance', label: '心动日志' },
    { id: 'map', label: '大丰地图' },
    { id: 'music', label: '漫游音乐' },
  ],
  // Page 2: 疯狂玩法与都市生活 (12 apps, 3x4 grid)
  [
    { id: 'toys', label: '奇妙魔法盒' },
    { id: 'chaos', label: '超能力局' },
    { id: 'gigs', label: '狂欢中心' },
    { id: 'nightlife', label: '大丰夜未央' },
    { id: 'tycoon', label: '商业大亨' },
    { id: 'guandan', label: '盐城掼蛋' },
    { id: 'midnight', label: '午夜车社' },
    { id: 'arcade', label: '电玩游乐' },
    { id: 'fun', label: '大丰探索' },
    { id: 'races', label: '极速赛场' },
    { id: 'life', label: '大丰烟火' },
    { id: 'pets', label: '萌宠伴行' },
  ],
  // Page 3: 分享手账与系统工具 (11 apps, 3x4 grid)
  [
    { id: 'passport', label: '城市护照' },
    { id: 'capsule', label: '时光胶囊' },
    { id: 'chalkboard', label: '青春黑板' },
    { id: 'recorder', label: '漫游录像' },
    { id: 'minigame', label: '像素小鸟' },
    { id: 'time', label: '光影时刻' },
    { id: 'season', label: '四季管家' },
    { id: 'weather', label: '天气台' },
    { id: 'quality', label: '画质护航' },
    { id: 'savecode', label: '存档口令' },
    { id: 'unstuck', label: '脱离卡点' },
  ],
];

const HOME_PAGE_LABELS = [
  '核心漫游与海陆空',
  '疯狂玩法与都市生活',
  '分享手账与系统工具',
];

const HOME_APPS = HOME_PAGES.flat();

const DOCK_APPS = ['ride', 'camera', 'avatar', 'map'];

const SOLAR_DECL_DEG = [6, 21, -4, -18];
const LAT_RAD = 33.2 * Math.PI / 180;
const SIN_LAT = Math.sin(LAT_RAD);
const COS_LAT = Math.cos(LAT_RAD);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

const normMin = m => {
  const n = Number(m);
  return Number.isFinite(n) ? ((Math.round(n) % 1440) + 1440) % 1440 : 560;
};

const fmtClock = m => {
  const v = normMin(m);
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

const fmtDist = d => {
  if (!Number.isFinite(d)) return '';
  return d >= 1000 ? `${(d / 1000).toFixed(1)}km` : `${Math.round(d)}m`;
};

function getSeasonIndex() {
  const s = hooks.getSeason?.();
  if (Number.isInteger(s) && s >= 0 && s <= 3) return s;
  return Number.isInteger(env.season) && env.season >= 0 && env.season <= 3 ? env.season : 1;
}

function getClockMinutes() {
  const raw = hooks.getClock?.();
  if (typeof raw === 'number' && Number.isFinite(raw)) return normMin(raw);
  if (raw && typeof raw === 'object' && Number.isFinite(raw.minutes)) return normMin(raw.minutes);
  return normMin(env.clockMinutes);
}

function approxSolar(minutes, season) {
  const deg = SOLAR_DECL_DEG[season] ?? SOLAR_DECL_DEG[1];
  const r = deg * Math.PI / 180;
  const sn = Math.sin(r);
  const cs = Math.cos(r);
  const span = Math.acos(-SIN_LAT * sn / (COS_LAT * cs)) * 720 / Math.PI;
  const rise = 720 - span;
  const set = 720 + span;
  const m = normMin(minutes);
  const edge = Math.min(m - rise, set - m);
  return {
    minutes: m,
    rise,
    set,
    edge,
    night: edge < -35 ? 1 : 0,
    gold: edge >= -35 && edge < 90 ? 1 : 0,
    phase: edge < -52 ? 2 : edge < 99 ? 1 : 0,
  };
}

function getSolarInfo(overrideMin = null) {
  const season = getSeasonIndex();
  const base = hooks.getSolar?.() || env.solar;
  if (overrideMin === null && base && Number.isFinite(base.rise) && Number.isFinite(base.set)) {
    return { ...base, minutes: Number.isFinite(base.minutes) ? normMin(base.minutes) : getClockMinutes() };
  }
  const m = overrideMin !== null ? normMin(overrideMin) : getClockMinutes();
  if (base && Number.isFinite(base.rise) && Number.isFinite(base.set)) {
    const edge = Math.min(m - base.rise, base.set - m);
    return {
      ...base,
      minutes: m,
      edge,
      night: edge < -35 ? 1 : 0,
      gold: edge >= -35 && edge < 90 ? 1 : 0,
      phase: edge < -52 ? 2 : edge < 99 ? 1 : 0,
    };
  }
  return approxSolar(m, season);
}

function getWeatherState() {
  const w = hooks.weather?.();
  if (w && w.id) return w;
  return { id: env.weather || 'clear', name: WEATHER_SHORT[env.weather] || '晴' };
}

function getPlaceName() {
  const p = hooks.getPlace?.();
  if (typeof p === 'string' && p.trim()) return p.trim();
  const el = document.getElementById('location');
  const txt = el?.textContent?.trim();
  return txt || '大丰城区';
}

function getNpcProgress() {
  try {
    const st = typeof hooks.npcState === 'function' ? hooks.npcState() : null;
    if (!st || typeof st !== 'object') return null;
    const total = Number(st.total);
    const metCount = Number(st.metCount);
    if (!Number.isFinite(total) || total <= 0) return null;
    return {
      metCount: Number.isFinite(metCount) ? Math.max(0, Math.min(total, Math.round(metCount))) : 0,
      total: Math.round(total),
      badges: st.badges,
    };
  } catch {
    return null;
  }
}

function getFunProgress() {
  try {
    const st = typeof hooks.funState === 'function' ? hooks.funState() : null;
    if (!st || typeof st !== 'object') return null;
    const rawTotal = Number(st.total);
    const total = Number.isFinite(rawTotal) && rawTotal > 0 ? Math.round(rawTotal) : 30;
    const rawFound = Number(st.foundCount);
    if (!Number.isFinite(rawFound)) return null;
    return {
      foundCount: Math.max(0, Math.min(total, Math.round(rawFound))),
      total,
    };
  } catch {
    return null;
  }
}

function getRecordingActive() {
  try {
    return typeof hooks.isRecording === 'function' ? !!hooks.isRecording() : false;
  } catch {
    return false;
  }
}

function getSoundOn() {
  if (typeof hooks.getSound === 'function') return !!hooks.getSound();
  const btn = document.getElementById('soundSetting');
  return btn?.getAttribute('aria-pressed') === 'true';
}

function doToggleSound() {
  if (typeof hooks.toggleSound === 'function') {
    const res = hooks.toggleSound();
    return typeof res === 'boolean' ? res : getSoundOn();
  }
  const btn = document.getElementById('soundSetting');
  if (btn) {
    btn.click();
    return getSoundOn();
  }
  return false;
}

function getVolumeNorm() {
  if (typeof hooks.getVolume === 'function') {
    const v = Number(hooks.getVolume());
    if (Number.isFinite(v)) return v > 1 ? Math.max(0, Math.min(1, v / 100)) : Math.max(0, Math.min(1, v));
  }
  const dial = document.getElementById('volume');
  const v = Number(dial?.value);
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v / 100)) : 0.72;
}

function doSetVolume(norm) {
  const clamped = Math.max(0, Math.min(1, Number(norm) || 0));
  if (typeof hooks.setVolume === 'function') {
    hooks.setVolume(clamped);
    return;
  }
  const dial = document.getElementById('volume');
  if (dial) {
    dial.value = String(Math.max(1, Math.round(clamped * 100)));
    dial.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function getMusicInfo() {
  const m = hooks.music?.();
  if (m && (Array.isArray(m.tracks) || m.choices)) {
    const choices = m.choices || Object.fromEntries((m.tracks || []).map(t => [t.id, t.name]));
    return {
      id: m.id || 'wander',
      name: m.name || choices[m.id] || '自由漫步',
      artist: m.artist || '',
      style: m.style || '',
      era: m.era || '',
      bpm: Number.isFinite(Number(m.bpm)) ? Number(m.bpm) : 0,
      isLocal: !!m.isLocal,
      volume: Number.isFinite(Number(m.volume)) ? Number(m.volume) : undefined,
      autoCycle: typeof m.autoCycle === 'boolean' ? m.autoCycle : true,
      tracks: Array.isArray(m.tracks) ? m.tracks : null,
      choices,
    };
  }
  return {
    id: 'wander',
    name: '自由漫步',
    artist: '',
    style: '',
    era: '',
    bpm: 0,
    isLocal: false,
    volume: 0.78,
    autoCycle: true,
    tracks: null,
    choices: { wander: '自由漫步', campus: '校园时光', park: '公园风景', night: '夜行', mute: '静音' },
  };
}

function getMusicVolumeNorm(music = null) {
  if (typeof hooks.getMusicVolume === 'function') {
    const v = Number(hooks.getMusicVolume());
    if (Number.isFinite(v)) return v > 1 ? Math.max(0, Math.min(1, v / 100)) : Math.max(0, Math.min(1, v));
  }
  const m = music || getMusicInfo();
  if (Number.isFinite(m.volume)) {
    return m.volume > 1 ? Math.max(0, Math.min(1, m.volume / 100)) : Math.max(0, Math.min(1, m.volume));
  }
  return 0.78;
}

function doSetMusicVolume(norm) {
  const clamped = Math.max(0, Math.min(1, Number(norm) || 0));
  if (typeof hooks.setMusicVolume === 'function') {
    hooks.setMusicVolume(clamped);
  }
}

function getMusicTracks(music) {
  if (Array.isArray(music?.tracks) && music.tracks.length) {
    const locals = [];
    const builtIns = [];
    const mutes = [];
    for (const t of music.tracks) {
      if (!t || !t.id) continue;
      if (t.isLocal) locals.push(t);
      else if (t.id === 'mute') mutes.push(t);
      else builtIns.push(t);
    }
    return [...locals, ...builtIns, ...mutes];
  }
  return Object.entries(music?.choices || {}).map(([id, name]) => ({
    id,
    name,
    artist: '',
    style: TRACK_SUB[id] || '本地生成主题',
    era: '',
    bpm: 0,
    isLocal: false,
  }));
}

function timeMoodLabel(min, solar) {
  const m = normMin(min);
  const rise = solar?.rise ?? 360;
  const set = solar?.set ?? 1080;
  if (m < rise - 45) return '深夜星河';
  if (m < rise + 25) return '日出晨光';
  if (m < 660) return '清朗上午';
  if (m < 810) return '晴朗正午';
  if (m < set - 65) return '晴朗午后';
  if (m < set + 30) return '橘海黄昏';
  if (m < set + 85) return '暮色华灯';
  return '星夜灯火';
}

function feelTemperature(season, weather, min) {
  const meta = SEASON_META[season] || SEASON_META[1];
  const wave = Math.sin(((normMin(min) - 540) / 1440) * Math.PI * 2); // peaks ~15:00
  const wxDelta = weather === 'rain' ? -3 : weather === 'snow' ? -5 : weather === 'overcast' ? -1.5 : weather === 'mist' ? -2 : 1;
  const temp = Math.round(meta.tempBase + wave * 4.5 + wxDelta);
  const feel = temp <= 3 ? '清寒' : temp <= 12 ? '微凉' : temp <= 24 ? '舒适' : temp <= 30 ? '暖热' : '炎夏';
  return { temp, feel };
}

// ============================================================================
// Crisp SF-Symbol-Style Inline SVG Library (Light-First Apple HIG)
// ============================================================================

const UI_SVG = {
  signal: `<svg viewBox="0 0 16 12" width="14" height="10" aria-hidden="true"><rect x="1" y="8" width="2.4" height="3.2" rx="1" fill="currentColor" opacity=".45"/><rect x="4.8" y="5.8" width="2.4" height="5.4" rx="1" fill="currentColor" opacity=".72"/><rect x="8.6" y="3.4" width="2.4" height="7.8" rx="1" fill="currentColor"/><rect x="12.4" y="1" width="2.4" height="10.2" rx="1" fill="currentColor"/></svg>`,
  battery: `<svg viewBox="0 0 24 12" width="20" height="10" aria-hidden="true"><rect x="1" y="1.4" width="19" height="9.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.35" opacity=".55"/><rect x="3" y="3.3" width="13.5" height="5.4" rx="1.2" fill="#34c759"/><path d="M21.4 4.2v3.6a1.1 1.1 0 0 0 0-3.6z" fill="currentColor" opacity=".5"/></svg>`,
  close: `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/></svg>`,
  back: `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 4.5L7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  home: `<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M3.5 9.2L10 3.8l6.5 5.4v6.3a1.3 1.3 0 0 1-1.3 1.3H4.8a1.3 1.3 0 0 1-1.3-1.3V9.2z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 16.8v-4.3h4v4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  soundOn: `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M3.5 7.6h3.2L11 4v12l-4.3-3.6H3.5a1 1 0 0 1-1-1V8.6a1 1 0 0 1 1-1z" fill="currentColor"/><path d="M14 7.2a4 4 0 0 1 0 5.6M16.2 5a7 7 0 0 1 0 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  soundOff: `<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><path d="M3.5 7.6h3.2L11 4v12l-4.3-3.6H3.5a1 1 0 0 1-1-1V8.6a1 1 0 0 1 1-1z" fill="currentColor" opacity=".65"/><path d="M13.6 7.6l4 4.8M17.6 7.6l-4 4.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  prev: `<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><rect x="4.3" y="5.2" width="2.2" height="9.6" rx="1" fill="currentColor"/><path d="M15.5 5.2l-7 4.8 7 4.8V5.2z" fill="currentColor"/></svg>`,
  next: `<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M4.5 5.2l7 4.8-7 4.8V5.2z" fill="currentColor"/><rect x="13.5" y="5.2" width="2.2" height="9.6" rx="1" fill="currentColor"/></svg>`,
  play: `<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M6 4.6l9.5 5.4L6 15.4V4.6z" fill="currentColor"/></svg>`,
  repeat: `<svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M4.2 8.2a4.6 4.6 0 0 1 4.6-3.8h5.5m0 0-2.2-2.2m2.2 2.2-2.2 2.2M15.8 11.8a4.6 4.6 0 0 1-4.6 3.8H5.7m0 0 2.2 2.2m-2.2-2.2 2.2-2.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  upload: `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M10 12.6V4.2M6.8 7.3 10 4l3.2 3.3M4 13.4v1.4a1.4 1.4 0 0 0 1.4 1.4h9.2a1.4 1.4 0 0 0 1.4-1.4v-1.4" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3.5 8.2l3 3 6-6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronDown: `<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M10 3.6L5.6 8 10 12.4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronRight: `<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M6 3.6L10.4 8 6 12.4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  shutter: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>`,
  selfie: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="8.6" r="3.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.4 18.6c.8-3 3-4.6 5.6-4.6s4.8 1.6 5.6 4.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".65"/></svg>`,
  scenic: `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.55"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" opacity=".8"/><path d="M4.8 17l4.4-4.6 3.1 2.9 2.7-3.3 4.2 5H4.8z" fill="currentColor" opacity=".82"/></svg>`,
  download: `<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true"><path d="M10 3.5v8.8M6.5 9.2L10 12.8l3.5-3.6M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

function appIconSvg(id) {
  switch (id) {
    case 'ride':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="13" fill="none" stroke="#ffffff" stroke-width="2.8"/>
        <path d="M12.5 22.8h23M24 24v12" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="24" cy="23.5" r="3.8" fill="#ffffff"/>
        <circle cx="24" cy="23.5" r="1.6" fill="#0071e3"/>
      </svg>`;
    case 'bus':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="11.5" y="10.5" width="25" height="24.5" rx="6" fill="#ffffff"/>
        <rect x="14.5" y="15" width="19" height="10" rx="2.5" fill="#e67e00" opacity=".24"/>
        <rect x="18.5" y="12.2" width="11" height="1.8" rx=".9" fill="#e67e00" opacity=".55"/>
        <circle cx="17" cy="30" r="2" fill="#e67e00"/>
        <circle cx="31" cy="30" r="2" fill="#e67e00"/>
        <rect x="15" y="34.8" width="3.8" height="3" rx="1.2" fill="#ffffff" opacity=".85"/>
        <rect x="29.2" y="34.8" width="3.8" height="3" rx="1.2" fill="#ffffff" opacity=".85"/>
      </svg>`;
    case 'camera':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M16 14.5l2.2-3a2.2 2.2 0 0 1 1.8-.9h8a2.2 2.2 0 0 1 1.8.9l2.2 3h4A3.8 3.8 0 0 1 39.8 18.3v15.2A3.8 3.8 0 0 1 36 37.3H12A3.8 3.8 0 0 1 8.2 33.5V18.3A3.8 3.8 0 0 1 12 14.5h4z" fill="#ffffff"/>
        <circle cx="24" cy="25.8" r="7.5" fill="#48484a"/>
        <circle cx="24" cy="25.8" r="4.6" fill="#8e8e93"/>
        <circle cx="24" cy="25.8" r="2.2" fill="#1d1d1f"/>
        <circle cx="33.5" cy="19" r="1.5" fill="#ff9f0a"/>
      </svg>`;
    case 'avatar':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="18" r="6.4" fill="#ffffff"/>
        <path d="M12.5 36.2c1.4-6 5.8-9.2 11.5-9.2s10.1 3.2 11.5 9.2a1.9 1.9 0 0 1-1.9 2.3H14.4a1.9 1.9 0 0 1-1.9-2.3z" fill="#ffffff"/>
        <path d="M35.5 11.2l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill="#ffffff" opacity=".88"/>
      </svg>`;
    case 'music':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M19.5 33.2V16.8l16-3.4v16.4" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M19.5 21.8l16-3.4" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".82"/>
        <ellipse cx="16.5" cy="33.6" rx="4.4" ry="3.4" fill="#ffffff"/>
        <ellipse cx="32.5" cy="30.2" rx="4.4" ry="3.4" fill="#ffffff"/>
      </svg>`;
    case 'time':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="13.5" fill="none" stroke="#ffffff" stroke-width="2.6"/>
        <path d="M24 15.2v9.2l6.2 4" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="2" fill="#ffffff"/>
      </svg>`;
    case 'season':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M13 35C13 21.2 21.8 12.5 35.5 12c-.5 13.8-8.8 23-22.5 23z" fill="#ffffff"/>
        <path d="M13.5 34.5c6.2-6.2 12.8-12.4 20.5-20" fill="none" stroke="#248a3d" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M20.5 27.5l.4-5.4M26 22l-5.2.4" fill="none" stroke="#248a3d" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;
    case 'weather':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="29.5" cy="18.2" r="6.5" fill="#ffd60a"/>
        <path d="M16 34.5h17.4a6 6 0 0 0 .8-11.9 8.2 8.2 0 0 0-15.8-1.9A6.4 6.4 0 0 0 16 34.5z" fill="#ffffff"/>
      </svg>`;
    case 'map':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M10 15.2l9-3.4 10 3.4 9-3.4v21.4l-9 3.4-10-3.4-9 3.4V15.2z" fill="#ffffff" fill-opacity=".95"/>
        <path d="M19 11.8v21.4M29 15.2v21.4" stroke="#248a3d" stroke-width="1.4" opacity=".32"/>
        <path d="M29.2 13.8c-2.9 0-5.2 2.2-5.2 5 0 3.9 5.2 8.8 5.2 8.8s5.2-4.9 5.2-8.8c0-2.8-2.3-5-5.2-5z" fill="#0066cc"/>
        <circle cx="29.2" cy="18.6" r="1.9" fill="#ffffff"/>
      </svg>`;
    case 'fishing':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M9.5 34.5c4-2 8-2 12 0s8 2 12 0 5-1.2 6.5 0" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".75"/>
        <path d="M12.5 25c3.4-5.2 10.6-6.6 16.5-3.2-2.2 4.6-8.2 7.8-14 6.4l-3.8 2.8 1.2-4.3-3-2.1z" fill="#ffffff"/>
        <circle cx="23.4" cy="23.2" r="1.4" fill="#1e8a9c"/>
        <path d="M34 10v11.5a4 4 0 0 1-8 0" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round"/>
      </svg>`;
    case 'minigame':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="13" y="15.5" width="22" height="17" rx="6" fill="#ffffff"/>
        <circle cx="20.5" cy="22.8" r="2.1" fill="#1d1d1f"/>
        <circle cx="28" cy="22.8" r="2.1" fill="#1d1d1f"/>
        <path d="M24.2 25.5l7.2 1.8-6 3.2-1.8-2.4z" fill="#ff9500"/>
        <path d="M18 19.6l4.8 1.4M30.5 19.6l-4.8 1.4" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    case 'npcs':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="31" cy="18.2" r="4.4" fill="#ffffff" opacity=".82"/>
        <path d="M24.2 35c1-4.5 4.2-7 8.2-7 3.2 0 5.8 1.6 7 5.2a1.4 1.4 0 0 1-1.3 1.8H24.2z" fill="#ffffff" opacity=".78"/>
        <circle cx="19.2" cy="18.6" r="5.4" fill="#ffffff"/>
        <path d="M9.8 36c1.2-5.4 4.8-8.2 9.4-8.2s8.2 2.8 9.4 8.2a1.7 1.7 0 0 1-1.7 2H11.5a1.7 1.7 0 0 1-1.7-2z" fill="#ffffff"/>
      </svg>`;
    case 'passport':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="13" y="10" width="22" height="28" rx="4" fill="#ffffff"/>
        <circle cx="24" cy="21" r="6" fill="none" stroke="#0066cc" stroke-width="1.8"/>
        <ellipse cx="24" cy="21" rx="2.9" ry="6" fill="none" stroke="#0066cc" stroke-width="1.35"/>
        <path d="M18.2 21h11.6" stroke="#0066cc" stroke-width="1.35" stroke-linecap="round"/>
        <rect x="19" y="31" width="10" height="2.2" rx="1.1" fill="#0066cc" opacity=".78"/>
      </svg>`;
    case 'capsule':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <g transform="rotate(-34 24 24)">
          <rect x="16" y="10" width="16" height="28" rx="8" fill="#ffffff"/>
          <path d="M16 24h16v6a8 8 0 0 1-16 0v-6z" fill="#8944ab" opacity=".42"/>
          <rect x="16" y="23" width="16" height="2" fill="#af52de" opacity=".55"/>
        </g>
        <circle cx="24" cy="24" r="3.2" fill="#af52de"/>
      </svg>`;
    case 'chalkboard':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="9.5" y="12" width="29" height="21.5" rx="3.5" fill="none" stroke="#ffffff" stroke-width="2.6"/>
        <path d="M15 18.8h10M15 23.2h7M15 27.6h12" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <path d="M8 35.5h32" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    case 'recorder':
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="9.5" y="15.2" width="21.5" height="17.6" rx="4.5" fill="#ffffff"/>
        <path d="M31 20.6l7-4a1.3 1.3 0 0 1 2 1.1v12.6a1.3 1.3 0 0 1-2 1.1l-7-4v-6.8z" fill="#ffffff" opacity=".88"/>
        <circle cx="20.2" cy="24" r="4.2" fill="#ff3b30"/>
      </svg>`;
    case 'fun':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5"/>
        <path d="M12 3.5v1.6M12 18.9v1.6M3.5 12h1.6M18.9 12h1.6"/>
        <polygon points="15.6 8.4 13.5 13.5 8.4 15.6 10.5 10.5 15.6 8.4"/>
        <circle cx="12" cy="12" r="1.1" fill="#ffffff" stroke="none"/>
      </svg>`;
    case 'races':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5.5 4v16.5"/>
        <rect x="5.5" y="4.8" width="14" height="8.4" rx="1"/>
        <rect x="5.5" y="4.8" width="3.5" height="4.2" fill="#ffffff" stroke="none"/>
        <rect x="12.5" y="4.8" width="3.5" height="4.2" fill="#ffffff" stroke="none"/>
        <rect x="9" y="9" width="3.5" height="4.2" fill="#ffffff" stroke="none"/>
        <rect x="16" y="9" width="3.5" height="4.2" fill="#ffffff" stroke="none"/>
      </svg>`;
    case 'life':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3v2M9.2 5h5.6M9.5 16.5h5M12 16.5v4"/>
        <rect x="6.8" y="5" width="10.4" height="11.5" rx="4.6"/>
        <ellipse cx="12" cy="10.75" rx="2.3" ry="5.75"/>
        <path d="M19.2 4.2v2.8M17.8 5.6h2.8M4.8 16.4v2.2M3.7 17.5h2.2"/>
      </svg>`;
    case 'pets':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <ellipse cx="6.2" cy="10.8" rx="1.65" ry="2.2" transform="rotate(-18 6.2 10.8)"/>
        <ellipse cx="9.8" cy="7.4" rx="1.7" ry="2.35" transform="rotate(-6 9.8 7.4)"/>
        <ellipse cx="14.2" cy="7.4" rx="1.7" ry="2.35" transform="rotate(6 14.2 7.4)"/>
        <ellipse cx="17.8" cy="10.8" rx="1.65" ry="2.2" transform="rotate(18 17.8 10.8)"/>
        <path d="M12 12.2c-2.6 0-5.1 2.1-5.1 4.4 0 1.4 1.1 2.4 2.5 2.4 1.1 0 1.8-.5 2.6-.5s1.5.5 2.6.5c1.4 0 2.5-1 2.5-2.4 0-2.3-2.5-4.4-5.1-4.4z"/>
      </svg>`;
    case 'quality':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.2 14.5a7.8 7.8 0 1 1 15.6 0"/>
        <path d="M12 14.5l4-4.2"/>
        <circle cx="12" cy="14.5" r="1.5" fill="#ffffff" stroke="none"/>
        <path d="M6.8 18.2h10.4"/>
      </svg>`;
    case 'savecode':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="8.8" cy="12" r="3.6"/>
        <path d="M12.4 12h7.6"/>
        <path d="M16.8 12v3"/>
        <path d="M19.5 12v2.2"/>
      </svg>`;
    case 'unstuck':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.5 12a7.5 7.5 0 1 1 2.1 5.2"/>
        <path d="M4.5 16.5v-4.5h4.5"/>
        <circle cx="12" cy="12" r="2.2" fill="#ffffff" stroke="none"/>
      </svg>`;
    case 'watercraft':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11.5 4.8v8.2"/>
        <path d="M11.5 5.2l5.8 5.8h-5.8"/>
        <path d="M4.2 13h15.6l-1.7 3.1a1.6 1.6 0 0 1-1.4.9H7.3a1.6 1.6 0 0 1-1.4-.9L4.2 13z"/>
        <path d="M3.5 19.6c1.4-.8 2.8-.8 4.2 0s2.8.8 4.3 0 2.8-.8 4.3 0 2.8.8 4.2 0"/>
      </svg>`;
    case 'glider':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3.5 10.8L12 5.2l8.5 5.6-8.5-1.6-8.5 1.6z"/>
        <path d="M12 5.2v7.8"/>
        <path d="M8.6 10.2L12 14.5l3.4-4.3"/>
        <circle cx="12" cy="16.2" r="1.2"/>
        <path d="M5.5 18.8h5M14.5 19.6h4"/>
      </svg>`;
    case 'drone':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="6.2" cy="6.2" r="2.6"/>
        <circle cx="17.8" cy="6.2" r="2.6"/>
        <circle cx="6.2" cy="17.8" r="2.6"/>
        <circle cx="17.8" cy="17.8" r="2.6"/>
        <path d="M8.1 8.1l2.1 2.1M15.9 8.1l-2.1 2.1M8.1 15.9l2.1-2.1M15.9 15.9l-2.1-2.1"/>
        <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1.4"/>
        <circle cx="12" cy="12" r=".9" fill="#ffffff" stroke="none"/>
      </svg>`;
    case 'romance':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3.5" y="5.8" width="17" height="12.4" rx="2.4"/>
        <path d="M4.4 7l5.2 4.2M19.6 7l-5.2 4.2"/>
        <path d="M12 15.6s-3-2-3-3.8a1.75 1.75 0 0 1 3-1.2 1.75 1.75 0 0 1 3 1.2c0 1.8-3 3.8-3 3.8z"/>
      </svg>`;
    case 'toys':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 7.2l6.8 3.6v7L12 21.2l-6.8-3.4v-7L12 7.2z"/>
        <path d="M5.2 10.8L12 14.2l6.8-3.4M12 14.2v7"/>
        <path d="M12 2.4v2.6M10.7 3.7h2.6M18.6 4.4v2.2M17.5 5.5h2.2M5.4 4.4v2.2M4.3 5.5h2.2"/>
      </svg>`;
    case 'chaos':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M13.4 3.5L5.8 13h5.4l-.8 7.5 7.8-9.5h-5.4l.6-7.5z"/>
      </svg>`;
    case 'gigs':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11.2 15.2c3.2 0 5.6-2.5 5.6-5.8A5.6 5.6 0 0 0 5.6 9.4c0 3.3 2.4 5.8 5.6 5.8z"/>
        <path d="M11.2 15.2l-1.1 1.6h2.2l-1.1-1.6z"/>
        <path d="M11.2 16.8c0 1.8 1.5 2.2 1.5 3.7"/>
        <path d="M8.6 7.8a2.8 2.8 0 0 1 2.2-1.6"/>
        <path d="M19 5v2.4M17.8 6.2h2.4M18.4 13.4v2M17.4 14.4h2"/>
      </svg>`;
    case 'nightlife':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.8 5.5h14.4L12 13.6 4.8 5.5z"/>
        <path d="M7.6 8.6h8.8"/>
        <path d="M12 13.6v5.9M8.5 19.5h7"/>
        <path d="M15.8 4.2l-2.6 4.2"/>
        <circle cx="13.9" cy="7.3" r="1" fill="#ffffff" stroke="none"/>
      </svg>`;
    case 'tycoon':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.2 9.2l1.4-4.2h12.8l1.4 4.2"/>
        <path d="M4.2 9.2a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 5.2 0"/>
        <path d="M5.6 11.4v7.6h12.8v-7.6"/>
        <path d="M9.8 19v-4.6h4.4V19"/>
      </svg>`;
    case 'guandan':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="8.2" y="4.5" width="11" height="15" rx="2"/>
        <path d="M8.2 7.2l-2.7.9a1.8 1.8 0 0 0-1.1 2.2l2.8 8.3a1.8 1.8 0 0 0 2.2 1.1l1.2-.4"/>
        <path d="M13.7 9.4l2.2 2.6-2.2 2.6-2.2-2.6 2.2-2.6z"/>
      </svg>`;
    case 'midnight':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.2"/>
        <circle cx="12" cy="12" r="2.4"/>
        <path d="M12 3.8v5.8M19.8 9.5l-5.5 1.8M16.8 18.6l-3.4-4.7M7.2 18.6l3.4-4.7M4.2 9.5l5.5 1.8"/>
      </svg>`;
    case 'arcade':
      return `<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="9.2" cy="7.2" r="2.6"/>
        <path d="M9.2 9.8v4.7"/>
        <rect x="3.8" y="14.5" width="16.4" height="5.2" rx="1.8"/>
        <circle cx="14.6" cy="17.1" r="1" fill="#ffffff" stroke="none"/>
        <circle cx="17.4" cy="17.1" r="1" fill="#ffffff" stroke="none"/>
        <path d="M6.8 14.5a2.4 2.4 0 0 1 4.8 0"/>
      </svg>`;
    default:
      return '';
  }
}

function weatherEmblemSvg(kind, { night = false, size = 34 } = {}) {
  const s = `width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"`;
  if (kind === 'auto') {
    return `<svg ${s}>
      <circle cx="20" cy="20" r="13.5" fill="#f5f5f7" stroke="#0066cc" stroke-width="1.5" stroke-dasharray="3.5 3"/>
      <circle cx="16.5" cy="16.5" r="4.8" fill="#f59e0b"/>
      <path d="M21 27c4.5-.2 8-3.6 8.2-8.2-4.6.2-8 3.6-8.2 8.2z" fill="#248a3d"/>
    </svg>`;
  }
  if (kind === 'clear') {
    if (night) {
      return `<svg ${s}>
        <circle cx="20" cy="20" r="13" fill="#eef2f8"/>
        <path d="M23.8 11.4a8.8 8.8 0 1 0 5.4 15.2 7.2 7.2 0 0 1-5.4-15.2z" fill="#475569"/>
        <circle cx="27.5" cy="13.5" r="1.4" fill="#0066cc"/>
      </svg>`;
    }
    return `<svg ${s}>
      <circle cx="20" cy="20" r="12.5" fill="rgba(245,158,11,.14)"/>
      <circle cx="20" cy="20" r="7.2" fill="#f59e0b"/>
      <path d="M20 7.2v3M20 29.8v3M7.2 20h3M29.8 20h3M11 11l2.2 2.2M26.8 26.8L29 29M29 11l-2.2 2.2M13.2 26.8L11 29" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  if (kind === 'overcast') {
    return `<svg ${s}>
      <path d="M16.5 22h13.5a4.6 4.6 0 0 0 .5-9.1 6.4 6.4 0 0 0-12.3-1.2 4.8 4.8 0 0 0-1.7 10.3z" fill="#c7d0dc"/>
      <path d="M11 29.5h17.4a5.4 5.4 0 0 0 .7-10.7 7.4 7.4 0 0 0-14.2-1.7A5.8 5.8 0 0 0 11 29.5z" fill="#8e9aaf"/>
    </svg>`;
  }
  if (kind === 'rain') {
    return `<svg ${s}>
      <path d="M11 24.5h17.8a5.2 5.2 0 0 0 .6-10.3 7.2 7.2 0 0 0-13.9-1.6A5.6 5.6 0 0 0 11 24.5z" fill="#8e9aaf"/>
      <path d="M14.5 27.6l-1.8 4.4M20.5 27.6l-1.8 4.4M26.5 27.6l-1.8 4.4" stroke="#0066cc" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }
  if (kind === 'mist') {
    return `<svg ${s}>
      <path d="M12.5 19.5h15a4.5 4.5 0 0 0 .5-8.9 6.2 6.2 0 0 0-12-1.3 4.8 4.8 0 0 0-3.5 10.2z" fill="#a1aab8"/>
      <path d="M8 23.8h22M11 27.8h20M8.5 31.8h17" stroke="#6e6e73" stroke-width="2" stroke-linecap="round" opacity=".78"/>
    </svg>`;
  }
  // snow
  return `<svg ${s}>
    <path d="M11.5 23.8h17a5 5 0 0 0 .6-9.9 7 7 0 0 0-13.4-1.6 5.4 5.4 0 0 0-4.2 11.5z" fill="#9fb2c9"/>
    <g stroke="#0066cc" stroke-width="1.6" stroke-linecap="round">
      <path d="M14 27.5v5M11.8 30h4.4M20 28.8v5M17.8 31.3h4.4M26 27.5v5M23.8 30h4.4"/>
    </g>
  </svg>`;
}

function vehicleSvg(mode) {
  if (mode === 1) {
    // Urban road bicycle
    return `<svg viewBox="0 0 64 40" width="54" height="34" aria-hidden="true">
      <circle cx="16" cy="27" r="9" fill="none" stroke="#1d1d1f" stroke-width="2.2"/>
      <circle cx="48" cy="27" r="9" fill="none" stroke="#1d1d1f" stroke-width="2.2"/>
      <circle cx="16" cy="27" r="2" fill="#0066cc"/>
      <circle cx="48" cy="27" r="2" fill="#0066cc"/>
      <path d="M16 27l11-12h13l8 12M27 15l5 12H16M39.5 15l2.5-4.5h4.5M23 12.2h6.2" fill="none" stroke="#0066cc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (mode === 2) {
    // Sleek urban sedan
    return `<svg viewBox="0 0 64 40" width="54" height="34" aria-hidden="true">
      <path d="M9 26.5v-4.2c0-1.6 1.1-3 2.7-3.4l5.6-1.4 6.2-6.5a4 4 0 0 1 2.9-1.2h13.5a4 4 0 0 1 3.1 1.5l5.4 6.4 4.8 1.2a3.3 3.3 0 0 1 2.5 3.2v4.4a2.2 2.2 0 0 1-2.2 2.2H11.2A2.2 2.2 0 0 1 9 26.5z" fill="#1d1d1f"/>
      <path d="M24.2 12.6h14.4l4.2 5.2H20.4l3.8-5.2z" fill="#e5edf7"/>
      <rect x="50.5" y="21.4" width="4.2" height="2.4" rx="1.2" fill="#f59e0b"/>
      <rect x="9.5" y="21.4" width="3.5" height="2.4" rx="1.2" fill="#ff3b30"/>
      <circle cx="19" cy="29" r="5.2" fill="#ffffff" stroke="#1d1d1f" stroke-width="2.2"/>
      <circle cx="45" cy="29" r="5.2" fill="#ffffff" stroke="#1d1d1f" stroke-width="2.2"/>
      <circle cx="19" cy="29" r="1.7" fill="#0066cc"/>
      <circle cx="45" cy="29" r="1.7" fill="#0066cc"/>
    </svg>`;
  }
  if (mode === 5) {
    // Twin-thruster aerospace jetpack
    return `<svg viewBox="0 0 64 40" width="54" height="34" aria-hidden="true">
      <path d="M16 17.5l-5.5 4.8v2.2l5.5-1.2zM48 17.5l5.5 4.8v2.2l-5.5-1.2z" fill="#6e6e73"/>
      <rect x="26.5" y="10.5" width="11" height="14.5" rx="3" fill="#1d1d1f"/>
      <circle cx="32" cy="17.8" r="2.8" fill="#0066cc"/>
      <circle cx="32" cy="17.8" r="1.1" fill="#ffffff"/>
      <path d="M16.8 25.5V11.2a5.7 5.7 0 0 1 11.4 0v14.3z" fill="#ffffff" stroke="#1d1d1f" stroke-width="1.6"/>
      <path d="M35.8 25.5V11.2a5.7 5.7 0 0 1 11.4 0v14.3z" fill="#ffffff" stroke="#1d1d1f" stroke-width="1.6"/>
      <path d="M19.5 13.5h6M38.5 13.5h6" stroke="#0066cc" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M18.4 25.5h8.2l-1.1 3h-6zM37.4 25.5h8.2l-1.1 3h-6z" fill="#1d1d1f"/>
      <path d="M19.6 28.8l2.9 7.6 2.9-7.6zM38.6 28.8l2.9 7.6 2.9-7.6z" fill="#0066cc"/>
      <path d="M21 28.8l1.5 4.2 1.5-4.2zM40 28.8l1.5 4.2 1.5-4.2z" fill="#70b5ff"/>
    </svg>`;
  }
  // Mode 4: Street sport motorcycle
  return `<svg viewBox="0 0 64 40" width="54" height="34" aria-hidden="true">
    <circle cx="15.5" cy="28" r="8" fill="none" stroke="#1d1d1f" stroke-width="2.6"/>
    <circle cx="49" cy="28" r="8" fill="none" stroke="#1d1d1f" stroke-width="2.6"/>
    <circle cx="15.5" cy="28" r="2.1" fill="#0066cc"/>
    <circle cx="49" cy="28" r="2.1" fill="#0066cc"/>
    <path d="M12 19.5l9.5-1.5 5.5 3.2 11.2-7.8 8.2 1.8-5.2 9.8H26.5l-4.5 3.2" fill="#1d1d1f" stroke="#1d1d1f" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M40.5 13.5l8.5 14.5M38.5 11.2l5.5-.8" stroke="#0066cc" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M10.5 24.5h13.5" stroke="#6e6e73" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
}

function seasonEmblemSvg(idx) {
  const s = 'width="28" height="28" viewBox="0 0 36 36" aria-hidden="true"';
  if (idx === 0) {
    return `<svg ${s}><circle cx="18" cy="11" r="4.6" fill="#f48fb1"/><circle cx="24.3" cy="16" r="4.6" fill="#ec7098"/><circle cx="22" cy="23.3" r="4.6" fill="#f48fb1"/><circle cx="14" cy="23.3" r="4.6" fill="#ec7098"/><circle cx="11.7" cy="16" r="4.6" fill="#f48fb1"/><circle cx="18" cy="18" r="3" fill="#f59e0b"/></svg>`;
  }
  if (idx === 1) {
    return `<svg ${s}><circle cx="18" cy="18" r="6.8" fill="#f59e0b"/><path d="M18 5.5v3.2M18 27.3v3.2M5.5 18h3.2M27.3 18h3.2M9.2 9.2l2.2 2.2M24.6 24.6l2.2 2.2M26.8 9.2l-2.2 2.2M11.4 24.6l-2.2 2.2" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
  if (idx === 2) {
    return `<svg ${s}><path d="M18 6c5.8 3.2 10.5 9.2 9.5 16.2-2.6 2.2-6 3.5-9.5 3.8-3.5-.3-6.9-1.6-9.5-3.8C7.5 15.2 12.2 9.2 18 6z" fill="#d97706"/><path d="M18 11v18.5M18 17l4.5-3.2M18 21l-4.5-3.2" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }
  return `<svg ${s}><g stroke="#0066cc" stroke-width="1.9" stroke-linecap="round"><path d="M18 6v24M7.6 12l20.8 12M28.4 12L7.6 24"/><path d="M15 9l3 3 3-3M15 27l3-3 3 3"/></g><circle cx="18" cy="18" r="2.6" fill="#0066cc"/></svg>`;
}

// ============================================================================
// Scoped Stylesheet Injection (Apple iOS Light Frosted Glass System)
// ============================================================================

function injectStyles() {
  if (document.getElementById('dfPhoneOsStyles')) return;
  const style = document.createElement('style');
  style.id = 'dfPhoneOsStyles';
  style.textContent = `
#phonePanel.phonePanel{
  --ph-bg-top:#f2f4f8;
  --ph-bg-mid:#f7f8fb;
  --ph-bg-bot:#eef2f7;
  --ph-orb1:rgba(0,102,204,.06);
  --ph-orb2:rgba(120,170,224,.07);
  --ph-accent:#0066cc;
  --ph-accent-hover:#0055b3;
  --ph-ink:#1d1d1f;
  --ph-muted:#6e6e73;
  --ph-parchment:#f5f5f7;
  --ph-pearl:#fafafc;
  --ph-border:#e0e0e0;
  --ph-hairline:rgba(0,0,0,.08);
  position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;
  margin:0;padding:18px clamp(16px,4.8vw,68px) 18px 18px;border:0;background:transparent;
  display:flex;align-items:center;justify-content:flex-end;overflow:hidden;
  color:var(--ph-ink);
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;box-sizing:border-box;
}
#phonePanel.phonePanel:not([open]){display:none!important}
#phonePanel.phonePanel::backdrop{background:rgba(245,245,247,.26);backdrop-filter:blur(8px) saturate(120%)}
#phonePanel *{box-sizing:border-box}
#phonePanel button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
#phonePanel button:focus{outline:none}
#phonePanel button:focus-visible{outline:2px solid #0071e3;outline-offset:2px}

/* Upright Natural Titanium iPhone Chassis */
.ph-device{
  position:relative;
  width:clamp(328px,24.5vw,372px);
  height:min(744px,calc(100vh - 36px));
  min-height:520px;
  display:flex;align-items:stretch;justify-content:center;
  transform:none!important;
  filter:drop-shadow(3px 5px 30px rgba(0,0,0,.18));
  isolation:isolate;
}
#phonePanel[open] .ph-device{animation:phDeviceIn .24s cubic-bezier(.22,1,.36,1) both}
@keyframes phDeviceIn{from{opacity:0;transform:translateY(20px) scale(.98)}to{opacity:1;transform:none}}

/* Precision Brushed Natural Titanium Side Buttons */
.ph-hw{
  position:absolute;border:0;padding:0;pointer-events:none;
  background:#d2d2d7;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 0 0 .5px rgba(0,0,0,.12);
}
.ph-hw-action{left:-3.5px;top:114px;width:3.5px;height:26px;border-radius:3px 0 0 3px}
.ph-hw-vol1{left:-3.5px;top:156px;width:3.5px;height:46px;border-radius:3px 0 0 3px}
.ph-hw-vol2{left:-3.5px;top:214px;width:3.5px;height:46px;border-radius:3px 0 0 3px}
.ph-hw-pwr{
  right:-3.5px;top:174px;width:3.5px;height:66px;border-radius:0 3px 3px 0;
  pointer-events:auto;cursor:pointer;transition:transform .12s,background .15s;
}
.ph-hw-pwr:hover{background:#bcbcc4}
.ph-hw-pwr:active{transform:translateX(-1px)}

/* Natural Silver Titanium Bezel Frame */
.ph-frame{
  width:100%;height:100%;border-radius:48px;padding:9px;position:relative;
  background:#dcdce2;
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.88),
    inset 0 0 0 4.5px #1d1d1f,
    0 0 0 1px rgba(0,0,0,.12);
}

/* Bright Daylight Pearl-Sky Screen */
.ph-screen{
  width:100%;height:100%;border-radius:39px;overflow:hidden;position:relative;
  display:flex;flex-direction:column;
  background:
    radial-gradient(circle at 20% 12%,var(--ph-orb1),transparent 48%),
    radial-gradient(circle at 84% 78%,var(--ph-orb2),transparent 50%),
    linear-gradient(172deg,var(--ph-bg-top) 0%,var(--ph-bg-mid) 52%,var(--ph-bg-bot) 100%);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.04);
  transition:background .5s ease;
}

/* Status Bar + Compact Matte-Black Dynamic Island */
.ph-status{
  position:relative;z-index:12;flex:none;
  height:46px;padding:10px 16px 4px;
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;
}
.ph-clock{
  font-size:13px;font-weight:600;letter-spacing:-.015em;font-variant-numeric:tabular-nums;
  color:var(--ph-ink);
}
.ph-island{
  height:25px;min-width:116px;max-width:166px;padding:0 10px 0 9px;
  border-radius:9999px;border:0;
  background:#1d1d1f;
  display:flex;align-items:center;justify-content:center;gap:6px;
  cursor:pointer;transition:transform .16s ease,background .18s ease;
}
.ph-island:hover{transform:scale(1.02);background:#000000}
.ph-island-lens{
  width:6px;height:6px;border-radius:50%;flex:none;
  background:#2c3440;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);
}
.ph-island-txt{
  font-size:10px;font-weight:500;color:#ffffff;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:.01em;
}
.ph-island-dot{width:5px;height:5px;border-radius:50%;flex:none;background:#34c759}
.ph-island-dot.rec{background:#ff3b30;animation:phRecPulse 1.1s ease-in-out infinite}
.ph-island .ph-eq i{background:#ffffff}
.ph-status-right{
  display:flex;align-items:center;justify-content:flex-end;gap:5px;
  color:var(--ph-ink);
}
.ph-5g{font-size:9.5px;font-weight:600;letter-spacing:.01em;color:var(--ph-ink)}
.ph-close{
  width:24px;height:24px;margin-left:3px;border-radius:9999px;
  border:1px solid var(--ph-hairline);
  background:rgba(255,255,255,.84);color:var(--ph-ink);
  backdrop-filter:saturate(180%) blur(16px);-webkit-backdrop-filter:saturate(180%) blur(16px);
  display:grid;place-items:center;cursor:pointer;padding:0;line-height:1;
  transition:background .15s,border-color .15s,color .15s;
}
.ph-close:hover{background:#ffffff;border-color:#d2d2d7;color:var(--ph-accent)}

/* Equalizer Bars */
.ph-eq{display:inline-flex;align-items:flex-end;gap:2px;height:11px;flex:none}
.ph-eq i{display:block;width:2px;border-radius:2px;background:var(--ph-accent);height:3px;transition:height .2s}
.ph-eq.active i{animation:phEq 1.05s ease-in-out infinite}
.ph-eq.active i:nth-child(1){animation-delay:0s}
.ph-eq.active i:nth-child(2){animation-delay:.18s}
.ph-eq.active i:nth-child(3){animation-delay:.36s}
.ph-eq.active i:nth-child(4){animation-delay:.12s}
@keyframes phEq{0%,100%{height:3px}45%{height:11px}70%{height:6px}}

/* Main Viewport inside Screen */
.ph-stage{
  position:relative;z-index:2;flex:1;min-height:0;
  display:flex;flex-direction:column;
}

/* Home Screen Layout */
#phoneHome.ph-home{
  height:100%;border-radius:0;background:transparent;
  display:flex;flex-direction:column;justify-content:space-between;
  padding:8px 16px 6px;gap:8px;overflow:hidden;
}
#phoneHome.ph-home::before{display:none}
#phoneHome.ph-home[hidden]{display:none!important}

/* Dual Live Frosted White Glass Widgets */
.ph-widgets{display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:none}
.ph-widget{
  position:relative;border-radius:20px;padding:12px 12px 11px;
  border:1px solid rgba(0,0,0,.06);
  background:rgba(255,255,255,.86);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  display:flex;flex-direction:column;justify-content:space-between;gap:6px;
  min-height:116px;text-align:left;cursor:pointer;overflow:hidden;
  transition:transform .16s ease,border-color .16s ease,background .16s ease;
}
.ph-widget:hover{transform:translateY(-1px);border-color:rgba(0,102,204,.24);background:rgba(255,255,255,.95)}
.ph-w-top{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}
.ph-w-kicker{font-size:10.5px;font-weight:600;color:var(--ph-muted);letter-spacing:-.005em;display:flex;align-items:center;gap:5px}
.ph-w-tag{
  font-size:9.5px;font-weight:600;padding:1.5px 6px;border-radius:9999px;
  background:var(--ph-parchment);border:1px solid rgba(0,0,0,.06);color:var(--ph-muted);white-space:nowrap;
}
.ph-w-tempRow{display:flex;align-items:baseline;gap:5px;margin-top:2px}
.ph-w-temp{font-size:24px;font-weight:600;line-height:1;letter-spacing:-.025em;font-variant-numeric:tabular-nums;color:var(--ph-ink)}
.ph-w-wx{font-size:11px;font-weight:500;color:var(--ph-ink);white-space:nowrap}
.ph-w-place{
  font-size:10px;color:var(--ph-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.ph-w-title{
  font-size:13.5px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink);line-height:1.25;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.ph-w-sub{font-size:10px;color:var(--ph-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-w-actions{display:flex;align-items:center;gap:6px;margin-top:2px}
.ph-w-pill{
  flex:1;height:26px;border-radius:9999px;border:1px solid #d2d2d7;
  background:var(--ph-pearl);color:var(--ph-ink);
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  font-size:10.5px;font-weight:600;cursor:pointer;padding:0 8px;white-space:nowrap;
  transition:background .15s,border-color .15s,color .15s;
}
.ph-w-pill:hover{background:#ffffff;border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-w-pill.on{background:var(--ph-accent);border-color:var(--ph-accent);color:#ffffff}
.ph-w-pill.on:hover{background:var(--ph-accent-hover);border-color:var(--ph-accent-hover);color:#ffffff}
.ph-w-iconbtn{
  width:26px;height:26px;flex:none;border-radius:9999px;border:1px solid #d2d2d7;
  background:var(--ph-pearl);color:var(--ph-accent);
  display:grid;place-items:center;cursor:pointer;padding:0;
  transition:background .15s,border-color .15s;
}
.ph-w-iconbtn:hover{background:#ffffff;border-color:var(--ph-accent)}

/* Crisp iOS 3-Page Swipable 3x4 App Grid (Zero Vertical Scroll) */
.ph-pager{
  flex:1;min-height:0;display:flex;flex-direction:column;
  justify-content:space-between;gap:4px;overflow:hidden;
}
.ph-pager-viewport{
  flex:1;min-height:0;overflow:hidden;position:relative;
  touch-action:pan-y;user-select:none;-webkit-user-select:none;
  cursor:grab;
}
.ph-pager-viewport.dragging{cursor:grabbing}
.ph-pager-track{
  display:flex;width:100%;height:100%;
  transform:translate3d(0%,0,0);
  transition:transform .32s cubic-bezier(.22,1,.36,1);
  will-change:transform;
}
.ph-pager-track.dragging{transition:none}
.ph-grid-page{
  flex:0 0 100%;width:100%;min-width:100%;height:100%;
  display:grid;grid-template-columns:repeat(4,1fr);
  grid-template-rows:repeat(3,auto);
  gap:12px 6px;padding:4px 2px;
  align-content:center;overflow:hidden;
}
.ph-page-nav{
  flex:none;display:flex;align-items:center;justify-content:center;
  padding:2px 0;
}
.ph-page-pill{
  display:inline-flex;align-items:center;gap:6px;
  height:22px;padding:0 7px;border-radius:9999px;
  background:rgba(255,255,255,.76);
  border:1px solid rgba(0,0,0,.06);
  backdrop-filter:saturate(160%) blur(14px);
  -webkit-backdrop-filter:saturate(160%) blur(14px);
}
.ph-page-arrow{
  width:18px;height:18px;border:0;border-radius:9999px;padding:0;
  background:transparent;color:var(--ph-muted);
  display:grid;place-items:center;cursor:pointer;
  transition:background .15s,color .15s,opacity .15s;
}
.ph-page-arrow:hover:not(:disabled){background:rgba(0,102,204,.1);color:var(--ph-accent)}
.ph-page-arrow:disabled{opacity:.28;cursor:default}
.ph-page-dots{display:inline-flex;align-items:center;gap:6px;padding:0 2px}
.ph-page-dot{
  width:6px;height:6px;border:0;border-radius:9999px;padding:0;
  background:rgba(29,29,31,.24);cursor:pointer;
  transition:width .22s cubic-bezier(.22,1,.36,1),background .18s ease;
}
.ph-page-dot:hover{background:rgba(0,102,204,.55)}
.ph-page-dot.active{width:16px;background:var(--ph-ink)}
.ph-app{
  border:0;background:transparent;padding:2px 0;margin:0;
  display:flex;flex-direction:column;align-items:center;gap:5px;cursor:pointer;min-width:0;
}
.ph-app-ico-wrap{
  position:relative;display:inline-flex;align-items:center;justify-content:center;
  transition:transform .16s cubic-bezier(.22,1,.36,1);
}
.ph-app-ico{
  width:52px;height:52px;border-radius:13px;position:relative;overflow:hidden;
  display:grid;place-items:center;
  border:1px solid rgba(0,0,0,.06);
  transition:transform .16s cubic-bezier(.22,1,.36,1),filter .15s ease;
}
.ph-app-ico svg{width:32px;height:32px;position:relative;z-index:1}
.ph-app:hover .ph-app-ico-wrap{transform:translateY(-2px) scale(1.04)}
.ph-app:hover .ph-app-ico{filter:brightness(1.04)}
.ph-app:active .ph-app-ico-wrap{transform:scale(.95)}
.ph-app-badge{
  position:absolute;top:-5px;right:-6px;z-index:3;
  min-width:18px;height:16px;padding:0 5px;border-radius:9999px;
  border:2px solid #f4f6fa;
  background:#ff3b30;
  color:#ffffff;font-size:9px;font-weight:600;line-height:1;
  font-variant-numeric:tabular-nums;
  display:inline-flex;align-items:center;justify-content:center;gap:3px;
  pointer-events:none;white-space:nowrap;
}
.ph-app-badge[hidden]{display:none!important}
.ph-app-badge.done{background:#248a3d;color:#ffffff}
.ph-app-badge.rec{
  background:#ff3b30;color:#ffffff;padding:0 5.5px;letter-spacing:.03em;
}
.ph-rec-dot{
  width:5px;height:5px;border-radius:50%;background:#ffffff;flex:none;
  animation:phRecPulse 1.1s ease-in-out infinite;
}
.ph-app.is-recording .ph-app-ico{
  box-shadow:0 0 0 2px #ff3b30;
}
.ph-app.is-recording .ph-app-lbl{color:#ff3b30;font-weight:600}
@keyframes phRecPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.76)}}
.ph-app-lbl{
  font-size:11px;font-weight:500;letter-spacing:-.01em;line-height:1.2;
  color:var(--ph-ink);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;
}

/* Refined Muted iOS Solid Squircle Tones (Zero Neon Gradients) */
.ph-ico-ride{background:#0071e3}
.ph-ico-bus{background:#f59e0b}
.ph-ico-camera{background:#52525b}
.ph-ico-avatar{background:#5856d6}
.ph-ico-watercraft{background:#0284c7}
.ph-ico-glider{background:#0ea5e9}
.ph-ico-drone{background:#334155}
.ph-ico-romance{background:#db2777}
.ph-ico-toys{background:#7c3aed}
.ph-ico-chaos{background:#4f46e5}
.ph-ico-gigs{background:#ea580c}
.ph-ico-nightlife{background:#9333ea}
.ph-ico-tycoon{background:#b45309}
.ph-ico-guandan{background:#dc2626}
.ph-ico-midnight{background:#1e293b}
.ph-ico-arcade{background:#e11d48}
.ph-ico-npcs{background:#e85d52}
.ph-ico-passport{background:#0a84ff}
.ph-ico-capsule{background:#9b59b6}
.ph-ico-chalkboard{background:#248a3d}
.ph-ico-recorder{background:#e53935}
.ph-ico-music{background:#fa2d48}
.ph-ico-fishing{background:#1f99ad}
.ph-ico-minigame{background:#e67e22}
.ph-ico-time{background:#2c2c2e}
.ph-ico-season{background:#34c759}
.ph-ico-weather{background:#2b9cd8}
.ph-ico-map{background:#2d9d78}
.ph-ico-fun{background:#d48806}
.ph-ico-races{background:#e11d48}
.ph-ico-life{background:#ea580c}
.ph-ico-pets{background:#16a34a}
.ph-ico-quality{background:#3a7bd5}
.ph-ico-savecode{background:#0066cc}
.ph-ico-unstuck{background:#d97706}

/* Translucent White Frosted Glass Dock */
.ph-dock{
  flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;
  padding:9px 12px;border-radius:24px;
  border:1px solid rgba(0,0,0,.06);
  background:rgba(255,255,255,.78);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
}
.ph-dock-btn{
  border:0;background:transparent;padding:0;display:grid;place-items:center;cursor:pointer;
}
.ph-dock-btn .ph-app-ico{width:46px;height:46px;border-radius:12px}
.ph-dock-btn .ph-app-ico svg{width:29px;height:29px}
.ph-dock-btn:hover .ph-app-ico{transform:translateY(-2px) scale(1.05)}
.ph-dock-btn:active .ph-app-ico{transform:scale(.94)}

/* Home Indicator Bar */
.ph-homebar-wrap{
  flex:none;height:20px;display:grid;place-items:center;padding-bottom:4px;
  background:transparent;position:relative;z-index:4;
}
.ph-homebar{
  width:112px;height:4px;border-radius:9999px;border:0;padding:0;cursor:pointer;
  background:rgba(29,29,31,.24);transition:background .16s,width .16s;
}
.ph-homebar:hover{background:rgba(29,29,31,.52);width:124px}

/* Sub-App Shell (Apple Settings / Apple Music Light Parchment) */
#phoneContent.ph-content{
  height:100%;border-radius:0;background:var(--ph-parchment);
  display:flex;flex-direction:column;overflow:hidden;
}
#phoneContent.ph-content[hidden]{display:none!important}
.ph-page{display:flex;flex-direction:column;height:100%;animation:phPageIn .18s cubic-bezier(.22,1,.36,1) both}
@keyframes phPageIn{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}

.ph-head{
  flex:none;height:48px;padding:0 12px;
  display:grid;grid-template-columns:40px 1fr 40px;align-items:center;
  border-bottom:1px solid #e5e5ea;
  background:rgba(255,255,255,.88);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
}
.ph-head-btn{
  width:34px;height:34px;border-radius:9999px;border:0;
  background:transparent;color:var(--ph-accent);
  display:grid;place-items:center;cursor:pointer;padding:0;
  transition:background .15s;
}
.ph-head-btn:hover{background:rgba(0,102,204,.08)}
.ph-head-btn.right{justify-self:end}
.ph-head-title{
  text-align:center;font-size:15px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.ph-body{
  flex:1;min-height:0;overflow-y:auto;padding:12px 14px 24px;
  display:flex;flex-direction:column;gap:10px;
  scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.16) transparent;
}
.ph-body::-webkit-scrollbar{width:4px}
.ph-body::-webkit-scrollbar-thumb{background:rgba(0,0,0,.16);border-radius:9999px}

/* Shared Grouped Pure-White Cards, Notes, Chips */
.ph-note{
  margin:0;padding:10px 12px;border-radius:12px;
  background:#ffffff;border:1px solid #e5e5ea;
  font-size:11.5px;line-height:1.5;color:var(--ph-muted);
}
.ph-card{
  border-radius:16px;padding:13px 14px;
  border:1px solid #e5e5ea;
  background:#ffffff;
}
.ph-sec-title{
  display:flex;align-items:center;justify-content:space-between;
  font-size:12px;font-weight:600;color:var(--ph-muted);
  letter-spacing:-.01em;margin:4px 2px 0;
}
.ph-chip{
  display:inline-flex;align-items:center;gap:4px;white-space:nowrap;
  font-size:10.5px;font-weight:500;padding:3px 9px;border-radius:9999px;
  background:var(--ph-parchment);border:1px solid #e5e5ea;
  color:var(--ph-muted);line-height:1.25;
}
.ph-chip.accent,.ph-chip.jetpack{
  background:rgba(0,102,204,.08);border-color:rgba(0,102,204,.22);color:var(--ph-accent);font-weight:600;
}
.ph-chip.warm{background:var(--ph-parchment);border-color:#d2d2d7;color:#424245}
.ph-chip.good,.ph-chip.local{
  background:rgba(36,138,61,.08);border-color:rgba(36,138,61,.22);color:#1d7a36;font-weight:600;
}

/* Time Sub-App */
.ph-solar-card{padding:13px;display:flex;flex-direction:column;gap:9px;overflow:hidden}
.ph-solar-svg{width:100%;height:auto;display:block;border-radius:12px;background:var(--ph-pearl);border:1px solid #e5e5ea}
.ph-time-readout{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 2px}
.ph-time-big{font-size:28px;font-weight:600;letter-spacing:-.025em;font-variant-numeric:tabular-nums;color:var(--ph-ink);line-height:1.1}
.ph-time-mood{font-size:12px;font-weight:600;color:var(--ph-accent)}
.ph-slider-wrap{display:flex;flex-direction:column;gap:6px;padding:2px 0}
.ph-range{
  -webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:9999px;outline:none;cursor:pointer;
  background:linear-gradient(90deg,#c7d2e6 0%,#d6e1f2 20%,#f6c58f 28%,#8ac4f8 50%,#f3b68a 75%,#cbd6e8 85%,#bfcbe0 100%);
}
.ph-range::-webkit-slider-thumb{
  -webkit-appearance:none;appearance:none;width:20px;height:20px;border-radius:50%;
  background:#ffffff;border:2px solid var(--ph-accent);box-shadow:0 1px 4px rgba(0,0,0,.18);
  transition:transform .12s;
}
.ph-range::-webkit-slider-thumb:hover{transform:scale(1.1)}
.ph-range::-moz-range-thumb{
  width:20px;height:20px;border-radius:50%;background:#ffffff;border:2px solid var(--ph-accent);box-shadow:0 1px 4px rgba(0,0,0,.18);
}
.ph-ticks{display:flex;justify-content:space-between;font-size:9.5px;color:var(--ph-muted);font-variant-numeric:tabular-nums}
.ph-preset-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ph-preset{
  border-radius:14px;padding:11px 12px;text-align:left;cursor:pointer;
  border:1px solid #d2d2d7;background:#ffffff;
  display:flex;flex-direction:column;gap:3px;
  transition:border-color .15s,box-shadow .15s,background .15s;
}
.ph-preset:hover{border-color:#a1a1a6;background:var(--ph-pearl)}
.ph-preset.active{border-color:var(--ph-accent);box-shadow:0 0 0 1px var(--ph-accent);background:#ffffff}
.ph-preset strong{font-size:13px;font-weight:600;letter-spacing:-.01em;color:var(--ph-ink)}
.ph-preset small{font-size:10.5px;color:var(--ph-muted);font-variant-numeric:tabular-nums}

/* Weather Sub-App */
.ph-wx-hero{
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  padding:15px 16px;border-radius:18px;
  background:#ffffff;border:1px solid #e5e5ea;
  box-shadow:3px 5px 30px rgba(0,0,0,.08);
}
.ph-wx-hero h3{margin:0;font-size:18px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink)}
.ph-wx-hero p{margin:4px 0 0;font-size:11px;color:var(--ph-muted)}
.ph-wx-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ph-wx-card{
  position:relative;border-radius:16px;padding:11px 12px;text-align:left;cursor:pointer;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;flex-direction:column;gap:5px;
  transition:border-color .15s,box-shadow .15s,background .15s;
}
.ph-wx-card:hover{border-color:#c7c7cc;background:var(--ph-pearl)}
.ph-wx-card.active{
  border-color:var(--ph-accent);box-shadow:0 0 0 1px var(--ph-accent);background:#ffffff;
}
.ph-wx-card-top{display:flex;align-items:center;justify-content:space-between}
.ph-wx-card strong{font-size:13px;font-weight:600;letter-spacing:-.01em;color:var(--ph-ink)}
.ph-wx-card small{font-size:10.5px;line-height:1.38;color:var(--ph-muted)}
.ph-check-badge{
  width:20px;height:20px;border-radius:9999px;
  background:var(--ph-accent);color:#ffffff;display:grid;place-items:center;
}

/* Season Sub-App */
.ph-season-card{
  width:100%;border-radius:16px;padding:13px 14px;text-align:left;cursor:pointer;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;align-items:center;gap:12px;
  transition:border-color .15s,box-shadow .15s,background .15s;
}
.ph-season-card:hover{border-color:#c7c7cc;background:var(--ph-pearl)}
.ph-season-card.active{border-color:var(--ph-accent);box-shadow:0 0 0 1px var(--ph-accent);background:#ffffff}
.ph-season-ico{
  width:44px;height:44px;border-radius:12px;flex:none;
  background:var(--ph-parchment);border:1px solid #e5e5ea;
  display:grid;place-items:center;
}
.ph-season-info{flex:1;min-width:0}
.ph-season-info strong{display:block;font-size:14px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink)}
.ph-season-info small{display:block;margin-top:3px;font-size:11px;color:var(--ph-muted)}

/* Bus Sub-App */
.ph-bus-card{
  border-radius:16px;padding:13px;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;flex-direction:column;gap:9px;
}
.ph-bus-head{display:flex;align-items:center;gap:8px;min-width:0}
.ph-bus-badge{
  flex:none;padding:3px 9px;border-radius:9999px;font-size:11.5px;font-weight:600;color:#ffffff;
  white-space:nowrap;
}
.ph-bus-name{flex:1;min-width:0;font-size:13.5px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-bus-chips{display:flex;flex-wrap:wrap;gap:5px}
.ph-bus-live{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  font-size:11px;color:var(--ph-muted);
  padding:7px 10px;border-radius:10px;background:var(--ph-parchment);border:1px solid #ececf0;
}
.ph-bus-live span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-bus-live b{font-weight:600;color:var(--ph-accent);white-space:nowrap;flex:none}
.ph-bus-actions{display:flex;gap:7px}
.ph-btn-primary{
  flex:1;height:34px;border-radius:9999px;border:0;padding:0 14px;cursor:pointer;
  background:var(--ph-accent);color:#ffffff;
  font-size:12px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:5px;
  white-space:nowrap;transition:background .15s,transform .12s;
}
.ph-btn-primary:hover{background:var(--ph-accent-hover)}
.ph-btn-primary:active{transform:scale(.98)}
.ph-btn-ghost{
  height:34px;border-radius:9999px;border:1px solid #d2d2d7;padding:0 12px;cursor:pointer;
  background:var(--ph-pearl);color:var(--ph-ink);font-size:11.5px;font-weight:500;
  display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;
  transition:background .15s,border-color .15s,color .15s;
}
.ph-btn-ghost:hover{background:#ffffff;border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-bus-stops{
  display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;
  border-top:1px solid #f0f0f0;
}
.ph-stop-pill{
  border-radius:9999px;border:1px solid #d2d2d7;
  background:var(--ph-pearl);color:var(--ph-ink);
  padding:5px 10px;font-size:11px;cursor:pointer;
  display:inline-flex;align-items:center;gap:5px;white-space:nowrap;
  transition:background .14s,border-color .14s,color .14s;
}
.ph-stop-pill:hover{background:#ffffff;border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-stop-pill.nearest{border-color:var(--ph-accent);background:rgba(0,102,204,.08);color:var(--ph-accent);font-weight:600}
.ph-stop-pill em{font-style:normal;font-size:9.5px;color:var(--ph-muted)}

/* Ride Sub-App */
.ph-ride-card{
  width:100%;border-radius:16px;padding:12px 13px;text-align:left;cursor:pointer;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;flex-direction:column;gap:8px;
  transition:border-color .15s,box-shadow .15s,background .15s;
}
.ph-ride-card:hover{border-color:var(--ph-accent);background:var(--ph-pearl)}
.ph-ride-card.featured{
  border-color:var(--ph-accent);
  box-shadow:0 0 0 1px var(--ph-accent),3px 5px 30px rgba(0,0,0,.08);
  background:#ffffff;
}
.ph-ride-card.featured:hover{
  background:#ffffff;
  box-shadow:0 0 0 1px var(--ph-accent-hover),3px 5px 30px rgba(0,0,0,.11);
}
.ph-ride-top{display:flex;align-items:center;gap:11px}
.ph-ride-ico{
  width:62px;height:44px;border-radius:12px;flex:none;
  background:var(--ph-parchment);border:1px solid #e5e5ea;
  display:grid;place-items:center;
}
.ph-ride-ico.featured{
  background:rgba(0,102,204,.06);border-color:rgba(0,102,204,.22);
}
.ph-ride-info{flex:1;min-width:0}
.ph-ride-titleRow{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ph-ride-info strong{display:block;font-size:14.5px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink)}
.ph-ride-info small{display:block;margin-top:2px;font-size:10.5px;line-height:1.4;color:var(--ph-muted)}
.ph-ride-tags{display:flex;flex-wrap:wrap;gap:5px}

/* Music Sub-App (Apple Music Light Mode) */
.ph-music-hero{
  display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;
  background:#ffffff;border:1px solid #e5e5ea;
  box-shadow:3px 5px 30px rgba(0,0,0,.08);
}
.ph-vinyl{
  width:56px;height:56px;border-radius:50%;flex:none;position:relative;
  background:radial-gradient(circle,#0066cc 0 22%,#2c2c2e 23% 34%,#1d1d1f 35% 100%);
  border:1px solid rgba(0,0,0,.08);
}
.ph-vinyl.local{
  background:radial-gradient(circle,#34c759 0 22%,#2c2c2e 23% 34%,#1d1d1f 35% 100%);
}
.ph-vinyl::after{
  content:"";position:absolute;inset:8px;border-radius:50%;
  border:1px dashed rgba(255,255,255,.28);
}
.ph-vinyl.spin{animation:phSpin 7.5s linear infinite}
@keyframes phSpin{to{transform:rotate(360deg)}}
.ph-music-meta{flex:1;min-width:0}
.ph-music-badges{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
.ph-music-meta strong{display:block;margin-top:5px;font-size:15px;font-weight:600;letter-spacing:-.015em;color:var(--ph-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-music-artist{display:block;margin-top:3px;font-size:11px;font-weight:500;color:var(--ph-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-music-style{display:block;margin-top:2px;font-size:10px;color:var(--ph-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-music-transport{
  border-radius:16px;padding:11px 12px;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;flex-direction:column;gap:9px;
}
.ph-trans-row{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:7px}
.ph-trans-btn{
  height:34px;border-radius:9999px;border:1px solid #d2d2d7;
  background:var(--ph-pearl);color:var(--ph-ink);
  display:inline-flex;align-items:center;justify-content:center;gap:4px;
  font-size:11.5px;font-weight:600;cursor:pointer;padding:0 10px;white-space:nowrap;
  transition:background .15s,border-color .15s,color .15s,transform .12s;
}
.ph-trans-btn:hover{background:#ffffff;border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-trans-btn:active{transform:scale(.97)}
.ph-trans-btn.main{
  background:var(--ph-accent);border-color:var(--ph-accent);color:#ffffff;
}
.ph-trans-btn.main:hover{background:var(--ph-accent-hover);border-color:var(--ph-accent-hover);color:#ffffff}
.ph-trans-btn.main.playing{
  background:var(--ph-accent);border-color:var(--ph-accent);color:#ffffff;
}
.ph-trans-sub{
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  padding-top:8px;border-top:1px solid #f0f0f0;
}
.ph-auto-pill{
  height:28px;border-radius:9999px;border:1px solid #d2d2d7;
  background:var(--ph-pearl);color:var(--ph-ink);
  display:inline-flex;align-items:center;gap:5px;padding:0 11px;cursor:pointer;
  font-size:11px;font-weight:600;white-space:nowrap;
  transition:background .15s,border-color .15s,color .15s;
}
.ph-auto-pill:hover{background:#ffffff;border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-auto-pill.on{
  background:rgba(0,102,204,.08);border-color:var(--ph-accent);color:var(--ph-accent);
}
.ph-auto-hint{
  font-size:10px;color:var(--ph-muted);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.ph-import-btn{
  width:100%;height:38px;border-radius:9999px;padding:0 14px;cursor:pointer;
  border:1px solid #d2d2d7;background:#ffffff;
  color:var(--ph-accent);font-size:12px;font-weight:600;
  display:inline-flex;align-items:center;justify-content:center;gap:7px;
  transition:background .15s,border-color .15s;
}
.ph-import-btn:hover{background:var(--ph-pearl);border-color:var(--ph-accent)}
.ph-audio-deck{display:flex;flex-direction:column;gap:11px}
.ph-ctrl-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.ph-ctrl-row span{font-size:12.5px;font-weight:500;color:var(--ph-ink);white-space:nowrap}
.ph-ctrl-row output{font-size:11.5px;font-weight:600;color:var(--ph-accent);font-variant-numeric:tabular-nums;min-width:34px;text-align:right}
.ph-switch{
  width:46px;height:26px;border-radius:9999px;border:1px solid rgba(0,0,0,.06);
  background:#e5e5ea;padding:2px;cursor:pointer;position:relative;
  transition:background .18s,border-color .18s;flex:none;
}
.ph-switch i{
  display:block;width:20px;height:20px;border-radius:50%;background:#ffffff;
  box-shadow:0 1px 3px rgba(0,0,0,.22);transition:transform .18s cubic-bezier(.22,1,.36,1);
}
.ph-switch.on{background:var(--ph-accent);border-color:var(--ph-accent)}
.ph-switch.on i{transform:translateX(20px)}
.ph-vol-range{
  -webkit-appearance:none;appearance:none;flex:1;height:5px;border-radius:9999px;
  background:#e5e5ea;outline:none;cursor:pointer;
}
.ph-vol-range::-webkit-slider-thumb{
  -webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:50%;
  background:#ffffff;border:2px solid var(--ph-accent);box-shadow:0 1px 4px rgba(0,0,0,.18);
}
.ph-vol-range::-moz-range-thumb{
  width:18px;height:18px;border-radius:50%;background:#ffffff;border:2px solid var(--ph-accent);box-shadow:0 1px 4px rgba(0,0,0,.18);
}
.ph-track-list{display:flex;flex-direction:column;gap:6px}
.ph-track{
  width:100%;border-radius:14px;padding:10px 12px;text-align:left;cursor:pointer;
  border:1px solid #e5e5ea;background:#ffffff;
  display:flex;align-items:center;justify-content:space-between;gap:8px;
  transition:background .14s,border-color .14s,box-shadow .14s;
}
.ph-track:hover{background:var(--ph-pearl);border-color:#c7c7cc}
.ph-track.active{background:#ffffff;border-color:var(--ph-accent);box-shadow:0 0 0 1px var(--ph-accent)}
.ph-track.is-local{border-color:#d2d2d7;background:#ffffff}
.ph-track.is-local.active{background:#ffffff;border-color:var(--ph-accent);box-shadow:0 0 0 1px var(--ph-accent)}
.ph-track-info{flex:1;min-width:0}
.ph-track-titleRow{display:flex;align-items:center;gap:6px;min-width:0}
.ph-track-titleRow strong{font-size:13px;font-weight:600;letter-spacing:-.01em;color:var(--ph-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-badge-local{
  flex:none;font-size:9.5px;font-weight:600;padding:1px 6px;border-radius:9999px;
  background:rgba(36,138,61,.08);border:1px solid rgba(36,138,61,.22);color:#1d7a36;line-height:1.35;
}
.ph-badge-era{
  flex:none;font-size:9.5px;font-weight:600;padding:1px 6px;border-radius:9999px;
  background:var(--ph-parchment);border:1px solid #e5e5ea;color:var(--ph-muted);line-height:1.35;
}
.ph-track-sub{display:block;margin-top:2px;font-size:10.5px;color:var(--ph-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-track-detail{display:block;margin-top:1px;font-size:9.5px;color:#8e8e93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* Camera & Gallery Sub-App */
.ph-cam-hero{
  width:100%;border:0;border-radius:18px;padding:15px 16px;text-align:left;cursor:pointer;
  background:var(--ph-accent);color:#ffffff;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
  transition:background .15s,transform .12s;
}
.ph-cam-hero:hover{background:var(--ph-accent-hover)}
.ph-cam-hero:active{transform:scale(.99)}
.ph-cam-hero strong{display:block;font-size:15.5px;font-weight:600;letter-spacing:-.015em}
.ph-cam-hero small{display:block;margin-top:3px;font-size:11px;color:rgba(255,255,255,.86)}
.ph-cam-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ph-cam-mode{
  border-radius:16px;padding:11px 12px;text-align:left;cursor:pointer;
  border:1px solid #e5e5ea;background:#ffffff;color:var(--ph-accent);
  display:flex;align-items:center;gap:9px;
  transition:border-color .15s,background .15s;
}
.ph-cam-mode:hover{border-color:var(--ph-accent);background:var(--ph-pearl)}
.ph-cam-mode strong{display:block;font-size:12.5px;font-weight:600;letter-spacing:-.01em;color:var(--ph-ink)}
.ph-cam-mode small{display:block;margin-top:1px;font-size:10px;color:var(--ph-muted)}
.ph-cam-quick{
  width:100%;border-radius:9999px;padding:10px 14px;cursor:pointer;
  border:1px solid #d2d2d7;background:#ffffff;
  display:flex;align-items:center;justify-content:space-between;
  font-size:12px;font-weight:500;color:var(--ph-ink);transition:background .15s,border-color .15s,color .15s;
}
.ph-cam-quick svg{color:var(--ph-accent)}
.ph-cam-quick:hover{background:var(--ph-pearl);border-color:var(--ph-accent);color:var(--ph-accent)}
.ph-gallery-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ph-photo-tile{
  border-radius:14px;overflow:hidden;border:1px solid #e5e5ea;
  background:#ffffff;padding:0;text-align:left;cursor:pointer;
  display:flex;flex-direction:column;transition:transform .14s,border-color .15s,box-shadow .15s;
}
.ph-photo-tile:hover{transform:translateY(-1px);border-color:var(--ph-accent);box-shadow:3px 5px 24px rgba(0,0,0,.1)}
.ph-photo-img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;background:var(--ph-parchment)}
.ph-photo-meta{padding:7px 9px 8px;display:flex;flex-direction:column;gap:2px}
.ph-photo-meta strong{font-size:11px;font-weight:600;color:var(--ph-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-photo-meta small{font-size:9.5px;color:var(--ph-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ph-empty{
  padding:20px 14px;text-align:center;border-radius:16px;
  border:1px dashed #d2d2d7;background:#ffffff;
  font-size:11.5px;line-height:1.6;color:var(--ph-muted);
}

@media(max-width:700px){
  #phonePanel.phonePanel{justify-content:center;padding:12px}
  .ph-device{width:min(352px,calc(100vw - 24px));height:min(700px,calc(100vh - 24px))}
  .ph-grid-page{gap:10px 4px}
  .ph-app-ico{width:48px;height:48px;border-radius:12px}
  .ph-app-ico svg{width:30px;height:30px}
  .ph-app-lbl{font-size:10.5px}
}
@media(max-height:660px){
  .ph-widget{min-height:98px;padding:9px 10px 8px}
  .ph-grid-page{gap:8px 4px;padding:2px 2px}
  .ph-app-ico{width:44px;height:44px;border-radius:11px}
  .ph-app-ico svg{width:27px;height:27px}
  .ph-app-lbl{font-size:10px}
  .ph-dock{padding:7px 10px}
}
`;
  document.head.appendChild(style);
}

// ============================================================================
// Environment & Wallpaper Palette Sync (Cached — Zero 60fps Thrashing)
// ============================================================================

function applyWallpaperPalette() {
  if (!root) return;
  const { night, sunset, weather, season } = env;
  // Bright Apple daylight pearl-sky parchment variants (light-first across all environments)
  let top = '#f2f4f8', mid = '#f7f8fb', bot = '#eef2f7';
  let orb1 = 'rgba(0,102,204,.06)', orb2 = 'rgba(120,170,224,.07)';
  const accent = '#0066cc';

  if (night) {
    top = '#eef1f7'; mid = '#f4f6fa'; bot = '#eaedf5';
    orb1 = 'rgba(0,102,204,.07)'; orb2 = 'rgba(130,148,196,.08)';
  } else if (sunset) {
    top = '#faf4ef'; mid = '#f8f5f3'; bot = '#f3eff2';
    orb1 = 'rgba(235,156,108,.09)'; orb2 = 'rgba(0,102,204,.05)';
  } else if (weather === 'rain') {
    top = '#eef3f7'; mid = '#f4f7fa'; bot = '#e9eff5';
    orb1 = 'rgba(0,102,204,.07)'; orb2 = 'rgba(138,168,196,.08)';
  } else if (weather === 'mist') {
    top = '#f2f5f7'; mid = '#f6f8fa'; bot = '#edf1f4';
    orb1 = 'rgba(148,170,186,.08)'; orb2 = 'rgba(0,102,204,.04)';
  } else if (weather === 'snow' || season === 3) {
    top = '#f3f7fc'; mid = '#f8faff'; bot = '#edf3fa';
    orb1 = 'rgba(0,102,204,.06)'; orb2 = 'rgba(140,184,232,.08)';
  } else if (season === 0) {
    top = '#f3f7f5'; mid = '#f8faf9'; bot = '#f1f4f7';
    orb1 = 'rgba(52,199,89,.06)'; orb2 = 'rgba(236,112,152,.05)';
  } else if (season === 2) {
    top = '#f8f5f0'; mid = '#faf8f5'; bot = '#f2f0ec';
    orb1 = 'rgba(217,119,6,.06)'; orb2 = 'rgba(0,102,204,.04)';
  }

  const st = root.style;
  st.setProperty('--ph-bg-top', top);
  st.setProperty('--ph-bg-mid', mid);
  st.setProperty('--ph-bg-bot', bot);
  st.setProperty('--ph-orb1', orb1);
  st.setProperty('--ph-orb2', orb2);
  st.setProperty('--ph-accent', accent);
  // Keep legacy CSS vars synced cleanly in light daylight range
  st.setProperty('--phone-key', '#ffffff');
  st.setProperty('--phone-fill', '#f5f5f7');
  st.setProperty('--phone-glow', '#0066cc');
  root.dataset.environment = night ? 'night' : sunset ? 'sunset' : weather;
}

// ============================================================================
// Status Bar, Dynamic Island & Home Live Widgets Refresh
// ============================================================================

function refreshStatusAndIsland() {
  if (!root) return;
  const min = getClockMinutes();
  const clockStr = fmtClock(min);
  if (clockEl && clockEl.textContent !== clockStr) clockEl.textContent = clockStr;
  lastRenderedClockMin = min;

  if (!islandEl) return;
  const recording = getRecordingActive();
  const soundOn = getSoundOn();
  const music = getMusicInfo();
  const playingMusic = soundOn && music.id !== 'mute';

  let mode = 'ambient';
  let label = '大丰 · 离线漫游';
  let badgeColor = '';
  let targetApp = 'time';

  if (recording) {
    mode = 'rec';
    label = '漫游录像中 · 点击停止';
    targetApp = 'recorder';
  } else if (playingMusic) {
    mode = 'music';
    label = music.name || '漫游电台';
    targetApp = 'music';
  } else {
    const lines = hooks.busLines?.() || [];
    const activeLine = lines.find(l => l.status?.waiting || l.status?.busArriving || l.status?.busDwelling);
    if (activeLine) {
      mode = 'bus';
      label = `${activeLine.short || '公交'} · ${activeLine.status.busDwelling ? '已到站' : activeLine.status.busArriving ? '即将进站' : '候车中'}`;
      badgeColor = activeLine.color || '#2bb9d9';
      targetApp = 'bus';
    }
  }

  const key = `${mode}|${label}|${badgeColor}`;
  if (key === lastIslandKey) return;
  lastIslandKey = key;
  islandEl.dataset.targetApp = targetApp;

  if (mode === 'rec') {
    islandEl.innerHTML = `<span class="ph-island-lens"></span><span class="ph-island-dot rec"></span><span class="ph-island-txt">${esc(label)}</span>`;
  } else if (mode === 'music') {
    islandEl.innerHTML = `<span class="ph-island-lens"></span><span class="ph-eq active"><i></i><i></i><i></i><i></i></span><span class="ph-island-txt">${esc(label)}</span>`;
  } else if (mode === 'bus') {
    islandEl.innerHTML = `<span class="ph-island-lens"></span><span class="ph-island-dot" style="background:${esc(badgeColor)}"></span><span class="ph-island-txt">${esc(label)}</span>`;
  } else {
    islandEl.innerHTML = `<span class="ph-island-lens"></span><span class="ph-island-dot"></span><span class="ph-island-txt">${esc(label)}</span>`;
  }
}

function refreshHomeWidgets() {
  if (!homeEl) return;
  const wxEl = homeEl.querySelector('[data-widget="weather"]');
  const radioEl = homeEl.querySelector('[data-widget="radio"]');
  const season = getSeasonIndex();
  const sMeta = SEASON_META[season] || SEASON_META[1];
  const wx = getWeatherState();
  const min = getClockMinutes();
  const solar = getSolarInfo(min);
  const isNight = solar ? solar.night > 0.5 : env.night;
  const { temp, feel } = feelTemperature(season, wx.id, min);
  const place = getPlaceName();

  if (wxEl) {
    wxEl.innerHTML = `
      <div class="ph-w-top">
        <div>
          <div class="ph-w-kicker"><span>大丰实况</span><span class="ph-w-tag">${esc(sMeta.short)}季</span></div>
          <div class="ph-w-tempRow"><span class="ph-w-temp">${temp}°</span><span class="ph-w-wx">${esc(feel)}</span></div>
        </div>
        ${weatherEmblemSvg(wx.id, { night: isNight, size: 34 })}
      </div>
      <div>
        <div class="ph-w-wx">${esc(WEATHER_SHORT[wx.id] || wx.name || '晴朗')}</div>
        <div class="ph-w-place" title="${esc(place)}">${esc(place)}</div>
      </div>`;
  }

  if (radioEl) {
    const soundOn = getSoundOn();
    const music = getMusicInfo();
    const playing = soundOn && music.id !== 'mute';
    const radioSub = !soundOn
      ? '游戏声音已静音'
      : music.id === 'mute'
        ? '仅环境音效'
        : music.isLocal
          ? (music.artist ? `${music.artist} · 本地` : '本地音频播放中')
          : (music.artist || '声景播放中');
    radioEl.innerHTML = `
      <div class="ph-w-top">
        <span class="ph-w-kicker">漫游电台</span>
        <span class="ph-eq${playing ? ' active' : ''}"><i></i><i></i><i></i><i></i></span>
      </div>
      <div>
        <div class="ph-w-title" title="${esc(music.name || '自由漫步')}">${esc(music.name || '自由漫步')}</div>
        <div class="ph-w-sub" title="${esc(radioSub)}">${esc(radioSub)}</div>
      </div>
      <div class="ph-w-actions">
        <button type="button" class="ph-w-pill${soundOn ? ' on' : ''}" data-widget-sound aria-pressed="${soundOn}">
          ${soundOn ? UI_SVG.soundOn : UI_SVG.soundOff}<span>${soundOn ? '声音开' : '声音关'}</span>
        </button>
        <button type="button" class="ph-w-iconbtn" data-widget-next aria-label="切换下一首背景音乐" title="切换下一首">
          ${UI_SVG.next}
        </button>
      </div>`;
  }
}

function refreshHomeTiles() {
  if (!homeEl) return;
  const recording = getRecordingActive();
  const npc = getNpcProgress();
  const fun = getFunProgress();
  const tilesKey = `${+recording}|${npc ? `${npc.metCount}/${npc.total}` : ''}|${fun ? `${fun.foundCount}/${fun.total}` : ''}`;
  if (tilesKey === lastTilesKey) return;
  lastTilesKey = tilesKey;

  const npcBtn = homeEl.querySelector('.ph-app[data-phone-app="npcs"]');
  const npcBadge = homeEl.querySelector('[data-app-badge="npcs"]');
  if (npcBadge) {
    if (npc) {
      npcBadge.textContent = `${npc.metCount}/${npc.total}`;
      npcBadge.className = `ph-app-badge${npc.metCount >= npc.total ? ' done' : ''}`;
      npcBadge.hidden = false;
      npcBtn?.setAttribute('aria-label', `大丰见闻（已结识 ${npc.metCount}/${npc.total} 位大丰人）`);
    } else {
      npcBadge.hidden = true;
      npcBadge.textContent = '';
      npcBtn?.setAttribute('aria-label', '大丰见闻');
    }
  }

  const funBtn = homeEl.querySelector('.ph-app[data-phone-app="fun"]');
  const funBadge = homeEl.querySelector('[data-app-badge="fun"]');
  if (funBadge) {
    if (fun) {
      funBadge.textContent = `${fun.foundCount}/${fun.total}`;
      funBadge.className = `ph-app-badge${fun.foundCount >= fun.total ? ' done' : ''}`;
      funBadge.hidden = false;
      funBtn?.setAttribute('aria-label', `大丰探索（已发现 ${fun.foundCount}/${fun.total} 只金色麋鹿）`);
    } else {
      funBadge.hidden = true;
      funBadge.textContent = '';
      funBtn?.setAttribute('aria-label', '大丰探索');
    }
  }

  const recBtn = homeEl.querySelector('.ph-app[data-phone-app="recorder"]');
  const recBadge = homeEl.querySelector('[data-app-badge="recorder"]');
  const recLbl = homeEl.querySelector('[data-app-lbl="recorder"]');
  if (recBtn) {
    recBtn.classList.toggle('is-recording', recording);
    recBtn.setAttribute('aria-pressed', String(recording));
    recBtn.setAttribute('aria-label', recording ? '漫游录像（录制中，点击停止）' : '漫游录像');
  }
  if (recBadge) {
    if (recording) {
      recBadge.className = 'ph-app-badge rec';
      recBadge.innerHTML = '<i class="ph-rec-dot" aria-hidden="true"></i>REC';
      recBadge.hidden = false;
    } else {
      recBadge.hidden = true;
      recBadge.innerHTML = '';
    }
  }
  if (recLbl) {
    recLbl.textContent = recording ? '录像中' : '漫游录像';
  }
}

function cycleTrack(dir = 1) {
  if (dir >= 0 && typeof hooks.nextMusic === 'function') {
    hooks.nextMusic();
    const after = getMusicInfo();
    if (after.id && after.id !== 'mute') lastPlayedMusicId = after.id;
    toast(`漫游电台 · ${after.name || '下一首'}`, 950);
    refreshHomeWidgets();
    refreshStatusAndIsland();
    if (activeApp === 'music') renderMusic();
    return;
  }
  if (dir < 0 && typeof hooks.prevMusic === 'function') {
    hooks.prevMusic();
    const after = getMusicInfo();
    if (after.id && after.id !== 'mute') lastPlayedMusicId = after.id;
    toast(`漫游电台 · ${after.name || '上一首'}`, 950);
    refreshHomeWidgets();
    refreshStatusAndIsland();
    if (activeApp === 'music') renderMusic();
    return;
  }
  const music = getMusicInfo();
  const ids = getMusicTracks(music).map(t => t.id).filter(id => id !== 'mute');
  if (!ids.length) return;
  const idx = ids.indexOf(music.id);
  const step = dir < 0 ? -1 : 1;
  const nextIdx = idx < 0 ? 0 : (idx + step + ids.length) % ids.length;
  const nextId = ids[nextIdx];
  hooks.setMusic?.(nextId);
  if (nextId && nextId !== 'mute') lastPlayedMusicId = nextId;
  const nextName = music.choices?.[nextId] || nextId;
  toast(`漫游电台 · ${nextName}`, 950);
  refreshHomeWidgets();
  refreshStatusAndIsland();
  if (activeApp === 'music') renderMusic();
}

// ============================================================================
// Navigation & Sub-App Container
// ============================================================================

function clearGalleryUrls() {
  for (const u of galleryObjectUrls) {
    try { URL.revokeObjectURL(u); } catch {}
  }
  galleryObjectUrls = [];
}

function setHomePage(idx, { animate = true } = {}) {
  const pageCount = HOME_PAGES.length;
  const maxPage = Math.max(0, pageCount - 1);
  homePage = Math.max(0, Math.min(maxPage, Number(idx) || 0));
  if (!homeEl) return;
  const track = homeEl.querySelector('[data-ph-pager-track]');
  if (track) {
    if (!animate) track.classList.add('dragging');
    track.style.transform = `translate3d(${-homePage * 100}%, 0, 0)`;
    if (!animate) {
      void track.offsetWidth;
      track.classList.remove('dragging');
    }
  }
  homeEl.querySelectorAll('[data-ph-page-dot]').forEach(dot => {
    const active = Number(dot.dataset.phPageDot) === homePage;
    dot.classList.toggle('active', active);
    dot.setAttribute('aria-selected', String(active));
  });
  const prevBtn = homeEl.querySelector('[data-ph-page-prev]');
  const nextBtn = homeEl.querySelector('[data-ph-page-next]');
  if (prevBtn) prevBtn.disabled = homePage <= 0;
  if (nextBtn) nextBtn.disabled = homePage >= maxPage;
}

function goHome() {
  clearGalleryUrls();
  activeApp = null;
  if (homeEl) homeEl.hidden = false;
  if (contentEl) {
    contentEl.hidden = true;
    contentEl.replaceChildren();
  }
  setHomePage(homePage, { animate: false });
  refreshStatusAndIsland();
  refreshHomeWidgets();
  refreshHomeTiles();
}

function createPage(title) {
  clearGalleryUrls();
  if (!contentEl) return null;
  if (homeEl) homeEl.hidden = true;
  contentEl.hidden = false;
  contentEl.innerHTML = `
    <div class="ph-page">
      <div class="ph-head">
        <button type="button" class="ph-head-btn" data-ph-back aria-label="返回主屏">${UI_SVG.back}</button>
        <strong class="ph-head-title">${esc(title)}</strong>
        <button type="button" class="ph-head-btn right" data-ph-home aria-label="回到主屏">${UI_SVG.home}</button>
      </div>
      <div class="ph-body"></div>
    </div>`;
  contentEl.querySelector('[data-ph-back]').addEventListener('click', goHome);
  contentEl.querySelector('[data-ph-home]').addEventListener('click', goHome);
  return contentEl.querySelector('.ph-body');
}

// ============================================================================
// Sub-App 1: 光影时刻 (time) — Interactive SVG Celestial Arc + 24h Scrubber
// ============================================================================

function celestialPoint(m, rise) {
  const x = 20 + (normMin(m) / 1440) * 260;
  const hour = (normMin(m) - 720) * Math.PI / 720;
  const cosRise = Math.cos((rise - 720) * Math.PI / 720);
  const denom = Math.max(0.05, 1 - cosRise);
  const alt = (Math.cos(hour) - cosRise) / denom;
  const minAlt = (-1 - cosRise) / denom;
  const y = alt >= 0 ? 92 - alt * 64 : 92 + (alt / Math.min(-0.05, minAlt)) * 26;
  return { x, y, alt };
}

function buildCelestialArcSvg(min, solar) {
  const rise = solar?.rise ?? 360;
  const set = solar?.set ?? 1080;
  const pts = [];
  for (let i = 0; i <= 72; i++) {
    const m = (i / 72) * 1440;
    const p = celestialPoint(m, rise);
    pts.push(`${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  const pathD = pts.join(' ');
  const risePt = celestialPoint(rise, rise);
  const setPt = celestialPoint(set, rise);
  const cur = celestialPoint(min, rise);
  const above = cur.alt >= 0;

  const orbSvg = above
    ? `<circle cx="${cur.x.toFixed(1)}" cy="${cur.y.toFixed(1)}" r="12" fill="#f59e0b" opacity=".16"/>
       <circle cx="${cur.x.toFixed(1)}" cy="${cur.y.toFixed(1)}" r="6.4" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>`
    : `<circle cx="${cur.x.toFixed(1)}" cy="${cur.y.toFixed(1)}" r="11" fill="#0066cc" opacity=".14"/>
       <circle cx="${cur.x.toFixed(1)}" cy="${cur.y.toFixed(1)}" r="6" fill="#0066cc"/>
       <circle cx="${(cur.x + 2.4).toFixed(1)}" cy="${(cur.y - 1.4).toFixed(1)}" r="4.8" fill="#f5f5f7"/>`;

  return `<svg class="ph-solar-svg" viewBox="0 0 300 132" aria-hidden="true">
    <defs>
      <linearGradient id="phArcGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#94a3b8" stop-opacity=".6"/>
        <stop offset="25%" stop-color="#0066cc"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="75%" stop-color="#0066cc"/>
        <stop offset="100%" stop-color="#94a3b8" stop-opacity=".6"/>
      </linearGradient>
    </defs>
    <rect x="0" y="92" width="300" height="40" fill="#f5f5f7"/>
    <line x1="14" y1="92" x2="286" y2="92" stroke="#d2d2d7" stroke-width="1" stroke-dasharray="4 4"/>
    <path d="${pathD}" fill="none" stroke="url(#phArcGrad)" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="${risePt.x.toFixed(1)}" cy="92" r="3.2" fill="#f59e0b"/>
    <circle cx="${setPt.x.toFixed(1)}" cy="92" r="3.2" fill="#0066cc"/>
    <text x="${Math.max(24, risePt.x).toFixed(1)}" y="110" text-anchor="middle" font-size="9.5" fill="#6e6e73">日出 ${fmtClock(rise)}</text>
    <text x="${Math.min(276, setPt.x).toFixed(1)}" y="110" text-anchor="middle" font-size="9.5" fill="#6e6e73">日落 ${fmtClock(set)}</text>
    ${orbSvg}
  </svg>`;
}

function updateTimePageVisuals(min) {
  if (activeApp !== 'time' || !contentEl) return;
  const solar = getSolarInfo(min);
  const arcHost = contentEl.querySelector('[data-solar-arc]');
  const bigEl = contentEl.querySelector('[data-time-big]');
  const moodEl = contentEl.querySelector('[data-time-mood]');
  const slider = contentEl.querySelector('[data-time-slider]');
  if (arcHost) arcHost.innerHTML = buildCelestialArcSvg(min, solar);
  if (bigEl) bigEl.textContent = fmtClock(min);
  if (moodEl) moodEl.textContent = timeMoodLabel(min, solar);
  if (slider && !draggingSlider) slider.value = String(normMin(min));

  const presetBtns = contentEl.querySelectorAll('[data-time-preset]');
  const targets = [Math.round(solar.rise + 14), 720, Math.round(solar.set - 18), 1320];
  presetBtns.forEach((btn, i) => {
    const diff = Math.min(Math.abs(normMin(min) - targets[i]), 1440 - Math.abs(normMin(min) - targets[i]));
    btn.classList.toggle('active', diff <= 42);
  });
}

function renderTime() {
  activeApp = 'time';
  const body = createPage('光影时刻');
  if (!body) return;
  const min = getClockMinutes();
  const solar = getSolarInfo(min);
  const season = getSeasonIndex();
  const sMeta = SEASON_META[season] || SEASON_META[1];
  const presetMinutes = [
    Math.round(solar.rise + 14),
    720,
    Math.round(solar.set - 18),
    1320,
  ];
  const presets = [
    { idx: 0, title: '日出晨光', sub: `${sMeta.short}季日出 · ${fmtClock(presetMinutes[0])}` },
    { idx: 1, title: '晴朗正午', sub: '高光通透 · 12:00' },
    { idx: 2, title: '橘海黄昏', sub: `${sMeta.short}季日落 · ${fmtClock(presetMinutes[2])}` },
    { idx: 3, title: '星夜灯火', sub: '街灯初上 · 22:00' },
  ];

  body.innerHTML = `
    <div class="ph-card ph-solar-card">
      <div class="ph-time-readout">
        <span class="ph-time-big" data-time-big>${fmtClock(min)}</span>
        <span class="ph-time-mood" data-time-mood>${esc(timeMoodLabel(min, solar))}</span>
      </div>
      <div data-solar-arc>${buildCelestialArcSvg(min, solar)}</div>
      <div class="ph-slider-wrap">
        <input class="ph-range" data-time-slider type="range" min="0" max="1439" step="1" value="${min}" aria-label="拖动调节游戏时间">
        <div class="ph-ticks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
      </div>
    </div>
    <div class="ph-sec-title"><span>四季光影预设</span><span class="ph-chip">${esc(sMeta.short)}季日照</span></div>
    <div class="ph-preset-grid">
      ${presets.map(p => `<button type="button" class="ph-preset" data-time-preset="${p.idx}"><strong>${esc(p.title)}</strong><small>${esc(p.sub)}</small></button>`).join('')}
    </div>
    <p class="ph-note">拖动上方时间轴即可实时滑动太阳轨迹，建筑投影、天色与全城街灯同步响应。</p>`;

  const slider = body.querySelector('[data-time-slider]');
  slider.addEventListener('pointerdown', () => { draggingSlider = true; });
  const endDrag = () => { draggingSlider = false; };
  slider.addEventListener('pointerup', endDrag);
  slider.addEventListener('pointercancel', endDrag);
  slider.addEventListener('change', endDrag);
  slider.addEventListener('input', () => {
    const v = normMin(slider.value);
    env.clockMinutes = v;
    if (typeof hooks.setClock === 'function') {
      hooks.setClock(v);
    } else if (typeof hooks.time === 'function') {
      const ph = v < solar.rise - 40 || v > solar.set + 45 ? 2 : (v < solar.rise + 75 || v > solar.set - 75 ? 1 : 0);
      hooks.time(ph);
    }
    updateTimePageVisuals(v);
    if (clockEl) clockEl.textContent = fmtClock(v);
    dirty();
  });

  body.querySelectorAll('[data-time-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.timePreset);
      const targetMin = presetMinutes[idx] ?? 720;
      if (typeof hooks.timePreset === 'function') {
        hooks.timePreset(idx);
      } else if (typeof hooks.setClock === 'function') {
        hooks.setClock(targetMin);
      } else {
        hooks.time?.([0, 0, 1, 2][idx] ?? 0);
      }
      env.clockMinutes = targetMin;
      updateTimePageVisuals(getClockMinutes());
      refreshStatusAndIsland();
      dirty();
    });
  });

  updateTimePageVisuals(min);
}

// ============================================================================
// Sub-App 2: 天气台 (weather)
// ============================================================================

function renderWeather() {
  activeApp = 'weather';
  const body = createPage('天气台');
  if (!body) return;
  const wx = getWeatherState();
  const season = getSeasonIndex();
  const sMeta = SEASON_META[season] || SEASON_META[1];
  const isNight = getSolarInfo().night > 0.5;
  const isAuto = wx.auto === true || wx.pinned === false || (wx.auto === undefined && wx.pinned === undefined && selectedWeatherKey === 'auto');
  const activeKey = isAuto ? 'auto' : wx.id;

  body.innerHTML = `
    <div class="ph-wx-hero">
      <div>
        <span class="ph-chip accent">${esc(sMeta.short)}季 · ${activeKey === 'auto' ? '跟随季节' : '手动锁定'}</span>
        <h3 style="margin-top:6px">${esc(WEATHER_SHORT[wx.id] || wx.name || '晴朗微风')}</h3>
        <p>${esc(getPlaceName())} · 大气光照与环境音效实时联动</p>
      </div>
      ${weatherEmblemSvg(wx.id, { night: isNight, size: 52 })}
    </div>
    <div class="ph-wx-grid">
      ${WEATHER_CARDS.map(c => {
        const isOn = activeKey === c.id;
        return `<button type="button" class="ph-wx-card${isOn ? ' active' : ''}" data-wx="${c.id}" aria-pressed="${isOn}">
          <div class="ph-wx-card-top">
            ${weatherEmblemSvg(c.id, { night: false, size: 34 })}
            ${isOn ? `<span class="ph-check-badge">${UI_SVG.check}</span>` : `<span class="ph-chip">${esc(c.tag)}</span>`}
          </div>
          <strong>${esc(c.name)}</strong>
          <small>${esc(c.sub)}</small>
        </button>`;
      }).join('')}
    </div>`;

  body.querySelectorAll('[data-wx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.wx;
      selectedWeatherKey = val;
      // Do NOT overwrite weather.js's own toast.
      hooks.weatherSet?.(val);
      renderWeather();
      refreshHomeWidgets();
    });
  });
}

// ============================================================================
// Sub-App 3: 四季管家 (season)
// ============================================================================

function renderSeason() {
  activeApp = 'season';
  const body = createPage('四季管家');
  if (!body) return;
  const cur = getSeasonIndex();

  body.innerHTML = `
    <p class="ph-note">切换季节会实时更新植被色相、飘落粒子、日照时长与自然环境声。</p>
    ${SEASON_META.map(s => {
      const on = s.id === cur;
      return `<button type="button" class="ph-season-card${on ? ' active' : ''}" data-season-pick="${s.id}" aria-pressed="${on}">
        <span class="ph-season-ico">${seasonEmblemSvg(s.id)}</span>
        <span class="ph-season-info">
          <strong>${esc(s.title)}</strong>
          <small>${esc(s.sub)}</small>
        </span>
        ${on ? `<span class="ph-check-badge">${UI_SVG.check}</span>` : `<span class="ph-chip">${esc(s.short)}</span>`}
      </button>`;
    }).join('')}`;

  body.querySelectorAll('[data-season-pick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.seasonPick);
      hooks.season?.(idx);
      env.season = idx;
      lastVisualKey = '';
      applyWallpaperPalette();
      renderSeason();
      refreshHomeWidgets();
    });
  });
}

// ============================================================================
// Sub-App 4: 盐城公交 (bus)
// ============================================================================

function formatHeadwayChip(raw) {
  if (!raw) return '定时发车';
  const compact = String(raw).replace(/\s+/g, '');
  return compact.startsWith('约') ? compact : `约${compact}`;
}

function renderBus() {
  activeApp = 'bus';
  const body = createPage('盐城公交');
  if (!body) return;
  const lines = hooks.busLines?.() || [];

  if (!lines.length) {
    body.innerHTML = `<div class="ph-empty">暂无可用公交线路，请稍后重试。</div>`;
    return;
  }

  body.innerHTML = `<p class="ph-note">实体公交沿真实路网按站停靠；选择线路或指定站点后，请步行至站牌候车。</p>`;

  for (const line of lines) {
    const t = line.timetable || {};
    const remote = ['harbour', 'grand-tour'].includes(line.id);
    const kind = remote ? '远郊专线' : '城区环线';
    const stopCount = line.stops?.length || 0;
    const shortName = line.short || '公交';
    const rawName = String(line.name || line.id);
    const cleanTitle = rawName.startsWith(shortName) ? rawName.slice(shortName.length).replace(/^\s*[·\-]\s*/, '') : rawName;
    const color = line.color || '#1D6FD6';
    const hours = t.first && t.last ? `${t.first}–${t.last}` : '全天运营';
    const headway = formatHeadwayChip(t.headway);
    const nearest = line.nearest;
    const st = line.status;

    let liveStatus = line.clock?.inService === false ? '可叫加班车' : '正常运营';
    if (st?.boardable) liveStatus = '停稳开门 · 可上车';
    else if (st?.busDwelling) liveStatus = `正在停靠 ${st.dwellLeft || ''}s`;
    else if (st?.busArriving && Number.isFinite(st.busDistance)) liveStatus = `即将进站 · ${fmtDist(st.busDistance)}`;
    else if (st?.nearestBus && Number.isFinite(st.nearestBus.distance)) liveStatus = `距站 ${fmtDist(st.nearestBus.distance)}`;

    const isOpen = expandedBusLine === line.id;
    const card = document.createElement('div');
    card.className = 'ph-bus-card';
    card.innerHTML = `
      <div class="ph-bus-head">
        <span class="ph-bus-badge" style="background:${esc(color)}">${esc(shortName)}</span>
        <span class="ph-bus-name">${esc(cleanTitle || line.name || line.id)}</span>
        <span class="ph-chip${remote ? ' warm' : ' accent'}">${esc(kind)}</span>
      </div>
      <div class="ph-bus-chips">
        <span class="ph-chip">${esc(hours)}</span>
        <span class="ph-chip">${esc(headway)}</span>
        <span class="ph-chip">${stopCount}站</span>
      </div>
      <div class="ph-bus-live">
        <span>${nearest ? `最近：${esc(nearest.name || nearest.id)}${Number.isFinite(nearest.distance) ? ` (${fmtDist(nearest.distance)})` : ''}` : '查看全线站点'}</span>
        <b>${esc(liveStatus)}</b>
      </div>
      <div class="ph-bus-actions">
        <button type="button" class="ph-btn-primary" data-bus-go="${esc(line.id)}" data-stop-id="${esc(nearest?.id || '')}">
          前往最近站候车
        </button>
        <button type="button" class="ph-btn-ghost" data-bus-expand="${esc(line.id)}" aria-expanded="${isOpen}">
          <span>站点</span>${UI_SVG.chevronDown}
        </button>
      </div>
      ${isOpen ? `<div class="ph-bus-stops">${(line.stops || []).map((s, idx) => {
        const sid = typeof s === 'string' ? s : s.id;
        const sname = typeof s === 'string' ? s : (s.name || s.id);
        const sdist = typeof s === 'object' && Number.isFinite(s.distance) ? fmtDist(s.distance) : '';
        const isNear = nearest && nearest.id === sid;
        return `<button type="button" class="ph-stop-pill${isNear ? ' nearest' : ''}" data-bus-stop="${esc(line.id)}" data-stop-id="${esc(sid)}">
          <span>${idx + 1}. ${esc(sname)}</span>${sdist ? `<em>${esc(sdist)}</em>` : ''}
        </button>`;
      }).join('')}</div>` : ''}`;

    card.querySelector('[data-bus-go]')?.addEventListener('click', () => {
      const ok = hooks.startBus?.(line.id, nearest?.id || null);
      if (ok !== false) closePhone();
    });

    card.querySelector('[data-bus-expand]')?.addEventListener('click', () => {
      expandedBusLine = isOpen ? null : line.id;
      renderBus();
    });

    card.querySelectorAll('[data-bus-stop]').forEach(stopBtn => {
      stopBtn.addEventListener('click', () => {
        const ok = hooks.startBus?.(stopBtn.dataset.busStop, stopBtn.dataset.stopId || null);
        if (ok !== false) closePhone();
      });
    });

    body.appendChild(card);
  }
}

// ============================================================================
// Sub-App 5: 大丰出行 (ride)
// ============================================================================

function renderRide() {
  activeApp = 'ride';
  const body = createPage('大丰出行');
  if (!body) return;

  const rides = [
    {
      mode: 5,
      featured: true,
      name: '火箭背包',
      speed: '自由飞天 · 最高 122 km/h',
      desc: '一键穿戴即刻升空，俯瞰大丰全城与水岸天际线',
      tags: ['Space 爬升', 'C 下降', 'Shift 加力', 'Z 降落'],
    },
    {
      mode: 1,
      name: '城市单车',
      speed: '轻快巡航',
      desc: '自由穿梭老街与绿道，灵活停靠路边',
      tags: ['E 上车', 'R 翘头', 'Shift 漂移'],
    },
    {
      mode: 2,
      name: '城市轿车',
      speed: '高速畅行',
      desc: '全城主干道疾驰，支持漂移集气与氮气加速',
      tags: ['Shift 漂移', 'Ctrl N2O氮气', '双喷 CWW'],
    },
    {
      mode: 4,
      name: '街头摩托',
      speed: '极速飞驰',
      desc: '高爆发加速与压弯手感的街头座驾',
      tags: ['Shift 漂移', 'Ctrl N2O氮气', 'R 翘头'],
    },
  ];

  body.innerHTML = `<p class="ph-note">火箭背包点击即刻穿戴升空；地面载具会停在附近路边空位，走近按 E 上车。</p>`;

  for (const r of rides) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `ph-ride-card${r.featured ? ' featured' : ''}`;
    btn.dataset.rideMode = String(r.mode);
    btn.innerHTML = r.featured
      ? `<div class="ph-ride-top">
          <span class="ph-ride-ico featured">${vehicleSvg(r.mode)}</span>
          <span class="ph-ride-info">
            <span class="ph-ride-titleRow">
              <strong>${esc(r.name)}</strong>
              <span class="ph-chip jetpack">${esc(r.speed)}</span>
            </span>
            <small>${esc(r.desc)}</small>
          </span>
        </div>
        <div class="ph-ride-tags">
          ${r.tags.map(tag => `<span class="ph-chip accent">${esc(tag)}</span>`).join('')}
        </div>`
      : `<div class="ph-ride-top">
          <span class="ph-ride-ico">${vehicleSvg(r.mode)}</span>
          <span class="ph-ride-info">
            <strong>${esc(r.name)}</strong>
            <small>${esc(r.desc)}</small>
          </span>
          <span class="ph-chip accent">${esc(r.speed)}</span>
        </div>
        <div class="ph-ride-tags">
          ${r.tags.map(tag => `<span class="ph-chip">${esc(tag)}</span>`).join('')}
        </div>`;
    btn.addEventListener('click', () => {
      // Never overwrite transit.js failure toasts; close immediately on success.
      const ok = hooks.callRide?.(r.mode);
      if (r.mode === 5 ? ok === true : ok !== false) closePhone();
    });
    body.appendChild(btn);
  }
}

// ============================================================================
// Sub-App 6: 漫游音乐 (music) — 2010s Nostalgic Radio + Local Audio + Audio Deck
// ============================================================================

function renderMusic() {
  activeApp = 'music';
  const body = createPage('漫游音乐');
  if (!body) return;

  const music = getMusicInfo();
  const soundOn = getSoundOn();
  const volPct = Math.round(getVolumeNorm() * 100);
  const bgmVolPct = Math.round(getMusicVolumeNorm(music) * 100);
  const playing = soundOn && music.id !== 'mute';
  const autoCycle = !!music.autoCycle;
  if (music.id && music.id !== 'mute') lastPlayedMusicId = music.id;

  const tracks = getMusicTracks(music);
  const localCount = tracks.filter(t => t.isLocal).length;
  const playableCount = tracks.filter(t => t.id !== 'mute').length;

  const heroArtist = music.id === 'mute'
    ? '仅保留自然与城镇环境声'
    : music.isLocal
      ? (music.artist && music.artist !== '本地音频' ? `${music.artist} · 本地导入` : '本地导入音频')
      : (music.artist || TRACK_SUB[music.id] || '本地合成声景 · 随场景与天气动态变奏');
  const heroStyle = music.id === 'mute'
    ? '点击「播放」或下方歌单随时恢复旋律'
    : music.isLocal
      ? '支持 MP3 / FLAC / WAV / OGG / M4A'
      : (music.style || '');

  body.innerHTML = `
    <div class="ph-music-hero">
      <div class="ph-vinyl${playing ? ' spin' : ''}${music.isLocal ? ' local' : ''}" data-vinyl></div>
      <div class="ph-music-meta">
        <div class="ph-music-badges">
          <span class="ph-eq${playing ? ' active' : ''}" data-music-eq><i></i><i></i><i></i><i></i></span>
          <span class="ph-chip${playing ? ' good' : ''}">${playing ? '播放中' : soundOn ? '仅环境声' : '已静音'}</span>
          ${music.isLocal
            ? `<span class="ph-chip local">本地音频</span>`
            : `${music.era ? `<span class="ph-chip warm">${esc(music.era)}</span>` : ''}${music.bpm > 0 ? `<span class="ph-chip accent">${music.bpm} BPM</span>` : ''}`}
        </div>
        <strong data-track-name title="${esc(music.name || '自由漫步')}">${esc(music.name || '自由漫步')}</strong>
        <span class="ph-music-artist" title="${esc(heroArtist)}">${esc(heroArtist)}</span>
        ${heroStyle ? `<span class="ph-music-style" title="${esc(heroStyle)}">${esc(heroStyle)}</span>` : ''}
      </div>
    </div>

    <div class="ph-music-transport">
      <div class="ph-trans-row">
        <button type="button" class="ph-trans-btn" data-music-prev aria-label="上一首">
          ${UI_SVG.prev}<span>上一首</span>
        </button>
        <button type="button" class="ph-trans-btn main${playing ? ' playing' : ''}" data-music-toggle aria-pressed="${playing}" aria-label="${playing ? '静音背景音乐' : '播放背景音乐'}">
          ${playing ? UI_SVG.soundOff : UI_SVG.play}<span>${playing ? '静音' : '播放'}</span>
        </button>
        <button type="button" class="ph-trans-btn" data-music-next aria-label="下一首">
          <span>下一首</span>${UI_SVG.next}
        </button>
      </div>
      <div class="ph-trans-sub">
        <button type="button" class="ph-auto-pill${autoCycle ? ' on' : ''}" data-music-autocycle role="switch" aria-checked="${autoCycle}" aria-label="自动连播开关">
          ${UI_SVG.repeat}<span>自动连播 · ${autoCycle ? '开' : '关'}</span>
        </button>
        <span class="ph-auto-hint">${autoCycle ? '播完自动切下一首' : '单曲循环当前曲目'}</span>
      </div>
    </div>

    <div class="ph-card ph-audio-deck">
      <div class="ph-ctrl-row">
        <span>游戏总声音</span>
        <button type="button" class="ph-switch${soundOn ? ' on' : ''}" data-sound-switch role="switch" aria-checked="${soundOn}" aria-label="开启或关闭游戏声音"><i></i></button>
      </div>
      <div class="ph-ctrl-row">
        <span>背景音乐音量</span>
        <input type="range" class="ph-vol-range" data-bgm-vol-slider min="0" max="100" step="1" value="${bgmVolPct}" aria-label="调节背景音乐音量">
        <output data-bgm-vol-read>${bgmVolPct}%</output>
      </div>
      <div class="ph-ctrl-row">
        <span>主音量</span>
        <input type="range" class="ph-vol-range" data-vol-slider min="0" max="100" step="1" value="${volPct}" aria-label="调节游戏主音量">
        <output data-vol-read>${volPct}%</output>
      </div>
    </div>

    <input type="file" accept="audio/*,.mp3,.flac,.wav,.ogg,.m4a" multiple data-music-file-input hidden>
    <button type="button" class="ph-import-btn" data-music-import>
      ${UI_SVG.upload}<span>导入本地歌曲 (MP3 / FLAC / WAV)</span>
    </button>

    <div class="ph-sec-title">
      <span>${music.tracks ? '2010s 怀旧电台歌单' : '背景音乐主题'}</span>
      <span>${localCount > 0 ? `本地 ${localCount} 首 · ` : ''}共 ${playableCount} 首</span>
    </div>
    <div class="ph-track-list">
      ${tracks.map(t => {
        const active = t.id === music.id;
        const primarySub = t.isLocal
          ? (t.artist && t.artist !== '本地音频' ? `${t.artist} · 本地音频` : '本地导入音频')
          : (t.artist || t.style || TRACK_SUB[t.id] || '本地生成主题');
        const detailLine = !t.isLocal && t.artist && t.style
          ? `${t.style}${t.bpm > 0 ? ` · ${t.bpm} BPM` : ''}`
          : (!t.isLocal && t.bpm > 0 ? `${t.bpm} BPM` : '');
        return `<button type="button" class="ph-track${active ? ' active' : ''}${t.isLocal ? ' is-local' : ''}" data-track-id="${esc(t.id)}" aria-pressed="${active}">
          <div class="ph-track-info">
            <div class="ph-track-titleRow">
              <strong>${esc(t.name)}</strong>
              ${t.isLocal ? `<span class="ph-badge-local">本地</span>` : (t.era ? `<span class="ph-badge-era">${esc(t.era)}</span>` : '')}
            </div>
            <span class="ph-track-sub">${esc(primarySub)}</span>
            ${detailLine ? `<span class="ph-track-detail">${esc(detailLine)}</span>` : ''}
          </div>
          ${active ? (playing ? `<span class="ph-eq active"><i></i><i></i><i></i><i></i></span>` : `<span class="ph-check-badge">${UI_SVG.check}</span>`) : ''}
        </button>`;
      }).join('')}
    </div>`;

  // Media transport buttons
  body.querySelector('[data-music-prev]')?.addEventListener('click', () => {
    cycleTrack(-1);
  });

  body.querySelector('[data-music-next]')?.addEventListener('click', () => {
    cycleTrack(1);
  });

  body.querySelector('[data-music-toggle]')?.addEventListener('click', () => {
    const curSound = getSoundOn();
    const curMusic = getMusicInfo();
    const isNowPlaying = curSound && curMusic.id !== 'mute';
    if (isNowPlaying) {
      lastPlayedMusicId = curMusic.id;
      if (typeof hooks.setMusic === 'function' && (curMusic.choices?.mute || curMusic.tracks?.some(t => t.id === 'mute'))) {
        hooks.setMusic('mute');
        toast('音乐 · 已静音', 900);
      } else {
        doToggleSound();
        toast('声音 · 已静音', 900);
      }
    } else {
      if (!curSound) doToggleSound();
      if (getMusicInfo().id === 'mute') {
        if (lastPlayedMusicId && lastPlayedMusicId !== 'mute') {
          hooks.setMusic?.(lastPlayedMusicId);
        } else if (typeof hooks.nextMusic === 'function') {
          hooks.nextMusic();
        } else {
          const first = getMusicTracks(curMusic).find(t => t.id !== 'mute');
          if (first) hooks.setMusic?.(first.id);
        }
      }
      const after = getMusicInfo();
      if (after.id && after.id !== 'mute') lastPlayedMusicId = after.id;
      toast(`音乐 · ${after.name || '播放中'}`, 900);
    }
    renderMusic();
    refreshHomeWidgets();
    refreshStatusAndIsland();
  });

  body.querySelector('[data-music-autocycle]')?.addEventListener('click', () => {
    const nextFlag = !getMusicInfo().autoCycle;
    hooks.setMusicAutoCycle?.(nextFlag);
    toast(`自动连播 · ${nextFlag ? '已开启' : '已关闭'}`, 900);
    renderMusic();
  });

  // Master sound switch
  body.querySelector('[data-sound-switch]')?.addEventListener('click', () => {
    doToggleSound();
    renderMusic();
    refreshHomeWidgets();
    refreshStatusAndIsland();
  });

  // BGM volume slider
  const bgmVolSlider = body.querySelector('[data-bgm-vol-slider]');
  const bgmVolRead = body.querySelector('[data-bgm-vol-read]');
  bgmVolSlider?.addEventListener('input', () => {
    const pct = Math.max(0, Math.min(100, Number(bgmVolSlider.value) || 0));
    if (bgmVolRead) bgmVolRead.textContent = `${pct}%`;
    doSetMusicVolume(pct / 100);
  });

  // Master volume slider
  const volSlider = body.querySelector('[data-vol-slider]');
  const volRead = body.querySelector('[data-vol-read]');
  const soundSwitch = body.querySelector('[data-sound-switch]');
  const vinyl = body.querySelector('[data-vinyl]');
  const musicEq = body.querySelector('[data-music-eq]');
  volSlider?.addEventListener('input', () => {
    const pct = Math.max(0, Math.min(100, Number(volSlider.value) || 0));
    if (volRead) volRead.textContent = `${pct}%`;
    doSetVolume(pct / 100);
    if (pct > 0 && !getSoundOn()) {
      const nowOn = doToggleSound();
      if (soundSwitch) {
        soundSwitch.classList.toggle('on', nowOn);
        soundSwitch.setAttribute('aria-checked', String(nowOn));
      }
      const nowPlaying = nowOn && getMusicInfo().id !== 'mute';
      vinyl?.classList.toggle('spin', nowPlaying);
      musicEq?.classList.toggle('active', nowPlaying);
      refreshHomeWidgets();
      refreshStatusAndIsland();
    }
  });

  // Local audio file import
  const fileInput = body.querySelector('[data-music-file-input]');
  const importBtn = body.querySelector('[data-music-import]');
  importBtn?.addEventListener('click', () => {
    fileInput?.click();
  });
  fileInput?.addEventListener('change', async () => {
    const files = fileInput.files;
    if (!files || !files.length) return;
    try {
      const added = await Promise.resolve(hooks.addLocalMusic?.(files));
      if (!getSoundOn()) doToggleSound();
      const after = getMusicInfo();
      if (after.id && after.id !== 'mute') lastPlayedMusicId = after.id;
      if (Array.isArray(added) && added.length > 0) {
        toast(`已导入 ${added.length} 首本地歌曲 · ${added[0].name || after.name}`, 1400);
      } else if (typeof added === 'number' && added > 0) {
        toast(`已导入 ${added} 首本地歌曲 · ${after.name}`, 1400);
      } else if (after.isLocal) {
        toast(`已导入本地歌曲 · ${after.name}`, 1400);
      } else {
        toast('未识别到支持的音频文件', 1200);
      }
    } catch {
      toast('本地音频导入失败', 1200);
    } finally {
      fileInput.value = '';
      if (activeApp === 'music') renderMusic();
      refreshHomeWidgets();
      refreshStatusAndIsland();
    }
  });

  // Track list items
  body.querySelectorAll('[data-track-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.trackId;
      hooks.setMusic?.(id);
      if (id && id !== 'mute') lastPlayedMusicId = id;
      const picked = tracks.find(t => t.id === id);
      const name = picked?.name || music.choices?.[id] || id;
      toast(`音乐 · ${name}`, 900);
      renderMusic();
      refreshHomeWidgets();
      refreshStatusAndIsland();
    });
  });
}

// ============================================================================
// Sub-App 7: 漫游相机 (camera) + Async 内置「漫游相册」
// ============================================================================

function formatPhotoDate(raw) {
  if (!raw) return '刚刚';
  try {
    const d = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return String(raw);
  }
}

function resolveThumbSrc(item) {
  if (!item) return '';
  if (typeof item.thumbUrl === 'string' && item.thumbUrl) return item.thumbUrl;
  if (typeof item.thumb === 'string' && item.thumb) return item.thumb;
  if (typeof item.dataUrl === 'string' && item.dataUrl) return item.dataUrl;
  if (typeof item.url === 'string' && item.url) return item.url;
  const blob = item.thumbBlob || item.blob;
  if (blob instanceof Blob) {
    const u = URL.createObjectURL(blob);
    galleryObjectUrls.push(u);
    return u;
  }
  return '';
}

function launchPhotoMode(mode) {
  closePhone();
  if (typeof hooks.photoMode === 'function') {
    hooks.photoMode(mode);
  } else if (mode === 'scenic' && typeof hooks.photo === 'function') {
    hooks.photo();
  } else {
    hooks.share?.();
  }
}

function renderCamera() {
  activeApp = 'camera';
  const body = createPage('漫游相机');
  if (!body) return;

  body.innerHTML = `
    <button type="button" class="ph-cam-hero" data-cam-mode="group">
      <div>
        <strong>启动合影相机</strong>
        <small>自由构图 · 地标合影与纪念卡相框</small>
      </div>
      ${UI_SVG.shutter}
    </button>

    <div class="ph-cam-modes">
      <button type="button" class="ph-cam-mode" data-cam-mode="selfie">
        ${UI_SVG.selfie}
        <div><strong>近景自拍</strong><small>人物特写构图</small></div>
      </button>
      <button type="button" class="ph-cam-mode" data-cam-mode="scenic">
        ${UI_SVG.scenic}
        <div><strong>纯净风景</strong><small>无角色广角视野</small></div>
      </button>
    </div>

    <button type="button" class="ph-cam-quick" data-cam-quick>
      <span>快速保存当前画面 (PNG)</span>
      ${UI_SVG.download}
    </button>

    <div class="ph-sec-title"><span>漫游相册</span><span data-gallery-count>加载中…</span></div>
    <div data-gallery-host><div class="ph-empty">正在读取本地相册…</div></div>`;

  body.querySelectorAll('[data-cam-mode]').forEach(btn => {
    btn.addEventListener('click', () => launchPhotoMode(btn.dataset.camMode));
  });

  body.querySelector('[data-cam-quick]')?.addEventListener('click', () => {
    closePhone();
    hooks.photo?.();
  });

  const galleryHost = body.querySelector('[data-gallery-host]');
  const countEl = body.querySelector('[data-gallery-count]');

  if (typeof hooks.listGallery !== 'function') {
    if (countEl) countEl.textContent = '0 张';
    if (galleryHost) galleryHost.innerHTML = `<div class="ph-empty">拍下合影或风景后，照片会保存在本地漫游相册中。</div>`;
    return;
  }

  Promise.resolve()
    .then(() => hooks.listGallery())
    .then(items => {
      if (activeApp !== 'camera' || !galleryHost.isConnected) return;
      const list = Array.isArray(items) ? items : [];
      if (countEl) countEl.textContent = `${list.length} 张`;
      if (!list.length) {
        galleryHost.innerHTML = `<div class="ph-empty">相册还是空的。<br>点击上方「启动合影相机」留下大丰漫游纪念吧。</div>`;
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'ph-gallery-grid';
      for (const item of list) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'ph-photo-tile';
        const src = resolveThumbSrc(item);
        const place = item.place || item.landmark || item.location || item.title || '大丰漫游';
        const date = formatPhotoDate(item.createdAt || item.date || item.timestamp);
        tile.innerHTML = `
          ${src ? `<img class="ph-photo-img" src="${esc(src)}" alt="${esc(place)}" loading="lazy">` : `<div class="ph-photo-img"></div>`}
          <div class="ph-photo-meta">
            <strong>${esc(place)}</strong>
            <small>${esc(date)}</small>
          </div>`;
        tile.addEventListener('click', () => {
          closePhone();
          hooks.openGalleryPhoto?.(item.id);
        });
        grid.appendChild(tile);
      }
      galleryHost.replaceChildren(grid);
    })
    .catch(() => {
      if (activeApp !== 'camera' || !galleryHost.isConnected) return;
      if (countEl) countEl.textContent = '—';
      galleryHost.innerHTML = `<div class="ph-empty">读取本地相册失败，请稍后重试。</div>`;
    });
}

// ============================================================================
// App Router
// ============================================================================

function openApp(id) {
  if (!id) {
    goHome();
    return;
  }
  if (id === 'map') {
    closePhone();
    hooks.map?.();
    return;
  }
  if (id === 'avatar') {
    closePhone();
    hooks.avatar?.();
    return;
  }
  if (id === 'fishing') {
    closePhone();
    hooks.openFishing?.('dex');
    return;
  }
  if (id === 'minigame') {
    closePhone();
    hooks.openMiniGame?.();
    return;
  }
  if (id === 'npcs') {
    closePhone();
    hooks.openNpcs?.();
    return;
  }
  if (id === 'passport') {
    closePhone();
    hooks.openPassport?.();
    return;
  }
  if (id === 'capsule') {
    closePhone();
    hooks.openCapsule?.();
    return;
  }
  if (id === 'chalkboard') {
    closePhone();
    hooks.openChalkboard?.();
    return;
  }
  if (id === 'recorder') {
    closePhone();
    hooks.toggleRecorder?.();
    return;
  }
  if (id === 'fun') {
    closePhone();
    hooks.openFun?.('hunt');
    return;
  }
  if (id === 'races') {
    closePhone();
    hooks.openRaces?.();
    return;
  }
  if (id === 'life') {
    closePhone();
    hooks.openLife?.('food');
    return;
  }
  if (id === 'pets') {
    closePhone();
    hooks.openPets?.();
    return;
  }
  if (id === 'quality') {
    closePhone();
    hooks.openQuality?.();
    return;
  }
  if (id === 'savecode') {
    closePhone();
    hooks.openSaveCode?.();
    return;
  }
  if (id === 'watercraft') {
    closePhone();
    hooks.openWaterCraft?.();
    return;
  }
  if (id === 'glider') {
    closePhone();
    hooks.openSkyGlider?.();
    return;
  }
  if (id === 'drone') {
    closePhone();
    hooks.launchDrone?.('free');
    return;
  }
  if (id === 'romance') {
    closePhone();
    hooks.openRomance?.();
    return;
  }
  if (id === 'toys') {
    closePhone();
    hooks.openToys?.();
    return;
  }
  if (id === 'chaos') {
    closePhone();
    hooks.openChaos?.();
    return;
  }
  if (id === 'gigs') {
    closePhone();
    hooks.openCrazyGigs?.();
    return;
  }
  if (id === 'nightlife') {
    closePhone();
    hooks.openNightlife?.();
    return;
  }
  if (id === 'tycoon') {
    closePhone();
    hooks.openTycoon?.();
    return;
  }
  if (id === 'guandan') {
    closePhone();
    hooks.openGuandan?.();
    return;
  }
  if (id === 'midnight') {
    closePhone();
    hooks.openMidnight?.();
    return;
  }
  if (id === 'arcade') {
    closePhone();
    hooks.openArcade?.();
    return;
  }
  if (id === 'unstuck') {
    closePhone();
    hooks.unstuckPlayer?.();
    return;
  }
  const routes = {
    ride: renderRide,
    bus: renderBus,
    camera: renderCamera,
    music: renderMusic,
    time: renderTime,
    season: renderSeason,
    weather: renderWeather,
  };
  (routes[id] || goHome)();
}

// ============================================================================
// DOM Shell Builder
// ============================================================================

function buildPhoneShell() {
  if (!root) return;
  root.innerHTML = `
    <div class="ph-device">
      <span class="ph-hw ph-hw-action" aria-hidden="true"></span>
      <span class="ph-hw ph-hw-vol1" aria-hidden="true"></span>
      <span class="ph-hw ph-hw-vol2" aria-hidden="true"></span>
      <button type="button" class="ph-hw ph-hw-pwr" data-ph-power aria-label="锁屏并收起手机"></button>
      <div class="ph-frame">
        <div class="ph-screen">
          <div class="ph-status">
            <span class="ph-clock" data-ph-clock>09:20</span>
            <button type="button" class="ph-island" data-ph-island aria-label="灵动岛状态"></button>
            <div class="ph-status-right">
              ${UI_SVG.signal}
              <span class="ph-5g">5G</span>
              ${UI_SVG.battery}
              <button type="button" id="phoneClose" class="close ph-close" aria-label="关闭手机">${UI_SVG.close}</button>
            </div>
          </div>
          <div class="ph-stage">
            <div id="phoneHome" class="ph-home">
              <div class="ph-widgets">
                <div class="ph-widget" data-widget="weather" role="button" tabindex="0" aria-label="大丰实况，点击打开天气台"></div>
                <div class="ph-widget" data-widget="radio" role="button" tabindex="0" aria-label="漫游电台，点击打开漫游音乐"></div>
              </div>
              <div class="ph-pager">
                <div class="ph-pager-viewport" data-ph-pager-viewport>
                  <div class="ph-pager-track" data-ph-pager-track>
                    ${HOME_PAGES.map((apps, pageIdx) => `
                      <div class="ph-grid-page" data-ph-page="${pageIdx}" aria-label="主屏第 ${pageIdx + 1} 页：${esc(HOME_PAGE_LABELS[pageIdx] || '')}">
                        ${apps.map(app => `
                          <button type="button" class="ph-app" data-phone-app="${app.id}" aria-label="${esc(app.label)}">
                            <span class="ph-app-ico-wrap">
                              <span class="ph-app-ico ph-ico-${app.id}">${appIconSvg(app.id)}</span>
                              <span class="ph-app-badge" data-app-badge="${app.id}" hidden></span>
                            </span>
                            <span class="ph-app-lbl" data-app-lbl="${app.id}">${esc(app.label)}</span>
                          </button>`).join('')}
                      </div>`).join('')}
                  </div>
                </div>
                <div class="ph-page-nav" role="tablist" aria-label="主屏分页">
                  <div class="ph-page-pill">
                    <button type="button" class="ph-page-arrow" data-ph-page-prev aria-label="上一页">${UI_SVG.chevronLeft}</button>
                    <div class="ph-page-dots">
                      ${HOME_PAGES.map((_, idx) => `
                        <button type="button" class="ph-page-dot${idx === 0 ? ' active' : ''}" data-ph-page-dot="${idx}" role="tab" aria-selected="${idx === 0}" aria-label="第 ${idx + 1} 页：${esc(HOME_PAGE_LABELS[idx] || '')}"></button>`).join('')}
                    </div>
                    <button type="button" class="ph-page-arrow" data-ph-page-next aria-label="下一页">${UI_SVG.chevronRight}</button>
                  </div>
                </div>
              </div>
              <div class="ph-dock" aria-label="常用快捷应用">
                ${DOCK_APPS.map(id => {
                  const app = HOME_APPS.find(a => a.id === id);
                  return `<button type="button" class="ph-dock-btn" data-phone-app="${id}" aria-label="${esc(app?.label || id)}" title="${esc(app?.label || id)}">
                    <span class="ph-app-ico ph-ico-${id}">${appIconSvg(id)}</span>
                  </button>`;
                }).join('')}
              </div>
            </div>
            <div id="phoneContent" class="ph-content" hidden></div>
          </div>
          <div class="ph-homebar-wrap">
            <button type="button" class="ph-homebar" data-ph-homebar aria-label="返回主屏或收起手机"></button>
          </div>
        </div>
      </div>
    </div>`;

  homeEl = root.querySelector('#phoneHome');
  contentEl = root.querySelector('#phoneContent');
  clockEl = root.querySelector('[data-ph-clock]');
  islandEl = root.querySelector('[data-ph-island]');

  // Wire app grid & dock buttons (guard against click immediately after horizontal swipe)
  root.querySelectorAll('[data-phone-app]').forEach(btn => {
    btn.addEventListener('click', e => {
      if (suppressAppClick) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      openApp(btn.dataset.phoneApp);
    });
  });

  // Wire Home Screen 3-Page Pagination Dots, Subtle Arrows, Swipe & Trackpad Wheel
  homeEl.querySelectorAll('[data-ph-page-dot]').forEach(dot => {
    dot.addEventListener('click', () => setHomePage(Number(dot.dataset.phPageDot)));
  });
  homeEl.querySelector('[data-ph-page-prev]')?.addEventListener('click', () => setHomePage(homePage - 1));
  homeEl.querySelector('[data-ph-page-next]')?.addEventListener('click', () => setHomePage(homePage + 1));

  const pagerViewport = homeEl.querySelector('[data-ph-pager-viewport]');
  const pagerTrack = homeEl.querySelector('[data-ph-pager-track]');
  if (pagerViewport && pagerTrack) {
    let swipeState = null;
    let wheelLockUntil = 0;

    pagerViewport.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      swipeState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        startTime: performance.now(),
        dragging: false,
        dx: 0,
      };
    });

    pagerViewport.addEventListener('pointermove', e => {
      if (!swipeState || e.pointerId !== swipeState.pointerId) return;
      const dx = e.clientX - swipeState.startX;
      const dy = e.clientY - swipeState.startY;

      if (!swipeState.dragging) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.1) {
          swipeState = null;
          return;
        }
        swipeState.dragging = true;
        pagerViewport.classList.add('dragging');
        pagerTrack.classList.add('dragging');
        try { pagerViewport.setPointerCapture(e.pointerId); } catch {}
      }

      swipeState.dx = dx;
      const width = Math.max(1, pagerViewport.clientWidth);
      const maxPage = HOME_PAGES.length - 1;
      let effDx = dx;
      if ((homePage === 0 && dx > 0) || (homePage === maxPage && dx < 0)) {
        effDx = dx * 0.28; // Rubber-band edge resistance
      }
      const basePx = -homePage * width;
      pagerTrack.style.transform = `translate3d(${basePx + effDx}px, 0, 0)`;
    });

    const finishSwipe = e => {
      if (!swipeState || e.pointerId !== swipeState.pointerId) return;
      const st = swipeState;
      swipeState = null;
      if (!st.dragging) return;

      pagerViewport.classList.remove('dragging');
      pagerTrack.classList.remove('dragging');
      try {
        if (pagerViewport.hasPointerCapture?.(e.pointerId)) {
          pagerViewport.releasePointerCapture(e.pointerId);
        }
      } catch {}

      const dt = Math.max(1, performance.now() - st.startTime);
      const velocity = Math.abs(st.dx) / dt;
      const threshold = Math.min(54, pagerViewport.clientWidth * 0.18);
      if (st.dx < -threshold || (st.dx < -20 && velocity > 0.35)) {
        setHomePage(homePage + 1);
      } else if (st.dx > threshold || (st.dx > 20 && velocity > 0.35)) {
        setHomePage(homePage - 1);
      } else {
        setHomePage(homePage);
      }

      suppressAppClick = true;
      setTimeout(() => { suppressAppClick = false; }, 60);
    };

    pagerViewport.addEventListener('pointerup', finishSwipe);
    pagerViewport.addEventListener('pointercancel', finishSwipe);

    pagerViewport.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 22) return;
      const now = performance.now();
      if (now < wheelLockUntil) return;
      wheelLockUntil = now + 320;
      e.preventDefault();
      if (e.deltaX > 0) setHomePage(homePage + 1);
      else setHomePage(homePage - 1);
    }, { passive: false });
  }
  setHomePage(homePage, { animate: false });

  // Wire Dynamic Island click
  islandEl?.addEventListener('click', () => {
    openApp(islandEl.dataset.targetApp || 'time');
  });

  // Wire Home Live Widgets (delegated for inner interactive pills)
  const wxWidget = homeEl.querySelector('[data-widget="weather"]');
  wxWidget?.addEventListener('click', () => openApp('weather'));
  wxWidget?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp('weather'); }
  });

  const radioWidget = homeEl.querySelector('[data-widget="radio"]');
  radioWidget?.addEventListener('click', e => {
    if (e.target.closest('[data-widget-sound]')) {
      e.stopPropagation();
      doToggleSound();
      refreshHomeWidgets();
      refreshStatusAndIsland();
      return;
    }
    if (e.target.closest('[data-widget-next]')) {
      e.stopPropagation();
      cycleTrack();
      return;
    }
    openApp('music');
  });
  radioWidget?.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openApp('music'); }
  });

  // Wire close pill, power button, and home indicator bar
  const closeBtn = root.querySelector('#phoneClose');
  closeBtn?.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    closePhone();
  });
  root.querySelector('[data-ph-power]')?.addEventListener('click', () => closePhone());
  root.querySelector('[data-ph-homebar]')?.addEventListener('click', () => {
    if (activeApp) goHome();
    else if (homePage > 0) setHomePage(0);
    else closePhone();
  });
}

function blurInsidePhone() {
  if (!root) return;
  const active = document.activeElement;
  if (active && root.contains(active) && typeof active.blur === 'function') {
    active.blur();
  }
}

// ============================================================================
// Public Exports
// ============================================================================

export function initPhone(opts = {}) {
  hooks = opts || {};
  toast = opts.toast || (() => {});
  dirty = opts.dirty || (() => {});
  root = document.getElementById('phonePanel');
  if (!root) return;

  injectStyles();
  buildPhoneShell();
  lastVisualKey = '';
  lastIslandKey = '';
  lastTilesKey = '';
  applyWallpaperPalette();
  refreshStatusAndIsland();
  refreshHomeWidgets();
  refreshHomeTiles();

  if (listenersBound) return;
  listenersBound = true;

  root.addEventListener('click', e => {
    if (e.target === root) closePhone();
  });

  root.addEventListener('close', () => {
    clearGalleryUrls();
    activeApp = null;
    homePage = 0;
    draggingSlider = false;
    if (homeEl) homeEl.hidden = false;
    setHomePage(0, { animate: false });
    if (contentEl) {
      contentEl.hidden = true;
      contentEl.replaceChildren();
    }
    hooks.onClose?.();
    dirty();
    const triggerBtn = document.getElementById('phoneBtn');
    if (document.activeElement === triggerBtn) triggerBtn.blur();
  });

  document.getElementById('phoneBtn')?.addEventListener('click', e => {
    e.preventDefault();
    if (root.open) closePhone();
    else openPhone();
  });

  document.addEventListener('keydown', e => {
    if (e.code === 'F2') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (root.open) closePhone();
      else openPhone();
    } else if (e.code === 'Escape' && root.open) {
      e.preventDefault();
      e.stopImmediatePropagation();
      closePhone();
    } else if (root.open && !activeApp && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      e.preventDefault();
      setHomePage(e.code === 'ArrowRight' ? homePage + 1 : homePage - 1);
    }
  });
}

export function openPhone(initialApp = null) {
  if (!root) return false;
  if (root.open) {
    if (initialApp) {
      openApp(initialApp);
      return true;
    }
    return false;
  }

  // Let main.js unlock pointer lock, clear movement keys, and close other modals.
  hooks.onOpen?.();
  lastIslandKey = '';
  lastTilesKey = '';
  refreshStatusAndIsland();
  refreshHomeWidgets();
  refreshHomeTiles();

  root.showModal();
  blurInsidePhone();
  requestAnimationFrame(blurInsidePhone);

  if (initialApp) openApp(initialApp);
  else goHome();

  dirty();
  return true;
}

export function closePhone() {
  if (root?.open) root.close();
}

export function setPhoneEnvironment({ night = false, sunset = false, weather = 'clear', season = 1, clockMinutes, solar } = {}) {
  const nextNight = !!night;
  const nextSunset = !!sunset;
  const nextWeather = weather || 'clear';
  const nextSeason = Number.isInteger(season) && season >= 0 && season <= 3 ? season : env.season;

  env.night = nextNight;
  env.sunset = nextSunset;
  env.weather = nextWeather;
  env.season = nextSeason;
  if (Number.isFinite(clockMinutes)) env.clockMinutes = normMin(clockMinutes);
  else if (solar && Number.isFinite(solar.minutes)) env.clockMinutes = normMin(solar.minutes);
  if (solar) env.solar = solar;

  if (!root) return;

  const visualKey = `${+nextNight}|${+nextSunset}|${nextWeather}|${nextSeason}`;
  if (visualKey !== lastVisualKey) {
    lastVisualKey = visualKey;
    applyWallpaperPalette();
    if (root.open && !activeApp) refreshHomeWidgets();
  }

  // Only update live clock/solar DOM while phone is actually open and minute changed.
  if (!root.open) return;
  const curMin = Number.isFinite(clockMinutes) || Number.isFinite(solar?.minutes)
    ? env.clockMinutes
    : getClockMinutes();
  const recNow = getRecordingActive();
  if (curMin !== lastRenderedClockMin) {
    lastRenderedClockMin = curMin;
    if (clockEl) clockEl.textContent = fmtClock(curMin);
    if (activeApp === 'time' && !draggingSlider) {
      updateTimePageVisuals(curMin);
    } else if (!activeApp) {
      refreshHomeWidgets();
    }
    refreshStatusAndIsland();
  } else if (recNow !== (islandEl?.dataset.targetApp === 'recorder')) {
    refreshStatusAndIsland();
  }
  if (!activeApp) refreshHomeTiles();
}

export const phoneOpen = () => !!root?.open;
