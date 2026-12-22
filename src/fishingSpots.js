// Dafeng Roam — Riverbank Fishing Spots, 26 Authentic Fish Species, 5 Rod Tiers & Bait Catalog.
// Every curated riverbank/lakeside spot is programmatically verified against real walkable ground
// and real water geometry (urban canals, campus pools, and isolated scenic lakes/port/wetlands).
import {PI, TAU, clamp, inPoly, pools, groundHeight} from './layout.js';
import {rivers, wet, onRoad, siteAt, bin, d2, withinSchool} from './town.js';
import {remoteMeta} from './remoteAttractions.js';

// ---------- Water Body Geometry for Remote Scenic Attractions ----------
// Mirrors the authored water basins in src/remoteScenes.js so water detection
// works identically at 日月湖, 大丰港, 中华麋鹿园 and 黄海野鹿荡.
const inOval = (x, z, cx, cz, rx, rz, pad = 0) => {
  const a = rx + pad, b = rz + pad;
  if (a <= 0 || b <= 0) return false;
  const dx = (x - cx) / a, dz = (z - cz) / b;
  return dx * dx + dz * dz <= 1;
};

const inRect = (x, z, cx, cz, w, d, pad = 0) =>
  Math.abs(x - cx) <= w * 0.5 + pad && Math.abs(z - cz) <= d * 0.5 + pad;

function remoteWaterInfo(x, z, pad = 0) {
  const port = remoteMeta('port');
  if (port && Math.abs(x - port.x) <= port.w * 0.5 + 8 && Math.abs(z - port.z) <= port.d * 0.5 + 8) {
    const lx = x - port.x, lz = z - port.z;
    const onPier = inRect(lx, lz, 0, -199, 16.4, 100, -pad) || inRect(lx, lz, 0, -256, 28.4, 22.4, -pad);
    const inBasin = inRect(lx, lz, 0, -286, port.w - 24, 268, pad);
    if (inBasin && !onPier) return {wet: true, y: 0.09, type: 'port', label: '大丰港深水港区'};
    return {wet: false, y: 0.09, type: 'port', label: '大丰港'};
  }

  const dm = remoteMeta('daymoon');
  if (dm && Math.abs(x - dm.x) <= dm.w * 0.5 + 8 && Math.abs(z - dm.z) <= dm.d * 0.5 + 8) {
    const lx = x - dm.x, lz = z - dm.z;
    const onIsland = inOval(lx, lz, 0, -142, 56, 42, -pad) || inRect(lx, lz, 0, -142, 76, 56, -pad);
    const onPeninsula = inOval(lx, lz, 345, 175, 155, 112, -pad);
    const onPlaza = inRect(lx, lz, 0, 6, 74, 46, -pad);
    const onBridge = inRect(lx, lz, 0, -64, 8.2, 82, -pad);
    const inLake =
      inOval(lx, lz, -225, -145, 255, 205, pad) ||
      inOval(lx, lz, 0, -64, 135, 52, pad) ||
      inOval(lx, lz, 235, 95, 285, 205, pad);
    if (inLake && !onIsland && !onPeninsula && !onPlaza && !onBridge) {
      return {wet: true, y: 0.07, type: 'lake', label: '日月湖'};
    }
    return {wet: false, y: 0.07, type: 'lake', label: '日月湖'};
  }

  const milu = remoteMeta('milu');
  if (milu && Math.abs(x - milu.x) <= milu.w * 0.5 + 8 && Math.abs(z - milu.z) <= milu.d * 0.5 + 8) {
    const lx = x - milu.x, lz = z - milu.z;
    const onTowerIsland = inOval(lx, lz, 0, -148, 22, 20, -pad) || inRect(lx, lz, 0, -148, 28, 26, -pad);
    const onBoardwalk =
      inRect(lx, lz, 0, -86, 6.4, 86, -pad) ||
      inRect(lx, lz, -53.5, -86, 105, 4.4, -pad) ||
      inRect(lx, lz, 55, -86, 108, 4.4, -pad) ||
      inRect(lx, lz, -105, -127, 4.4, 84, -pad) ||
      inRect(lx, lz, 108, -127, 4.4, 84, -pad) ||
      inRect(lx, lz, 1.5, -168, 215, 4.6, -pad);
    const inPond =
      inOval(lx, lz, -62, -112, 56, 42, pad) ||
      inOval(lx, lz, 64, -114, 58, 44, pad) ||
      inOval(lx, lz, 0, -152, 115, 66, pad) ||
      inOval(lx, lz, -135, -175, 78, 52, pad) ||
      inOval(lx, lz, 142, -172, 82, 54, pad);
    if (inPond && !onTowerIsland && !onBoardwalk) {
      return {wet: true, y: 0.07, type: 'wetland', label: '中华麋鹿园湿地'};
    }
    return {wet: false, y: 0.07, type: 'wetland', label: '中华麋鹿园'};
  }

  const wild = remoteMeta('wild');
  if (wild && Math.abs(x - wild.x) <= wild.w * 0.5 + 8 && Math.abs(z - wild.z) <= wild.d * 0.5 + 8) {
    const lx = x - wild.x, lz = z - wild.z;
    const onBoardwalk =
      inRect(lx, lz, 0, -46.5, 5.4, 65, -pad) ||
      inRect(lx, lz, -82, -104, 118, 4.0, -pad) ||
      inRect(lx, lz, 44, -104, 42, 4.4, -pad);
    const inPond =
      inOval(lx, lz, -88, -62, 68, 46, pad) ||
      inOval(lx, lz, 92, -62, 72, 48, pad) ||
      inOval(lx, lz, 0, -148, 130, 62, pad);
    if (inPond && !onBoardwalk) {
      return {wet: true, y: 0.065, type: 'wetland', label: '黄海野鹿荡湿地'};
    }
    return {wet: false, y: 0.065, type: 'wetland', label: '黄海野鹿荡'};
  }

  return null;
}

