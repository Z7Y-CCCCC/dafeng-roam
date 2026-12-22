import { T, scene, sim } from './gfx.js';
import { busLines, serviceClock } from './busRoutes.js';
import { sites, dist, angle } from './town.js';
import { civicStops } from './civicStops.js';
import { bendPace, roadPace } from './drivePath.js';
import { signalConstraint } from './trafficSignals.js';
import { terrainY } from './terrain.js';
import { bridgeLift, roadPitch, roadRoll } from './defengGrade.js';
import { resolveBusPlatform, busLeg } from './busNetwork.js';
import cityBusAsset from './cityBus.asset.js';
import extraBuses from './busFleetExtra.asset.js';

export const busStopList = [];

const DWELL_TIME = 9;
const BUS_CULL_DIST = 650;
const STOP_CULL_DIST = 550;
const WAIT_RADIUS = 7;
let worldData = null;
let stopRoot = null;
let fleetRoot = null;
let fleet = [];
let shared = null;
let commonBusRes = null;
const busModelResCache = new Map();
const busBodyMaterials = new Map();
const liveryDecalMaterials = new Map();
let serial = 0;
let activeStop = null;
export function markBusStop(wait) {
  activeStop=wait?{lineId:wait.lineId,stopId:wait.stopId}:null;
}

const BUS_MODEL_ASSETS = {
  cityBus: cityBusAsset,
  evBus: extraBuses.evBus,
  doubleDecker: extraBuses.doubleDecker,
  tourCoach: extraBuses.tourCoach,
  openTopBus: extraBuses.openTopBus,
};

const BUS_LINE_SPECS = {
  'city-ring': {
    lineId: 'city-ring',
    short: '1路',
    modelKey: 'cityBus',
    doubleDeck: false,
    busTypeLabel: '低地板城市公交',
    typeBadge: '城区环线',
    liveryName: '碧海青涂装',
    tagline: '大丰公交 · 丰中—吾悦环线',
    subtitle: '盐城市大丰区 · 城区品质环线  DAFENG CITY TRANSIT',
    hullColor: '#0E7C7B',
    badgeBg: '#094D50',
    badgeBorder: '#7CE8DE',
    gradColors: ['#084F55', '#0E7C7B', '#1BA098'],
    accentColor: '#FFD666',
    motif: 'river',
  },
  'east-west': {
    lineId: 'east-west',
    short: '2路',
    modelKey: 'evBus',
    doubleDeck: false,
    busTypeLabel: '新能源纯电公交',
    typeBadge: '新能源纯电',
    liveryName: '暖橙翠绿涂装',
    tagline: '大丰新能源 · 书香城东',
    subtitle: '零碳纯电公交 · 图书馆—博物馆—卯酉书局  ZERO EMISSION EV',
    hullColor: '#E06D1F',
    badgeBg: '#117A4F',
    badgeBorder: '#A3F7C5',
    gradColors: ['#D45A14', '#E57C24', '#18935F'],
    accentColor: '#FFF0B8',
    motif: 'ev-book',
  },
  'park-flower': {
    lineId: 'park-flower',
    short: '3路',
    modelKey: 'doubleDecker',
    doubleDeck: true,
    busTypeLabel: '双层观光大巴',
    typeBadge: '双层观光',
    liveryName: '郁金香花海彩绘',
    tagline: '荷兰花海 · 双层观光专线',
    subtitle: '中国郁金香第一花海 · 全景双层观光巴士  HOLLAND FLOWER SEA',
    hullColor: '#6D4AFF',
    badgeBg: '#4C28C4',
    badgeBorder: '#FFD670',
    gradColors: ['#512FD8', '#B83384', '#E98A3E'],
    accentColor: '#FFE066',
    motif: 'tulip-windmill',
  },
  'harbour': {
    lineId: 'harbour',
    short: '4路',
    modelKey: 'tourCoach',
    doubleDeck: false,
    busTypeLabel: '高顶豪华旅游大巴',
    typeBadge: '港区快线',
    liveryName: '蔚蓝深海涂装',
    tagline: '大丰港 · 海洋深水港快线',
    subtitle: '黄海深水港 · 港城直达豪华快巴  DAFENG PORT EXPRESS',
    hullColor: '#1662B8',
    badgeBg: '#D6336C',
    badgeBorder: '#9CE1FF',
    gradColors: ['#092D5C', '#1256A3', '#1F8CE0'],
    accentColor: '#FFD873',
    motif: 'lighthouse',
  },
  'grand-tour': {
    lineId: 'grand-tour',
    short: '5路',
    modelKey: 'openTopBus',
    doubleDeck: true,
    busTypeLabel: '敞篷双层观光大巴',
    typeBadge: '敞篷双层',
    liveryName: '湿地麋鹿彩绘',
    tagline: '中华麋鹿园 · 黄海湿地双层巴士',
    subtitle: '世界自然遗产 · 敞篷全景生态专线  YELLOW SEA WETLAND · MILU DEER',
    hullColor: '#128578',
    badgeBg: '#1255B3',
    badgeBorder: '#A9F5D8',
    gradColors: ['#1456B0', '#11867A', '#34A670'],
    accentColor: '#FFE17D',
    motif: 'milu-wetland',
  },
};

const BUS_MODEL_LAYOUT = {
  cityBus: {
    shaderMode: 'blueMask',
    frontLed: { pos: [0, 2.74, 5.18], bezel: [0, 2.74, 5.135], size: [1.56, 0.30] },
    rearLed: { pos: [0, 2.74, -5.235], bezel: [0, 2.74, -5.19], size: [1.44, 0.28] },
    sideLed: { pos: [-1.285, 2.68, 1.4], bezel: [-1.25, 2.68, 1.4], size: [1.32, 0.26] },
    head: { x: 0.86, y: 0.72, z: 5.19 },
    tail: { x: 0.88, y: 0.84, z: -5.19 },
    highBrake: { y: 2.94, z: -5.18 },
    doorStrip: [-1.28, 2.46, 1.55],
    curbGlow: [-1.55, 0.04, 1.55],
    banners: [
      { slot: 'main', flankX: 1.261, offset: 0.025, y: 1.04, z: 0.0, w: 4.15, h: 0.62 },
    ],
  },
  evBus: {
    shaderMode: 'evWarmGreen',
    frontLed: { pos: [0, 2.58, 4.795], bezel: [0, 2.58, 4.75], size: [1.46, 0.28] },
    rearLed: { pos: [0, 2.56, -5.105], bezel: [0, 2.56, -5.06], size: [1.36, 0.26] },
    sideLed: { pos: [-1.098, 2.54, 1.3], bezel: [-1.063, 2.54, 1.3], size: [1.28, 0.25] },
    head: { x: 0.78, y: 0.72, z: 4.95 },
    tail: { x: 0.80, y: 0.88, z: -5.20 },
    highBrake: { y: 2.82, z: -5.08 },
    doorStrip: [-1.095, 2.34, 1.45],
    curbGlow: [-1.40, 0.04, 1.45],
    banners: [
      { slot: 'main', flankX: 1.073, offset: 0.025, y: 1.04, z: -0.04, w: 4.05, h: 0.60 },
    ],
  },
  doubleDecker: {
    shaderMode: 'brightHull',
    frontLed: { pos: [0, 2.34, 5.12], bezel: [0, 2.34, 5.075], size: [1.56, 0.30] },
    rearLed: { pos: [0, 2.42, -5.425], bezel: [0, 2.42, -5.38], size: [1.48, 0.28] },
    sideLed: { pos: [-1.148, 2.34, 3.85], bezel: [-1.113, 2.34, 3.85], size: [1.15, 0.24] },
    head: { x: 0.82, y: 0.72, z: 5.17 },
    tail: { x: 0.84, y: 0.88, z: -5.41 },
    highBrake: { y: 3.86, z: -5.36 },
    doorStrip: [-1.15, 2.15, 1.85],
    curbGlow: [-1.46, 0.04, 1.85],
    banners: [
      { slot: 'main', flankX: 1.116, offset: 0.025, y: 2.30, z: -0.25, w: 7.4, h: 0.66 },
      { slot: 'lower', flankX: 1.126, offset: 0.025, y: 0.94, z: 0.15, w: 4.15, h: 0.42 },
    ],
  },
  tourCoach: {
    shaderMode: 'whiteHull',
    frontLed: { pos: [0, 2.94, 5.025], bezel: [0, 2.94, 4.98], size: [1.52, 0.28] },
    rearLed: { pos: [0, 2.86, -5.565], bezel: [0, 2.86, -5.52], size: [1.44, 0.28] },
    sideLed: { pos: [-1.175, 2.86, 2.2], bezel: [-1.14, 2.86, 2.2], size: [1.26, 0.24] },
    head: { x: 0.84, y: 0.78, z: 5.39 },
    tail: { x: 0.86, y: 0.92, z: -5.61 },
    highBrake: { y: 3.24, z: -5.50 },
    doorStrip: [-1.17, 2.66, 2.85],
    curbGlow: [-1.48, 0.04, 2.85],
    banners: [
      { slot: 'main', flankX: 1.150, offset: 0.025, y: 1.24, z: 0.22, w: 4.55, h: 0.86 },
    ],
  },
  openTopBus: {
    shaderMode: 'redMask',
    frontLed: { pos: [0, 2.40, 5.15], bezel: [0, 2.40, 5.105], size: [1.52, 0.28] },
    rearLed: { pos: [0, 2.50, -5.235], bezel: [0, 2.50, -5.19], size: [1.44, 0.28] },
    sideLed: { pos: [-1.115, 2.40, 3.75], bezel: [-1.08, 2.40, 3.75], size: [1.12, 0.24] },
    head: { x: 0.80, y: 0.72, z: 5.30 },
    tail: { x: 0.82, y: 0.86, z: -5.10 },
    highBrake: { y: 3.56, z: -5.18 },
    doorStrip: [-1.115, 2.18, 1.80],
    curbGlow: [-1.42, 0.04, 1.80],
    banners: [
      { slot: 'main', flankX: 1.086, offset: 0.025, y: 2.50, z: -0.22, w: 7.2, h: 0.66 },
      { slot: 'lower', flankX: 1.088, offset: 0.025, y: 0.96, z: 0.25, w: 4.15, h: 0.42 },
    ],
  },
};

