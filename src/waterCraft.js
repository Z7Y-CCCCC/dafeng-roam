// Dafeng Roam — 「大丰水上乐园 · 萌萌大黄鸭船 / 白天鹅船 / 极速水上摩托艇」
// Turns every river, canal, campus lake and coastal bay across Dafeng into a playable 3D water playground.
// Pure Three.js stylized watercraft, fluid water buoyancy & drift physics, 40-particle pooled spray VFX,
// procedural WebAudio water & hydro-jet engine synthesis, and Apple-Light HUD & Pier Hub Modal.

import { T, scene as defaultScene, cam as defaultCam, sim as defaultSim } from './gfx.js';
import { PI, TAU, clamp, mix, inPoly, pools, groundHeight } from './layout.js';
import { terrainY } from './terrain.js';
import { rivers, wet, onRoad, collisionCity, bin, d2, withinSchool, townBounds, norm } from './town.js';
import { isWaterAt, waterSurfaceY, waterTypeAt, FISHING_SPOTS } from './fishingSpots.js';
import { remoteMeta } from './remoteAttractions.js';
import { soundEnabled as defaultSoundEnabled } from './audio.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Unicode Emojis) ----------
const ICONS = {
  duck: '<path d="M5 14.5c0 3 2.8 4.8 7.2 4.8 4.6 0 7.3-2 7.3-5.2 0-1.4-.6-2.4-1.6-2.9l-2.3.5c-1.4.3-2.5-.5-2.6-1.9l-.1-1.3c0-2-1.5-3.5-3.5-3.5-1.9 0-3.3 1.4-3.3 3.2 0 .5.1 1 .3 1.4l-2.1.6c-.4.1-.6.6-.3.9l1.4 1.1c-.3.7-.4 1.5-.4 2.3z"/><circle cx="9.2" cy="8.2" r=".7" fill="currentColor" stroke="none"/><path d="M9.8 14.2c1.6.6 3.5.5 5-.4"/>',
  swan: '<path d="M4.5 16.5c1.5 2 4.2 2.8 7.8 2.8 4.2 0 7.2-1.8 7.2-4.8 0-1.6-.9-2.8-2.4-3.2l-3.4.9c-1.4.4-2.5-.3-2.9-1.6-.6-1.9-.6-4.2.5-5.3.7-.7 1.8-.8 2.5-.2.5.4.7 1.1.4 1.7l1.8.6"/><path d="M9.8 15.2c2.2.3 4.4-.2 6.2-1.5"/><path d="M12.4 3.2l.8 1.2 1.1-.7.2 1.3"/>',
  jetski: '<path d="M3 15.5l2.8-3.8 5.2-.9 2.4-2.8h3.4l-1.3 2.5 5.5 2.5-1.2 2.5H3z"/><path d="M4.5 18.2c2.2.8 4.6.8 6.8 0 2.2-.8 4.6-.8 6.8 0 1 .4 2 .4 2.9.1"/><path d="M13.5 8l1.6-2.5h2.2"/>',
  wave: '<path d="M3 13c1.8-1.6 3.6-1.6 5.4 0s3.6 1.6 5.4 0 3.6-1.6 5.4 0"/><path d="M3 17.5c1.8-1.6 3.6-1.6 5.4 0s3.6 1.6 5.4 0 3.6-1.6 5.4 0"/><path d="M6 8.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0"/>',
  camera: '<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.2-2h4.6l1.2 2h2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3"/>',
  anchor: '<circle cx="12" cy="5.5" r="2"/><path d="M12 7.5V20M7 11h10M5.5 14.5A6.5 6.5 0 0 0 12 20a6.5 6.5 0 0 0 6.5-5.5"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 1 0 5.5 10c0 5.4 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.2"/>',
  bolt: '<path d="M13 2.5L4.5 13h6.5L9.5 21.5 19.5 11H13z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.4 13.4 8.5 15.5 10.6 10.6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  shore: '<path d="M4 17.5h16M7 14l5-6 5 6M12 8v9.5"/>'
};