function inCampusPool(x, z, pad = 0) {
  if (!withinSchool(x, z)) return false;
  for (const poly of pools) {
    if (inPoly(x, z, poly)) return true;
    if (pad > 0) {
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [x1, z1] = poly[j], [x2, z2] = poly[i];
        const dx = x2 - x1, dz = z2 - z1;
        const t = clamp(((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        if ((x - x1 - t * dx) ** 2 + (z - z1 - t * dz) ** 2 <= pad * pad) return true;
      }
    }
  }
  return false;
}

export function isWaterAt(x, z, pad = 0) {
  const remote = remoteWaterInfo(x, z, pad);
  if (remote) return remote.wet;
  if (inCampusPool(x, z, pad)) return true;
  return !!wet(x, z, pad);
}

export function waterSurfaceY(x, z) {
  const remote = remoteWaterInfo(x, z, 0);
  if (remote) return remote.y;
  if (withinSchool(x, z)) return 0.087;
  return -0.009;
}

function nearestRiverSeg(x, z) {
  let best = null, bestD2 = Infinity;
  for (const e of bin(x, z).rivers) {
    const dd = d2(e, x, z);
    if (dd < bestD2) {bestD2 = dd; best = e;}
  }
  return best && bestD2 < (best.w * 0.5 + 16) ** 2 ? best : null;
}

export function waterTypeAt(x, z) {
  const remote = remoteWaterInfo(x, z, 0);
  if (remote) return remote.type;
  if (withinSchool(x, z)) return 'lake';
  const r = nearestRiverSeg(x, z);
  if (r) {
    if (r.name === '疏港运河') return 'port';
    return 'canal';
  }
  return 'lake';
}

function waterLabelAt(x, z) {
  const remote = remoteWaterInfo(x, z, 0);
  if (remote) return remote.label;
  if (withinSchool(x, z)) return z < -280 ? '北园湖畔' : '校园湖畔';
  const r = nearestRiverSeg(x, z);
  if (r?.name) return r.name + '畔';
  const s = siteAt(x, z, 8);
  if (s?.name) return s.name + '水域';
  return '大丰河畔';
}

// ---------- Programmatic Spot Validation ----------
function isDryBankWalkable(x, z, allowRemoteDeck = false) {
  if (allowRemoteDeck) return !isWaterAt(x, z, 0);
  if (wet(x, z, 0.5)) return false;
  if (inCampusPool(x, z, 0.55)) return false;
  if (onRoad(x, z, 1.5)) return false;
  const cell = bin(x, z);
  for (const b of cell.buildings) {
    if (Math.abs(x - b.x) < b.w * 0.5 + 1.15 && Math.abs(z - b.z) < b.d * 0.5 + 1.15) return false;
  }
  for (const t of cell.trees) {
    if ((x - t.x) ** 2 + (z - t.z) ** 2 < ((t.r || 0.3) + 0.85) ** 2) return false;
  }
  return true;
}

function validateSpotCandidate(x, z, yaw, allowRemoteDeck = false) {
  if (!isDryBankWalkable(x, z, allowRemoteDeck)) return null;
  const fx = Math.sin(yaw), fz = -Math.cos(yaw);
  for (const dist of [5.8, 6.8, 4.8, 7.6]) {
    const wx = x + fx * dist, wz = z + fz * dist;
    if (isWaterAt(wx, wz, 0)) {
      return {
        x: +x.toFixed(2),
        z: +z.toFixed(2),
        yaw: +yaw.toFixed(4),
        waterX: +wx.toFixed(2),
        waterZ: +wz.toFixed(2),
        castDist: dist,
        standY: allowRemoteDeck ? 0.34 : +groundHeight(x, z, 0).toFixed(3),
        waterY: waterSurfaceY(wx, wz)
      };
    }
  }
  return null;
}

function buildCuratedSpots() {
  const spots = [];
  const tooClose = (x, z, minD = 75) => spots.some(s => Math.hypot(s.x - x, s.z - z) < minD);

  function addRiverSpot({id, name, subtitle, riverName, targetX, targetZ, waterType = 'canal', luckBonus = 0.04, region = '城区河道'}) {
    const segs = rivers
      .filter(e => e.name === riverName && e.L >= 26)
      .map(e => ({e, score: Math.hypot(e.x - targetX, e.z - targetZ)}))
      .sort((a, b) => a.score - b.score);

    let best = null, bestDist = Infinity;
    for (const {e} of segs.slice(0, 6)) {
      const margin = Math.min(14, e.L * 0.22);
      const step = Math.max(4, Math.min(12, (e.L - margin * 2) / 14));
      for (let d = margin; d <= e.L - margin; d += step) {
        for (const s of [1, -1]) {
          for (const bankOff of [1.45, 1.9, 2.4, 1.15]) {
            const pt = e.point(d, s * (e.w * 0.5 + bankOff));
            const distToTarget = Math.hypot(pt.x - targetX, pt.z - targetZ);
            if (distToTarget >= bestDist) continue;
            if (tooClose(pt.x, pt.z, 85)) continue;
            // Facing from bank toward river centerline: vector (v*s, -u*s)
            const yaw = Math.atan2(e.v * s, e.u * s);
            const checked = validateSpotCandidate(pt.x, pt.z, yaw, false);
            if (checked) {
              bestDist = distToTarget;
              best = checked;
              break;
            }
          }
        }
      }
      if (best && bestDist < 260) break;
    }
    if (best) {
      spots.push({
        id, name, subtitle, riverName, region, waterType, luckBonus, curated: true, ...best
      });
    }
  }

  function addCampusPoolSpot({id, name, subtitle, poolIndex, targetX, targetZ, luckBonus = 0.05}) {
    const poly = pools[poolIndex];
    if (!poly) return;
    let best = null, bestScore = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length];
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      if (L < 3) continue;
      const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
      const sc = Math.hypot(mx - targetX, mz - targetZ);
      if (sc >= bestScore) continue;
      const nx = -dz / L, nz = dx / L;
      for (const s of [1, -1]) {
        const sx = mx + nx * s * 1.45, sz = mz + nz * s * 1.45;
        const yaw = Math.atan2(-nx * s, nz * s);
        const checked = validateSpotCandidate(sx, sz, yaw, false);
        if (checked) {
          bestScore = sc;
          best = checked;
          break;
        }
      }
    }
    if (best) {
      spots.push({
        id, name, subtitle, riverName: '校园湖畔', region: '校园湖畔',
        waterType: 'lake', luckBonus, curated: true, ...best
      });
    }
  }

  function addRemoteSpot({id, name, subtitle, siteId, lx, lz, yaw, standY, waterType, luckBonus}) {
    const meta = remoteMeta(siteId);
    if (!meta) return;
    const wx = meta.x + lx, wz = meta.z + lz;
    const checked = validateSpotCandidate(wx, wz, yaw, true);
    if (checked) {
      checked.standY = standY;
      spots.push({
        id, name, subtitle, riverName: meta.name, region: '远郊名胜',
        waterType, luckBonus, curated: true, remoteId: siteId, ...checked
      });
    }
  }

  // 1. 校园湖畔 (2 spots — right near the starting spawn for instant discovery!)
  addCampusPoolSpot({
    id: 'campus-south-lake',
    name: '湖畔步道 · 垂柳钓台',
    subtitle: '大丰中学南湖亲水岸 · 新手绝佳起竿点',
    poolIndex: 0, targetX: -98, targetZ: -9, luckBonus: 0.05
  });
  addCampusPoolSpot({
    id: 'campus-north-lake',
    name: '北园湖 · 听荷木钓台',
    subtitle: '北园静水莲池 · 锦鲤与银鱼常聚',
    poolIndex: 3, targetX: 24, targetZ: -321, luckBonus: 0.08
  });

  // 2. 二卯酉河 (5 iconic downtown-to-suburban spots!)
  addRiverSpot({
    id: 'ermy-renmin',
    name: '二卯酉河 · 人民桥东钓台',
    subtitle: '繁华中心滨河步道 · 夜灯映水灵鲤出没',
    riverName: '二卯酉河', targetX: 2785, targetZ: 860, luckBonus: 0.09
  });
  addRiverSpot({
    id: 'ermy-xingfu',
    name: '二卯酉河 · 幸福段垂钓台',
    subtitle: '柳荫青石护岸 · 鳜鱼与河蟹频咬钩',
    riverName: '二卯酉河', targetX: 3560, targetZ: 870, luckBonus: 0.07
  });
  addRiverSpot({
    id: 'ermy-west',
    name: '二卯酉河 · 城西滨河柳岸',
    subtitle: '开阔慢水湾 · 大型草鱼与螺蛳青聚集',
    riverName: '二卯酉河', targetX: 1520, targetZ: 930, luckBonus: 0.06
  });
  addRiverSpot({
    id: 'ermy-east',
    name: '二卯酉河 · 东岸青石钓台',
    subtitle: '清雅东城河畔 · 黄昏金背锦鲤常现',
    riverName: '二卯酉河', targetX: 4720, targetZ: 880, luckBonus: 0.08
  });
  addRiverSpot({
    id: 'ermy-suburb',
    name: '二卯酉河 · 西郊古渡野钓台',
    subtitle: '城西静谧野岸 · 乌鳢与野生大青鳗栖息地',
    riverName: '二卯酉河', targetX: 350, targetZ: 1120, luckBonus: 0.09
  });

  // 3. 马路河 (2 spots)
  addRiverSpot({
    id: 'malu-center',
    name: '马路河 · 市区滨水长廊',
    subtitle: '城中南北水脉 · 昂刺鱼与武昌鳊鱼肥美',
    riverName: '马路河', targetX: 2430, targetZ: 280, luckBonus: 0.06
  });
  addRiverSpot({
    id: 'malu-north',
    name: '马路河 · 北段垂柳钓位',
    subtitle: '静水深槽 · 夜间大青鳗出没',
    riverName: '马路河', targetX: 2430, targetZ: -1150, luckBonus: 0.07
  });

  // 4. 阜裕河 (2 spots)
  addRiverSpot({
    id: 'fuyu-south',
    name: '阜裕河 · 城东河畔钓台',
    subtitle: '清澈支流 · 鲫鱼白条与桃花鳜鱼丰富',
    riverName: '阜裕河', targetX: 3965, targetZ: -120, luckBonus: 0.06
  });
  addRiverSpot({
    id: 'fuyu-north',
    name: '阜裕河 · 北岸田野钓台',
    subtitle: '稻田水岸 · 中华甲鱼与河蟹常来觅食',
    riverName: '阜裕河', targetX: 3965, targetZ: -1450, luckBonus: 0.08
  });

  // 5. 团结河 (2 spots)
  addRiverSpot({
    id: 'tuanjie-south',
    name: '团结河 · 东城碧水钓台',
    subtitle: '蜿蜒水岸 · 翘嘴鲌与红尾鲤鱼活跃',
    riverName: '团结河', targetX: 5290, targetZ: 220, luckBonus: 0.07
  });
  addRiverSpot({
    id: 'tuanjie-north',
    name: '团结河 · 柳堤静水弯',
    subtitle: '僻静河湾 · 胭脂鱼与甲鱼珍稀栖息点',
    riverName: '团结河', targetX: 5290, targetZ: -980, luckBonus: 0.09
  });

  // 6. 疏港运河 (1 wide port-link canal spot)
  addRiverSpot({
    id: 'shugang-canal',
    name: '疏港运河 · 深水大堤钓台',
    subtitle: '66米宽深水航道 · 江刀鱼与花鲈回游要道',
    riverName: '疏港运河', targetX: 1120, targetZ: -3585, waterType: 'port', luckBonus: 0.12
  });

  // 7. 远郊名胜水域 (3 signature scenic spots!)
  addRemoteSpot({
    id: 'daymoon-promenade',
    name: '日月湖 · 白帆亲水钓台',
    subtitle: '1800亩澄澈湖面 · 太湖银鱼、翘嘴与金背锦鲤圣地',
    siteId: 'daymoon', lx: 18, lz: -11, yaw: 0, standY: 0.08, waterType: 'lake', luckBonus: 0.14
  });
  addRemoteSpot({
    id: 'dafeng-port-pier',
    name: '大丰港 · 观海栈桥海钓点',
    subtitle: '黄海深水泊位栈桥 · 梭子蟹与传说级「黄海潮汐巨鲈」',
    siteId: 'port', lx: 6.2, lz: -242, yaw: PI * 0.5, standY: 0.38, waterType: 'port', luckBonus: 0.16
  });
  addRemoteSpot({
    id: 'milu-wetland-deck',
    name: '中华麋鹿园 · 湿地荷塘栈台',
    subtitle: '黄海湿地九曲木栈道 · 传说鱼王「湿地金甲元宝鳌」栖所',
    siteId: 'milu', lx: -56, lz: -86, yaw: 0, standY: 0.34, waterType: 'wetland', luckBonus: 0.16
  });

  return spots;
}