export function isDoubleDeckerLine(lineId) {
  const id = typeof lineId === 'string' ? lineId : (lineId?.id || lineId?.lineId || '');
  return id === 'park-flower' || id === 'grand-tour' || id === '3路' || id === '5路';
}

export function busLineFleetSpec(lineOrId, fallbackColor = null) {
  const rawId = typeof lineOrId === 'string' ? lineOrId : (lineOrId?.id || lineOrId?.lineId || '');
  if (rawId && BUS_LINE_SPECS[rawId]) return BUS_LINE_SPECS[rawId];
  if (rawId) {
    const byShort = busLines.find((l) => l.short === rawId);
    if (byShort && BUS_LINE_SPECS[byShort.id]) return BUS_LINE_SPECS[byShort.id];
  }
  const colorKey = String(fallbackColor || lineOrId?.color || '').trim().toLowerCase();
  if (colorKey) {
    const byColor = busLines.find((l) => String(l.color || '').trim().toLowerCase() === colorKey);
    if (byColor && BUS_LINE_SPECS[byColor.id]) return BUS_LINE_SPECS[byColor.id];
  }
  return BUS_LINE_SPECS['city-ring'];
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function getPos(o) {
  if (!o) return null;
  if (typeof o.x === 'number' && typeof o.z === 'number') return o;
  if (o.pos && typeof o.pos.x === 'number') return o.pos;
  if (o.position && typeof o.position.x === 'number') return o.position;
  return null;
}

function groundY(x, z) {
  const base = Number(terrainY(x, z)) || 0;
  const lift = bridgeLift ? (Number(bridgeLift(x, z)) || 0) : 0;
  return base + lift;
}

function orientToGrade(obj, x, z, nativeYaw, fx, fz) {
  const rx = -fz, rz = fx;
  const dy = groundY(x + fx * 2.2, z + fz * 2.2) - groundY(x - fx * 2.2, z - fz * 2.2);
  const dl = groundY(x + rx * 1.2, z + rz * 1.2) - groundY(x - rx * 1.2, z - rz * 1.2);
  let p = roadPitch ? (Number(roadPitch(x, z, nativeYaw)) || 0) : 0;
  let r = roadRoll ? (Number(roadRoll(x, z, nativeYaw)) || 0) : 0;
  if (Math.abs(dy) > 0.008) p = Math.abs(p) > 0.001 ? (dy * p > 0 ? -p : p) : -Math.atan2(dy, 4.4);
  if (Math.abs(dl) > 0.006) r = Math.abs(r) > 0.001 ? (dl * r > 0 ? -r : r) : -Math.atan2(dl, 2.4);
  obj.rotation.x = clamp(p, -0.26, 0.26);
  obj.rotation.z = clamp(r, -0.26, 0.26);
}

function makeCanvasTex(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  draw(ctx, w, h);
  const tex = new T.CanvasTexture(cv);
  if ('colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 2;
  return { tex, cv, ctx };
}

function publicStop(s) {
  return {id:s.id,name:s.name,x:s.x,z:s.z,bayX:s.bayX,bayZ:s.bayZ,
    waitX:s.waitX,waitZ:s.waitZ,yaw:s.nativeYaw??s.yaw,road:s.road,remote:!!s.remote,lineIds:[...s.lineIds]};
}

function ensureWorldData() {
  if (worldData) return worldData;
  const pool = new Map(), lineRoutes = [];
  for (const line of busLines) {
    const stops = line.stops.map(id=>{
      if (!pool.has(id)) {
        const dest = sites[id] || civicStops.find(q=>q.civic===id);
        pool.set(id,resolveBusPlatform(id,dest));
      }
      return pool.get(id);
    });
    if (stops.length<2 || stops.some(s=>!s)) continue;
    const legs = stops.map((s,i)=>busLeg(s,stops[(i+1)%stops.length]));
    if (legs.some(g=>!g)) continue; // No chord fallback, nor skipped/misnumbered stops.
    const meta={...line,simulated:true};
    legs.forEach((leg,i)=>{
      leg.fromIndex=i;leg.toIndex=(i+1)%stops.length;
      const s=leg.fromStop;
      s.lines.push(meta);s.lineIds.push(meta.id);s.y=groundY(s.x,s.z);
    });
    lineRoutes.push({line:meta,stops,legs});
  }
  const stops=[...pool.values()].filter(s=>s?.lines.length);
  for (const lr of lineRoutes) {
    lr.publicStops=lr.stops.map(publicStop);
    lr.summary={legs:lr.legs.map(g=>Math.round(g.stopS))};
  }
  return worldData={stops,lineRoutes};
}

const findLine = id => ensureWorldData().lineRoutes.find(q=>q.line.id===id);
export function busLineTrace(lineOrId) {
  const lr=findLine(typeof lineOrId==='string'?lineOrId:lineOrId?.id);
  if (!lr) return null;
  // Keep the actual curves, including hairpins; avoid thousands of redundant
  // points on the long straight outbound roads. Never rebuild on a HUD tick.
  if (!lr.trace) {
    const legs=lr.legs.map(({path})=>{
      const metres=[0,path.total];
      for (const b of path.bends) {
        const n=Math.max(2,Math.ceil(b.len/2));
        for(let j=0;j<=n;j++)metres.push(b.a+(b.b-b.a)*j/n);
      }
      for(let m=2;m<Math.min(38,path.total);m+=3)metres.push(m,path.total-m);
      return metres.sort((a,b)=>a-b).map(m=>path.at(m));
    });
    lr.trace={line:lr.line,stops:lr.publicStops,legs};
  }
  return lr.trace;
}

export function busServiceLines(player) {
  const p=getPos(player);
  return ensureWorldData().lineRoutes.map(lr=>{
    const stops=lr.publicStops.map(s=>({...s,distance:p?+dist(s,p).toFixed(1):null}));
    const nearest=p?stops.reduce((a,b)=>a.distance<=b.distance?a:b):null;
    return {...lr.line,available:true,nearest,stops,trace:lr.summary,
      doubleDeck:isDoubleDeckerLine(lr.line.id),
      busTypeLabel:busLineFleetSpec(lr.line).busTypeLabel,
      liveryName:busLineFleetSpec(lr.line).liveryName,
      clock:serviceClock(lr.line,sim.clockMinutes),
      status:nearest?nearestBusStopStatus(p,{lineId:lr.line.id,stopId:nearest.id}):null};
  });
}


function getShared() {
  if (shared) return shared;
  const bayTex = makeCanvasTex(160, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#f4c328';
    ctx.lineWidth = 10;
    ctx.setLineDash([28, 16]);
    ctx.strokeRect(10, 12, w - 20, h - 24);
    ctx.setLineDash([]);
    ctx.fillStyle = '#f4c328';
    ctx.font = 'bold 46px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('公交', w / 2, h * 0.34);
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText('BUS', w / 2, h * 0.64);
  }).tex;

  const bayGeo = new T.PlaneGeometry(2.7, 11.4);
  bayGeo.rotateX(-Math.PI / 2);

  shared = {
    geo: {
      curb: new T.BoxGeometry(2.05, 0.56, 5.4),
      post: new T.BoxGeometry(0.11, 2.55, 0.11),
      roofLow: new T.BoxGeometry(1.9, 0.1, 5.25),
      roofTop: new T.BoxGeometry(2.02, 0.14, 5.4),
      backGlass: new T.BoxGeometry(0.06, 1.85, 3.0),
      bench: new T.BoxGeometry(0.5, 0.08, 2.15),
      leg: new T.BoxGeometry(0.42, 0.42, 0.08),
      kiosk: new T.BoxGeometry(0.24, 1.85, 1.08),
      totem: new T.CylinderGeometry(0.055, 0.065, 2.55, 8),
      totemTop: new T.BoxGeometry(0.08, 0.56, 0.42),
      bay: bayGeo,
    },
    mat: {
      curb: new T.MeshLambertMaterial({ color: 0xb4babf }),
      steel: new T.MeshStandardMaterial({ color: 0x2c3942, roughness: 0.45, metalness: 0.5 }),
      teal: new T.MeshStandardMaterial({ color: 0x1e7d6c, roughness: 0.4, metalness: 0.15 }),
      cream: new T.MeshLambertMaterial({ color: 0xefe7d6 }),
      glass: new T.MeshStandardMaterial({ color: 0x2c4756, transparent: true, opacity: 0.42, roughness: 0.15 }),
      wood: new T.MeshLambertMaterial({ color: 0xb98552 }),
      totemBlue: new T.MeshLambertMaterial({ color: 0x1458a8 }),
      bay: new T.MeshLambertMaterial({ map: bayTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    },
  };
  return shared;
}

function unpackBase64(b64, TypedArray) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TypedArray(bytes.buffer, bytes.byteOffset, bytes.byteLength / TypedArray.BYTES_PER_ELEMENT);
}

function loadBusTexture(b64, isAlbedo, label) {
  const tex = new T.TextureLoader().load('data:image/jpeg;base64,' + b64);
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.name = 'cityBus.' + label;
  if (isAlbedo && 'colorSpace' in tex && T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function getCommonBusResources() {
  if (commonBusRes) return commonBusRes;

  const shadowTex = makeCanvasTex(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, h / w);
    const g = ctx.createRadialGradient(0, 0, w * 0.14, 0, 0, w * 0.48);
    g.addColorStop(0, 'rgba(10,16,22,0.72)');
    g.addColorStop(0.62, 'rgba(10,16,22,0.44)');
    g.addColorStop(1, 'rgba(10,16,22,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -w / 2, w, w);
    ctx.restore();
  }).tex;

  const curbGlowTex = makeCanvasTex(64, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0, 'rgba(84,248,162,0.85)');
    g.addColorStop(0.55, 'rgba(59,240,148,0.34)');
    g.addColorStop(1, 'rgba(59,240,148,0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }).tex;

  const defaultLedTex = makeCanvasTex(256, 64, (ctx, w, h) => {
    ctx.fillStyle = '#0d1418';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#188493';
    ctx.fillRect(4, 8, 66, h - 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('公交', 37, h / 2);
    ctx.fillStyle = '#ffd25a';
    ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('大丰城市公交', 78, h / 2);
  }).tex;

  const curbGlowGeo = new T.PlaneGeometry(0.82, 4.3);
  curbGlowGeo.rotateX(-Math.PI / 2);

  commonBusRes = {
    defaultLedTex,
    shadowMat: new T.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    curbGlowGeo,
    curbGlowTex,
    bezelMat: new T.MeshStandardMaterial({ color: 0x161c22, roughness: 0.55, metalness: 0.25 }),
    headGeo: new T.BoxGeometry(0.32, 0.13, 0.05),
    tailGeo: new T.BoxGeometry(0.30, 0.15, 0.05),
    highBrakeGeo: new T.BoxGeometry(0.92, 0.07, 0.05),
    doorStripGeo: new T.BoxGeometry(0.04, 0.06, 3.6),
  };
  return commonBusRes;
}

function getBusModelResources(modelKey = 'cityBus') {
  const key = BUS_MODEL_ASSETS[modelKey] ? modelKey : 'cityBus';
  if (busModelResCache.has(key)) return busModelResCache.get(key);
  const a = BUS_MODEL_ASSETS[key];
  const layout = BUS_MODEL_LAYOUT[key] || BUS_MODEL_LAYOUT.cityBus;
  const scale = a.scale || 3000;
  const geo = new T.BufferGeometry();
  const pos = Float32Array.from(unpackBase64(a.p, Int16Array), (v) => v / scale);
  const norm = Float32Array.from(unpackBase64(a.n, Int8Array), (v) => v / 127);
  const uv = Float32Array.from(unpackBase64(a.u, Uint16Array), (v) => v / 65535);
  const idx = unpackBase64(a.i, Uint16Array);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.BufferAttribute(norm, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  geo.setIndex(new T.BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  geo.name = a.name || key;
  geo.userData.sharedInTown = true;

  const albedo = loadBusTexture(a.albedo, true, key + '.albedo');
  const rough = loadBusTexture(a.rough, false, key + '.rough');
  const normal = loadBusTexture(a.normal, false, key + '.normal');

  const size = Array.isArray(a.size) ? a.size : [2.55, 3.18, 10.4];
  const shadowGeo = new T.PlaneGeometry(size[0] * 1.32, size[2] * 1.09);
  shadowGeo.rotateX(-Math.PI / 2);

  const frontLedGeo = new T.PlaneGeometry(layout.frontLed.size[0], layout.frontLed.size[1]);
  const frontBezelGeo = new T.BoxGeometry(layout.frontLed.size[0] + 0.08, layout.frontLed.size[1] + 0.06, 0.08);
  const rearLedGeo = new T.PlaneGeometry(layout.rearLed.size[0], layout.rearLed.size[1]);
  const rearBezelGeo = new T.BoxGeometry(layout.rearLed.size[0] + 0.08, layout.rearLed.size[1] + 0.06, 0.08);
  const sideLedGeo = new T.PlaneGeometry(layout.sideLed.size[0], layout.sideLed.size[1]);
  const sideBezelGeo = new T.BoxGeometry(0.06, layout.sideLed.size[1] + 0.06, layout.sideLed.size[0] + 0.06);
  const bannerGeos = layout.banners.map((b) => new T.PlaneGeometry(b.w, b.h));

  const res = {
    modelKey: key,
    name: a.name || key,
    size,
    doubleDeck: !!a.doubleDeck,
    layout,
    geo,
    albedo,
    rough,
    normal,
    shadowGeo,
    frontLedGeo,
    frontBezelGeo,
    rearLedGeo,
    rearBezelGeo,
    sideLedGeo,
    sideBezelGeo,
    bannerGeos,
  };
  busModelResCache.set(key, res);
  return res;
}

function getBusBodyMaterial(modelKey, hullColor = '#188493') {
  const mKey = BUS_MODEL_ASSETS[modelKey] ? modelKey : 'cityBus';
  const colorKey = String(hullColor || '#188493').toLowerCase();
  const cacheKey = mKey + '|' + colorKey;
  if (busBodyMaterials.has(cacheKey)) return busBodyMaterials.get(cacheKey);
  const res = getBusModelResources(mKey);
  const shaderMode = res.layout.shaderMode || 'blueMask';
  const mat = new T.MeshStandardMaterial({
    map: res.albedo,
    normalMap: res.normal,
    normalScale: new T.Vector2(0.75, 0.75),
    roughnessMap: res.rough,
    roughness: 0.82,
    metalness: 0.14,
    envMap: scene.environment || null,
  });
  mat.name = 'dafengBus · ' + mKey + ' · ' + colorKey;
  mat.customProgramCacheKey = () => 'dafeng-bus-livery-' + shaderMode + '-v2';

  const fragmentPatchByMode = {
    blueMask: `
      {
        vec3 sCol = sqrt(max(diffuseColor.rgb, vec3(0.0001)));
        float blueMask = smoothstep(0.10, 0.28, sCol.b - max(sCol.r, sCol.g)) * smoothstep(0.25, 0.55, sCol.b);
        float origLum = dot(sCol, vec3(0.299, 0.587, 0.114));
        float shadeFactor = clamp(pow(max(origLum / 0.40, 0.01), 1.8), 0.16, 1.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLineColor * shadeFactor, blueMask);
      }`,
    redMask: `
      {
        vec3 sCol = sqrt(max(diffuseColor.rgb, vec3(0.0001)));
        float redMask = smoothstep(0.09, 0.26, sCol.r - max(sCol.g, sCol.b)) * smoothstep(0.24, 0.52, sCol.r);
        float origLum = dot(sCol, vec3(0.299, 0.587, 0.114));
        float shadeFactor = clamp(pow(max(origLum / 0.36, 0.01), 1.75), 0.18, 1.55);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLineColor * shadeFactor, redMask * 0.92);
      }`,
    evWarmGreen: `
      {
        vec3 sCol = sqrt(max(diffuseColor.rgb, vec3(0.0001)));
        float maxC = max(sCol.r, max(sCol.g, sCol.b));
        float minC = min(sCol.r, min(sCol.g, sCol.b));
        float sat = maxC - minC;
        float origLum = dot(sCol, vec3(0.299, 0.587, 0.114));
        float greenKeep = smoothstep(0.05, 0.16, sCol.g - max(sCol.r, sCol.b));
        float bodyMask = smoothstep(0.42, 0.68, origLum) * (1.0 - smoothstep(0.10, 0.24, sat)) * (1.0 - greenKeep);
        float shadeFactor = clamp(pow(max(origLum / 0.62, 0.01), 1.6), 0.28, 1.45);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, uLineColor * shadeFactor, 0.58), bodyMask);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.42, 0.22) * (0.75 + origLum * 0.8), greenKeep * 0.65);
      }`,
    brightHull: `
      {
        vec3 sCol = sqrt(max(diffuseColor.rgb, vec3(0.0001)));
        float maxC = max(sCol.r, max(sCol.g, sCol.b));
        float minC = min(sCol.r, min(sCol.g, sCol.b));
        float sat = maxC - minC;
        float origLum = dot(sCol, vec3(0.299, 0.587, 0.114));
        float bodyMask = smoothstep(0.36, 0.56, origLum) * (1.0 - smoothstep(0.14, 0.30, sat));
        float shadeFactor = clamp(pow(max(origLum / 0.54, 0.01), 1.65), 0.24, 1.5);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLineColor * shadeFactor, bodyMask * 0.68);
      }`,
    whiteHull: `
      {
        vec3 sCol = sqrt(max(diffuseColor.rgb, vec3(0.0001)));
        float maxC = max(sCol.r, max(sCol.g, sCol.b));
        float minC = min(sCol.r, min(sCol.g, sCol.b));
        float sat = maxC - minC;
        float origLum = dot(sCol, vec3(0.299, 0.587, 0.114));
        float whiteMask = smoothstep(0.52, 0.76, origLum) * (1.0 - smoothstep(0.08, 0.20, sat));
        float shadeFactor = clamp(pow(max(origLum / 0.72, 0.01), 1.65), 0.28, 1.42);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLineColor * shadeFactor, whiteMask * 0.64);
      }`,
  };

  const patch = fragmentPatchByMode[shaderMode] || fragmentPatchByMode.blueMask;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uLineColor = { value: new T.Color(colorKey) };
    shader.fragmentShader = 'uniform vec3 uLineColor;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n' + patch
    );
  };
  busBodyMaterials.set(cacheKey, mat);
  return mat;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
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

function drawDafengTransitEmblem(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8, 34, 46, 0.78)';
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.11);
  ctx.strokeStyle = '#FFE07A';
  ctx.stroke();

  // Rising Yellow Sea sun disc
  ctx.beginPath();
  ctx.arc(0, -r * 0.12, r * 0.36, Math.PI, 0);
  ctx.fillStyle = '#FFD15C';
  ctx.fill();

  // Two stylized Er-Maoyou River & Yellow Sea wave ribbons
  ctx.strokeStyle = '#6CF0DE';
  ctx.lineWidth = Math.max(2, r * 0.12);
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const wy = r * (0.14 + i * 0.24);
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, wy);
    ctx.quadraticCurveTo(-r * 0.22, wy - r * 0.18, 0, wy);
    ctx.quadraticCurveTo(r * 0.22, wy + r * 0.18, r * 0.56, wy);
    ctx.stroke();
  }

  // Stylized deer-antler / green leaf crown atop the sun
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1.6, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.14, -r * 0.34);
  ctx.quadraticCurveTo(-r * 0.34, -r * 0.62, -r * 0.44, -r * 0.48);
  ctx.moveTo(r * 0.14, -r * 0.34);
  ctx.quadraticCurveTo(r * 0.34, -r * 0.62, r * 0.44, -r * 0.48);
  ctx.stroke();
  ctx.restore();
}

function drawRiverWaves(ctx, x, y, w, h, waveColor, accentColor) {
  ctx.save();
  // Stylized stone arch bridge over Er-Maoyou River
  const bx = x + w * 0.48;
  const by = y + h * 0.54;
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx - w * 0.34, by);
  ctx.quadraticCurveTo(bx, by - h * 0.42, bx + w * 0.34, by);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(bx - w * 0.28, by);
  ctx.quadraticCurveTo(bx, by - h * 0.26, bx + w * 0.28, by);
  ctx.lineTo(bx + w * 0.28, by + 6);
  ctx.lineTo(bx - w * 0.28, by + 6);
  ctx.closePath();
  ctx.fill();

  // Layered flowing river waves
  for (let row = 0; row < 3; row++) {
    const wy = y + h * (0.58 + row * 0.15);
    ctx.beginPath();
    ctx.moveTo(x, wy);
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      const sx = x + (w / segs) * s;
      const ex = x + (w / segs) * (s + 1);
      const mid = (sx + ex) * 0.5;
      ctx.quadraticCurveTo(mid, wy - 10 + row * 2, ex, wy);
    }
    ctx.strokeStyle = row === 1 ? accentColor : waveColor;
    ctx.lineWidth = row === 0 ? 5 : 3.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawEvBookMotif(ctx, x, y, w, h) {
  ctx.save();
  // Open book / Jiangnan gable silhouette for Old City of Dafeng
  const cx = x + w * 0.36;
  const cy = y + h * 0.58;
  ctx.strokeStyle = 'rgba(255, 245, 214, 0.88)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy + 18);
  ctx.quadraticCurveTo(cx - 28, cy - 26, cx, cy - 6);
  ctx.quadraticCurveTo(cx + 28, cy - 26, cx + 58, cy + 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy - 6);
  ctx.lineTo(cx, cy + 32);
  ctx.stroke();

  // EV Eco-Leaf + Electric Bolt emblem
  const lx = x + w * 0.74;
  const ly = y + h * 0.44;
  ctx.beginPath();
  ctx.moveTo(lx - 26, ly + 24);
  ctx.quadraticCurveTo(lx - 32, ly - 32, lx + 30, ly - 36);
  ctx.quadraticCurveTo(lx + 34, ly + 22, lx - 26, ly + 24);
  ctx.closePath();
  ctx.fillStyle = '#38E08E';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(lx + 4, ly - 24);
  ctx.lineTo(lx - 10, ly + 1);
  ctx.lineTo(lx + 2, ly + 1);
  ctx.lineTo(lx - 6, ly + 22);
  ctx.lineTo(lx + 14, ly - 5);
  ctx.lineTo(lx + 2, ly - 5);
  ctx.closePath();
  ctx.fillStyle = '#FFF275';
  ctx.fill();

  // Soft river ripple underneath
  ctx.strokeStyle = 'rgba(182, 255, 224, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h * 0.84);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.72, x + w * 0.65, y + h * 0.84);
  ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.92, x + w - 8, y + h * 0.80);
  ctx.stroke();
  ctx.restore();
}