function svg(name, size = 16) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.wave}</svg>`;
}

// ---------- Watercraft Catalog ----------
export const WATER_CRAFTS = [
  {
    id: 'duck',
    name: '巨型萌萌大黄鸭脚踏船',
    shortName: '大黄鸭',
    tagline: '圆滚暖黄萌鸭造型 · 双人遮阳篷与后置旋转水车',
    tags: ['双人遮阳篷', '扑腾小翅膀', '后置水车'],
    maxKmh: 24,
    boostKmh: 28,
    maxSpeed: 24 / 3.6,
    boostSpeed: 28 / 3.6,
    revSpeed: 3.2,
    accel: 6.2,
    boostAccel: 8.4,
    drag: 2.35,
    latGrip: 6.5,
    driftGrip: 4.8,
    turnRate: 1.95,
    idleTurnFactor: 0.72,
    bankMax: 0.14,
    pitchAccel: 0.045,
    bobAmp: 0.055,
    bobFreq: 2.15,
    hullRadius: 1.35,
    seatOffsetY: 0.62,
    seatOffsetZ: 0.18,
    camDist: 5.8,
    camHeight: 2.55,
    camLookY: 0.95,
    fovBase: 62,
    fovBoost: 4,
    swatch: '#F7C427',
    accent: '#FF7A1A',
    icon: 'duck'
  },
  {
    id: 'swan',
    name: '优雅白天鹅湖畔游船',
    shortName: '白天鹅',
    tagline: '修长雪白S形鹅颈配金色小皇冠 · 湖畔日落合影焦点',
    tags: ['金色小皇冠', '层叠羽翼', '日落自拍'],
    maxKmh: 26,
    boostKmh: 31,
    maxSpeed: 26 / 3.6,
    boostSpeed: 31 / 3.6,
    revSpeed: 3.4,
    accel: 6.6,
    boostAccel: 9.2,
    drag: 2.1,
    latGrip: 6.2,
    driftGrip: 4.4,
    turnRate: 1.85,
    idleTurnFactor: 0.68,
    bankMax: 0.16,
    pitchAccel: 0.052,
    bobAmp: 0.048,
    bobFreq: 1.9,
    hullRadius: 1.4,
    seatOffsetY: 0.58,
    seatOffsetZ: 0.25,
    camDist: 6.2,
    camHeight: 2.7,
    camLookY: 1.05,
    fovBase: 62,
    fovBoost: 5,
    swatch: '#F4F6FA',
    accent: '#E8B949',
    icon: 'swan'
  },
  {
    id: 'jetski',
    name: '海风极速水上摩托艇',
    shortName: '摩托艇',
    tagline: '流线白蓝珊瑚运动艇身 · Shift 双喷水口冲刺漂移 78 km/h',
    tags: ['78 km/h 极速', 'Shift 喷射尾浪', '侧滑甩尾'],
    maxKmh: 58,
    boostKmh: 78,
    maxSpeed: 58 / 3.6,
    boostSpeed: 78 / 3.6,
    revSpeed: 5.6,
    accel: 16.5,
    boostAccel: 26.5,
    drag: 1.75,
    latGrip: 4.2,
    driftGrip: 1.65,
    turnRate: 2.65,
    idleTurnFactor: 0.48,
    bankMax: 0.36,
    pitchAccel: 0.135,
    bobAmp: 0.04,
    bobFreq: 2.8,
    hullRadius: 1.2,
    seatOffsetY: 0.66,
    seatOffsetZ: 0.14,
    camDist: 5.2,
    camHeight: 2.15,
    camLookY: 0.85,
    fovBase: 64,
    fovBoost: 12,
    swatch: '#0066CC',
    accent: '#FF5A3C',
    icon: 'jetski'
  }
];

const CRAFT_BY_ID = Object.fromEntries(WATER_CRAFTS.map(c => [c.id, c]));

// ---------- Bridge-Passing Navigable Water Detection ----------
function isInRiverChannel(x, z, inset = 0.65) {
  const list = bin(x, z).rivers;
  if (!list || !list.length) return false;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    const half = Math.max(1.4, s.w * 0.5 - inset);
    if (d2(s, x, z) < half * half) return true;
  }
  return false;
}

function isUnderRemoteBridge(x, z) {
  const dm = remoteMeta('daymoon');
  if (dm && Math.abs(x - dm.x) <= dm.w * 0.5 && Math.abs(z - dm.z) <= dm.d * 0.5) {
    const lx = x - dm.x;
    const lz = z - dm.z;
    // Allow gliding right under the Daymoon Lake bridge span
    if (Math.abs(lx) <= 6.0 && Math.abs(lz + 64) <= 44) return true;
  }
  return false;
}

function isNavigableWater(x, z, pad = 0) {
  if (isWaterAt(x, z, pad)) return true;
  if (isInRiverChannel(x, z, Math.max(0.45, 0.72 - pad))) return true;
  if (isUnderRemoteBridge(x, z)) return true;
  return false;
}

function waterBodyLabelAt(x, z) {
  const dm = remoteMeta('daymoon');
  if (dm && Math.abs(x - dm.x) <= dm.w * 0.5 + 20 && Math.abs(z - dm.z) <= dm.d * 0.5 + 20) return '日月湖';
  const port = remoteMeta('port');
  if (port && Math.abs(x - port.x) <= port.w * 0.5 + 20 && Math.abs(z - port.z) <= port.d * 0.5 + 20) return '大丰港海湾';
  const milu = remoteMeta('milu');
  if (milu && Math.abs(x - milu.x) <= milu.w * 0.5 + 20 && Math.abs(z - milu.z) <= milu.d * 0.5 + 20) return '中华麋鹿园湿地';
  const wild = remoteMeta('wild');
  if (wild && Math.abs(x - wild.x) <= wild.w * 0.5 + 20 && Math.abs(z - wild.z) <= wild.d * 0.5 + 20) return '黄海野鹿荡湿地';
  if (withinSchool(x, z)) return z < -260 ? '丰中北园湖' : '丰中明德湖';
  let best = null;
  let bestD2 = Infinity;
  for (const r of bin(x, z).rivers) {
    const dd = d2(r, x, z);
    if (dd < bestD2) {
      bestD2 = dd;
      best = r;
    }
  }
  if (best && bestD2 < (best.w * 0.5 + 22) ** 2 && best.name) return best.name;
  const t = waterTypeAt(x, z);
  return t === 'port' ? '大丰港海域' : t === 'lake' ? '大丰湖畔' : '大丰水域';
}

// ---------- Verified Launch Docks Across Dafeng ----------
function buildWaterDocks() {
  // 1. 二卯酉河 · 人民桥亲水码头 (resolved directly on the real 二卯酉河 centerline!)
  let ermyWaterX = 2748;
  let ermyWaterZ = 852;
  let ermyYaw = -PI * 0.5;
  let ermyBankX = 2789.38;
  let ermyBankZ = 874.35;

  const ermySpot = FISHING_SPOTS.find(s => s.id === 'ermy-renmin');
  if (ermySpot) {
    ermyBankX = ermySpot.x;
    ermyBankZ = ermySpot.z;
  }

  let bestSeg = null;
  let bestDist = Infinity;
  for (const seg of rivers) {
    if (seg.name !== '二卯酉河' || seg.L < 18) continue;
    const dist = Math.hypot(seg.x - 2735, seg.z - 858);
    if (dist < bestDist) {
      bestDist = dist;
      bestSeg = seg;
    }
  }
  if (bestSeg) {
    const pt = bestSeg.point(bestSeg.L * 0.5, 0);
    ermyWaterX = +pt.x.toFixed(2);
    ermyWaterZ = +pt.z.toFixed(2);
    // Point along the river toward 人民桥 (~2630, 855)
    const dirSign = bestSeg.u <= 0 ? 1 : -1;
    ermyYaw = Math.atan2(bestSeg.u * dirSign, -(bestSeg.v * dirSign));
  }

  // 2. 丰中明德湖 (verified open center inside pools[0])
  let campusWaterX = -96;
  let campusWaterZ = -36;
  if (!isWaterAt(campusWaterX, campusWaterZ, -1.5)) {
    const poly = pools[0] || [];
    if (poly.length) {
      let sx = 0, sz = 0;
      for (const [px, pz] of poly) { sx += px; sz += pz; }
      campusWaterX = +(sx / poly.length).toFixed(2);
      campusWaterZ = +(sz / poly.length).toFixed(2);
    }
  }
  const campusSpot = FISHING_SPOTS.find(s => s.id === 'campus-south-lake');

  // 3. 日月湖 (1800-mu scenic open lake)
  const dm = remoteMeta('daymoon');
  const dmWaterX = dm ? +(dm.x - 135).toFixed(2) : 26576.7;
  const dmWaterZ = dm ? +(dm.z - 115).toFixed(2) : -3021.8;
  const dmBankX = dm ? +(dm.x + 18).toFixed(2) : 26729.7;
  const dmBankZ = dm ? +(dm.z - 11).toFixed(2) : -2917.8;

  // 4. 大丰港海湾 (Yellow Sea deepwater basin)
  const port = remoteMeta('port');
  const portWaterX = port ? +(port.x + 95).toFixed(2) : 33253;
  const portWaterZ = port ? +(port.z - 280).toFixed(2) : -5185;
  const portBankX = port ? +(port.x + 6.2).toFixed(2) : 33164.2;
  const portBankZ = port ? +(port.z - 242).toFixed(2) : -5147;

  return [
    {
      id: 'nearest',
      name: '当前最近水域',
      subtitle: '自动搜索 45m 内真实河湖，若在内陆则直达人民桥码头',
      tag: '智能下水',
      dynamic: true
    },
    {
      id: 'ermy-renmin',
      name: '二卯酉河 · 人民桥',
      subtitle: '穿行人民桥与大华路拱桥 · 城市滨河黄金航道',
      tag: '推荐航道',
      waterX: ermyWaterX,
      waterZ: ermyWaterZ,
      yaw: ermyYaw,
      bankX: ermyBankX,
      bankZ: ermyBankZ
    },
    {
      id: 'campus-lake',
      name: '丰中明德湖',
      subtitle: '大丰中学垂柳南湖 · 大黄鸭与白天鹅浪漫慢游',
      tag: '校园静湖',
      waterX: campusWaterX,
      waterZ: campusWaterZ,
      yaw: -PI * 0.45,
      bankX: campusSpot ? campusSpot.x : -98,
      bankZ: campusSpot ? campusSpot.z : -7.5
    },
    {
      id: 'daymoon',
      name: '日月湖',
      subtitle: '1800 亩开阔明镜湖面 · 极速摩托艇放肆漂移',
      tag: '宽阔大湖',
      remoteId: 'daymoon',
      waterX: dmWaterX,
      waterZ: dmWaterZ,
      yaw: 0.82,
      bankX: dmBankX,
      bankZ: dmBankZ
    },
    {
      id: 'dafeng-port',
      name: '大丰港海湾',
      subtitle: '黄海深水泊位海湾 · 迎风踏浪 78 km/h 疾驰',
      tag: '蔚蓝海湾',
      remoteId: 'port',
      waterX: portWaterX,
      waterZ: portWaterZ,
      yaw: -0.75,
      bankX: portBankX,
      bankZ: portBankZ
    }
  ];
}

const WATER_DOCKS = buildWaterDocks();
const DOCK_BY_ID = Object.fromEntries(WATER_DOCKS.map(d => [d.id, d]));

function findNearestWaterPoint(px, pz, maxRadius = 45) {
  if (isNavigableWater(px, pz, -0.4)) {
    return { x: px, z: pz, dist: 0, label: waterBodyLabelAt(px, pz) };
  }
  const steps = [2.5, 4.5, 7, 10, 14, 18, 23, 28, 34, 40, maxRadius];
  for (const r of steps) {
    if (r > maxRadius + 0.01) break;
    const n = r <= 10 ? 16 : 28;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const wx = px + Math.sin(a) * r;
      const wz = pz - Math.cos(a) * r;
      if (!isNavigableWater(wx, wz, -0.55)) continue;
      // Nudge slightly further into open water so hull isn't wedged against the bank
      let bestX = wx;
      let bestZ = wz;
      const dx = Math.sin(a);
      const dz = -Math.cos(a);
      for (const extra of [2.6, 1.6, 0.8]) {
        const tx = wx + dx * extra;
        const tz = wz + dz * extra;
        if (isNavigableWater(tx, tz, -0.9)) {
          bestX = tx;
          bestZ = tz;
          break;
        }
      }
      return {
        x: +bestX.toFixed(2),
        z: +bestZ.toFixed(2),
        dist: +r.toFixed(1),
        yaw: a,
        label: waterBodyLabelAt(bestX, bestZ)
      };
    }
  }
  return null;
}

function isRemoteSiteAt(x, z) {
  for (const id of ['daymoon', 'port', 'milu', 'wild']) {
    const m = remoteMeta(id);
    if (m && Math.abs(x - m.x) <= m.w * 0.5 + 16 && Math.abs(z - m.z) <= m.d * 0.5 + 16) return m;
  }
  return null;
}

function isDryWalkableBank(x, z, allowRoad = false) {
  if (isWaterAt(x, z, 0.65)) return false;
  if (isInRiverChannel(x, z, -0.45)) return false;
  if (wet(x, z, 0.55)) return false;
  const remote = isRemoteSiteAt(x, z);
  if (remote) {
    return townBounds(x, z, 0.5) && !isWaterAt(x, z, 0.45);
  }
  if (!allowRoad && onRoad(x, z, 1.35)) return false;
  if (collisionCity(x, z, 0.45, 0)) return false;
  if (withinSchool(x, z)) {
    for (const poly of pools) {
      if (inPoly(x, z, poly)) return false;
    }
  }
  return true;
}

function findSafeDryBank(x, z, yaw, fallbackBank = null) {
  // Pass 1: clean off-road riverbank / promenade
  // Pass 2: allow roadside walkways if canal runs tightly beside a road
  for (const allowRoad of [false, true]) {
    for (let r = 2.5; r <= 38; r += r < 10 ? 1.5 : 3.0) {
      const n = r <= 12 ? 20 : 28;
      for (let i = 0; i < n; i++) {
        // Prefer stepping out to starboard, port, or bow first
        const a = yaw + (i % 2 === 0 ? 1 : -1) * Math.floor((i + 1) / 2) * (TAU / n);
        const bx = x + Math.sin(a) * r;
        const bz = z - Math.cos(a) * r;
        if (isDryWalkableBank(bx, bz, allowRoad)) {
          return {
            x: +bx.toFixed(2),
            z: +bz.toFixed(2),
            h: isRemoteSiteAt(bx, bz) ? 0.24 : +groundHeight(bx, bz, 0).toFixed(3),
            yaw: norm(a)
          };
        }
      }
    }
  }
  if (fallbackBank && Number.isFinite(fallbackBank.x) && Number.isFinite(fallbackBank.z)) {
    return {
      x: fallbackBank.x,
      z: fallbackBank.z,
      h: isRemoteSiteAt(fallbackBank.x, fallbackBank.z) ? 0.24 : +groundHeight(fallbackBank.x, fallbackBank.z, 0).toFixed(3),
      yaw
    };
  }
  const ermy = DOCK_BY_ID['ermy-renmin'];
  return { x: ermy.bankX, z: ermy.bankZ, h: +groundHeight(ermy.bankX, ermy.bankZ, 0).toFixed(3), yaw: 0 };
}

function estimateBankNormal(x, z) {
  let nx = 0;
  let nz = 0;
  let hits = 0;
  const r = 1.85;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const sx = Math.sin(a);
    const sz = -Math.cos(a);
    if (isNavigableWater(x + sx * r, z + sz * r, -0.35)) {
      nx += sx;
      nz += sz;
      hits++;
    }
  }
  const len = Math.hypot(nx, nz);
  if (hits > 0 && len > 0.01) return { x: nx / len, z: nz / len };
  return null;
}

// ---------- 3D Watercraft Sculpting (Pure Three.js, Crisp Stylized Craft) ----------
function stdMat(hex, roughness = 0.32, metalness = 0.05, extra = {}) {
  return new T.MeshStandardMaterial({
    color: new T.Color(hex),
    roughness,
    metalness,
    ...extra
  });
}

function addPart(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function buildStylizedCaptain(sporty = false) {
  const g = new T.Group();
  const skinMat = stdMat('#F7D2B8', 0.65, 0.0);
  const hairMat = stdMat('#272326', 0.72, 0.04);
  const topMat = stdMat(sporty ? '#0066CC' : '#FFFFFF', 0.55, 0.04);
  const vestMat = stdMat(sporty ? '#FF5A3C' : '#3B82F6', 0.45, 0.05);
  const hatMat = stdMat(sporty ? '#1D1D1F' : '#F3DFC1', 0.68, 0.02);
  const bandMat = stdMat(sporty ? '#FF5A3C' : '#0066CC', 0.45, 0.05);

  // Torso & life vest
  addPart(g, new T.CapsuleGeometry(0.18, 0.28, 6, 12), topMat, 0, 0.34, 0, sporty ? -0.22 : -0.04, 0, 0, 1.05, 1, 0.82);
  addPart(g, new T.BoxGeometry(0.39, 0.34, 0.28), vestMat, 0, 0.36, 0, sporty ? -0.22 : -0.04, 0, 0);

  // Arms reaching gently forward
  const armGeo = new T.CapsuleGeometry(0.06, 0.30, 5, 8);
  addPart(g, armGeo, skinMat, -0.23, 0.34, sporty ? -0.22 : -0.14, sporty ? -1.18 : -0.82, 0, 0.14);
  addPart(g, armGeo, skinMat, 0.23, 0.34, sporty ? -0.22 : -0.14, sporty ? -1.18 : -0.82, 0, -0.14);

  // Head
  const headY = sporty ? 0.68 : 0.71;
  const headZ = sporty ? -0.10 : -0.02;
  addPart(g, new T.SphereGeometry(0.165, 16, 14), skinMat, 0, headY, headZ);
  addPart(g, new T.SphereGeometry(0.172, 16, 12, 0, TAU, 0, PI * 0.58), hairMat, 0, headY + 0.015, headZ + 0.015);

  if (sporty) {
    // Sleek coastal sunglasses & sport visor
    const visorMat = stdMat('#1D1D1F', 0.12, 0.25);
    addPart(g, new T.BoxGeometry(0.24, 0.065, 0.06), visorMat, 0, headY + 0.01, headZ - 0.145);
    addPart(g, new T.CylinderGeometry(0.175, 0.178, 0.05, 16), hatMat, 0, headY + 0.09, headZ);
    addPart(g, new T.BoxGeometry(0.22, 0.025, 0.14), bandMat, 0, headY + 0.075, headZ - 0.14, 0.15, 0, 0);
  } else {
    // Relaxed woven sun hat with blue ribbon
    addPart(g, new T.CylinderGeometry(0.31, 0.33, 0.024, 20), hatMat, 0, headY + 0.11, headZ, -0.06, 0, 0);
    addPart(g, new T.CylinderGeometry(0.155, 0.175, 0.11, 18), hatMat, 0, headY + 0.17, headZ, -0.06, 0, 0);
    addPart(g, new T.CylinderGeometry(0.176, 0.178, 0.028, 18), bandMat, 0, headY + 0.135, headZ, -0.06, 0, 0);
  }

  return g;
}

function buildDuckCraft() {
  const root = new T.Group();

  const yellowMat = stdMat('#FFD43B', 0.28, 0.03);
  const warmYellowMat = stdMat('#F5BD1F', 0.34, 0.04);
  const orangeMat = stdMat('#FF7A1A', 0.24, 0.04);
  const creamMat = stdMat('#FFF9EB', 0.55, 0.02);
  const cushionMat = stdMat('#FF9270', 0.65, 0.02);
  const eyeMat = stdMat('#15171A', 0.06, 0.15);
  const whiteGloss = stdMat('#FFFFFF', 0.12, 0.05);
  const blushMat = stdMat('#FF9E9E', 0.55, 0.0);
  const metalMat = stdMat('#D8DDE4', 0.28, 0.65);
  const canopyStripeMat = stdMat('#FFF3C4', 0.62, 0.02);

  // Plump rounded duck hull (bow = -Z, stern = +Z)
  addPart(root, new T.SphereGeometry(1.16, 26, 20), yellowMat, 0, 0.26, 0.06, 0, 0, 0, 1.04, 0.58, 1.44);
  // Forward plump chest contour
  addPart(root, new T.SphereGeometry(0.84, 20, 16), yellowMat, 0, 0.36, -1.06, 0, 0, 0, 0.98, 0.72, 0.85);
  // Crisp waterline rub-rail ring
  addPart(root, new T.TorusGeometry(1.18, 0.065, 10, 32), creamMat, 0, 0.08, 0.06, PI * 0.5, 0, 0, 1.02, 1.42, 1);
  // Cute upturned duck tail
  addPart(root, new T.ConeGeometry(0.46, 0.78, 14), yellowMat, 0, 0.52, 1.62, 0.72, 0, 0, 1.15, 1, 0.82);

  // Plump neck & adorable duck head
  const headPivot = new T.Group();
  headPivot.position.set(0, 0.78, -1.26);
  root.add(headPivot);

  addPart(headPivot, new T.CylinderGeometry(0.36, 0.46, 0.52, 18), yellowMat, 0, 0.16, 0.02, 0.12, 0, 0);
  addPart(headPivot, new T.SphereGeometry(0.54, 24, 20), yellowMat, 0, 0.58, -0.05, 0, 0, 0, 1.02, 0.96, 1.05);
  // Playful little head feather tufts
  addPart(headPivot, new T.SphereGeometry(0.11, 10, 10), warmYellowMat, 0, 1.11, -0.02, 0.35, 0, 0, 0.75, 1.45, 0.85);
  addPart(headPivot, new T.SphereGeometry(0.085, 10, 10), warmYellowMat, 0.08, 1.07, 0.07, 0.55, 0, -0.35, 0.7, 1.35, 0.8);

  // Sculpted bright orange bill (upper + lower smiling beak)
  addPart(headPivot, new T.SphereGeometry(0.30, 18, 14), orangeMat, 0, 0.52, -0.58, 0.06, 0, 0, 1.28, 0.38, 1.32);
  addPart(headPivot, new T.SphereGeometry(0.24, 16, 12), orangeMat, 0, 0.43, -0.53, 0.14, 0, 0, 1.16, 0.30, 1.14);

  // Glossy black eyes with crisp white catchlights + rosy blush cheeks
  for (const s of [-1, 1]) {
    addPart(headPivot, new T.SphereGeometry(0.105, 14, 12), eyeMat, s * 0.31, 0.70, -0.43);
    addPart(headPivot, new T.SphereGeometry(0.036, 10, 8), whiteGloss, s * 0.34, 0.735, -0.505);
    addPart(headPivot, new T.SphereGeometry(0.018, 8, 8), whiteGloss, s * 0.275, 0.675, -0.515);
    addPart(headPivot, new T.SphereGeometry(0.11, 12, 10), blushMat, s * 0.40, 0.53, -0.35, 0, 0, 0, 1.0, 0.65, 0.45);
  }

  // Fluttering side wings
  const leftWingPivot = new T.Group();
  leftWingPivot.position.set(-1.14, 0.46, 0.02);
  root.add(leftWingPivot);
  addPart(leftWingPivot, new T.SphereGeometry(0.46, 16, 12), warmYellowMat, -0.10, 0.02, 0.08, 0, 0.16, 0.28, 0.34, 0.72, 1.48);
  addPart(leftWingPivot, new T.SphereGeometry(0.32, 14, 10), yellowMat, -0.14, -0.04, 0.34, 0.1, 0.24, 0.34, 0.26, 0.56, 1.15);

  const rightWingPivot = new T.Group();
  rightWingPivot.position.set(1.14, 0.46, 0.02);
  root.add(rightWingPivot);
  addPart(rightWingPivot, new T.SphereGeometry(0.46, 16, 12), warmYellowMat, 0.10, 0.02, 0.08, 0, -0.16, -0.28, 0.34, 0.72, 1.48);
  addPart(rightWingPivot, new T.SphereGeometry(0.32, 14, 10), yellowMat, 0.14, -0.04, 0.34, 0.1, -0.24, -0.34, 0.26, 0.56, 1.15);

  // Cozy twin cockpit bench & steering helm
  addPart(root, new T.BoxGeometry(1.36, 0.12, 1.42), creamMat, 0, 0.50, 0.24);
  addPart(root, new T.BoxGeometry(1.22, 0.14, 0.58), cushionMat, 0, 0.62, 0.44);
  addPart(root, new T.BoxGeometry(1.22, 0.44, 0.14), cushionMat, 0, 0.86, 0.72, -0.16, 0, 0);
  // Central steering column & wheel
  const steeringPivot = new T.Group();
  steeringPivot.position.set(0, 0.86, -0.30);
  steeringPivot.rotation.x = 0.45;
  root.add(steeringPivot);
  addPart(root, new T.CylinderGeometry(0.035, 0.045, 0.42, 10), metalMat, 0, 0.68, -0.36, 0.32, 0, 0);
  addPart(steeringPivot, new T.TorusGeometry(0.16, 0.024, 8, 20), orangeMat, 0, 0, 0);
  addPart(steeringPivot, new T.CylinderGeometry(0.018, 0.018, 0.30, 8), metalMat, 0, 0, 0, 0, 0, PI * 0.5);

  // Sun canopy frame & striped roof
  for (const sx of [-0.68, 0.68]) {
    addPart(root, new T.CylinderGeometry(0.024, 0.024, 1.32, 8), metalMat, sx, 1.24, 0.84, -0.08, 0, 0);
    addPart(root, new T.CylinderGeometry(0.024, 0.024, 1.32, 8), metalMat, sx, 1.24, -0.26, 0.08, 0, 0);
  }
  addPart(root, new T.BoxGeometry(1.52, 0.06, 1.38), whiteGloss, 0, 1.92, 0.29);
  for (let i = -2; i <= 2; i += 2) {
    addPart(root, new T.BoxGeometry(0.24, 0.066, 1.40), canopyStripeMat, i * 0.26, 1.925, 0.29);
  }

  // Spinning rear paddlewheel
  const paddleWheel = new T.Group();
  paddleWheel.position.set(0, 0.24, 1.88);
  root.add(paddleWheel);
  for (const sx of [-0.46, 0.46]) {
    addPart(root, new T.BoxGeometry(0.06, 0.12, 0.52), metalMat, sx, 0.26, 1.66);
  }
  addPart(paddleWheel, new T.CylinderGeometry(0.07, 0.07, 0.92, 12), metalMat, 0, 0, 0, 0, 0, PI * 0.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const blade = new T.Mesh(new T.BoxGeometry(0.76, 0.04, 0.22), i % 2 === 0 ? orangeMat : whiteGloss);
    blade.position.set(0, Math.sin(a) * 0.28, Math.cos(a) * 0.28);
    blade.rotation.x = -a;
    blade.castShadow = true;
    paddleWheel.add(blade);
  }

  const rider = buildStylizedCaptain(false);
  rider.position.set(-0.26, 0.62, 0.34);
  root.add(rider);

  return { root, parts: { headPivot, leftWingPivot, rightWingPivot, steeringPivot, paddleWheel, rider } };
}

function buildSwanCraft() {
  const root = new T.Group();

  const snowMat = stdMat('#FAFBFD', 0.22, 0.04);
  const pearlMat = stdMat('#EBF2F8', 0.30, 0.05);
  const aquaBandMat = stdMat('#6CB8EB', 0.26, 0.08);
  const beakMat = stdMat('#FF7838', 0.22, 0.04);
  const blackMat = stdMat('#1B1E23', 0.10, 0.15);
  const whiteGloss = stdMat('#FFFFFF', 0.10, 0.05);
  const goldMat = stdMat('#E8B949', 0.22, 0.76);
  const cushionMat = stdMat('#D7EBF9', 0.66, 0.02);
  const blushCushion = stdMat('#FCE8E3', 0.66, 0.02);
  const brassMat = stdMat('#D9B15F', 0.28, 0.70);
  const lanternMat = new T.MeshStandardMaterial({
    color: new T.Color('#FFF4D2'),
    emissive: new T.Color('#FFCA62'),
    emissiveIntensity: 0.85,
    roughness: 0.25
  });

  // Graceful snow-white swan boat hull
  addPart(root, new T.SphereGeometry(1.12, 28, 20), snowMat, 0, 0.25, 0.12, 0, 0, 0, 1.0, 0.54, 1.62);
  // Waterline pearl-aqua accent stripe
  addPart(root, new T.TorusGeometry(1.13, 0.055, 10, 36), aquaBandMat, 0, 0.08, 0.12, PI * 0.5, 0, 0, 1.0, 1.60, 1);
  // Upturned layered tail feathers at stern
  addPart(root, new T.ConeGeometry(0.50, 0.96, 16), snowMat, 0, 0.62, 1.82, 0.64, 0, 0, 1.18, 1, 0.72);
  addPart(root, new T.ConeGeometry(0.36, 0.74, 14), pearlMat, 0, 0.82, 1.98, 0.48, 0, 0, 1.05, 1, 0.65);

  // Graceful S-curved snow-white swan neck via CatmullRomCurve3 TubeGeometry
  const neckPivot = new T.Group();
  neckPivot.position.set(0, 0.36, -1.28);
  root.add(neckPivot);

  const neckCurve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.0, 0.22),
    new T.Vector3(0, 0.32, -0.32),
    new T.Vector3(0, 0.88, -0.44),
    new T.Vector3(0, 1.38, -0.22),
    new T.Vector3(0, 1.64, -0.42)
  ]);
  const neckGeo = new T.TubeGeometry(neckCurve, 28, 0.175, 14, false);
  addPart(neckPivot, neckGeo, snowMat);
  // Smooth neck-to-chest feather collar
  addPart(neckPivot, new T.SphereGeometry(0.42, 18, 14), snowMat, 0, 0.08, 0.08, 0, 0, 0, 0.95, 0.76, 1.15);

  // Sculpted swan head at top of S-neck
  const headPos = new T.Vector3(0, 1.65, -0.48);
  addPart(neckPivot, new T.SphereGeometry(0.26, 20, 16), snowMat, headPos.x, headPos.y, headPos.z, 0, 0, 0, 0.92, 0.88, 1.24);
  // Sleek coral-orange beak + authentic black swan lore/knob
  addPart(neckPivot, new T.ConeGeometry(0.135, 0.46, 14), beakMat, 0, headPos.y - 0.06, headPos.z - 0.40, -PI * 0.44, 0, 0, 1.0, 1.0, 0.68);
  addPart(neckPivot, new T.SphereGeometry(0.085, 12, 10), blackMat, 0, headPos.y + 0.02, headPos.z - 0.24, 0, 0, 0, 1.05, 0.72, 0.9);
  for (const s of [-1, 1]) {
    addPart(neckPivot, new T.SphereGeometry(0.052, 12, 10), blackMat, s * 0.17, headPos.y + 0.03, headPos.z - 0.15);
    addPart(neckPivot, new T.SphereGeometry(0.018, 8, 8), whiteGloss, s * 0.19, headPos.y + 0.048, headPos.z - 0.185);
  }

  // Golden crown accent atop swan's head
  const crownGroup = new T.Group();
  crownGroup.position.set(0, headPos.y + 0.22, headPos.z + 0.02);
  crownGroup.rotation.x = 0.08;
  neckPivot.add(crownGroup);
  addPart(crownGroup, new T.TorusGeometry(0.125, 0.022, 8, 20), goldMat, 0, 0, 0, PI * 0.5, 0, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    const cx = Math.sin(a) * 0.12;
    const cz = Math.cos(a) * 0.12;
    addPart(crownGroup, new T.ConeGeometry(0.028, 0.13, 6), goldMat, cx, 0.065, cz);
    addPart(crownGroup, new T.SphereGeometry(0.022, 8, 8), whiteGloss, cx, 0.135, cz);
  }

  // Sculpted layered feathered side wings
  const leftWingPivot = new T.Group();
  leftWingPivot.position.set(-1.02, 0.52, 0.08);
  root.add(leftWingPivot);
  const rightWingPivot = new T.Group();
  rightWingPivot.position.set(1.02, 0.52, 0.08);
  root.add(rightWingPivot);

  for (const [side, pivot] of [[-1, leftWingPivot], [1, rightWingPivot]]) {
    for (let i = 0; i < 4; i++) {
      const fMat = i % 2 === 0 ? snowMat : pearlMat;
      addPart(
        pivot,
        new T.SphereGeometry(0.42 - i * 0.035, 16, 12),
        fMat,
        side * (0.08 + i * 0.03),
        0.10 + i * 0.08,
        -0.16 + i * 0.34,
        0.22 + i * 0.06,
        side * (-0.12 - i * 0.04),
        side * (-0.28 - i * 0.04),
        0.26,
        0.72,
        1.55
      );
    }
  }

  // Pastel sunset-selfie twin seats & brass tiller
  addPart(root, new T.BoxGeometry(1.24, 0.10, 1.52), pearlMat, 0, 0.46, 0.30);
  addPart(root, new T.BoxGeometry(1.12, 0.14, 0.58), cushionMat, 0, 0.58, 0.50);
  addPart(root, new T.BoxGeometry(1.12, 0.42, 0.14), blushCushion, 0, 0.80, 0.80, -0.18, 0, 0);
  const steeringPivot = new T.Group();
  steeringPivot.position.set(0, 0.78, -0.20);
  root.add(steeringPivot);
  addPart(steeringPivot, new T.CylinderGeometry(0.025, 0.032, 0.38, 10), brassMat, 0, -0.04, 0);
  addPart(steeringPivot, new T.BoxGeometry(0.42, 0.035, 0.045), brassMat, 0, 0.14, 0);

  // Warm bow pearl lantern
  addPart(root, new T.SphereGeometry(0.075, 12, 10), lanternMat, 0, 0.86, -1.04);

  // Rear paddlewheel
  const paddleWheel = new T.Group();
  paddleWheel.position.set(0, 0.22, 2.02);
  root.add(paddleWheel);
  addPart(paddleWheel, new T.CylinderGeometry(0.06, 0.06, 0.82, 10), brassMat, 0, 0, 0, 0, 0, PI * 0.5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    const blade = new T.Mesh(new T.BoxGeometry(0.68, 0.035, 0.18), i % 2 === 0 ? aquaBandMat : snowMat);
    blade.position.set(0, Math.sin(a) * 0.24, Math.cos(a) * 0.24);
    blade.rotation.x = -a;
    paddleWheel.add(blade);
  }

  const rider = buildStylizedCaptain(false);
  rider.position.set(0.0, 0.58, 0.42);
  root.add(rider);

  return { root, parts: { neckPivot, leftWingPivot, rightWingPivot, steeringPivot, paddleWheel, rider } };
}

function buildJetskiCraft() {
  const root = new T.Group();

  const whiteHull = stdMat('#F7F9FC', 0.18, 0.10);
  const appleBlue = stdMat('#0066CC', 0.20, 0.18);
  const coralAccent = stdMat('#FF5A3C', 0.24, 0.12);
  const slateMat = stdMat('#2C313A', 0.65, 0.12);
  const seatMat = stdMat('#1D1D1F', 0.58, 0.06);
  const chromeMat = stdMat('#D9DFE6', 0.18, 0.82);
  const glassMat = new T.MeshPhysicalMaterial({
    color: new T.Color('#1A3A5C'),
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0
  });
  const dashGlowMat = new T.MeshStandardMaterial({
    color: new T.Color('#47C4FF'),
    emissive: new T.Color('#0088FF'),
    emissiveIntensity: 1.1,
    roughness: 0.2
  });
  const boostGlowMat = new T.MeshStandardMaterial({
    color: new T.Color('#80E5FF'),
    emissive: new T.Color('#00A6FF'),
    emissiveIntensity: 0.0,
    roughness: 0.15
  });

  // Aggressive hydro-planing deep-V lower hull
  addPart(root, new T.BoxGeometry(1.26, 0.28, 2.55), whiteHull, 0, 0.14, 0.12);
  // Pointed aerodynamic bow nose cone
  addPart(root, new T.ConeGeometry(0.68, 1.38, 4), whiteHull, 0, 0.18, -1.62, -PI * 0.5, PI * 0.25, 0, 1.0, 1.0, 0.42);
  // Wide flared hydro-sponsons + coral racing stripes
  for (const s of [-1, 1]) {
    addPart(root, new T.BoxGeometry(0.18, 0.16, 2.38), slateMat, s * 0.68, 0.22, 0.14, 0, 0, s * -0.18);
    addPart(root, new T.BoxGeometry(0.08, 0.12, 2.15), coralAccent, s * 0.64, 0.34, 0.02, 0, s * 0.04, 0);
    // Non-slip footwells
    addPart(root, new T.BoxGeometry(0.30, 0.06, 1.52), slateMat, s * 0.44, 0.32, 0.36);
  }
  // Upper sculpted Apple-blue cowling & racing bow hood
  addPart(root, new T.BoxGeometry(0.92, 0.30, 1.35), appleBlue, 0, 0.44, -0.68, 0.12, 0, 0);
  addPart(root, new T.ConeGeometry(0.50, 0.96, 4), appleBlue, 0, 0.39, -1.56, -PI * 0.46, PI * 0.25, 0, 0.94, 1.0, 0.45);
  addPart(root, new T.BoxGeometry(0.24, 0.045, 1.25), coralAccent, 0, 0.61, -0.78, 0.12, 0, 0);
  // Bow rub bumper
  addPart(root, new T.SphereGeometry(0.14, 12, 10), slateMat, 0, 0.26, -2.02, 0, 0, 0, 1.3, 0.75, 1.1);

  // Sporty tinted windscreen & glowing dashboard pod
  addPart(root, new T.BoxGeometry(0.68, 0.36, 0.05), glassMat, 0, 0.84, -0.76, -0.58, 0, 0);
  addPart(root, new T.BoxGeometry(0.46, 0.16, 0.26), slateMat, 0, 0.72, -0.54, 0.24, 0, 0);
  addPart(root, new T.BoxGeometry(0.32, 0.08, 0.03), dashGlowMat, 0, 0.75, -0.41, -0.35, 0, 0);

  // Sculpted steering handlebars (rotates visibly on turn!)
  const handlebarPivot = new T.Group();
  handlebarPivot.position.set(0, 0.84, -0.44);
  root.add(handlebarPivot);
  addPart(handlebarPivot, new T.CylinderGeometry(0.036, 0.044, 0.26, 10), chromeMat, 0, -0.06, -0.02, 0.28, 0, 0);
  addPart(handlebarPivot, new T.CylinderGeometry(0.026, 0.026, 0.82, 10), chromeMat, 0, 0.06, 0.02, 0, 0, PI * 0.5);
  for (const s of [-1, 1]) {
    addPart(handlebarPivot, new T.CylinderGeometry(0.034, 0.034, 0.22, 10), seatMat, s * 0.34, 0.06, 0.06, 0, s * -0.25, PI * 0.5);
    // Sleek side mirror pod
    addPart(handlebarPivot, new T.BoxGeometry(0.14, 0.08, 0.05), appleBlue, s * 0.34, 0.14, -0.08, 0, s * -0.22, 0);
  }
  addPart(handlebarPivot, new T.BoxGeometry(0.14, 0.07, 0.08), coralAccent, 0, 0.07, 0.0);

  // Contoured tandem racing saddle & rear grab rail
  addPart(root, new T.BoxGeometry(0.46, 0.24, 1.38), seatMat, 0, 0.56, 0.36);
  addPart(root, new T.BoxGeometry(0.48, 0.12, 0.44), appleBlue, 0, 0.66, 0.74, -0.14, 0, 0);
  addPart(root, new T.BoxGeometry(0.44, 0.05, 0.28), whiteHull, 0, 0.48, 1.24);
  addPart(root, new T.TorusGeometry(0.22, 0.022, 8, 16, PI), chromeMat, 0, 0.60, 1.18, 0.45, 0, 0);

  // Twin hydro-jet thruster nozzles at stern (gimbal with steering + glow on boost!)
  const nozzleLeft = new T.Group();
  nozzleLeft.position.set(-0.24, 0.18, 1.44);
  root.add(nozzleLeft);
  const nozzleRight = new T.Group();
  nozzleRight.position.set(0.24, 0.18, 1.44);
  root.add(nozzleRight);

  for (const nz of [nozzleLeft, nozzleRight]) {
    addPart(nz, new T.CylinderGeometry(0.095, 0.125, 0.28, 14), slateMat, 0, 0, 0.08, PI * 0.5, 0, 0);
    addPart(nz, new T.CylinderGeometry(0.072, 0.072, 0.12, 12), boostGlowMat, 0, 0, 0.18, PI * 0.5, 0, 0);
  }

  const rider = buildStylizedCaptain(true);
  rider.position.set(0, 0.62, 0.18);
  root.add(rider);

  return { root, parts: { handlebarPivot, nozzleLeft, nozzleRight, boostGlowMat, rider } };
}

// ---------- Pooled 40-Particle 3D Foaming Wake & Rooster-Tail Spray VFX ----------
const SPRAY_POOL_SIZE = 40;

function createSpraySystem(scene) {
  const group = new T.Group();
  group.visible = false;
  scene.add(group);

  const geo = new T.IcosahedronGeometry(0.16, 1);
  const pool = [];
  for (let i = 0; i < SPRAY_POOL_SIZE; i++) {
    const mat = new T.MeshBasicMaterial({
      color: i % 3 === 0 ? 0xE6F7FF : 0xFFFFFF,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.visible = false;
    group.add(mesh);
    pool.push({
      mesh,
      mat,
      life: 0,
      maxLife: 0.6,
      vx: 0,
      vy: 0,
      vz: 0,
      baseScale: 1
    });
  }

  // Two subtle surface wake rings under hull
  const ringGeo = new T.RingGeometry(0.85, 1.05, 28);
  const rings = [0, 1].map(i => {
    const mat = new T.MeshBasicMaterial({
      color: 0xFFFFFF,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false
    });
    const m = new T.Mesh(ringGeo, mat);
    m.rotation.x = -PI * 0.5;
    m.visible = false;
    group.add(m);
    return { mesh: m, mat, phase: i * 0.5 };
  });

  return { group, pool, rings, cursor: 0, accum: 0 };
}

function spawnSprayParticle(spray, x, y, z, vx, vy, vz, scale = 1, maxLife = 0.65) {
  if (!spray) return;
  const p = spray.pool[spray.cursor];
  spray.cursor = (spray.cursor + 1) % spray.pool.length;
  p.life = maxLife;
  p.maxLife = maxLife;
  p.vx = vx;
  p.vy = vy;
  p.vz = vz;
  p.baseScale = scale;
  p.mesh.position.set(x, y, z);
  p.mesh.scale.setScalar(scale * 0.55);
  p.mesh.visible = true;
  p.mat.opacity = 0.85;
}

function updateSpraySystem(spray, dt, craft, waterWorldY, speed, boosting, craftDef) {
  if (!spray) return;
  spray.group.visible = true;

  const sinY = Math.sin(craft.yaw);
  const cosY = Math.cos(craft.yaw);
  const rightX = cosY;
  const rightZ = sinY;
  const backX = -sinY;
  const backZ = cosY;

  const isJet = craftDef.id === 'jetski';
  const speedNorm = clamp(speed / craftDef.boostSpeed, 0, 1);

  // Emit stern foam & dramatic rooster-tail spray on jetski
  const emitRate = isJet
    ? (10 + speedNorm * 46 + (boosting ? 26 : 0))
    : (speed > 0.6 ? 6 + speedNorm * 22 : 1.5);
  spray.accum += dt * emitRate;

  while (spray.accum >= 1) {
    spray.accum -= 1;
    if (isJet && speed > 2.2) {
      // Twin rooster-tail hydro-jet plumes shooting up & backward
      const side = Math.random() < 0.5 ? -0.26 : 0.26;
      const sx = craft.x + backX * 1.58 + rightX * side + (Math.random() - 0.5) * 0.16;
      const sz = craft.z + backZ * 1.58 + rightZ * side + (Math.random() - 0.5) * 0.16;
      const jetPower = (0.35 + speedNorm * 0.85) * (boosting ? 1.45 : 1.0);
      const driftSpray = -craft.latSpeed * 0.35;
      spawnSprayParticle(
        spray,
        sx,
        waterWorldY + 0.16,
        sz,
        backX * (3.2 + Math.random() * 2.8) * jetPower + rightX * (side * 2.4 + driftSpray + (Math.random() - 0.5) * 1.4),
        (2.1 + Math.random() * 2.2) * jetPower,
        backZ * (3.2 + Math.random() * 2.8) * jetPower + rightZ * (side * 2.4 + driftSpray + (Math.random() - 0.5) * 1.4),
        (boosting ? 1.55 : 1.15) + Math.random() * 0.65,
        0.52 + Math.random() * 0.32
      );
      // Side chine spray during hard drift carving
      if (Math.abs(craft.latSpeed) > 1.8 && Math.random() < 0.65) {
        const sSign = Math.sign(craft.latSpeed) || 1;
        spawnSprayParticle(
          spray,
          craft.x + rightX * sSign * 0.78,
          waterWorldY + 0.08,
          craft.z + rightZ * sSign * 0.78,
          rightX * sSign * (2.2 + Math.random() * 1.5),
          1.4 + Math.random() * 1.2,
          rightZ * sSign * (2.2 + Math.random() * 1.5),
          1.25 + Math.random() * 0.5,
          0.45
        );
      }
    } else {
      // Gentle foaming V-wake behind duck / swan paddlewheel
      const side = (Math.random() - 0.5) * 1.25;
      const sx = craft.x + backX * 1.75 + rightX * side;
      const sz = craft.z + backZ * 1.75 + rightZ * side;
      spawnSprayParticle(
        spray,
        sx,
        waterWorldY + 0.07,
        sz,
        backX * (0.6 + speed * 0.25) + rightX * side * 0.9,
        0.45 + speedNorm * 0.85 + Math.random() * 0.35,
        backZ * (0.6 + speed * 0.25) + rightZ * side * 0.9,
        0.85 + Math.random() * 0.55,
        0.58 + Math.random() * 0.28
      );
    }
  }

  // Update active spray particles
  for (let i = 0; i < spray.pool.length; i++) {
    const p = spray.pool[i];
    if (p.life <= 0) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.mesh.visible = false;
      p.mat.opacity = 0;
      continue;
    }
    p.vy -= 6.8 * dt;
    p.vx *= Math.exp(-dt * 1.8);
    p.vz *= Math.exp(-dt * 1.8);
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(waterWorldY + 0.03, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    const t = 1 - p.life / p.maxLife;
    const s = p.baseScale * (0.6 + t * 1.35);
    p.mesh.scale.set(s, s * (1 - t * 0.35), s);
    p.mat.opacity = Math.sin(clamp(1 - t, 0, 1) * PI * 0.5) * 0.78;
  }

  // Update expanding water ripples beneath hull
  for (let i = 0; i < spray.rings.length; i++) {
    const r = spray.rings[i];
    r.phase = (r.phase + dt * (0.48 + speedNorm * 0.65)) % 1;
    r.mesh.visible = true;
    r.mesh.position.set(craft.x + backX * (r.phase * 1.1), waterWorldY + 0.035, craft.z + backZ * (r.phase * 1.1));
    const sc = 1.05 + r.phase * (1.85 + speedNorm * 1.4);
    r.mesh.scale.set(sc * 0.88, sc * 1.22, 1);
    r.mesh.rotation.z = -craft.yaw;
    r.mat.opacity = (1 - r.phase) * (0.22 + speedNorm * 0.26);
  }
}

function clearSpraySystem(spray) {
  if (!spray) return;
  spray.group.visible = false;
  spray.accum = 0;
  for (const p of spray.pool) {
    p.life = 0;
    p.mesh.visible = false;
    p.mat.opacity = 0;
  }
  for (const r of spray.rings) {
    r.mesh.visible = false;
    r.mat.opacity = 0;
  }
}

// ---------- Procedural WebAudio Water & Hydro-Jet Engine Synthesizer ----------
const audio = {
  ctx: null,
  master: null,
  waterGain: null,
  waterFilter: null,
  engineOsc1: null,
  engineOsc2: null,
  engineFilter: null,
  engineGain: null,
  started: false
};

function isSoundOn() {
  if (document.hidden) return false;
  try {
    if (typeof deps.soundEnabled === 'function') return !!deps.soundEnabled();
    return !!defaultSoundEnabled();
  } catch {
    return true;
  }
}

function ensureAudio() {
  if (audio.started) {
    if (audio.ctx && audio.ctx.state === 'suspended') {
      audio.ctx.resume().catch(() => {});
    }
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Filtered noise buffer for water lapping & wake rush
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      lp = (lp + w * 0.14) * 0.96;
      data[i] = lp * 1.8;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 420;
    waterFilter.Q.value = 0.9;

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0;

    noise.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(master);
    noise.start();

    // Dual-oscillator hydro-jet engine synthesizer
    const engineOsc1 = ctx.createOscillator();
    engineOsc1.type = 'sawtooth';
    engineOsc1.frequency.value = 68;

    const engineOsc2 = ctx.createOscillator();
    engineOsc2.type = 'triangle';
    engineOsc2.frequency.value = 136;

    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 340;
    engineFilter.Q.value = 2.2;

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;

    engineOsc1.connect(engineFilter);
    engineOsc2.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);
    engineOsc1.start();
    engineOsc2.start();

    Object.assign(audio, {
      ctx, master, waterGain, waterFilter,
      engineOsc1, engineOsc2, engineFilter, engineGain,
      started: true
    });
    return true;
  } catch {
    return false;
  }
}

function updateWaterAudio(activeNow, craftDef, speed, boosting, t) {
  if (!audio.started) {
    if (!activeNow || !isSoundOn()) return;
    if (!ensureAudio()) return;
  }
  const now = audio.ctx.currentTime;
  const audible = activeNow && isSoundOn();
  if (!audible) {
    audio.master.gain.setTargetAtTime(0, now, 0.08);
    return;
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});

  const isJet = craftDef.id === 'jetski';
  const normSpd = clamp(speed / craftDef.boostSpeed, 0, 1);

  audio.master.gain.setTargetAtTime(0.32, now, 0.08);

  // Gentle water lapping when slow -> foaming hydro-rush when fast
  const lapWave = 0.5 + 0.5 * Math.sin(t * 2.6);
  const wFreq = isJet
    ? 440 + normSpd * 1450 + (boosting ? 520 : 0)
    : 320 + normSpd * 680 + lapWave * 110;
  const wGain = isJet
    ? 0.08 + normSpd * 0.28 + (boosting ? 0.12 : 0)
    : 0.07 + normSpd * 0.16 + lapWave * 0.03;

  audio.waterFilter.frequency.setTargetAtTime(wFreq, now, 0.07);
  audio.waterGain.gain.setTargetAtTime(wGain, now, 0.07);

  if (isJet) {
    const baseHz = 56 + normSpd * 135 + (boosting ? 46 : 0);
    audio.engineOsc1.frequency.setTargetAtTime(baseHz, now, 0.06);
    audio.engineOsc2.frequency.setTargetAtTime(baseHz * 2.02, now, 0.06);
    audio.engineFilter.frequency.setTargetAtTime(260 + normSpd * 1150 + (boosting ? 650 : 0), now, 0.06);
    audio.engineGain.gain.setTargetAtTime(0.06 + normSpd * 0.16 + (boosting ? 0.08 : 0), now, 0.06);
  } else {
    // Soft rhythmic wooden paddlewheel hum for duck/swan
    const paddlePulse = speed > 0.5 ? (0.015 + normSpd * 0.035) * (0.65 + 0.35 * Math.sin(t * (6 + speed * 2.2))) : 0;
    audio.engineOsc1.frequency.setTargetAtTime(78 + normSpd * 30, now, 0.08);
    audio.engineOsc2.frequency.setTargetAtTime(118 + normSpd * 42, now, 0.08);
    audio.engineFilter.frequency.setTargetAtTime(220, now, 0.08);
    audio.engineGain.gain.setTargetAtTime(paddlePulse, now, 0.08);
  }
}

function playSplashPing(pitch = 420, dur = 0.22) {
  if (!isSoundOn()) return;
  if (!ensureAudio()) return;
  try {
    const ctx = audio.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.48, now + dur * 0.55);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.85, now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  } catch {}
}

// ---------- Module State ----------
let deps = {};
let initialized = false;
let active = false;
let modalOpen = false;
let selectedCraftId = 'duck';
let selectedDockId = 'nearest';

let craftMeshes = null; // { duck, swan, jetski }
let spraySys = null;
let sceneRef = null;
let camRef = null;

const heldKeys = new Set();

const craft = {
  id: 'duck',
  x: 0,
  z: 0,
  waterY: 0,
  yaw: 0,
  vx: 0,
  vz: 0,
  speed: 0,
  fwdSpeed: 0,
  latSpeed: 0,
  kmh: 0,
  steer: 0,
  roll: 0,
  pitch: 0,
  bobY: 0,
  paddleAngle: 0,
  wingPhase: 0,
  boostFuel: 100,
  boosting: false,
  bumpCooldown: 0,
  camYaw: 0,
  camX: 0,
  camY: 2.5,
  camZ: 0,
  camReady: false,
  waterway: '二卯酉河',
  dockId: 'nearest',
  lastDryBank: null,
  pendingAnchor: null,
  distTraveled: 0,
  topKmh: 0
};

// ---------- Apple-Light CSS & DOM UI (Zero Dark Panels, Zero Gradients, Zero Emojis) ----------
const UI_STYLE_ID = 'dfWaterCraftStyle';
const UI_CSS = `
.df-wc-hud{
  position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:38;
  display:none;flex-direction:column;align-items:center;gap:7px;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;pointer-events:none;max-width:calc(100vw - 24px);
}
.df-wc-hud.show{display:flex}
.df-wc-pill{
  pointer-events:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;
  padding:8px 12px 8px 14px;border-radius:9999px;
  background:rgba(255,255,255,0.88);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  border:1px solid rgba(0,0,0,0.08);
  box-shadow:0 8px 28px rgba(0,0,0,0.12);
  color:#1d1d1f;
}
.df-wc-id{display:flex;align-items:center;gap:8px;padding-right:4px}
.df-wc-ico{
  width:30px;height:30px;border-radius:50%;display:grid;place-items:center;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#0066cc;flex:none;
}
.df-wc-title{display:flex;flex-direction:column;line-height:1.18}
.df-wc-title strong{font-size:13px;font-weight:600;letter-spacing:-0.01em;color:#1d1d1f}
.df-wc-title span{font-size:11px;color:#6e6e73}
.df-wc-sep{width:1px;height:22px;background:#e0e0e0;flex:none}
.df-wc-speed{
  display:flex;align-items:baseline;gap:3px;min-width:74px;justify-content:center;
  font-variant-numeric:tabular-nums;
}
.df-wc-speed b{font-size:19px;font-weight:700;letter-spacing:-0.02em;color:#1d1d1f;transition:color .12s ease}
.df-wc-speed.boost b{color:#0066cc}
.df-wc-speed small{font-size:11px;font-weight:600;color:#6e6e73}
.df-wc-fuel{
  width:42px;height:5px;border-radius:9999px;background:#e8e8ed;overflow:hidden;display:none;
}
.df-wc-fuel.show{display:block}
.df-wc-fuel i{display:block;height:100%;width:100%;background:#0066cc;border-radius:9999px;transition:width .08s linear}
.df-wc-seg{
  display:inline-flex;align-items:center;gap:2px;padding:3px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e5e5ea;
}
.df-wc-seg button{
  height:28px;padding:0 11px;border-radius:9999px;border:0;background:transparent;
  color:#48484a;font:600 12px/1 inherit;cursor:pointer;transition:background .14s ease,color .14s ease;
}
.df-wc-seg button:hover{color:#1d1d1f;background:rgba(0,0,0,0.04)}
.df-wc-seg button.active{background:#0066cc;color:#ffffff}
.df-wc-btn{
  height:32px;padding:0 12px;border-radius:9999px;border:1px solid #d2d2d7;
  background:#ffffff;color:#1d1d1f;font:600 12px/1 inherit;
  display:inline-flex;align-items:center;gap:5px;cursor:pointer;
  transition:background .14s ease,border-color .14s ease,color .14s ease;
}
.df-wc-btn:hover{background:#f5f5f7;border-color:#86868b}
.df-wc-btn.primary{background:#0066cc;border-color:#0066cc;color:#ffffff}
.df-wc-btn.primary:hover{background:#0055b3;border-color:#0055b3}
.df-wc-hint{
  padding:4px 12px;border-radius:9999px;
  background:rgba(255,255,255,0.84);border:1px solid rgba(0,0,0,0.06);
  backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);
  font-size:11.5px;color:#6e6e73;letter-spacing:-0.005em;
}

/* Modal: 大丰水上码头 */
#dfWaterCraftModal.df-wc-dialog{
  width:min(680px,94vw);max-height:90dvh;border:0;padding:0;background:transparent;overflow:visible;
  color:#1d1d1f;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;
}
#dfWaterCraftModal.df-wc-dialog::backdrop{
  background:rgba(29,29,31,0.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
}
#dfWaterCraftModal button{font-family:inherit}
#dfWaterCraftModal button:focus-visible{outline:2px solid #0066cc;outline-offset:2px}
.df-wc-sheet{
  display:flex;flex-direction:column;max-height:90dvh;
  background:#ffffff;border:1px solid #e0e0e0;border-radius:20px;overflow:hidden;
  box-shadow:0 16px 48px rgba(0,0,0,0.16);
}
.df-wc-head{
  padding:18px 22px 16px;background:#ffffff;border-bottom:1px solid #e0e0e0;
  display:flex;align-items:center;justify-content:space-between;gap:12px;
}
.df-wc-head-left{display:flex;align-items:center;gap:12px}
.df-wc-head-ico{
  width:40px;height:40px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;
  display:grid;place-items:center;color:#0066cc;flex:none;
}
.df-wc-head h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;line-height:1.2}
.df-wc-head small{display:block;margin-top:2px;font-size:12.5px;color:#6e6e73}
.df-wc-close{
  width:34px;height:34px;border-radius:50%;border:1px solid rgba(0,0,0,0.06);
  background:#f5f5f7;color:#6e6e73;display:grid;place-items:center;cursor:pointer;flex:none;
  transition:background .15s ease,color .15s ease;
}
.df-wc-close:hover{background:#e8e8ed;color:#1d1d1f}
.df-wc-body{
  padding:18px 20px;background:#f5f5f7;overflow-y:auto;display:flex;flex-direction:column;gap:16px;
}
.df-wc-sec-title{
  display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;
  font-size:12px;font-weight:600;letter-spacing:0.02em;color:#6e6e73;
}
.df-wc-crafts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.df-wc-card{
  text-align:left;padding:14px;border-radius:16px;border:1px solid #d2d2d7;background:#ffffff;
  color:#1d1d1f;cursor:pointer;display:flex;flex-direction:column;gap:8px;
  transition:border-color .15s ease,box-shadow .15s ease,background .15s ease;
}
.df-wc-card:hover{border-color:#86868b;background:#fafafc}
.df-wc-card[aria-pressed="true"]{border-color:#0066cc;background:#ffffff;box-shadow:inset 0 0 0 1px #0066cc}
.df-wc-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.df-wc-card-ico{
  width:42px;height:42px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;
  display:grid;place-items:center;color:#1d1d1f;position:relative;flex:none;
}
.df-wc-card[aria-pressed="true"] .df-wc-card-ico{background:rgba(0,102,204,0.08);border-color:rgba(0,102,204,0.32);color:#0066cc}
.df-wc-swatch{
  position:absolute;right:-3px;bottom:-3px;width:12px;height:12px;border-radius:50%;
  border:2px solid #ffffff;background:var(--wc-swatch);
}
.df-wc-speed-badge{
  font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#48484a;font-variant-numeric:tabular-nums;
}
.df-wc-card[aria-pressed="true"] .df-wc-speed-badge{background:#0066cc;border-color:#0066cc;color:#ffffff}
.df-wc-card strong{font-size:14.5px;font-weight:600;letter-spacing:-0.01em;color:#1d1d1f;line-height:1.25}
.df-wc-card p{margin:0;font-size:12px;line-height:1.45;color:#6e6e73;flex:1}
.df-wc-tags{display:flex;flex-wrap:wrap;gap:5px}
.df-wc-tags span{
  font-size:11px;padding:2px 7px;border-radius:9999px;
  background:#f5f5f7;border:1px solid #e5e5ea;color:#48484a;
}
.df-wc-docks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.df-wc-dock{
  text-align:left;padding:11px 13px;border-radius:14px;border:1px solid #d2d2d7;background:#ffffff;
  color:#1d1d1f;cursor:pointer;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;
  transition:border-color .15s ease,box-shadow .15s ease,background .15s ease;
}
.df-wc-dock:first-child{grid-column:1 / -1}
.df-wc-dock:hover{border-color:#86868b;background:#fafafc}
.df-wc-dock[aria-pressed="true"]{border-color:#0066cc;background:#ffffff;box-shadow:inset 0 0 0 1px #0066cc}
.df-wc-dock-main{display:flex;align-items:flex-start;gap:10px;min-width:0}
.df-wc-dock-ico{
  width:30px;height:30px;border-radius:9px;background:#f5f5f7;border:1px solid #e0e0e0;
  display:grid;place-items:center;color:#6e6e73;flex:none;margin-top:1px;
}
.df-wc-dock[aria-pressed="true"] .df-wc-dock-ico{background:rgba(0,102,204,0.08);border-color:rgba(0,102,204,0.32);color:#0066cc}
.df-wc-dock-text strong{display:block;font-size:13.5px;font-weight:600;color:#1d1d1f}
.df-wc-dock-text span{display:block;margin-top:2px;font-size:11.5px;color:#6e6e73;line-height:1.35}
.df-wc-dock-tag{
  font-size:11px;font-weight:600;padding:3px 8px;border-radius:9999px;white-space:nowrap;
  background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;flex:none;
}
.df-wc-dock[aria-pressed="true"] .df-wc-dock-tag{background:#0066cc;border-color:#0066cc;color:#ffffff}
.df-wc-foot{
  padding:14px 20px;background:#ffffff;border-top:1px solid #e0e0e0;
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
}
.df-wc-summary{font-size:12.5px;color:#6e6e73}
.df-wc-summary b{color:#1d1d1f;font-weight:600}
.df-wc-foot-actions{display:flex;align-items:center;gap:8px}
.df-wc-launch{
  height:38px;padding:0 22px;border-radius:9999px;border:1px solid #0066cc;
  background:#0066cc;color:#ffffff;font:600 13.5px/1 inherit;cursor:pointer;
  display:inline-flex;align-items:center;gap:7px;transition:background .15s ease;
}
.df-wc-launch:hover{background:#0055b3;border-color:#0055b3}
.df-wc-sec-btn{
  height:38px;padding:0 16px;border-radius:9999px;border:1px solid #d2d2d7;
  background:#ffffff;color:#1d1d1f;font:600 13px/1 inherit;cursor:pointer;
}
.df-wc-sec-btn:hover{background:#f5f5f7}
@media (max-width: 640px){
  .df-wc-crafts{grid-template-columns:1fr}
  .df-wc-docks{grid-template-columns:1fr}
  .df-wc-pill{border-radius:18px;padding:8px 10px;gap:7px}
  .df-wc-sep{display:none}
  .df-wc-hint{display:none}
}
`;

let hudEl = null;
let hudIcoEl = null;
let hudNameEl = null;
let hudWaterEl = null;
let hudSpeedBoxEl = null;
let hudSpeedValEl = null;
let hudFuelEl = null;
let hudFuelBarEl = null;
let hudSegBtns = null;
let hudHintEl = null;
let modalEl = null;

function ensureUI() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(UI_STYLE_ID)) {
    const st = document.createElement('style');
    st.id = UI_STYLE_ID;
    st.textContent = UI_CSS;
    document.head.appendChild(st);
  }
  if (!hudEl) {
    hudEl = document.createElement('div');
    hudEl.id = 'dfWaterCraftHud';
    hudEl.className = 'df-wc-hud';
    hudEl.innerHTML = `
      <div class="df-wc-pill" role="region" aria-label="水上座驾控制栏">
        <div class="df-wc-id">
          <div class="df-wc-ico" data-wc-ico>${svg('duck', 17)}</div>
          <div class="df-wc-title">
            <strong data-wc-name>巨型萌萌大黄鸭脚踏船</strong>
            <span data-wc-water>二卯酉河</span>
          </div>
        </div>
        <span class="df-wc-sep"></span>
        <div class="df-wc-speed" data-wc-spdbox>
          <b data-wc-spd>0</b>
          <small>km/h</small>
        </div>
        <div class="df-wc-fuel" data-wc-fuel title="喷射能量"><i data-wc-fuelbar></i></div>
        <span class="df-wc-sep"></span>
        <div class="df-wc-seg" role="group" aria-label="切换水上座驾">
          <button type="button" data-wc-switch="duck">大黄鸭</button>
          <button type="button" data-wc-switch="swan">白天鹅</button>
          <button type="button" data-wc-switch="jetski">摩托艇</button>
        </div>
        <button type="button" class="df-wc-btn" data-wc-photo>${svg('camera', 14)}<span>P 水上合影</span></button>
        <button type="button" class="df-wc-btn primary" data-wc-dismount>${svg('shore', 14)}<span>Z 靠岸上岸</span></button>
      </div>
      <div class="df-wc-hint" data-wc-hint>WASD 驾驶 · Shift 水上加速 · Space 减速甩尾 · 1/2/3 换船 · P 水上合影 · Z 靠岸上岸</div>
    `;
    document.body.appendChild(hudEl);

    hudIcoEl = hudEl.querySelector('[data-wc-ico]');
    hudNameEl = hudEl.querySelector('[data-wc-name]');
    hudWaterEl = hudEl.querySelector('[data-wc-water]');
    hudSpeedBoxEl = hudEl.querySelector('[data-wc-spdbox]');
    hudSpeedValEl = hudEl.querySelector('[data-wc-spd]');
    hudFuelEl = hudEl.querySelector('[data-wc-fuel]');
    hudFuelBarEl = hudEl.querySelector('[data-wc-fuelbar]');
    hudHintEl = hudEl.querySelector('[data-wc-hint]');
    hudSegBtns = Array.from(hudEl.querySelectorAll('[data-wc-switch]'));

    for (const btn of hudSegBtns) {
      btn.onclick = e => {
        e.preventDefault();
        e.stopPropagation();
        switchCraftInPlace(btn.dataset.wcSwitch);
      };
    }
    hudEl.querySelector('[data-wc-photo]').onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof deps.openPhotoMode === 'function') deps.openPhotoMode('group');
      else notify('按 P 键可进入水上合影模式', 1600);
    };
    hudEl.querySelector('[data-wc-dismount]').onclick = e => {
      e.preventDefault();
      e.stopPropagation();
      dismountWaterCraft();
    };
  }

  if (!modalEl) {
    modalEl = document.createElement('dialog');
    modalEl.id = 'dfWaterCraftModal';
    modalEl.className = 'df-wc-dialog';
    modalEl.addEventListener('cancel', e => {
      e.preventDefault();
      closeWaterCraftHub();
    });
    modalEl.addEventListener('click', e => {
      if (e.target === modalEl) closeWaterCraftHub();
    });
    document.body.appendChild(modalEl);
  }
}

function notify(msg, ms = 2200) {
  if (typeof deps.toast === 'function') {
    deps.toast(msg, ms);
    return;
  }
  if (typeof document === 'undefined') return;
  let el = document.getElementById('dfWcFallbackToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dfWcFallbackToast';
    el.style.cssText = 'position:fixed;left:50%;top:24px;transform:translateX(-50%);z-index:90;padding:10px 18px;border-radius:9999px;background:rgba(255,255,255,0.92);color:#1d1d1f;border:1px solid rgba(0,0,0,0.08);box-shadow:0 8px 24px rgba(0,0,0,0.14);font:600 13px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC",sans-serif;transition:opacity .2s ease';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(el._tid);
  el._tid = setTimeout(() => { el.style.opacity = '0'; }, ms);
}

function syncHudCraftInfo() {
  if (!hudEl) return;
  const def = CRAFT_BY_ID[craft.id] || WATER_CRAFTS[0];
  hudIcoEl.innerHTML = svg(def.icon, 17);
  hudNameEl.textContent = def.name;
  hudWaterEl.textContent = craft.waterway || '大丰水域';
  hudFuelEl.classList.toggle('show', def.id === 'jetski');
  for (const btn of hudSegBtns) {
    btn.classList.toggle('active', btn.dataset.wcSwitch === def.id);
  }
  if (hudHintEl) {
    hudHintEl.textContent = def.id === 'jetski'
      ? 'WASD 疾驰 · Shift 双喷射加速至 78 km/h · Space 甩尾漂移 · 1/2/3 换船 · P 水上合影 · Z 靠岸上岸'
      : 'WASD 漫游转向 · Shift 轻快加速 · 1/2/3 切换座驾 · P 水上合影 · Z 靠岸上岸';
  }
}

function renderModal() {
  if (!modalEl) return;
  const p = deps.p;
  const nearWater = p ? findNearestWaterPoint(p.x, p.z, 45) : null;
  const curCraft = CRAFT_BY_ID[selectedCraftId] || WATER_CRAFTS[0];
  const curDock = DOCK_BY_ID[selectedDockId] || WATER_DOCKS[0];

  const craftsHtml = WATER_CRAFTS.map(c => {
    const sel = c.id === selectedCraftId;
    const spdLabel = c.id === 'jetski' ? `${c.boostKmh} km/h` : `${c.maxKmh} km/h`;
    return `
      <button type="button" class="df-wc-card" data-pick-craft="${c.id}" aria-pressed="${sel}">
        <div class="df-wc-card-top">
          <div class="df-wc-card-ico" style="--wc-swatch:${c.swatch}">
            ${svg(c.icon, 22)}
            <i class="df-wc-swatch"></i>
          </div>
          <span class="df-wc-speed-badge">${spdLabel}</span>
        </div>
        <strong>${esc(c.name)}</strong>
        <p>${esc(c.tagline)}</p>
        <div class="df-wc-tags">${c.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      </button>
    `;
  }).join('');

  const docksHtml = WATER_DOCKS.map(d => {
    const sel = d.id === selectedDockId;
    let sub = d.subtitle;
    let tag = d.tag;
    if (d.dynamic) {
      if (nearWater) {
        sub = `检测到附近「${nearWater.label}」· 直线约 ${Math.round(nearWater.dist)} m，即刻原地入水`;
        tag = `距你 ${Math.round(nearWater.dist)} m`;
      } else {
        sub = '当前 45 m 内暂无开放水域，将自动传送至「二卯酉河 · 人民桥亲水码头」起航';
        tag = '直达人民桥';
      }
    }
    return `
      <button type="button" class="df-wc-dock" data-pick-dock="${d.id}" aria-pressed="${sel}">
        <div class="df-wc-dock-main">
          <div class="df-wc-dock-ico">${svg(d.dynamic ? 'compass' : 'pin', 16)}</div>
          <div class="df-wc-dock-text">
            <strong>${esc(d.name)}</strong>
            <span>${esc(sub)}</span>
          </div>
        </div>
        <span class="df-wc-dock-tag">${esc(tag)}</span>
      </button>
    `;
  }).join('');

  modalEl.innerHTML = `
    <div class="df-wc-sheet">
      <div class="df-wc-head">
        <div class="df-wc-head-left">
          <div class="df-wc-head-ico">${svg('wave', 22)}</div>
          <div>
            <h2>大丰水上码头</h2>
            <small>二卯酉河 · 丰中明德湖 · 日月湖 · 大丰港海湾全水域畅行</small>
          </div>
        </div>
        <button type="button" class="df-wc-close" data-wc-close aria-label="关闭">${svg('close', 16)}</button>
      </div>
      <div class="df-wc-body">
        <div>
          <div class="df-wc-sec-title">
            <span>选择水上座驾</span>
            <span>航行中可按 1 / 2 / 3 随时切换</span>
          </div>
          <div class="df-wc-crafts">${craftsHtml}</div>
        </div>
        <div>
          <div class="df-wc-sec-title">
            <span>1 键下水码头</span>
            <span>支持穿行人民桥与运河拱桥</span>
          </div>
          <div class="df-wc-docks">${docksHtml}</div>
        </div>
      </div>
      <div class="df-wc-foot">
        <div class="df-wc-summary">已选：<b>${esc(curCraft.shortName)}</b> · <b>${esc(curDock.name)}</b></div>
        <div class="df-wc-foot-actions">
          ${active ? `<button type="button" class="df-wc-sec-btn" data-wc-modal-dismount>靠岸上岸</button>` : ''}
          <button type="button" class="df-wc-launch" data-wc-go>${svg('anchor', 16)}<span>立即下水起航</span></button>
        </div>
      </div>
    </div>
  `;

  modalEl.querySelector('[data-wc-close]').onclick = () => closeWaterCraftHub();
  for (const el of modalEl.querySelectorAll('[data-pick-craft]')) {
    el.onclick = () => {
      selectedCraftId = el.dataset.pickCraft;
      renderModal();
    };
  }
  for (const el of modalEl.querySelectorAll('[data-pick-dock]')) {
    el.onclick = () => {
      selectedDockId = el.dataset.pickDock;
      renderModal();
    };
  }
  const dismountBtn = modalEl.querySelector('[data-wc-modal-dismount]');
  if (dismountBtn) {
    dismountBtn.onclick = () => {
      closeWaterCraftHub();
      dismountWaterCraft();
    };
  }
  modalEl.querySelector('[data-wc-go]').onclick = () => {
    const cid = selectedCraftId;
    const sid = selectedDockId;
    closeWaterCraftHub();
    launchWaterCraft(cid, sid);
  };
}

// ---------- Scene Mesh Setup ----------
function ensureCraftMeshes() {
  if (craftMeshes) return;
  const sc = sceneRef || deps.scene || defaultScene;
  if (!sc) return;

  const duck = buildDuckCraft();
  const swan = buildSwanCraft();
  const jetski = buildJetskiCraft();
  duck.root.visible = false;
  swan.root.visible = false;
  jetski.root.visible = false;
  sc.add(duck.root);
  sc.add(swan.root);
  sc.add(jetski.root);

  craftMeshes = { duck, swan, jetski };
  spraySys = createSpraySystem(sc);
}

function showActiveCraftMesh(id) {
  if (!craftMeshes) return;
  for (const key of Object.keys(craftMeshes)) {
    craftMeshes[key].root.visible = active && key === id;
  }
}

function switchCraftInPlace(craftId) {
  if (!CRAFT_BY_ID[craftId]) return;
  if (!active) {
    launchWaterCraft(craftId, 'nearest');
    return;
  }
  if (craft.id === craftId) return;
  craft.id = craftId;
  selectedCraftId = craftId;
  craft.boostFuel = 100;
  showActiveCraftMesh(craftId);
  syncHudCraftInfo();
  const def = CRAFT_BY_ID[craftId];
  playSplashPing(craftId === 'jetski' ? 540 : 410, 0.22);
  notify(`已切换水上座驾 · ${def.name}`, 1800);
  if (typeof deps.dirty === 'function') deps.dirty();
}

// ---------- Public API ----------
export function initWaterCraft(options = {}) {
  deps = { ...deps, ...options };
  sceneRef = deps.scene || defaultScene;
  camRef = deps.cam || defaultCam;
  if (!initialized) {
    initialized = true;
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', () => heldKeys.clear());
    }
  }
  ensureCraftMeshes();
  ensureUI();
}

export function openWaterCraftHub() {
  ensureUI();
  ensureCraftMeshes();
  if (active) selectedCraftId = craft.id;
  modalOpen = true;
  if (typeof deps.onOpen === 'function') deps.onOpen();
  renderModal();
  if (modalEl && !modalEl.open) {
    try { modalEl.showModal(); } catch { modalEl.setAttribute('open', ''); }
  }
  if (typeof deps.dirty === 'function') deps.dirty();
}

export function closeWaterCraftHub() {
  if (!modalOpen && !modalEl?.open) return;
  modalOpen = false;
  if (modalEl?.open) {
    try { modalEl.close(); } catch { modalEl.removeAttribute('open'); }
  }
  if (typeof deps.onClose === 'function') deps.onClose();
  if (typeof deps.dirty === 'function') deps.dirty();
}

export function waterCraftModalOpen() {
  return modalOpen || !!modalEl?.open;
}

export function waterCraftActive() {
  return active;
}

export function launchWaterCraft(craftId = 'duck', spotId = 'nearest') {
  ensureCraftMeshes();
  ensureUI();

  const def = CRAFT_BY_ID[craftId] || WATER_CRAFTS[0];
  selectedCraftId = def.id;
  const p = deps.p;

  // Step out of any road vehicle before boarding watercraft
  if (deps.drive?.mode && typeof deps.changeRide === 'function') {
    try { deps.changeRide(0); } catch {}
  }

  let targetWaterX = 0;
  let targetWaterZ = 0;
  let targetYaw = 0;
  let bankAnchor = null;
  let dockUsedId = spotId || 'nearest';
  let fellBackToRenmin = false;

  // Support explicit curated dock ID or fishing spot ID or 'nearest'
  const fishingSpot = FISHING_SPOTS.find(s => s.id === spotId);
  const curatedDock = DOCK_BY_ID[spotId];

  if (curatedDock && !curatedDock.dynamic) {
    targetWaterX = curatedDock.waterX;
    targetWaterZ = curatedDock.waterZ;
    targetYaw = curatedDock.yaw;
    bankAnchor = { x: curatedDock.bankX, z: curatedDock.bankZ };
  } else if (fishingSpot) {
    targetWaterX = fishingSpot.waterX;
    targetWaterZ = fishingSpot.waterZ;
    targetYaw = fishingSpot.yaw;
    bankAnchor = { x: fishingSpot.x, z: fishingSpot.z };
  } else {
    const px = p ? p.x : 0;
    const pz = p ? p.z : 0;
    const near = findNearestWaterPoint(px, pz, 45);
    if (near) {
      targetWaterX = near.x;
      targetWaterZ = near.z;
      targetYaw = Number.isFinite(near.yaw) ? near.yaw : (p?.yaw || 0);
      if (p && !isWaterAt(p.x, p.z, 0.25)) {
        bankAnchor = { x: p.x, z: p.z };
      }
      dockUsedId = 'nearest';
    } else {
      const fallback = DOCK_BY_ID['ermy-renmin'];
      targetWaterX = fallback.waterX;
      targetWaterZ = fallback.waterZ;
      targetYaw = fallback.yaw;
      bankAnchor = { x: fallback.bankX, z: fallback.bankZ };
      dockUsedId = 'ermy-renmin';
      fellBackToRenmin = true;
    }
  }

  // If destination is far from player, load destination city/remote chunks cleanly first
  const distToTarget = p ? Math.hypot(p.x - targetWaterX, p.z - targetWaterZ) : 0;
  if (distToTarget > 260) {
    const loadPt = bankAnchor || { x: targetWaterX, z: targetWaterZ };
    const jumpPayload = { x: loadPt.x, z: loadPt.z, yaw: targetYaw, pitch: 0.05 };
    if (typeof deps.snap === 'function') {
      deps.snap(jumpPayload, true);
    } else if (typeof deps.teleportTo === 'function') {
      deps.teleportTo(jumpPayload);
    } else if (typeof deps.requestJump === 'function') {
      deps.requestJump(jumpPayload);
    }
    craft.pendingAnchor = { x: targetWaterX, z: targetWaterZ, yaw: targetYaw, ticks: 12 };
  } else {
    craft.pendingAnchor = null;
  }

  active = true;
  craft.id = def.id;
  craft.x = targetWaterX;
  craft.z = targetWaterZ;
  craft.waterY = waterSurfaceY(targetWaterX, targetWaterZ);
  craft.yaw = targetYaw;
  craft.vx = 0;
  craft.vz = 0;
  craft.speed = 0;
  craft.fwdSpeed = 0;
  craft.latSpeed = 0;
  craft.kmh = 0;
  craft.steer = 0;
  craft.roll = 0;
  craft.pitch = 0;
  craft.bobY = 0;
  craft.boostFuel = 100;
  craft.boosting = false;
  craft.bumpCooldown = 0;
  craft.camYaw = targetYaw;
  craft.camReady = false;
  craft.dockId = dockUsedId;
  craft.lastDryBank = bankAnchor;
  craft.waterway = waterBodyLabelAt(targetWaterX, targetWaterZ);

  if (p) {
    p.x = craft.x;
    p.z = craft.z;
    p.h = craft.waterY + def.seatOffsetY;
    p.yaw = craft.yaw;
    p.pitch = 0.04;
    p.vx = 0;
    p.vz = 0;
    p.vy = 0;
    p.air = false;
    p.walking = false;
  }

  showActiveCraftMesh(def.id);
  positionCraftMesh(def, 0);
  if (hudEl) {
    syncHudCraftInfo();
    hudEl.classList.add('show');
  }

  // Launch splash burst
  const wy = terrainY(craft.x, craft.z) + craft.waterY;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    spawnSprayParticle(
      spraySys,
      craft.x + Math.sin(a) * 1.1,
      wy + 0.12,
      craft.z - Math.cos(a) * 1.1,
      Math.sin(a) * 2.2,
      1.6 + Math.random() * 1.1,
      -Math.cos(a) * 2.2,
      1.2,
      0.55
    );
  }
  playSplashPing(def.id === 'jetski' ? 480 : 360, 0.28);

  if (fellBackToRenmin) {
    notify(`附近暂无水域，已直达二卯酉河人民桥 · ${def.name}起航！`, 2800);
  } else {
    notify(`${craft.waterway} · ${def.name}已入水！WASD 驾驶，Z 靠岸`, 2400);
  }

  if (typeof deps.onLaunch === 'function') deps.onLaunch(def.id, dockUsedId);
  if (typeof deps.dirty === 'function') deps.dirty();
  return true;
}

export function dismountWaterCraft() {
  if (!active) return false;
  active = false;
  heldKeys.clear();
  craft.pendingAnchor = null;
  craft.vx = 0;
  craft.vz = 0;
  craft.speed = 0;
  craft.kmh = 0;
  craft.boosting = false;

  if (craftMeshes) {
    for (const key of Object.keys(craftMeshes)) {
      craftMeshes[key].root.visible = false;
    }
  }
  clearSpraySystem(spraySys);
  updateWaterAudio(false, CRAFT_BY_ID[craft.id] || WATER_CRAFTS[0], 0, false, 0);

  if (hudEl) hudEl.classList.remove('show');

  const p = deps.p;
  if (p) {
    const bank = findSafeDryBank(craft.x, craft.z, craft.yaw, craft.lastDryBank);
    p.x = bank.x;
    p.z = bank.z;
    p.h = bank.h;
    p.vx = 0;
    p.vz = 0;
    p.vy = 0;
    p.air = false;
    p.walking = false;
    p.yaw = bank.yaw;
    p.pitch = 0.04;
  }

  playSplashPing(320, 0.18);
  notify('已安全靠岸上岸', 1500);
  if (typeof deps.onDismount === 'function') deps.onDismount();
  if (typeof deps.dirty === 'function') deps.dirty();
  return true;
}

export function handleWaterCraftKey(e, down) {
  if (!e) return false;
  const code = e.code || e.key;

  if (!down) {
    heldKeys.delete(code);
    return active && /^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(code);
  }

  if (waterCraftModalOpen()) {
    if (code === 'Escape') {
      e.preventDefault?.();
      closeWaterCraftHub();
      return true;
    }
    return false;
  }

  if (!active) return false;

  if (code === 'KeyZ') {
    e.preventDefault?.();
    dismountWaterCraft();
    return true;
  }
  if (code === 'KeyP') {
    e.preventDefault?.();
    if (typeof deps.openPhotoMode === 'function') deps.openPhotoMode('group');
    return true;
  }
  if (code === 'Digit1') {
    e.preventDefault?.();
    switchCraftInPlace('duck');
    return true;
  }
  if (code === 'Digit2') {
    e.preventDefault?.();
    switchCraftInPlace('swan');
    return true;
  }
  if (code === 'Digit3') {
    e.preventDefault?.();
    switchCraftInPlace('jetski');
    return true;
  }
  if (/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space)$/.test(code)) {
    heldKeys.add(code);
    e.preventDefault?.();
    return true;
  }
  return false;
}

function readControlInput(keys) {
  const has = code => {
    if (heldKeys.has(code)) return true;
    if (!keys) return false;
    if (typeof keys.has === 'function') return keys.has(code);
    return Boolean(keys[code]);
  };

  let throttle = 0;
  if (has('KeyW') || has('ArrowUp') || keys?.w || keys?.up) throttle += 1;
  if (has('KeyS') || has('ArrowDown') || keys?.s || keys?.down) throttle -= 1;

  let steer = 0;
  if (has('KeyD') || has('ArrowRight') || keys?.d || keys?.right) steer += 1;
  if (has('KeyA') || has('ArrowLeft') || keys?.a || keys?.left) steer -= 1;

  // Support mobile thumbstick keys { x, z }
  if (keys && typeof keys.x === 'number' && Math.abs(keys.x) > 0.08) {
    steer = clamp(steer + keys.x, -1, 1);
  }
  if (keys && typeof keys.z === 'number' && Math.abs(keys.z) > 0.08) {
    throttle = clamp(throttle - keys.z, -1, 1);
  }

  const boost = has('ShiftLeft') || has('ShiftRight') || Boolean(keys?.shift);
  const brake = has('Space') || Boolean(keys?.space);
  return { throttle, steer, boost, brake };
}

function positionCraftMesh(def, t) {
  const entry = craftMeshes?.[def.id];
  if (!entry) return;
  const wy = terrainY(craft.x, craft.z) + craft.waterY;

  entry.root.position.set(craft.x, wy + craft.bobY, craft.z);
  entry.root.rotation.order = 'YXZ';
  entry.root.rotation.set(craft.pitch, -craft.yaw, craft.roll, 'YXZ');

  // Hide built-in rider if the main game's own 3rd-person avatar is visible on board
  const showBuiltInRider = typeof deps.isAvatarVisible === 'function' ? !deps.isAvatarVisible() : true;
  if (entry.parts.rider) {
    entry.parts.rider.visible = showBuiltInRider;
    if (showBuiltInRider && def.id === 'jetski') {
      entry.parts.rider.rotation.z = craft.roll * 0.45;
      entry.parts.rider.rotation.x = -0.06 - clamp(craft.fwdSpeed / def.boostSpeed, 0, 1) * 0.14;
    }
  }

  // Animated craft parts
  if (def.id === 'duck') {
    const flutter = Math.sin(craft.wingPhase) * (0.10 + clamp(craft.speed / def.maxSpeed, 0, 1) * 0.22);
    entry.parts.leftWingPivot.rotation.z = flutter;
    entry.parts.rightWingPivot.rotation.z = -flutter;
    entry.parts.headPivot.rotation.x = Math.sin(t * 2.4) * 0.045;
    entry.parts.headPivot.rotation.y = -craft.steer * 0.18;
    entry.parts.steeringPivot.rotation.z = -craft.steer * 0.55;
    entry.parts.paddleWheel.rotation.x = craft.paddleAngle;
  } else if (def.id === 'swan') {
    const glide = Math.sin(craft.wingPhase * 0.72) * (0.07 + clamp(craft.speed / def.maxSpeed, 0, 1) * 0.12);
    entry.parts.leftWingPivot.rotation.z = glide;
    entry.parts.rightWingPivot.rotation.z = -glide;
    entry.parts.neckPivot.rotation.x = Math.sin(t * 1.8) * 0.04;
    entry.parts.neckPivot.rotation.y = -craft.steer * 0.14;
    entry.parts.steeringPivot.rotation.y = -craft.steer * 0.45;
    entry.parts.paddleWheel.rotation.x = craft.paddleAngle;
  } else if (def.id === 'jetski') {
    entry.parts.handlebarPivot.rotation.y = -craft.steer * 0.42;
    entry.parts.nozzleLeft.rotation.y = craft.steer * 0.30;
    entry.parts.nozzleRight.rotation.y = craft.steer * 0.30;
    const targetGlow = craft.boosting ? 2.4 : clamp(craft.speed / def.maxSpeed, 0, 1) * 0.55;
    entry.parts.boostGlowMat.emissiveIntensity += (targetGlow - entry.parts.boostGlowMat.emissiveIntensity) * 0.18;
  }
}

export function waterCraftFrame(dt, p, cam, sim, keys) {
  const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.06);
  const player = p || deps.p;
  const camera = cam || camRef || defaultCam;
  const s = sim || deps.sim || defaultSim;
  const t = s?.time || 0;

  if (!active) {
    if (audio.started) updateWaterAudio(false, WATER_CRAFTS[0], 0, false, t);
    return false;
  }

  ensureCraftMeshes();
  const def = CRAFT_BY_ID[craft.id] || WATER_CRAFTS[0];

  // If an async remote teleport just finished snapping p to bank, keep craft anchored on its water launch point
  if (craft.pendingAnchor) {
    craft.x = craft.pendingAnchor.x;
    craft.z = craft.pendingAnchor.z;
    craft.yaw = craft.pendingAnchor.yaw;
    craft.pendingAnchor.ticks--;
    if (craft.pendingAnchor.ticks <= 0) craft.pendingAnchor = null;
  }

  const input = readControlInput(keys);
  const isJet = def.id === 'jetski';

  // Hydro-boost energy (Shift)
  const wantsBoost = input.boost && input.throttle > 0.05 && !input.brake && craft.boostFuel > 2;
  craft.boosting = wantsBoost;
  if (wantsBoost) {
    craft.boostFuel = Math.max(0, craft.boostFuel - (isJet ? 22 : 16) * safeDt);
  } else {
    craft.boostFuel = Math.min(100, craft.boostFuel + 24 * safeDt);
  }

  // Smooth steering
  const steerTarget = input.steer;
  craft.steer += (steerTarget - craft.steer) * (1 - Math.exp(-safeDt * 9.5));

  // Decompose planar velocity into local forward & lateral components
  const sinY = Math.sin(craft.yaw);
  const cosY = Math.cos(craft.yaw);
  const fwdX = sinY;
  const fwdZ = -cosY;
  const rightX = cosY;
  const rightZ = sinY;

  let vFwd = craft.vx * fwdX + craft.vz * fwdZ;
  let vLat = craft.vx * rightX + craft.vz * rightZ;

  // Steering yaw rate: responsive at all speeds, plus sharp drift carve on jetski
  const speedRatio = clamp(Math.abs(vFwd) / def.maxSpeed, 0, 1);
  const reverseSign = vFwd < -0.5 ? -1 : 1;
  const yawAuthority = mix(def.idleTurnFactor, 1.0, speedRatio) * (input.brake && isJet ? 1.28 : 1.0);
  craft.yaw = norm(craft.yaw + craft.steer * def.turnRate * yawAuthority * reverseSign * safeDt);

  // Recompute forward/right basis after turning so jetski retains real sideways slip drift!
  const nSin = Math.sin(craft.yaw);
  const nCos = Math.cos(craft.yaw);
  const nFwdX = nSin;
  const nFwdZ = -nCos;
  const nRightX = nCos;
  const nRightZ = nSin;

  vFwd = craft.vx * nFwdX + craft.vz * nFwdZ;
  vLat = craft.vx * nRightX + craft.vz * nRightZ;

  // Forward thrust / brake / hydrodynamic drag
  const topSpeed = craft.boosting ? def.boostSpeed : def.maxSpeed;
  const thrustAccel = craft.boosting ? def.boostAccel : def.accel;

  if (input.brake) {
    vFwd *= Math.exp(-safeDt * 4.4);
  } else if (input.throttle > 0.02) {
    const accelFactor = vFwd < topSpeed ? 1.0 : 0.0;
    vFwd += input.throttle * thrustAccel * accelFactor * safeDt;
    if (vFwd > topSpeed) vFwd = mix(vFwd, topSpeed, 1 - Math.exp(-safeDt * 4.5));
  } else if (input.throttle < -0.02) {
    vFwd += input.throttle * (def.accel * 0.72) * safeDt;
    if (vFwd < -def.revSpeed) vFwd = -def.revSpeed;
  } else {
    vFwd *= Math.exp(-safeDt * def.drag);
    if (Math.abs(vFwd) < 0.04) vFwd = 0;
  }

  // Lateral grip vs playful sideways hydro-drift on jetski
  const carving = isJet && Math.abs(craft.steer) > 0.25 && vFwd > 5.0;
  const grip = carving ? def.driftGrip : def.latGrip;
  vLat *= Math.exp(-safeDt * grip);

  craft.vx = nFwdX * vFwd + nRightX * vLat;
  craft.vz = nFwdZ * vFwd + nRightZ * vLat;

  // Integrate water position with soft rubber-bumper riverbank collision
  if (craft.bumpCooldown > 0) craft.bumpCooldown = Math.max(0, craft.bumpCooldown - safeDt);
  const stepX = craft.vx * safeDt;
  const stepZ = craft.vz * safeDt;
  const candX = craft.x + stepX;
  const candZ = craft.z + stepZ;

  if (isNavigableWater(candX, candZ, -0.35)) {
    craft.x = candX;
    craft.z = candZ;
  } else {
    // Soft glide along bank first, else rubber-bumper bounce back into open water
    let moved = false;
    if (isNavigableWater(candX, craft.z, -0.35)) {
      craft.x = candX;
      craft.vz *= -0.38;
      moved = true;
    } else if (isNavigableWater(craft.x, candZ, -0.35)) {
      craft.z = candZ;
      craft.vx *= -0.38;
      moved = true;
    }

    const normal = estimateBankNormal(craft.x, craft.z);
    if (!moved && normal) {
      const vn = craft.vx * normal.x + craft.vz * normal.z;
      if (vn < 0) {
        craft.vx -= 1.45 * vn * normal.x;
        craft.vz -= 1.45 * vn * normal.z;
      }
      // Gentle inward push so hull never gets stuck on jagged edges
      const pushX = craft.x + normal.x * 0.32;
      const pushZ = craft.z + normal.z * 0.32;
      if (isNavigableWater(pushX, pushZ, -0.25)) {
        craft.x = pushX;
        craft.z = pushZ;
      }
      craft.vx *= 0.72;
      craft.vz *= 0.72;
    } else if (!moved) {
      craft.vx *= -0.42;
      craft.vz *= -0.42;
    }

    if (craft.bumpCooldown <= 0 && craft.speed > 1.8) {
      craft.bumpCooldown = 0.42;
      playSplashPing(260, 0.16);
      const wy = terrainY(craft.x, craft.z) + craft.waterY;
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * TAU;
        spawnSprayParticle(spraySys, craft.x, wy + 0.14, craft.z, Math.sin(a) * 1.8, 1.3 + Math.random() * 0.9, -Math.cos(a) * 1.8, 1.0, 0.42);
      }
    }
  }

  // Recompute speeds & stats
  craft.fwdSpeed = craft.vx * nFwdX + craft.vz * nFwdZ;
  craft.latSpeed = craft.vx * nRightX + craft.vz * nRightZ;
  craft.speed = Math.hypot(craft.vx, craft.vz);
  craft.kmh = Math.round(craft.speed * 3.6);
  craft.distTraveled += craft.speed * safeDt;
  if (craft.kmh > craft.topKmh) craft.topKmh = craft.kmh;
  craft.waterY = waterSurfaceY(craft.x, craft.z);
  craft.waterway = waterBodyLabelAt(craft.x, craft.z);

  // Buoyancy bobbing, dynamic bow pitch, and banking turns
  const wave1 = Math.sin(t * def.bobFreq + craft.x * 0.14 + craft.z * 0.11);
  const wave2 = Math.cos(t * (def.bobFreq * 1.43) - craft.x * 0.09 + craft.z * 0.17);
  const spdNorm = clamp(craft.speed / def.boostSpeed, 0, 1);

  craft.bobY = (wave1 * 0.65 + wave2 * 0.35) * def.bobAmp * (1 - spdNorm * 0.35) + (isJet ? spdNorm * 0.08 : 0);

  const targetPitch =
    (input.throttle > 0 ? def.pitchAccel * (craft.boosting ? 1.45 : 1.0) * (0.35 + spdNorm * 0.65) : 0) +
    (input.brake ? -0.06 : 0) +
    wave2 * 0.024;
  craft.pitch += (targetPitch - craft.pitch) * (1 - Math.exp(-safeDt * 7.5));

  const targetRoll = -craft.steer * def.bankMax * (0.25 + spdNorm * 0.75) + wave1 * 0.022;
  craft.roll += (targetRoll - craft.roll) * (1 - Math.exp(-safeDt * 8.0));

  craft.paddleAngle += (craft.fwdSpeed * 1.9 + (Math.abs(craft.steer) * 0.6)) * safeDt;
  craft.wingPhase += (2.8 + spdNorm * 7.5) * safeDt;

  // Position 3D craft & update 40-particle spray VFX
  positionCraftMesh(def, t);
  const waterWorldY = terrainY(craft.x, craft.z) + craft.waterY;
  updateSpraySystem(spraySys, safeDt, craft, waterWorldY, craft.speed, craft.boosting, def);

  // Procedural WebAudio water lapping & hydro-jet engine
  updateWaterAudio(true, def, craft.speed, craft.boosting, t);

  // Sync player state so compass, minimap, locality & Photo Mode track cleanly
  if (player) {
    player.x = craft.x + nFwdX * -def.seatOffsetZ;
    player.z = craft.z + nFwdZ * -def.seatOffsetZ;
    player.h = craft.waterY + def.seatOffsetY + craft.bobY;
    player.eye = player.h + 1.1;
    player.yaw = craft.yaw;
    player.vx = craft.vx;
    player.vz = craft.vz;
    player.air = false;
    player.walking = false;
  }

  // Crisp 3rd-person water chase camera
  if (camera) {
    const yawDiff = norm(craft.yaw - craft.camYaw);
    craft.camYaw = norm(craft.camYaw + yawDiff * (1 - Math.exp(-safeDt * (isJet ? 5.8 : 4.2))));

    const dynamicDist = def.camDist + spdNorm * (isJet ? 1.15 : 0.45) + (craft.boosting ? 0.55 : 0);
    const dynamicHeight = def.camHeight + (craft.boosting ? 0.18 : 0);

    const desiredCamX = craft.x - Math.sin(craft.camYaw) * dynamicDist;
    const desiredCamZ = craft.z + Math.cos(craft.camYaw) * dynamicDist;
    const desiredCamY = Math.max(waterWorldY + 1.15, waterWorldY + dynamicHeight + craft.bobY * 0.4);

    if (!craft.camReady) {
      craft.camX = desiredCamX;
      craft.camY = desiredCamY;
      craft.camZ = desiredCamZ;
      craft.camReady = true;
    } else {
      const camAlpha = 1 - Math.exp(-safeDt * 8.5);
      craft.camX += (desiredCamX - craft.camX) * camAlpha;
      craft.camY += (desiredCamY - craft.camY) * camAlpha;
      craft.camZ += (desiredCamZ - craft.camZ) * camAlpha;
    }

    camera.position.set(craft.camX, craft.camY, craft.camZ);
    const lookAhead = 2.6 + spdNorm * (isJet ? 3.2 : 1.0);
    camera.lookAt(
      craft.x + nFwdX * lookAhead,
      waterWorldY + def.camLookY,
      craft.z + nFwdZ * lookAhead
    );

    const targetFov = def.fovBase + spdNorm * (isJet ? 5.5 : 1.5) + (craft.boosting ? def.fovBoost : 0);
    if (Math.abs(targetFov - camera.fov) > 0.04) {
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-safeDt * 7.0));
      camera.updateProjectionMatrix();
    }
  }

  // Update Apple-Light floating HUD live telemetry
  if (hudEl) {
    if (!hudEl.classList.contains('show')) hudEl.classList.add('show');
    if (hudSpeedValEl) hudSpeedValEl.textContent = String(craft.kmh);
    if (hudSpeedBoxEl) hudSpeedBoxEl.classList.toggle('boost', craft.boosting);
    if (hudWaterEl && hudWaterEl.textContent !== craft.waterway) hudWaterEl.textContent = craft.waterway;
    if (hudFuelBarEl && isJet) hudFuelBarEl.style.width = `${Math.round(craft.boostFuel)}%`;
  }

  if (typeof deps.dirty === 'function') deps.dirty();
  return true;
}

export function waterCraftState() {
  const def = CRAFT_BY_ID[craft.id] || WATER_CRAFTS[0];
  return {
    active,
    modalOpen: waterCraftModalOpen(),
    craftId: craft.id,
    craftName: def.name,
    shortName: def.shortName,
    waterway: craft.waterway,
    dockId: craft.dockId,
    x: +craft.x.toFixed(2),
    z: +craft.z.toFixed(2),
    yaw: +craft.yaw.toFixed(3),
    kmh: craft.kmh,
    topKmh: craft.topKmh,
    boosting: craft.boosting,
    boostFuel: Math.round(craft.boostFuel),
    distTraveled: Math.round(craft.distTraveled),
    crafts: WATER_CRAFTS.map(c => ({ id: c.id, name: c.name, maxKmh: c.maxKmh, boostKmh: c.boostKmh })),
    docks: WATER_DOCKS.map(d => ({ id: d.id, name: d.name, tag: d.tag }))
  };
}