export const FISHING_SPOTS = buildCuratedSpots();

export function nearestFishingSpot(x, z, maxDist = 4.2) {
  let best = null, bestD = maxDist;
  for (const s of FISHING_SPOTS) {
    const d = Math.hypot(s.x - x, s.z - z);
    if (d <= bestD) {
      bestD = d;
      best = {...s, dist: d};
    }
  }
  return best;
}

// Dynamic riverbank fallback: lets players cast from ANY walkable waterside edge
// facing real water within 2.0m–7.4m, even outside the 17 curated wooden piers!
export function canFishHere(x, z, yaw) {
  const spot = nearestFishingSpot(x, z, 4.2);
  if (spot) return spot;
  if (isWaterAt(x, z, 0)) return null;
  const offsets = [0, 0.18, -0.18, 0.36, -0.36];
  for (const da of offsets) {
    const a = yaw + da;
    const fx = Math.sin(a), fz = -Math.cos(a);
    for (let d = 2.4; d <= 7.2; d += 0.6) {
      const wx = x + fx * d, wz = z + fz * d;
      if (isWaterAt(wx, wz, 0)) {
        const type = waterTypeAt(wx, wz);
        const label = waterLabelAt(wx, wz);
        return {
          id: 'wild-bank',
          name: label + ' · 野钓位',
          subtitle: '自由河岸垂钓点',
          riverName: label,
          region: '自由岸线',
          x: +x.toFixed(2),
          z: +z.toFixed(2),
          yaw: +a.toFixed(4),
          waterX: +wx.toFixed(2),
          waterZ: +wz.toFixed(2),
          castDist: d,
          standY: +groundHeight(x, z, 0).toFixed(3),
          waterY: waterSurfaceY(wx, wz),
          waterType: type,
          luckBonus: 0,
          curated: false
        };
      }
    }
  }
  return null;
}