function drawTulip(ctx, cx, cy, scale, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  // Stem & curved leaves
  ctx.strokeStyle = '#38D47C';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 34);
  ctx.stroke();
  ctx.fillStyle = '#2BB86A';
  ctx.beginPath();
  ctx.moveTo(0, 28);
  ctx.quadraticCurveTo(-18, 18, -14, 6);
  ctx.quadraticCurveTo(-4, 14, 0, 22);
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(18, 20, 14, 8);
  ctx.quadraticCurveTo(4, 16, 0, 24);
  ctx.fill();
  // Tulip petals
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-16, 2, -17, -18, -8, -26);
  ctx.lineTo(-3, -15);
  ctx.lineTo(0, -29);
  ctx.lineTo(3, -15);
  ctx.lineTo(8, -26);
  ctx.bezierCurveTo(17, -18, 16, 2, 0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTulipWindmillMotif(ctx, x, y, w, h) {
  ctx.save();
  // Classic Dutch windmill silhouette (Holland Flower Sea)
  const wx = x + w * 0.70;
  const wy = y + h * 0.44;
  ctx.fillStyle = 'rgba(255, 248, 235, 0.92)';
  ctx.beginPath();
  ctx.moveTo(wx - 22, y + h * 0.90);
  ctx.lineTo(wx - 12, wy - 8);
  ctx.lineTo(wx + 12, wy - 8);
  ctx.lineTo(wx + 22, y + h * 0.90);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(wx, wy - 8, 13, Math.PI, 0);
  ctx.fillStyle = '#FFE066';
  ctx.fill();

  // 4 Dutch windmill lattice blades
  ctx.save();
  ctx.translate(wx, wy - 6);
  ctx.rotate(Math.PI / 5);
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = 'rgba(255, 232, 135, 0.42)';
  ctx.lineWidth = 3;
  for (let b = 0; b < 4; b++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -56);
    ctx.stroke();
    ctx.fillRect(0, -54, 13, 38);
    ctx.strokeRect(0, -54, 13, 38);
  }
  ctx.restore();

  // Vibrant row of Holland Flower Sea tulips
  const tulipColors = ['#FF4D79', '#FFD447', '#FF784F', '#FF5CAD', '#FFE066', '#FF3D6E'];
  for (let i = 0; i < tulipColors.length; i++) {
    const tx = x + 16 + i * (w * 0.145);
    const ty = y + h * (0.72 + (i % 2) * 0.06);
    drawTulip(ctx, tx, ty, 0.85 + (i % 2) * 0.16, tulipColors[i]);
  }
  ctx.restore();
}

function drawLighthouseMotif(ctx, x, y, w, h) {
  ctx.save();
  const lx = x + w * 0.68;
  const baseY = y + h * 0.84;
  const topY = y + h * 0.22;

  // Sweeping warm golden lighthouse beams
  const beamGrad = ctx.createRadialGradient(lx, topY + 6, 4, lx, topY + 6, w * 0.62);
  beamGrad.addColorStop(0, 'rgba(255, 238, 150, 0.85)');
  beamGrad.addColorStop(0.5, 'rgba(255, 224, 110, 0.28)');
  beamGrad.addColorStop(1, 'rgba(255, 224, 110, 0.0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(lx, topY + 6);
  ctx.lineTo(lx - w * 0.56, topY - 22);
  ctx.lineTo(lx - w * 0.56, topY + 34);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(lx, topY + 6);
  ctx.lineTo(lx + w * 0.34, topY - 18);
  ctx.lineTo(lx + w * 0.34, topY + 28);
  ctx.closePath();
  ctx.fill();

  // Red-and-white Dafeng Port lighthouse tower
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(lx - 18, baseY);
  ctx.lineTo(lx - 10, topY + 14);
  ctx.lineTo(lx + 10, topY + 14);
  ctx.lineTo(lx + 18, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#E03B5A';
  ctx.fillRect(lx - 14, topY + 36, 28, 16);
  ctx.fillRect(lx - 16, topY + 68, 32, 18);

  // Lantern room & cupola
  ctx.fillStyle = '#FFE066';
  ctx.fillRect(lx - 9, topY + 2, 18, 13);
  ctx.fillStyle = '#D6336C';
  ctx.beginPath();
  ctx.moveTo(lx - 13, topY + 3);
  ctx.lineTo(lx, topY - 11);
  ctx.lineTo(lx + 13, topY + 3);
  ctx.closePath();
  ctx.fill();

  // Soaring coastal seagulls
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 3;
  const gulls = [[x + w * 0.24, y + h * 0.34, 16], [x + w * 0.38, y + h * 0.24, 13], [x + w * 0.45, y + h * 0.42, 11]];
  for (const [gx, gy, gs] of gulls) {
    ctx.beginPath();
    ctx.moveTo(gx - gs, gy + 4);
    ctx.quadraticCurveTo(gx - gs * 0.45, gy - 7, gx, gy + 2);
    ctx.quadraticCurveTo(gx + gs * 0.45, gy - 7, gx + gs, gy + 4);
    ctx.stroke();
  }

  // Deep-sea waves
  ctx.strokeStyle = '#7CE1FF';
  ctx.lineWidth = 4.5;
  for (let row = 0; row < 2; row++) {
    const wy = y + h * (0.80 + row * 0.11);
    ctx.beginPath();
    ctx.moveTo(x + 6, wy);
    for (let s = 0; s < 4; s++) {
      const sx = x + 6 + ((w - 12) / 4) * s;
      const ex = x + 6 + ((w - 12) / 4) * (s + 1);
      ctx.quadraticCurveTo((sx + ex) * 0.5, wy - 10, ex, wy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawMiluWetlandMotif(ctx, x, y, w, h) {
  ctx.save();
  // Warm golden wetland sun
  const sx = x + w * 0.66;
  const sy = y + h * 0.38;
  ctx.beginPath();
  ctx.arc(sx, sy, 34, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 224, 118, 0.88)';
  ctx.fill();

  // Graceful Milu Deer (麋鹿) silhouette poised on marsh bank
  ctx.save();
  ctx.translate(x + w * 0.50, y + h * 0.72);
  ctx.fillStyle = '#FFF6DC';
  ctx.strokeStyle = '#FFF6DC';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Torso & haunch
  ctx.beginPath();
  ctx.ellipse(0, -18, 30, 14, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Proud raised neck & head
  ctx.beginPath();
  ctx.moveTo(16, -24);
  ctx.quadraticCurveTo(28, -42, 30, -56);
  ctx.lineTo(44, -52);
  ctx.lineTo(42, -45);
  ctx.lineTo(31, -44);
  ctx.quadraticCurveTo(26, -26, 22, -14);
  ctx.closePath();
  ctx.fill();
  // Slender legs
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-18, -10); ctx.lineTo(-24, 22);
  ctx.moveTo(-10, -10); ctx.lineTo(-8, 22);
  ctx.moveTo(14, -10); ctx.lineTo(12, 22);
  ctx.moveTo(20, -10); ctx.lineTo(29, 20);
  ctx.stroke();
  // Iconic branching Milu antlers
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(28, -56); ctx.lineTo(18, -76); ctx.lineTo(8, -82);
  ctx.moveTo(18, -76); ctx.lineTo(24, -88);
  ctx.moveTo(31, -56); ctx.lineTo(34, -78); ctx.lineTo(44, -86);
  ctx.moveTo(34, -78); ctx.lineTo(28, -90);
  ctx.stroke();
  ctx.restore();

  // Swaying Yellow Sea wetland reeds
  ctx.strokeStyle = '#9CF5C8';
  ctx.lineWidth = 3;
  const reeds = [x + 22, x + 36, x + 52, x + w - 42, x + w - 26, x + w - 14];
  for (let i = 0; i < reeds.length; i++) {
    const rx = reeds[i];
    const rh = h * (0.34 + (i % 3) * 0.10);
    ctx.beginPath();
    ctx.moveTo(rx, y + h * 0.90);
    ctx.quadraticCurveTo(rx + (i % 2 ? 10 : -8), y + h * 0.90 - rh * 0.55, rx + (i % 2 ? 16 : -12), y + h * 0.90 - rh);
    ctx.stroke();
  }

  // Wetland marsh horizon wave
  ctx.fillStyle = 'rgba(130, 245, 205, 0.32)';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.86);
  ctx.quadraticCurveTo(x + w * 0.45, y + h * 0.72, x + w, y + h * 0.86);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function getLiveryBannerMaterial(spec, slot = 'main') {
  const key = spec.lineId + '|' + slot;
  if (liveryDecalMaterials.has(key)) return liveryDecalMaterials.get(key);

  const isLower = slot === 'lower';
  const cw = isLower ? 640 : 1024;
  const ch = isLower ? 128 : 256;

  const tex = makeCanvasTex(cw, ch, (ctx, w, h) => {
    // Rich gradient wrap background
    const bg = ctx.createLinearGradient(0, 0, w, h * 0.35);
    bg.addColorStop(0, spec.gradColors[0]);
    bg.addColorStop(0.55, spec.gradColors[1]);
    bg.addColorStop(1, spec.gradColors[2]);
    drawRoundedRectPath(ctx, 2, 2, w - 4, h - 4, isLower ? 12 : 18);
    ctx.fillStyle = bg;
    ctx.fill();

    // Subtle diagonal dynamic transit ribbons
    ctx.save();
    drawRoundedRectPath(ctx, 2, 2, w - 4, h - 4, isLower ? 12 : 18);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(w * 0.14, 0);
    ctx.lineTo(w * 0.32, 0);
    ctx.lineTo(w * 0.22, h);
    ctx.lineTo(w * 0.04, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 0);
    ctx.lineTo(w * 0.78, 0);
    ctx.lineTo(w * 0.68, h);
    ctx.lineTo(w * 0.52, h);
    ctx.closePath();
    ctx.fill();

    // Crisp gold-cream top & bottom livery pinstripes
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(0, 0, w, isLower ? 6 : 9);
    ctx.fillRect(0, h - (isLower ? 6 : 9), w, isLower ? 6 : 9);

    if (isLower) {
      // Lower skirt matching cultural accent banner for double-deckers
      drawDafengTransitEmblem(ctx, 56, h * 0.5, 34);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`盐城大丰 · ${spec.tagline}`, 106, h * 0.44);
      ctx.fillStyle = spec.accentColor;
      ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
      ctx.fillText(`${spec.short} · ${spec.busTypeLabel} · ${spec.liveryName}`, 108, h * 0.77);

      // Right mini motif highlight
      if (spec.motif === 'tulip-windmill') {
        drawTulip(ctx, w - 76, h * 0.66, 0.72, '#FF5C8D');
        drawTulip(ctx, w - 42, h * 0.68, 0.72, '#FFE066');
      } else {
        drawRiverWaves(ctx, w - 138, 12, 124, h - 24, '#8CF5DC', '#FFE17D');
      }
      ctx.restore();
      return;
    }

    // Left route number badge pill + Dafeng Transit emblem
    drawDafengTransitEmblem(ctx, 72, h * 0.5, 48);

    const pillX = 136, pillY = 34, pillW = 148, pillH = h - 68;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 20);
    ctx.fillStyle = spec.badgeBg;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = spec.badgeBorder;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 62px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.short, pillX + pillW * 0.5, pillY + pillH * 0.42);

    drawRoundedRectPath(ctx, pillX + 16, pillY + pillH - 46, pillW - 32, 32, 14);
    ctx.fillStyle = spec.accentColor;
    ctx.fill();
    ctx.fillStyle = '#14242E';
    ctx.font = 'bold 19px "Microsoft YaHei", sans-serif';
    ctx.fillText(spec.typeBadge, pillX + pillW * 0.5, pillY + pillH - 30);

    // Center bold Chinese tagline & bilingual subtitle
    const tx = 310;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(8, 18, 28, 0.42)';
    ctx.font = 'bold 46px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillText(spec.tagline, tx + 2, h * 0.41 + 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(spec.tagline, tx, h * 0.41);

    // Thin glowing divider line under tagline
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(tx, h * 0.59, 390, 4);

    ctx.fillStyle = 'rgba(255, 250, 236, 0.94)';
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillText(spec.subtitle, tx, h * 0.76);

    // Right bespoke Dafeng cultural graphic panel
    const mx = w - 252, my = 18, mw = 234, mh = h - 36;
    if (spec.motif === 'river') {
      drawRiverWaves(ctx, mx, my, mw, mh, '#7BF0E2', '#FFE07A');
    } else if (spec.motif === 'ev-book') {
      drawEvBookMotif(ctx, mx, my, mw, mh);
    } else if (spec.motif === 'tulip-windmill') {
      drawTulipWindmillMotif(ctx, mx, my, mw, mh);
    } else if (spec.motif === 'lighthouse') {
      drawLighthouseMotif(ctx, mx, my, mw, mh);
    } else if (spec.motif === 'milu-wetland') {
      drawMiluWetlandMotif(ctx, mx, my, mw, mh);
    }
    ctx.restore();

    // Subtle crisp outer border
    drawRoundedRectPath(ctx, 2, 2, w - 4, h - 4, isLower ? 12 : 18);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.stroke();
  }).tex;

  const mat = new T.MeshStandardMaterial({
    map: tex,
    roughness: 0.38,
    metalness: 0.08,
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    envMap: scene.environment || null,
  });
  mat.name = 'dafengLivery · ' + key;
  liveryDecalMaterials.set(key, mat);
  return mat;
}

export function createCityBusVisual(lineColor = '#188493', ledTex = null, lineOrId = null) {
  const common = getCommonBusResources();
  const spec = busLineFleetSpec(lineOrId, lineColor);
  const res = getBusModelResources(spec.modelKey);
  const layout = res.layout;
  const root = new T.Group();
  root.rotation.order = 'YXZ';
  const add = (g, m, x, y, z, ry = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    if (ry) mesh.rotation.y = ry;
    root.add(mesh);
    return mesh;
  };

  // Preserve custom color override for generic ambient city buses while using curated hull colors for the 5 Dafeng lines
  const isMatchedLine = !!(lineOrId || busLines.some((l) => String(l.color).toLowerCase() === String(lineColor || '').toLowerCase()));
  const paintColor = isMatchedLine ? spec.hullColor : (lineColor || spec.hullColor);

  const bodyMat = getBusBodyMaterial(spec.modelKey, paintColor);
  const bodyMesh = new T.Mesh(res.geo, bodyMat);
  bodyMesh.name = res.name + ' · hull';
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  root.add(bodyMesh);

  add(res.shadowGeo, common.shadowMat, 0, 0.035, 0);

  const headlightMat = new T.MeshStandardMaterial({
    color: 0xfff8dc,
    emissive: 0xffe8a3,
    emissiveIntensity: 0.75,
    roughness: 0.2,
  });
  const brakeMat = new T.MeshStandardMaterial({
    color: 0xd92626,
    emissive: 0xff2222,
    emissiveIntensity: 0.45,
    roughness: 0.25,
  });
  const doorGlowMat = new T.MeshStandardMaterial({
    color: 0x1d4030,
    emissive: 0x3bf094,
    emissiveIntensity: 0.0,
    roughness: 0.3,
  });
  const curbLightMat = new T.MeshBasicMaterial({
    map: common.curbGlowTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const ledMat = new T.MeshBasicMaterial({
    map: ledTex || common.defaultLedTex,
    toneMapped: false,
  });

  // Custom Dafeng cultural livery wrap decals mounted cleanly flush on BOTH +X and -X body flanks
  layout.banners.forEach((b, idx) => {
    const decalMat = getLiveryBannerMaterial(spec, b.slot);
    const decalGeo = res.bannerGeos[idx];
    const xOut = b.flankX + (b.offset ?? 0.025);
    const leftDecal = add(decalGeo, decalMat, xOut, b.y, b.z, Math.PI / 2);
    leftDecal.name = 'dafengLivery · left · ' + b.slot;
    const rightDecal = add(decalGeo, decalMat, -xOut, b.y, b.z, -Math.PI / 2);
    rightDecal.name = 'dafengLivery · right · ' + b.slot;
  });

  // Front destination LED matrix & slim brow bezel (+Z front)
  add(res.frontBezelGeo, common.bezelMat, ...layout.frontLed.bezel);
  add(res.frontLedGeo, ledMat, ...layout.frontLed.pos);

  // Rear live LED route board & slim bezel (-Z rear)
  add(res.rearBezelGeo, common.bezelMat, ...layout.rearLed.bezel);
  add(res.rearLedGeo, ledMat, ...layout.rearLed.pos, Math.PI);

  // Curb-side route LED strip (-X curbside doors)
  add(res.sideBezelGeo, common.bezelMat, ...layout.sideLed.bezel);
  add(res.sideLedGeo, ledMat, ...layout.sideLed.pos, -Math.PI / 2);

  // Soft emissive headlights, taillights, and high center brake light
  add(common.headGeo, headlightMat, -layout.head.x, layout.head.y, layout.head.z);
  add(common.headGeo, headlightMat, layout.head.x, layout.head.y, layout.head.z);
  add(common.tailGeo, brakeMat, -layout.tail.x, layout.tail.y, layout.tail.z);
  add(common.tailGeo, brakeMat, layout.tail.x, layout.tail.y, layout.tail.z);
  add(common.highBrakeGeo, brakeMat, 0, layout.highBrake.y, layout.highBrake.z);

  // Subtle green curb boarding light strip + ground welcome light when doors open
  add(common.doorStripGeo, doorGlowMat, ...layout.doorStrip);
  add(common.curbGlowGeo, curbLightMat, ...layout.curbGlow);

  return {
    root,
    bodyMat,
    headlightMat,
    brakeMat,
    doorGlowMat,
    curbLightMat,
    ledMat,
    modelKey: spec.modelKey,
    doubleDeck: !!spec.doubleDeck,
    size: res.size,
    busTypeLabel: spec.busTypeLabel,
    liveryName: spec.liveryName,
  };
}

function makeStopSignTex(stop) {
  return makeCanvasTex(384, 96, (ctx, w, h) => {
    ctx.fillStyle = '#1254a1';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, h - 6, w, 6);
    ctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(stop.name.slice(0, 8), 16, 36);
    let x = 16;
    ctx.font = 'bold 18px sans-serif';
    for (const l of stop.lines.slice(0, 5)) {
      const label = l.short || l.id;
      const bw = Math.max(46, label.length * 14 + 16);
      ctx.fillStyle = l.color;
      ctx.fillRect(x, 60, bw, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 7, 73);
      x += bw + 6;
    }
  }).tex;
}

function makeLightboxTex(stop) {
  return makeCanvasTex(192, 256, (ctx, w, h) => {
    ctx.fillStyle = '#faf4e6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1e7d6c';
    ctx.fillRect(0, 0, w, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
    ctx.fillText('大丰公交', 14, 29);
    ctx.fillStyle = '#19303e';
    ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
    ctx.fillText(stop.name.slice(0, 8), 14, 72);
    let y = 96;
    for (const l of stop.lines.slice(0, 5)) {
      ctx.fillStyle = l.color;
      ctx.fillRect(14, y, 16, 22);
      ctx.fillStyle = '#243542';
      ctx.font = 'bold 17px "Microsoft YaHei", sans-serif';
      ctx.fillText(`${l.short} ${l.name}`.slice(0, 11), 38, y + 17);
      y += 30;
    }
  }).tex;
}

function createStopGroup(stop, idx) {
  const { geo, mat } = getShared();
  const root = new T.Group();
  const sh = new T.Group();
  sh.position.set(stop.x, stop.y, stop.z);
  sh.rotation.y = stop.meshYaw;
  const add = (g, m, x, y, z, ry = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    if (ry) mesh.rotation.y = ry;
    sh.add(mesh);
    return mesh;
  };

  add(geo.curb, mat.curb, -0.05, -0.14, 0);
  add(geo.post, mat.steel, -0.68, 1.38, -2.15);
  add(geo.post, mat.steel, -0.68, 1.38, 0.55);
  add(geo.post, mat.steel, -0.68, 1.38, 2.15);
  add(geo.backGlass, mat.glass, -0.68, 1.45, 0.55);
  add(geo.roofLow, mat.cream, 0, 2.66, 0);
  add(geo.roofTop, mat.teal, 0, 2.76, 0);
  add(geo.bench, mat.wood, -0.25, 0.52, 0.65);
  add(geo.leg, mat.steel, -0.25, 0.31, -0.15);
  add(geo.leg, mat.steel, -0.25, 0.31, 1.45);
  add(geo.kiosk, mat.steel, -0.48, 1.32, -1.78);
  add(geo.totem, mat.steel, 0.35, 1.38, 2.72);
  add(geo.totemTop, mat.totemBlue, 0.35, 2.48, 2.72);

  const signMat = new T.MeshStandardMaterial({ map: makeStopSignTex(stop), emissive: 0x0b3566, emissiveIntensity: 0.35, roughness: 0.4 });
  add(new T.PlaneGeometry(4.3, 0.46), signMat, 0.96, 2.68, 0.1, Math.PI / 2);

  const boxMat = new T.MeshStandardMaterial({ map: makeLightboxTex(stop), emissive: 0xfff2d6, emissiveIntensity: 0.42, roughness: 0.3 });
  add(new T.PlaneGeometry(0.96, 1.62), boxMat, -0.35, 1.34, -1.78, Math.PI / 2);

  root.add(sh);

  const bay = new T.Mesh(geo.bay, mat.bay);
  bay.rotation.order = 'YXZ';
  bay.position.set(stop.bayX, groundY(stop.bayX, stop.bayZ) + 0.06, stop.bayZ);
  bay.rotation.y = stop.meshYaw;
  orientToGrade(bay, stop.bayX, stop.bayZ, stop.nativeYaw, stop.fx, stop.fz);
  root.add(bay);
  return root;
}

export function buildBusStops() {
  const { stops } = ensureWorldData();
  if (stopRoot) scene.remove(stopRoot);
  stopRoot = new T.Group();
  stopRoot.name = 'BusStops';
  busStopList.length = 0;

  stops.forEach((st, idx) => {
    const group = createStopGroup(st, idx);
    stopRoot.add(group);
    busStopList.push({...publicStop(st),y:st.y,lines:st.lines,group});
  });

  scene.add(stopRoot);
  return busStopList;
}

function drawBusLed(led, line, text, dwelling) {
  const { ctx, cv, tex } = led;
  ctx.fillStyle = '#0e1317';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = line.color;
  ctx.fillRect(4, 8, 66, cv.height - 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line.short, 37, cv.height / 2);
  ctx.fillStyle = dwelling ? '#62f5a8' : '#ffd25a';
  ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(text.slice(0, 10), 78, cv.height / 2);
  tex.needsUpdate = true;
}

function createBusMesh(line) {
  const led = makeCanvasTex(256, 64, () => {});
  const visual = createCityBusVisual(line.color, led.tex, line);
  return { ...visual, led };
}

function poseOnLeg(bus) {
  const {path}=bus.legs[bus.legIndex], m=bus.s, pos=path.at(m);
  const a=path.at(Math.max(0,m-1.15)),b=path.at(Math.min(path.total,m+1.15));
  bus.x=pos.x;bus.z=pos.z;
  bus.nativeYaw=angle(a,b);
  bus.fx=Math.sin(bus.nativeYaw);bus.fz=-Math.cos(bus.nativeYaw);
  // The exterior's front lights and windscreen lie at +Z, unlike the
  // driver's -Z camera. Keep the right-hand doors facing the platform.
  bus.meshYaw=Math.atan2(bus.fx,bus.fz);
  bus.distToStop=Math.max(0,path.total-m);
}

function spawnBus(lr,index,metres,extra=false) {
  const leg=lr.legs[index], visual=createBusMesh(lr.line);
  const sz=visual.size||[2.55,3.18,10.4];
  const bus={id:lr.line.id+':'+(++serial),line:lr.line,legs:lr.legs,mode:3,
    legIndex:index,s:Math.max(0,leg.stopS-metres),speed:7.5,state:'drive',
    dwellTimer:0,doorOpen:0,odometer:0,extra,exitRequested:false,onboard:false,autoBrake:false,
    collisionHalfW:Math.max(1.24,sz[0]*0.5+0.04),
    collisionHeight:Math.max(3.25,sz[1]+0.08),
    collisionHalfL:Math.max(5.22,sz[2]*0.5+0.04),
    ...visual};
  bus.root.name='公交 · '+lr.line.short+' · '+visual.busTypeLabel;
  bus.root.userData.vehicleId=bus.id;
  bus.root.userData.lineId=lr.line.id;
  bus.root.userData.doubleDeck=!!visual.doubleDeck;
  poseOnLeg(bus);display(bus,null,0);
  drawBusLed(bus.led,bus.line,'下站:'+leg.toStop.name,false);
  fleetRoot.add(bus.root);fleet.push(bus);
  return bus;
}

export function initBusFleet() {
  const {lineRoutes}=ensureWorldData();
  if(fleetRoot)scene.remove(fleetRoot);
  fleetRoot=new T.Group();fleetRoot.name='BusFleet';
  fleet=[];serial=0;
  lineRoutes.forEach((lr,i)=>spawnBus(lr,i%lr.legs.length,50));
  scene.add(fleetRoot);
  return fleet;
}

const targetOf = bus => bus.legs[bus.legIndex].toStop;
const nextLeg = bus => bus.legs[(bus.legIndex+1)%bus.legs.length];
const hasOpened = bus => bus.state==='dwell'&&bus.speed===0&&bus.doorOpen>=.85&&bus.dwellTimer>.35;
const byId = id => fleet.find(bus=>bus.id===id);

export function setBusExitRequest(vehicleId, wanted = true) {
  const bus = byId(vehicleId);
  if (!bus) return false;
  bus.exitRequested = !!wanted;
  if (bus.exitRequested && bus.state === 'dwell') {
    bus.speed = 0;
    bus.autoBrake = false;
    bus.dwellTimer = Math.max(bus.dwellTimer, 14);
  }
  return true;
}

export function busLedTexture(vehicleId) {
  return byId(vehicleId)?.led?.tex || null;
}

export function busCollides(x, z, h = 0, r = 0.34, ignoreVehicleId = null) {
  const hh = Number.isFinite(h) ? h : 0;
  for (const bus of fleet) {
    if ((ignoreVehicleId && bus.id === ignoreVehicleId) || bus.onboard) continue;
    const dx = x - bus.x, dz = z - bus.z;
    if (dx * dx + dz * dz > 1600) continue;
    const busY = bridgeLift ? (Number(bridgeLift(bus.x, bus.z)) || 0) : 0;
    const busH = bus.collisionHeight || 3.25;
    if (hh + 1.65 < busY - 0.3 || hh > busY + busH) continue;
    const along = dx * bus.fx + dz * bus.fz;
    const curbSide = -dx * bus.fz + dz * bus.fx;
    const halfW = bus.collisionHalfW || 1.32;
    const halfL = bus.collisionHalfL || 5.22;
    // Allow stepping right up to the open curb-side door threshold when dwelling.
    if (bus.state === 'dwell' && bus.doorOpen > 0.5 && curbSide > halfW - 0.08 && along >= -1.6 && along <= 4.6) {
      continue;
    }
    const u = Math.abs(curbSide) - halfW;
    const t = Math.abs(along) - halfL;
    if (u < r && t < r && (u <= 0 || t <= 0 || u * u + t * t < r * r)) return true;
  }
  return false;
}

function moveBus(bus,dt,player,onboard=false) {
  const leg=bus.legs[bus.legIndex];
  if(bus.state==='dwell'){
    bus.speed=0;bus.autoBrake=false;
    if(bus.exitRequested&&bus.doorOpen<.85)bus.dwellTimer=Math.max(bus.dwellTimer,2.5);
    bus.dwellTimer=Math.max(0,bus.dwellTimer-dt);
    const doorRate=bus.exitRequested?4.8:3;
    bus.doorOpen=clamp(bus.doorOpen+(bus.dwellTimer>.35?dt*doorRate:-dt*3),0,1);
    if(bus.dwellTimer>0)return;
    bus.doorOpen=0;bus.legIndex=(bus.legIndex+1)%bus.legs.length;
    bus.s=0;bus.state='drive';bus.reserved=null;bus.exitRequested=false;bus.signalInfo=null;
    poseOnLeg(bus);
    drawBusLed(bus.led,bus.line,'下站:'+targetOf(bus).name,false);
    return;
  }
  const {nav,path}=leg,raw=path.raw(bus.s);
  const segment=nav.segments.find(s=>s.end>raw)||nav.segments.at(-1);
  const light=signalConstraint(bus,nav,path,bus.s,sim.time);
  let speed=segment.road.outbound?23:roadPace(segment.road,3,false);
  speed=bendPace(path,bus.s,3,speed);
  // Shared platforms only accommodate one vehicle; a second one queues
  // behind it instead of overlapping the open doors and boarding hitbox.
  const atBay=bus.distToStop<62&&fleet.some(b=>b!==bus&&targetOf(b)===leg.toStop&&
    (b.distToStop<bus.distToStop||b.distToStop===bus.distToStop&&b.id<bus.id));
  const rem=Math.max(0,bus.distToStop-(atBay?13:0));
  speed=Math.min(speed,Math.sqrt(5.3*rem),light?.target??Infinity);

  // Polite pedestrian safety braking: never run over or clip through the player.
  let pedBrake=false,maxPedStep=Infinity;
  if(!onboard&&player&&typeof player.x==='number'&&typeof player.z==='number'){
    const busY=bridgeLift?(Number(bridgeLift(bus.x,bus.z))||0):0;
    const ph=Number(player.h)||0;
    if(ph<2.2&&ph-busY<2.2&&ph-busY>-1.5){
      const dx=player.x-bus.x,dz=player.z-bus.z;
      const fwd=dx*bus.fx+dz*bus.fz;
      const lat=Math.abs(-dx*bus.fz+dz*bus.fx);
      if(fwd>=0&&fwd<=11.0&&lat<1.7){
        pedBrake=true;
        bus.autoBrake=true;
        const safeGap=Math.max(0,fwd-5.4);
        maxPedStep=safeGap;
        const pedTarget=fwd<=6.1?0:Math.sqrt(safeGap*4.2);
        speed=Math.min(speed,pedTarget);
      }
    }
  }

  const old=bus.speed;
  const maxDecel=pedBrake?6.8:3.7;
  bus.speed=Math.max(0,old+clamp(speed-old,-maxDecel*dt,2.45*dt));
  const step=Math.max(0,Math.min((bus.speed+old)*.5*dt,rem,light?.remaining??Infinity,maxPedStep));
  if(step>=rem||light&&step>=light.remaining||step>=maxPedStep)bus.speed=0;
  bus.s+=step;bus.odometer+=step;
  poseOnLeg(bus);
  if(!atBay&&(bus.distToStop<=0.45||(bus.distToStop<=1.8&&bus.speed<=0.12&&!pedBrake&&!light?.waiting))){
    bus.s=leg.stopS;bus.speed=0;bus.state='dwell';bus.signalInfo=null;bus.autoBrake=false;
    bus.dwellTimer=bus.exitRequested?Math.max(14,DWELL_TIME):(bus.reserved?13:DWELL_TIME);
    if(bus.exitRequested)bus.doorOpen=Math.max(bus.doorOpen,0.2);
    poseOnLeg(bus);
    drawBusLed(bus.led,bus.line,'停靠:'+leg.toStop.name,true);
  }
}

function display(bus,p,step,hide=false) {
  bus.root.visible=!hide&&(!p||dist(bus,p)<=BUS_CULL_DIST);
  if(!bus.root.visible&&!hide)return;
  bus.root.position.set(bus.x,groundY(bus.x,bus.z),bus.z);
  bus.root.rotation.y=bus.meshYaw;
  orientToGrade(bus.root,bus.x,bus.z,bus.nativeYaw,bus.fx,bus.fz);
  bus.doorGlowMat.emissiveIntensity=bus.doorOpen>.15?1.25:0;
  if(bus.curbLightMat)bus.curbLightMat.opacity=bus.doorOpen>.15?clamp(bus.doorOpen*0.48,0,0.48):0;
  if(bus.headlightMat)bus.headlightMat.emissiveIntensity=(sim.night||sim.sunset)?1.42:0.72;
  bus.brakeMat.emissiveIntensity=bus.state==='dwell'||bus.autoBrake||bus.distToStop<25?1.65:(sim.night||sim.sunset)?.82:.35;
}

export function busFleetFrame(dt,player,drive) {
  const step=clamp(dt||0,0,.1),p=getPos(player);
  if(p)for(const st of busStopList)st.group.visible=dist(p,st)<=STOP_CULL_DIST;
  for(const bus of fleet){
    const onboard=drive?.mode===3&&drive.busLine?.vehicleId===bus.id;
    bus.onboard=onboard;
    if(step&&!(onboard&&drive.busPause))moveBus(bus,step,player,onboard);
    display(bus,p,step,onboard);
  }
}

function stopDistance(p,s) {
  return Math.min(dist(p,s),Math.hypot(p.x-s.waitX,p.z-s.waitZ));
}
function atDoor(p,bus) {
  if(!p||p.air||p.climbing||!hasOpened(bus)||Math.abs(p.h||0)>1.15)return false;
  const s=targetOf(bus),dx=p.x-bus.x,dz=p.z-bus.z;
  const side=dz*s.fx-dx*s.fz;
  return side>=-.35&&side<6.3&&Math.hypot(dx,dz)<6.8&&stopDistance(p,s)<5;
}
function distanceTo(bus,stopId) {
  let d=bus.distToStop;
  for(let j=0;j<bus.legs.length;j++){
    const leg=bus.legs[(bus.legIndex+j)%bus.legs.length];
    if(j)d+=leg.stopS;
    if(leg.toStop.id===stopId)return d;
  }
  return Infinity;
}
function inbound(stopId,lineId) {
  let bus=null,d=Infinity;
  for(const b of fleet){
    if(lineId&&lineId!==b.line.id)continue;
    const remaining=distanceTo(b,stopId);
    if(remaining<d){bus=b;d=remaining}
  }
  return {bus,d};
}

export function nearestBusStopStatus(player,options=activeStop) {
  const p=getPos(player);
  if(!p)return null;
  const lineId=options?.lineId||options?.id;
  let stop=null,distance=18;
  for(const s of busStopList){
    if(options?.stopId&&s.id!==options.stopId||lineId&&!s.lineIds.includes(lineId))continue;
    const d=stopDistance(p,s);
    if(d<distance){stop=s;distance=d}
  }
  if(!stop)return null;
  const {bus,d}=inbound(stop.id,lineId);
  const here=!!bus&&targetOf(bus).id===stop.id;
  const dwelling=here&&bus.state==='dwell',arriving=here&&d<=90;
  const dwellLeft=dwelling?+bus.dwellTimer.toFixed(1):0;
  const boardable=dwelling&&atDoor(p,bus);
  const busEtaSec=!bus?null:dwelling?0:Math.max(1,Math.round(d/Math.max(5.5,bus.speed||8.5)));
  return {...publicStop(stop),stopId:stop.id,stopName:stop.name,distance:+distance.toFixed(1),
    lines:stop.lines,lineNames:stop.lines.map(l=>l.short),
    waiting:distance<=WAIT_RADIUS,busArriving:arriving,busDwelling:dwelling,boardable,
    busDistance:bus?+d.toFixed(1):null,busEtaSec,busLineId:bus?.line.id,busLineShort:bus?.line.short,
    vehicleId:bus?.id,dwellLeft,nearestBus:bus?{vehicleId:bus.id,lineId:bus.line.id,lineShort:bus.line.short,
      lineName:bus.line.name,lineColor:bus.line.color,distance:+d.toFixed(1),etaSec:busEtaSec,state:bus.state,
      x:bus.x,z:bus.z,speed:bus.speed,doorOpen:bus.doorOpen,arriving,dwelling,boardable,dwellLeft}:null};
}

// A short game wait dispatches an extra service onto the *incoming* leg.
// Never move a visible vehicle or the player. Reuse the spare once it is
// outside the view radius; repeated Y at one stop cannot stack extra buses.
export function requestBusDispatch(lineId,stopId,player) {
  const lr=findLine(lineId), p=getPos(player);
  const i=lr?.legs.findIndex(g=>g.toStop.id===stopId)??-1;
  if(i<0||!fleetRoot||!p||p.air||p.climbing||Math.abs(p.h||0)>1.15)return null;
  const leg=lr.legs[i];
  if(stopDistance(p,leg.toStop)>WAIT_RADIUS)return null;
  const hit=inbound(stopId,lineId);
  let bus=hit.bus;
  if(!bus||hit.d>83||targetOf(bus).id!==stopId){
    bus=fleet.find(b=>b.extra&&b.line.id===lineId&&!b.reserved&&dist(p,b)>BUS_CULL_DIST);
    if(!bus)bus=spawnBus(lr,i,39,true);
    else {
      Object.assign(bus,{legIndex:i,s:Math.max(0,leg.stopS-39),speed:7.5,state:'drive',doorOpen:0,dwellTimer:0,exitRequested:false,autoBrake:false,signalNav:null});
      poseOnLeg(bus);display(bus,p,0);
      drawBusLed(bus.led,bus.line,'下站:'+leg.toStop.name,false);
    }
  }
  if(bus.state==='dwell'&&!bus.reserved&&bus.dwellTimer>.35)bus.dwellTimer=Math.max(bus.dwellTimer,9);
  bus.reserved=stopId;
  return {lineId,stopId,vehicleId:bus.id,simulated:true};
}
// Instant fast-forward for waiting passengers: cleanly brings the approaching bus
// to ~18m before the stop so it glides smoothly into the bay without boring waits.
export function fastForwardBus(lineId,stopId,player) {
  const lr=findLine(lineId), p=getPos(player);
  const i=lr?.legs.findIndex(g=>g.toStop.id===stopId)??-1;
  if(i<0||!fleetRoot||!p||p.air||p.climbing||Math.abs(p.h||0)>1.15)return null;
  const leg=lr.legs[i];
  if(stopDistance(p,leg.toStop)>24)return null;
  const hit=inbound(stopId,lineId);
  let bus=hit.bus;
  if(bus&&targetOf(bus).id===stopId&&bus.state==='dwell'){
    bus.dwellTimer=Math.max(bus.dwellTimer,12);
    bus.doorOpen=Math.max(bus.doorOpen,0.9);
    bus.reserved=stopId;
    return {lineId,stopId,vehicleId:bus.id,distance:0,etaSec:0,simulated:true};
  }
  if(!bus){
    bus=spawnBus(lr,i,18,true);
  }else if(targetOf(bus).id!==stopId||hit.d>20){
    Object.assign(bus,{
      legIndex:i,
      s:Math.max(0,leg.stopS-18),
      speed:7.2,
      state:'drive',
      doorOpen:0,
      dwellTimer:0,
      exitRequested:false,
      autoBrake:false,
      signalNav:null,
      signalInfo:null,
    });
    poseOnLeg(bus);
    display(bus,p,0);
    drawBusLed(bus.led,bus.line,'进站:'+leg.toStop.name,false);
  }else{
    bus.speed=Math.max(bus.speed,Math.min(6.8,Math.sqrt(5.3*Math.max(0,bus.distToStop))));
  }
  bus.reserved=stopId;
  return {
    lineId,
    stopId,
    vehicleId:bus.id,
    distance:+bus.distToStop.toFixed(1),
    etaSec:Math.max(1,Math.round(bus.distToStop/6.5)),
    simulated:true,
  };
}
export function cancelBusDispatch(lineId,stopId) {
  for(const bus of fleet)if(bus.line.id===lineId&&bus.reserved===stopId)bus.reserved=null;
}
export function boardNearbyBus(player,options=activeStop) {
  const p=getPos(player);
  if(!p)return null;
  const bus=fleet.find(b=>(!options?.lineId||b.line.id===options.lineId)&&
    (!options?.stopId||targetOf(b).id===options.stopId)&&atDoor(p,b));
  if(!bus)return null;
  return {lineId:bus.line.id,vehicleId:bus.id,stopId:targetOf(bus).id,stopIndex:bus.legs[bus.legIndex].toIndex,
    x:bus.x,z:bus.z,yaw:bus.nativeYaw};
}

// The controller reads the same vehicle the pedestrian saw. No replanning
// from an attraction centroid, separate cruise timer, or duplicate vehicle.
export function passengerBus(vehicleId) {
  const bus=byId(vehicleId);
  if(!bus)return null;
  const here=bus.state==='dwell',leg=bus.legs[bus.legIndex];
  const etaSec=here?0:Math.max(1,Math.round(bus.distToStop/Math.max(5.5,bus.speed||8.5)));
  return {id:bus.id,lineId:bus.line.id,x:bus.x,z:bus.z,yaw:bus.nativeYaw,speed:bus.speed,odometer:bus.odometer,
    color:bus.line.color,lineShort:bus.line.short,lineName:bus.line.name,
    modelKey:bus.modelKey,doubleDeck:isDoubleDeckerLine(bus.line.id),
    busTypeLabel:bus.busTypeLabel,liveryName:bus.liveryName,
    here,leg,next:here?nextLeg(bus):leg,dwell:bus.dwellTimer,
    doors:hasOpened(bus),doorOpen:bus.doorOpen,exitRequested:!!bus.exitRequested,
    remaining:bus.distToStop,legTotal:leg.stopS,etaSec,
    fromIndex:leg.fromIndex,toIndex:leg.toIndex,
    stops:bus.legs.map(g=>({id:g.fromStop.id,name:g.fromStop.name})),
    progress:leg.path.raw(bus.s),signal:bus.signalInfo};
}
export function departBus(vehicleId) {
  const bus=byId(vehicleId);
  if(!bus||bus.state!=='dwell')return false;
  bus.dwellTimer=Math.min(.34,bus.dwellTimer);return true;
}
export function revealBus(vehicleId,visible=true) {
  const bus=byId(vehicleId);
  if(bus){bus.onboard=!visible;display(bus,null,0,!visible);}
}