// ---------- Rarity, Star Quality, Level Curve & Treasure Relics ----------
export const RARITY_META = {
  common:    {label: '普通', color: '#9fb3b5', bg: 'rgba(159,179,181,0.18)', order: 0, weight: 100},
  uncommon:  {label: '精良', color: '#58cf8c', bg: 'rgba(88,207,140,0.18)',  order: 1, weight: 52},
  rare:      {label: '稀有', color: '#4cb6f5', bg: 'rgba(76,182,245,0.20)',  order: 2, weight: 22},
  epic:      {label: '史诗', color: '#c47dff', bg: 'rgba(196,125,255,0.22)', order: 3, weight: 7.5},
  legendary: {label: '传说鱼王', color: '#ffbe47', bg: 'rgba(255,190,71,0.24)', order: 4, weight: 2.3}
};

export const STAR_META = [
  {id: 0, label: '普通', short: '', mult: 1.0,  color: '#cbd5d6'},
  {id: 1, label: '银星', short: '★', mult: 1.25, color: '#dce6f2'},
  {id: 2, label: '金星', short: '★', mult: 1.5,  color: '#ffd159'},
  {id: 3, label: '铱星', short: '★', mult: 2.0,  color: '#d48cff'}
];

export const WATER_LABEL = {
  canal: '城区运河',
  lake: '澄澈湖泊',
  port: '海港深水',
  wetland: '生态湿地'
};

export const TIME_LABEL = {
  any: '全天',
  day: '白天',
  dusk: '黄昏',
  night: '夜晚'
};

export const WEATHER_LABEL = {
  any: '全天候',
  rain: '雨天活跃',
  clear: '晴日活跃'
};

export const LEVEL_XP = [0, 45, 120, 240, 420, 680, 1050, 1550, 2250, 3200];

export function levelFromXp(xp = 0) {
  let lvl = 1;
  for (let i = 1; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) lvl = i + 1;
  }
  const curBase = LEVEL_XP[lvl - 1] || 0;
  const nextReq = LEVEL_XP[lvl] ?? null;
  return {
    level: lvl,
    curBase,
    nextReq,
    progress: nextReq ? clamp((xp - curBase) / (nextReq - curBase), 0, 1) : 1
  };
}

export const RELIC_ITEMS = [
  {id: 'fangong_shard', name: '范公堤青瓷残片', value: 95, desc: '宋代海堤岸边冲刷出的青釉瓷片，温润如玉。'},
  {id: 'salt_coin', name: '古盐场铜钱串', value: 120, desc: '白驹盐场遗址流落的清代古钱，隐约带海盐咸气。'},
  {id: 'milu_bell', name: '湿地麋鹿小铜铃', value: 155, desc: '造型灵巧的古朴铜铃，摇动时如湿地苇风轻鸣。'},
  {id: 'jade_fish', name: '二卯酉河青玉鱼符', value: 240, desc: '水底淤泥中淘出的双鱼玉佩，传为老船夫祈福信物。'},
  {id: 'pearl_shell', name: '黄海虹彩珍珠贝', value: 185, desc: '潮汐带来的大颗贝壳，内壁泛着海天暮色虹彩。'}
];

// ---------- 5 Upgradeable Fishing Rods ----------
export const FISHING_RODS = [
  {
    id: 'bamboo',
    name: '竹节练习竿',
    tier: 1,
    price: 0,
    reqLevel: 1,
    barHeight: 0.20,
    biteSpeed: 1.0,
    luck: 0.0,
    rareBonus: 0.0,
    damping: 0.0,
    treasureChance: 0.16,
    maxRarity: 'rare',
    allowBait: false,
    doubleTreasure: false,
    iridiumCrit: 0.0,
    color: '#b08949',
    tipColor: '#dfca8a',
    desc: '经典大丰老竹竿，手感轻巧原汁原味，适合在湖畔与运河练手。'
  },
  {
    id: 'fiberglass',
    name: '玻璃钢溪流竿',
    tier: 2,
    price: 180,
    reqLevel: 2,
    barHeight: 0.24,
    biteSpeed: 1.28,
    luck: 0.10,
    rareBonus: 0.14,
    damping: 0.09,
    treasureChance: 0.23,
    maxRarity: 'epic',
    allowBait: true,
    doubleTreasure: false,
    iridiumCrit: 0.05,
    color: '#3e84b0',
    tipColor: '#9adbf5',
    desc: '解锁鱼饵槽！韧性出色、咬钩更敏捷，轻松应对中大型河鱼与史诗鱼种。'
  },
  {
    id: 'carbon',
    name: '碳纤维竞技竿',
    tier: 3,
    price: 520,
    reqLevel: 4,
    barHeight: 0.28,
    biteSpeed: 1.48,
    luck: 0.22,
    rareBonus: 0.25,
    damping: 0.19,
    treasureChance: 0.31,
    maxRarity: 'epic',
    allowBait: true,
    doubleTreasure: false,
    iridiumCrit: 0.10,
    color: '#2e3844',
    tipColor: '#ef604b',
    desc: '竞技级超轻碳布，触底防弹阻尼显著提升，稀有鱼率+25%、宝箱率+15%。'
  },
  {
    id: 'master',
    name: '大丰海河大师竿',
    tier: 4,
    price: 1280,
    reqLevel: 6,
    barHeight: 0.32,
    biteSpeed: 1.72,
    luck: 0.38,
    rareBonus: 0.44,
    damping: 0.28,
    treasureChance: 0.39,
    maxRarity: 'legendary',
    allowBait: true,
    doubleTreasure: false,
    iridiumCrit: 0.18,
    color: '#1b6d66',
    tipColor: '#f6ce6e',
    desc: '专为大丰海河与湿地鱼王锻造，强力防弹缓冲，解锁三大传说鱼王并强化完美捕捞！'
  },
  {
    id: 'iridium',
    name: '铱金传奇神竿',
    tier: 5,
    price: 2600,
    reqLevel: 8,
    barHeight: 0.36,
    biteSpeed: 1.98,
    luck: 0.58,
    rareBonus: 0.68,
    damping: 0.35,
    treasureChance: 0.48,
    maxRarity: 'legendary',
    allowBait: true,
    doubleTreasure: true,
    iridiumCrit: 0.32,
    color: '#7344bd',
    tipColor: '#dfb4ff',
    desc: '星露传奇紫金神竿！36%超宽绿条、全图鉴鱼王加权、宝箱双倍战利品、铱星暴击率大增！'
  }
];

export const ROD_BY_ID = Object.fromEntries(FISHING_RODS.map(r => [r.id, r]));

// ---------- 4 Bait Options ----------
export const FISHING_BAITS = [
  {
    id: 'none',
    name: '无饵空钩',
    price: 0,
    pack: 0,
    biteMult: 1.0,
    rareBonus: 0.0,
    treasureBonus: 0.0,
    color: '#9aa8aa',
    desc: '纯靠手艺垂钓，不消耗鱼饵。'
  },
  {
    id: 'earthworm',
    name: '红蚯蚓',
    price: 35,
    pack: 10,
    biteMult: 1.40,
    rareBonus: 0.05,
    treasureBonus: 0.0,
    color: '#d96356',
    desc: '活蹦乱跳的河岸红蚯蚓，咬钩速度提升 40%。'
  },
  {
    id: 'wild',
    name: '大丰秘制酒米',
    price: 90,
    pack: 10,
    biteMult: 1.22,
    rareBonus: 0.35,
    treasureBonus: 0.20,
    color: '#e6b147',
    desc: '大丰老钓友秘方发酵酒米，稀有/史诗/传说几率 +35%，宝箱率 +20%。'
  },
  {
    id: 'magnet',
    name: '寻宝磁饵',
    price: 130,
    pack: 8,
    biteMult: 1.15,
    rareBonus: 0.12,
    treasureBonus: 0.55,
    color: '#5fa4e6',
    desc: '特制强磁诱饵，大幅吸附河底宝箱（宝箱出现率 +55%）。'
  }
];

export const BAIT_BY_ID = Object.fromEntries(FISHING_BAITS.map(b => [b.id, b]));

// ---------- Procedural Crisp SVG Fish Icons ----------
export function makeFishSvg(fish, {silhouette = false, size = 56} = {}) {
  const fill = silhouette ? '#223138' : fish.color;
  const accent = silhouette ? '#1a252b' : fish.accent;
  const stroke = silhouette ? '#364a54' : 'rgba(18,28,34,0.45)';
  const eyeFill = silhouette ? '#364a54' : '#ffffff';
  const pupil = silhouette ? '#1a252b' : '#131d22';
  const shape = fish.shape || 'carp';
  const gid = `fg_${fish.id}_${silhouette ? 's' : 'c'}`;

  let body = '';
  if (shape === 'crab') {
    body = `
      <g stroke="${stroke}" stroke-width="2" stroke-linejoin="round">
        <path d="M22 30 L10 20 Q8 12 16 14 L22 22 Z" fill="${accent}"/>
        <path d="M42 30 L54 20 Q56 12 48 14 L42 22 Z" fill="${accent}"/>
        <path d="M18 38 L8 42 M19 42 L10 49 M23 45 L16 54 M46 38 L56 42 M45 42 L54 49 M41 45 L48 54" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="32" cy="36" rx="16" ry="12" fill="url(#${gid})"/>
        <path d="M22 33 Q32 28 42 33" fill="none" stroke="${accent}" stroke-width="2" opacity="0.6"/>
        <circle cx="26" cy="27" r="2.6" fill="${eyeFill}"/><circle cx="26" cy="27" r="1.2" fill="${pupil}"/>
        <circle cx="38" cy="27" r="2.6" fill="${eyeFill}"/><circle cx="38" cy="27" r="1.2" fill="${pupil}"/>
      </g>`;
  } else if (shape === 'shrimp') {
    body = `
      <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
        <path d="M46 22 Q56 14 58 26 M48 25 Q58 22 57 32" fill="none" stroke="${accent}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M12 42 L6 48 L15 47 Z" fill="${accent}"/>
        <path d="M14 41 Q18 22 36 22 Q48 22 50 30 Q42 33 34 32 Q25 32 20 43 Z" fill="url(#${gid})"/>
        <path d="M26 25 L24 33 M33 23 L32 32 M40 24 L39 31" stroke="${accent}" stroke-width="1.6" opacity="0.7"/>
        <path d="M35 33 L32 42 M40 33 L38 41 M45 31 L44 39" stroke="${accent}" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="44" cy="26" r="2.2" fill="${eyeFill}"/><circle cx="44.5" cy="26" r="1.1" fill="${pupil}"/>
      </g>`;
  } else if (shape === 'turtle') {
    body = `
      <g stroke="${stroke}" stroke-width="2" stroke-linejoin="round">
        <ellipse cx="49" cy="28" rx="7" ry="4.8" fill="${accent}"/>
        <path d="M19 26 L12 20 M19 42 L12 48 M41 25 L46 18 M41 43 L46 50" stroke="${accent}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M12 34 L6 34" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="30" cy="34" rx="17" ry="13.5" fill="url(#${gid})"/>
        <polygon points="30,24 37,29 37,39 30,44 23,39 23,29" fill="none" stroke="${accent}" stroke-width="1.8" opacity="0.7"/>
        <circle cx="52" cy="26.5" r="2.2" fill="${eyeFill}"/><circle cx="52.6" cy="26.5" r="1.1" fill="${pupil}"/>
      </g>`;
  } else if (shape === 'eel') {
    body = `
      <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
        <path d="M8 38 Q16 20 28 32 T50 28 Q56 26 56 32 Q50 38 42 36 Q32 42 22 34 Q15 44 8 38 Z" fill="url(#${gid})"/>
        <path d="M14 31 Q22 24 30 29 T46 25" fill="none" stroke="${accent}" stroke-width="2" opacity="0.7"/>
        <circle cx="50" cy="30" r="2.2" fill="${eyeFill}"/><circle cx="50.6" cy="30" r="1.1" fill="${pupil}"/>
      </g>`;
  } else if (shape === 'slender') {
    body = `
      <g stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round">
        <path d="M16 32 L5 23 L9 32 L5 41 Z" fill="${accent}"/>
        <path d="M29 25 Q35 17 41 25 Z" fill="${accent}"/>
        <path d="M31 39 L37 45 L39 39 Z" fill="${accent}"/>
        <path d="M14 32 Q28 21 48 27 Q57 30 58 32 Q57 35 48 38 Q28 43 14 32 Z" fill="url(#${gid})"/>
        <path d="M22 32 Q36 30 48 32" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="${silhouette ? 0 : 0.55}"/>
        <circle cx="49" cy="30.5" r="2.6" fill="${eyeFill}"/><circle cx="49.7" cy="30.5" r="1.3" fill="${pupil}"/>
      </g>`;
  } else {
    // Classic carp / perch / bream / legendary koi silhouette
    body = `
      <g stroke="${stroke}" stroke-width="1.9" stroke-linejoin="round">
        <path d="M18 32 L6 20 Q10 32 6 44 Z" fill="${accent}"/>
        <path d="M25 22 Q34 12 44 22 Z" fill="${accent}"/>
        <path d="M28 42 Q34 50 40 43 Z" fill="${accent}"/>
        <path d="M16 32 Q26 16 44 21 Q55 25 57 32 Q55 39 44 43 Q26 48 16 32 Z" fill="url(#${gid})"/>
        <path d="M26 28 Q30 32 26 36 M33 26 Q37 32 33 38 M40 27 Q43 32 40 37" fill="none" stroke="${accent}" stroke-width="1.6" opacity="${silhouette ? 0.15 : 0.55}"/>
        <circle cx="47.5" cy="29.5" r="3" fill="${eyeFill}"/><circle cx="48.3" cy="29.5" r="1.4" fill="${pupil}"/>
      </g>`;
  }

  const aura = !silhouette && fish.rarity === 'legendary'
    ? `<circle cx="32" cy="32" r="27" fill="none" stroke="#ffd25a" stroke-width="2" stroke-dasharray="5 4" opacity="0.75"/>`
    : !silhouette && fish.rarity === 'epic'
      ? `<circle cx="32" cy="32" r="27" fill="none" stroke="#c886ff" stroke-width="1.5" opacity="0.45"/>`
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${fill}"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    ${aura}${body}
  </svg>`;
}

// ---------- 26 Rich Authentic Dafeng Fish Species ----------
const RAW_FISH_SPECIES = [
  // === 普通 Common (6) ===
  {
    id: 'crucian', name: '鲫鱼', latinOrAlias: 'Carassius auratus · 河鲫',
    rarity: 'common', difficulty: 18, behavior: 'smooth', shape: 'carp',
    minCm: 12, maxCm: 32, basePrice: 24, xp: 14,
    waters: ['canal', 'lake', 'wetland'], times: ['any'], weathers: ['any'],
    color: '#b7c7bd', accent: '#758c82',
    lore: '大丰河沟里最亲切的家常鲜味，清炖一锅奶白鲫鱼汤香飘半条街。'
  },
  {
    id: 'sharpbelly', name: '白条', latinOrAlias: 'Hemiculter leucisculus · 餐条',
    rarity: 'common', difficulty: 15, behavior: 'floater', shape: 'slender',
    minCm: 8, maxCm: 20, basePrice: 16, xp: 10,
    waters: ['canal', 'lake'], times: ['day', 'dusk'], weathers: ['any'],
    color: '#d9e6eb', accent: '#8ca9b8',
    lore: '喜贴水面结群游弋的小银鱼，咬钩极快，酥炸椒盐最下饭。'
  },
  {
    id: 'stone_moroko', name: '麦穗鱼', latinOrAlias: 'Pseudorasbora parva · 柳叶鱼',
    rarity: 'common', difficulty: 20, behavior: 'dart', shape: 'slender',
    minCm: 6, maxCm: 14, basePrice: 15, xp: 10,
    waters: ['canal', 'lake', 'wetland'], times: ['any'], weathers: ['any'],
    color: '#a8a27a', accent: '#6e6a4b',
    lore: '嘴小身灵的河边小精灵，最爱啄食漂浮的酒米碎屑。'
  },
  {
    id: 'river_shrimp', name: '青壳河虾', latinOrAlias: 'Macrobrachium nipponense · 日本沼虾',
    rarity: 'common', difficulty: 22, behavior: 'sinker', shape: 'shrimp',
    minCm: 5, maxCm: 12, basePrice: 28, xp: 15,
    waters: ['canal', 'lake', 'wetland'], times: ['any'], weathers: ['any'],
    color: '#7ab3a8', accent: '#487a78',
    lore: '壳薄透明、肉质弹甜的里下河青虾，盐水白灼就鲜掉眉毛。'
  },
  {
    id: 'loach', name: '泥鳅', latinOrAlias: 'Misgurnus anguillicaudatus · 河鳅',
    rarity: 'common', difficulty: 25, behavior: 'sinker', shape: 'eel',
    minCm: 10, maxCm: 24, basePrice: 26, xp: 16,
    waters: ['canal', 'wetland'], times: ['any'], weathers: ['rain', 'any'],
    color: '#8f7d58', accent: '#594b34',
    lore: '细雨天尤其活跃的底层滑溜鱼，钻草贴底是它的拿手好戏。'
  },
  {
    id: 'grass_carp', name: '草鱼', latinOrAlias: 'Ctenopharyngodon idella · 鲩鱼',
    rarity: 'common', difficulty: 32, behavior: 'smooth', shape: 'carp',
    minCm: 30, maxCm: 75, basePrice: 38, xp: 22,
    waters: ['canal', 'lake'], times: ['any'], weathers: ['any'],
    color: '#93a877', accent: '#5a6e4a',
    lore: '体长力沉的运河常客，中钩后稳重游曳，遛起来手感舒畅。'
  },

  // === 精良 Uncommon (6) ===
  {
    id: 'redtail_carp', name: '红尾鲤鱼', latinOrAlias: 'Cyprinus carpio · 运河红鲤',
    rarity: 'uncommon', difficulty: 38, behavior: 'mixed', shape: 'carp',
    minCm: 26, maxCm: 68, basePrice: 58, xp: 32,
    waters: ['canal', 'lake'], times: ['any'], weathers: ['any'],
    color: '#d99352', accent: '#c94c38',
    lore: '尾鳍绯红似晚霞的大丰鲤鱼，偶尔会跃出二卯酉河水面拍出浪花。'
  },
  {
    id: 'wuchang_bream', name: '武昌鳊鱼', latinOrAlias: 'Megalobrama amblycephala · 团头鲂',
    rarity: 'uncommon', difficulty: 36, behavior: 'smooth', shape: 'carp',
    minCm: 20, maxCm: 48, basePrice: 52, xp: 28,
    waters: ['canal', 'lake'], times: ['day', 'dusk'], weathers: ['any'],
    color: '#9fb6c2', accent: '#647b8a',
    lore: '身形宽扁如银盘，清蒸撒上姜丝葱花便是大丰宴席头牌。'
  },
  {
    id: 'snakehead', name: '乌鳢 (黑鱼)', latinOrAlias: 'Channa argus · 财鱼',
    rarity: 'uncommon', difficulty: 48, behavior: 'sinker', shape: 'slender',
    minCm: 30, maxCm: 72, basePrice: 74, xp: 40,
    waters: ['canal', 'wetland'], times: ['dusk', 'night'], weathers: ['any'],
    color: '#4e5c52', accent: '#2c3631',
    lore: '潜伏苇丛的淡水掠食者，咬口凶猛沉底，拉锯战极具张力。'
  },
  {
    id: 'yellow_catfish', name: '黄颡鱼 (昂刺鱼)', latinOrAlias: 'Pelteobagrus fulvidraco · 嘎牙子',
    rarity: 'uncommon', difficulty: 44, behavior: 'sinker', shape: 'slender',
    minCm: 14, maxCm: 30, basePrice: 68, xp: 36,
    waters: ['canal', 'lake', 'wetland'], times: ['dusk', 'night'], weathers: ['rain', 'any'],
    color: '#e0b848', accent: '#7d6223',
    lore: '通体金黄、无鳞少刺，夜钓二卯酉河时常能听见它上岸后的咯吱声。'
  },
  {
    id: 'dafeng_crab', name: '大丰河蟹 (大闸蟹)', latinOrAlias: 'Eriocheir sinensis · 青背白肚',
    rarity: 'uncommon', difficulty: 42, behavior: 'sinker', shape: 'crab',
    minCm: 10, maxCm: 18, basePrice: 92, xp: 44,
    waters: ['canal', 'lake', 'wetland', 'port'], times: ['any'], weathers: ['any'],
    color: '#5a7f67', accent: '#d98945',
    lore: '金爪黄毛的大丰大闸蟹，秋风起时蟹膏丰腴、鲜香满口。'
  },
  {
    id: 'silver_carp', name: '白鲢', latinOrAlias: 'Hypophthalmichthys molitrix · 鲢鱼',
    rarity: 'uncommon', difficulty: 40, behavior: 'floater', shape: 'carp',
    minCm: 32, maxCm: 80, basePrice: 60, xp: 34,
    waters: ['canal', 'lake'], times: ['day', 'dusk'], weathers: ['any'],
    color: '#cfdce0', accent: '#8fa4ad',
    lore: '银亮硕大的中上层鱼，受惊时会猛冲水面，十分考验压竿节奏。'
  },

  // === 稀有 Rare (6) ===
  {
    id: 'mandarin_fish', name: '桃花鳜鱼', latinOrAlias: 'Siniperca chuatsi · 桂鱼',
    rarity: 'rare', difficulty: 58, behavior: 'mixed', shape: 'carp',
    minCm: 24, maxCm: 56, basePrice: 138, xp: 65,
    waters: ['canal', 'lake'], times: ['any'], weathers: ['any'],
    color: '#d9a468', accent: '#7c5335',
    lore: '桃花流水鳜鱼肥，斑纹雅致、蒜瓣肉嫩，是钓友梦寐以求的佳获。'
  },
  {
    id: 'culter', name: '翘嘴鲌', latinOrAlias: 'Culter alburnus · 大白鱼',
    rarity: 'rare', difficulty: 62, behavior: 'floater', shape: 'slender',
    minCm: 35, maxCm: 88, basePrice: 145, xp: 70,
    waters: ['lake', 'canal', 'port'], times: ['dusk', 'day'], weathers: ['any'],
    color: '#e1eff5', accent: '#5e96b8',
    lore: '日月湖与开阔河面的银白闪电，中钩后频繁上蹿洗鳃。'
  },
  {
    id: 'black_carp', name: '螺蛳青鱼', latinOrAlias: 'Mylopharyngodon piceus · 乌青',
    rarity: 'rare', difficulty: 66, behavior: 'sinker', shape: 'carp',
    minCm: 48, maxCm: 115, basePrice: 165, xp: 78,
    waters: ['canal', 'lake'], times: ['any'], weathers: ['any'],
    color: '#4f6270', accent: '#283540',
    lore: '常栖深水专啃河螺的巨物，一旦发力宛如挂底，耐力惊人。'
  },
  {
    id: 'softshell_turtle', name: '中华甲鱼', latinOrAlias: 'Pelodiscus sinensis · 团鱼',
    rarity: 'rare', difficulty: 64, behavior: 'sinker', shape: 'turtle',
    minCm: 18, maxCm: 38, basePrice: 178, xp: 82,
    waters: ['wetland', 'canal'], times: ['dusk', 'night'], weathers: ['rain', 'any'],
    color: '#637a57', accent: '#3e4f37',
    lore: '静卧湿地泥沙的生态老居民，遇雨天常浮头换气，死沉难拽。'
  },
  {
    id: 'icefish', name: '太湖银鱼', latinOrAlias: 'Neosalanx taihuensis · 玉面条',
    rarity: 'rare', difficulty: 54, behavior: 'floater', shape: 'slender',
    minCm: 7, maxCm: 15, basePrice: 128, xp: 60,
    waters: ['lake', 'port'], times: ['day'], weathers: ['clear', 'any'],
    color: '#eef8fc', accent: '#9cd0e6',
    lore: '晶莹剔透如冰雪丝缎，只栖息在水质澄澈的日月湖与北园清波中。'
  },
  {
    id: 'sea_bass', name: '花鲈', latinOrAlias: 'Lateolabrax maculatus · 七星鲈',
    rarity: 'rare', difficulty: 68, behavior: 'dart', shape: 'slender',
    minCm: 32, maxCm: 82, basePrice: 168, xp: 80,
    waters: ['port', 'canal'], times: ['any'], weathers: ['any'],
    color: '#88a7bd', accent: '#395a73',
    lore: '随潮水溯疏港运河而上的海河两栖猛鱼，爆发冲刺极快。'
  },

  // === 史诗 Epic (5) ===
  {
    id: 'giant_eel', name: '野生大青鳗', latinOrAlias: 'Anguilla japonica · 河鳗',
    rarity: 'epic', difficulty: 76, behavior: 'dart', shape: 'eel',
    minCm: 55, maxCm: 128, basePrice: 265, xp: 115,
    waters: ['canal', 'port', 'wetland'], times: ['night', 'dusk'], weathers: ['rain', 'any'],
    color: '#4e6f7a', accent: '#233b45',
    lore: '溯黄海暗流而来的夜行珍鳗，走位飘忽凌厉，雨夜最易邂逅。'
  },
  {
    id: 'coilia', name: '江刀鱼', latinOrAlias: 'Coilia nasus · 银刀',
    rarity: 'epic', difficulty: 80, behavior: 'floater', shape: 'slender',
    minCm: 24, maxCm: 46, basePrice: 310, xp: 130,
    waters: ['port', 'canal'], times: ['day', 'dusk'], weathers: ['any'],
    color: '#eef6fa', accent: '#79b3cc',
    lore: '身薄如柳叶雪刃，游姿疾如流光，大丰港区与疏港运河的稀世之珍。'
  },
  {
    id: 'chinese_sucker', name: '胭脂鱼', latinOrAlias: 'Myxocyprinus asiaticus · 帆鳍珍鱼',
    rarity: 'epic', difficulty: 74, behavior: 'mixed', shape: 'carp',
    minCm: 38, maxCm: 92, basePrice: 285, xp: 122,
    waters: ['lake', 'wetland'], times: ['any'], weathers: ['any'],
    color: '#eb7d6e', accent: '#a8343c',
    lore: '背鳍高耸如胭脂轻帆，生态垂钓记录后请温柔放归碧波！'
  },
  {
    id: 'gold_koi', name: '金背锦鲤', latinOrAlias: 'Cyprinus rubrofuscus · 祥瑞锦鲤',
    rarity: 'epic', difficulty: 72, behavior: 'smooth', shape: 'carp',
    minCm: 34, maxCm: 78, basePrice: 295, xp: 125,
    waters: ['lake', 'canal'], times: ['day', 'dusk'], weathers: ['clear', 'any'],
    color: '#ffd257', accent: '#e35b32',
    lore: '脊背金鳞熠熠生辉，在日月湖与校园清波中游过时会拖起一道金影。'
  },
  {
    id: 'swimming_crab', name: '黄海梭子蟹', latinOrAlias: 'Portunus trituberculatus · 飞蟹',
    rarity: 'epic', difficulty: 78, behavior: 'sinker', shape: 'crab',
    minCm: 14, maxCm: 26, basePrice: 275, xp: 118,
    waters: ['port'], times: ['any'], weathers: ['any'],
    color: '#5a8fa6', accent: '#e08a4f',
    lore: '大丰港码头最著名的鲜海味，两螯修长有力，下坠拉扯势大力沉。'
  },

  // === 传说鱼王 Legendary (3) ===
  {
    id: 'legend_ermy_koi', name: '二卯酉河灵鲤', latinOrAlias: '传说鱼王 · 河灯守望者',
    rarity: 'legendary', difficulty: 88, behavior: 'mixed', shape: 'carp',
    minCm: 68, maxCm: 126, basePrice: 620, xp: 260,
    waters: ['canal', 'lake'], times: ['dusk', 'night'], weathers: ['any'],
    color: '#ffdf6b', accent: '#f25749', legendBurst: true,
    lore: '传闻栖于二卯酉河碧蓝灯影下的百年灵鲤，暮色四合时跃波如流星。'
  },
  {
    id: 'legend_tide_bass', name: '黄海潮汐巨鲈', latinOrAlias: '传说鱼王 · 碧海破浪者',
    rarity: 'legendary', difficulty: 92, behavior: 'dart', shape: 'slender',
    minCm: 82, maxCm: 155, basePrice: 740, xp: 310,
    waters: ['port', 'canal'], times: ['any'], weathers: ['rain', 'any'],
    color: '#5fd6ff', accent: '#1e5e96', legendBurst: true,
    lore: '踏黄海大潮直抵大丰港栈桥的巨型海鲈，狂风暴雨中愈发神勇难驯！'
  },
  {
    id: 'legend_wetland_turtle', name: '湿地金甲元宝鳌', latinOrAlias: '传说鱼王 · 鹿乡秘境瑞兽',
    rarity: 'legendary', difficulty: 96, behavior: 'sinker', shape: 'turtle',
    minCm: 46, maxCm: 88, basePrice: 880, xp: 380,
    waters: ['wetland', 'lake'], times: ['any'], weathers: ['any'],
    color: '#f7c84d', accent: '#8c5619', legendBurst: true,
    lore: '隐于中华麋鹿园荷塘深处的金甲传奇巨鳌，集沉底与疾冲于一身的终极试炼！'
  }
];

export const FISH_SPECIES = RAW_FISH_SPECIES.map(f => ({
  ...f,
  iconSvg: makeFishSvg(f)
}));

export const FISH_BY_ID = Object.fromEntries(FISH_SPECIES.map(f => [f.id, f]));

// ---------- Encounter Roll (Spot + Rod + Bait + Time + Weather + Cast Power) ----------
export function rollFish(spot, rod, bait, ctx = {}) {
  const waterType = spot?.waterType || 'canal';
  const phaseNum = ctx.phase ?? 0; // 0: day, 1: dusk, 2: night
  const timeKey = phaseNum === 2 ? 'night' : phaseNum === 1 ? 'dusk' : 'day';
  const weatherKey = ctx.weather === 'rain' ? 'rain' : 'clear';
  const castPower = clamp(ctx.castPower ?? 0.65, 0, 1);
  const maxOrder = RARITY_META[rod.maxRarity]?.order ?? 2;
  const effectiveBait = rod.allowBait ? bait : BAIT_BY_ID.none;
  const rareBoost = (rod.rareBonus || 0) + (effectiveBait.rareBonus || 0) + (spot?.luckBonus || 0) + (castPower >= 0.9 ? 0.28 : castPower * 0.12);

  const weighted = [];
  let total = 0;

  for (const fish of FISH_SPECIES) {
    const rMeta = RARITY_META[fish.rarity];
    if (rMeta.order > maxOrder) {
      // A MAX cast with a high rod gives a tiny thrilling peek at +1 tier (except legendary which needs Master/Iridium).
      if (!(castPower >= 0.92 && rMeta.order === maxOrder + 1 && fish.rarity !== 'legendary')) continue;
    }

    const waterMatch = fish.waters.includes(waterType);
    if (fish.rarity === 'legendary' && !waterMatch) continue;

    let w = rMeta.weight;
    w *= waterMatch ? 2.8 : 0.14;

    if (fish.times.includes('any')) w *= 1.0;
    else if (fish.times.includes(timeKey)) w *= 2.15;
    else w *= fish.rarity === 'legendary' ? 0.25 : 0.4;

    if (fish.weathers.includes('rain') && weatherKey === 'rain') w *= 2.35;
    else if (fish.weathers.includes('clear') && weatherKey === 'clear') w *= 1.35;

    // Landmark affinity boosts for the 3 legendary bosses!
    if (fish.id === 'legend_ermy_koi' && spot?.riverName === '二卯酉河') w *= 2.4;
    if (fish.id === 'legend_tide_bass' && (spot?.remoteId === 'port' || spot?.riverName === '疏港运河')) w *= 2.5;
    if (fish.id === 'legend_wetland_turtle' && (spot?.remoteId === 'milu' || spot?.remoteId === 'daymoon')) w *= 2.6;

    // Scale rare/epic/legendary weights with rod + bait + cast quality
    if (rMeta.order >= 2) {
      w *= 1 + rareBoost * (rMeta.order === 2 ? 1.1 : rMeta.order === 3 ? 1.65 : 2.35);
    }
    if (rod.id === 'iridium' && fish.rarity === 'legendary') w *= 1.55;

    if (w > 0.01) {
      weighted.push({fish, w});
      total += w;
    }
  }

  let pick = Math.random() * total;
  let chosen = weighted[0]?.fish || FISH_SPECIES[0];
  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) {chosen = item.fish; break;}
  }

  // Size roll (biased upward by cast power and rod luck)
  const sizeT = clamp(Math.random() * 0.78 + castPower * 0.16 + (rod.luck || 0) * 0.14, 0, 1);
  const lengthCm = +(chosen.minCm + (chosen.maxCm - chosen.minCm) * sizeT).toFixed(1);

  // Base star quality before Perfect catch upgrade
  const qualScore = castPower * 0.58 + (rod.luck || 0) * 0.42 + ((ctx.level || 1) - 1) * 0.035 + Math.random() * 0.35;
  let baseStar = 0;
  if (qualScore >= 1.18) baseStar = 2;
  else if (qualScore >= 0.74) baseStar = 1;

  // Treasure chest roll
  const tChance = clamp(
    (rod.treasureChance || 0.16) + (effectiveBait.treasureBonus || 0) + (castPower >= 0.9 ? 0.08 : 0),
    0.05,
    0.85
  );
  const treasure = Math.random() < tChance;

  return {fish: chosen, lengthCm, baseStar, treasure, castPower};
}
