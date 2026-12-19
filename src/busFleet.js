import { T, scene, sim } from './gfx.js';
import { busLines } from './busRoutes.js';
import { places, driveRoute, closestRoad, wet, onRoad } from './town.js';
import { civicStops } from './civicStops.js';
import { driverPath } from './drivePath.js';
import { terrainY } from './terrain.js';
import { bridgeLift, roadPitch, roadRoll } from './defengGrade.js';

export const busStopList = [];

const CRUISE_SPEED = 11.5;
const DECEL_DIST = 25;
const DWELL_TIME = 5.5;
const BUS_CULL_DIST = 650;
const STOP_CULL_DIST = 550;
const WHEEL_R = 0.48;

let worldData = null;
let stopRoot = null;
let fleetRoot = null;
let fleet = [];
let shared = null;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smoothstep = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
const toCss = (c, fb = '#1f8a70') => typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : (c || fb);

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

function buildStopLookup() {
  const map = new Map();
  const add = (src) => {
    if (!src) return;
    const list = Array.isArray(src) ? src : Object.entries(src).map(([k, v]) => ({ id: k, ...v }));
    for (const item of list) {
      if (!item) continue;
      const p = getPos(item);
      if (!p) continue;
      const id = String(item.id ?? item.key ?? item.civic ?? item.name ?? '');
      const rec = { id, name: item.name || item.label || id, x: p.x, z: p.z };
      if (id) map.set(id, rec);
      if (rec.name) map.set(rec.name, rec);
    }
  };
  add(places);
  add(civicStops);
  return map;
}

function resolveStop(ref, lookup) {
  if (!ref) return null;
  if (typeof ref === 'string') return lookup.get(ref) || null;
  const p = getPos(ref);
  const key = String(ref.id ?? ref.stop ?? ref.place ?? ref.name ?? '');
  if (p) return { id: key || `${Math.round(p.x)}_${Math.round(p.z)}`, name: ref.name || ref.label || key || '公交站', x: p.x, z: p.z };
  return key ? (lookup.get(key) || null) : null;
}

function linearPath(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  const total = Math.max(1, Math.hypot(dx, dz));
  const yaw = Math.atan2(dx, -dz);
  return {
    total,
    at(s) {
      const t = clamp(s / total, 0, 1);
      return { x: a.x + dx * t, z: a.z + dz * t, yaw };
    },
  };
}

function sampleTangent(path, s) {
  const len = Math.max(0.5, path.total || 1);
  const cs = clamp(s, 0, len);
  const p = path.at(cs);
  const step = 0.6;
  const p0 = cs > step ? path.at(cs - step) : p;
  const p1 = cs + step < len ? path.at(cs + step) : p;
  let dx = p1.x - p0.x, dz = p1.z - p0.z;
  let d = Math.hypot(dx, dz);
  if (d < 1e-4) { dx = Math.sin(p.yaw || 0); dz = -Math.cos(p.yaw || 0); d = 1; }
  const fx = dx / d, fz = dz / d;
  return { x: p.x, z: p.z, yaw: p.yaw ?? Math.atan2(fx, -fz), fx, fz, meshYaw: Math.atan2(fx, -fz) };
}

function findCleanCurb(anchorPath, fallbackPt) {
  const shifts = [0, -12, -20, -28, 12, 20, -36, 28];
  let best = null;
  for (const sh of shifts) {
    let base;
    if (anchorPath && anchorPath.total > 8) {
      const s = clamp(anchorPath.total + sh, 4, anchorPath.total);
      base = sampleTangent(anchorPath, s);
    } else {
      const cr = closestRoad ? closestRoad(fallbackPt.x, fallbackPt.z) : null;
      const bx = cr?.x ?? cr?.pt?.x ?? fallbackPt.x;
      const bz = cr?.z ?? cr?.pt?.z ?? fallbackPt.z;
      const yw = cr?.yaw ?? cr?.ang ?? 0;
      const fx = Math.sin(yw), fz = Math.cos(yw);
      base = { x: bx + fx * sh, z: bz + fz * sh, yaw: yw, fx, fz, meshYaw: Math.atan2(fx, -fz) };
    }
    const rx = -base.fz, rz = base.fx;
    let edgeD = 2.6;
    if (onRoad && onRoad(base.x, base.z)) {
      for (let d = 0.5; d <= 12; d += 0.5) {
        if (!onRoad(base.x + rx * d, base.z + rz * d)) { edgeD = d; break; }
      }
    }
    const bayD = Math.max(0.25, edgeD - 1.35);
    const shD = edgeD + 2.05;
    const bx = base.x + rx * bayD, bz = base.z + rz * bayD;
    const sx = base.x + rx * shD, sz = base.z + rz * shD;
    const isWet = !!(wet && (wet(sx, sz) || wet(sx + rx * 1.8, sz + rz * 1.8) || wet(bx, bz)));
    const onRd = !!(onRoad && (onRoad(sx, sz) || onRoad(sx + rx * 1.4, sz + rz * 1.4)));
    const nearJct = !!(onRoad && (onRoad(sx + base.fx * 6.8, sz + base.fz * 6.8) || onRoad(sx - base.fx * 6.8, sz - base.fz * 6.8)));
    const score = (isWet ? 1000 : 0) + (onRd ? 120 : 0) + (nearJct ? 45 : 0) + Math.abs(sh) * 0.4;
    if (!best || score < best.score) {
      best = { score, x: sx, z: sz, bayX: bx, bayZ: bz, fx: base.fx, fz: base.fz, nativeYaw: base.yaw, meshYaw: base.meshYaw };
      if (score === 0) break;
    }
  }
  return best;
}

function ensureWorldData() {
  if (worldData) return worldData;
  const lookup = buildStopLookup();
  const dedup = [];
  const lineRoutes = [];

  const registerStop = (raw, lineMeta) => {
    let found = dedup.find((s) => s.id === raw.id || Math.hypot(s.rawX - raw.x, s.rawZ - raw.z) < 18);
    if (!found) {
      found = { id: raw.id, name: raw.name, rawX: raw.x, rawZ: raw.z, lines: [], lineIds: [], anchorPath: null };
      dedup.push(found);
    }
    if (!found.lineIds.includes(lineMeta.id)) {
      found.lineIds.push(lineMeta.id);
      found.lines.push(lineMeta);
    }
    return found;
  };

  for (const line of busLines || []) {
    const meta = { id: line.id, short: line.short || line.id, color: toCss(line.color), name: line.name || line.id };
    const resolved = [];
    (line.stops || []).forEach((ref, origIndex) => {
      const r = resolveStop(ref, lookup);
      if (r) resolved.push({ ...r, origIndex, rec: registerStop(r, meta) });
    });
    if (resolved.length >= 2 && resolved[resolved.length - 1].rec.id === resolved[0].rec.id) resolved.pop();
    if (resolved.length < 2) continue;

    const legs = [];
    for (let i = 0; i < resolved.length; i++) {
      const a = resolved[i];
      const b = resolved[(i + 1) % resolved.length];
      let path = null;
      try {
        const rawRoute = driveRoute(a, b, 3);
        const dp = rawRoute ? driverPath(rawRoute) : null;
        if (dp && dp.total > 2) path = dp;
      } catch (_) {}
      if (!path) path = linearPath(a, b);
      if (!b.rec.anchorPath) b.rec.anchorPath = path;
      legs.push({ fromStop: a.rec, toStop: b.rec, fromIndex: a.origIndex, toIndex: b.origIndex, path, stopS: path.total });
    }
    lineRoutes.push({ line: meta, legs });
  }

  for (const st of dedup) {
    const curb = findCleanCurb(st.anchorPath, { x: st.rawX, z: st.rawZ });
    Object.assign(st, curb, { y: groundY(curb.x, curb.z) });
  }

  for (const lr of lineRoutes) {
    for (const leg of lr.legs) {
      const target = leg.toStop;
      const scanBack = Math.min(45, leg.path.total * 0.55);
      const startS = Math.max(2, leg.path.total - scanBack);
      let bestS = leg.path.total, bestD = Infinity;
      for (let s = startS; s <= leg.path.total; s += 2) {
        const pt = leg.path.at(s);
        const d = Math.hypot(pt.x - target.bayX, pt.z - target.bayZ);
        if (d < bestD) { bestD = d; bestS = s; }
      }
      leg.stopS = clamp(bestS, Math.min(6, leg.path.total * 0.5), leg.path.total);
    }
  }

  worldData = { stops: dedup, lineRoutes };
  return worldData;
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

  const wheelGeo = new T.CylinderGeometry(WHEEL_R, WHEEL_R, 0.32, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new T.CylinderGeometry(0.24, 0.24, 0.34, 10);
  hubGeo.rotateZ(Math.PI / 2);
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
      head: new T.SphereGeometry(0.14, 8, 8),
      torso: new T.CylinderGeometry(0.16, 0.19, 0.66, 8),
      legs: new T.CylinderGeometry(0.13, 0.11, 0.72, 8),
      bay: bayGeo,
      wheel: wheelGeo,
      hub: hubGeo,
      busChassis: new T.BoxGeometry(2.44, 0.44, 10.1),
      busBody: new T.BoxGeometry(2.5, 2.28, 10.3),
      busWin: new T.BoxGeometry(2.53, 0.94, 8.7),
      busGlassF: new T.BoxGeometry(2.34, 1.18, 0.08),
      busGlassB: new T.BoxGeometry(2.26, 0.84, 0.08),
      busAc: new T.BoxGeometry(1.78, 0.32, 4.5),
      busDoor: new T.BoxGeometry(0.07, 1.92, 0.92),
      busLight: new T.BoxGeometry(0.38, 0.18, 0.08),
    },
    mat: {
      curb: new T.MeshLambertMaterial({ color: 0xb4babf }),
      steel: new T.MeshStandardMaterial({ color: 0x2c3942, roughness: 0.45, metalness: 0.5 }),
      teal: new T.MeshStandardMaterial({ color: 0x1e7d6c, roughness: 0.4, metalness: 0.15 }),
      cream: new T.MeshLambertMaterial({ color: 0xefe7d6 }),
      glass: new T.MeshStandardMaterial({ color: 0x2c4756, transparent: true, opacity: 0.42, roughness: 0.15 }),
      wood: new T.MeshLambertMaterial({ color: 0xb98552 }),
      totemBlue: new T.MeshLambertMaterial({ color: 0x1458a8 }),
      skin: new T.MeshLambertMaterial({ color: 0xe6be9a }),
      pants: new T.MeshLambertMaterial({ color: 0x2e3742 }),
      coats: [0x3d556b, 0x735248, 0x3b695c, 0x8d6e4a, 0x5c5373].map((c) => new T.MeshLambertMaterial({ color: c })),
      bay: new T.MeshLambertMaterial({ map: bayTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      chassis: new T.MeshLambertMaterial({ color: 0x242c33 }),
      body: new T.MeshStandardMaterial({ color: 0xf1f4f6, roughness: 0.35, metalness: 0.12 }),
      win: new T.MeshStandardMaterial({ color: 0x1b2b38, roughness: 0.12, metalness: 0.35 }),
      ac: new T.MeshLambertMaterial({ color: 0xe0e7ec }),
      tire: new T.MeshLambertMaterial({ color: 0x1d2125 }),
      hub: new T.MeshStandardMaterial({ color: 0xb6c0c8, roughness: 0.35, metalness: 0.6 }),
      headlight: new T.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffe8a3, emissiveIntensity: 0.9 }),
      door: new T.MeshStandardMaterial({ color: 0xdbe3e8, roughness: 0.3, metalness: 0.2 }),
    },
  };
  return shared;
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

  const paxCount = 1 + (idx % 2);
  for (let p = 0; p < paxCount; p++) {
    const px = p === 0 ? -0.18 : 0.22;
    const pz = p === 0 ? 0.25 : 1.55;
    const coat = mat.coats[(idx + p * 2) % mat.coats.length];
    add(geo.legs, mat.pants, px, 0.48, pz);
    add(geo.torso, coat, px, 1.08, pz);
    add(geo.head, mat.skin, px, 1.56, pz);
  }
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
    busStopList.push({
      id: st.id,
      name: st.name,
      x: st.x,
      y: st.y,
      z: st.z,
      bayX: st.bayX,
      bayZ: st.bayZ,
      yaw: st.nativeYaw,
      lines: st.lines,
      lineIds: st.lineIds,
      group,
    });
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
  const { geo, mat } = getShared();
  const root = new T.Group();
  root.rotation.order = 'YXZ';
  const add = (g, m, x, y, z, ry = 0) => {
    const mesh = new T.Mesh(g, m);
    mesh.position.set(x, y, z);
    if (ry) mesh.rotation.y = ry;
    root.add(mesh);
    return mesh;
  };

  const stripeMat = new T.MeshStandardMaterial({ color: line.color, roughness: 0.35, metalness: 0.15 });
  const brakeMat = new T.MeshStandardMaterial({ color: 0xd92626, emissive: 0xff2222, emissiveIntensity: 0.45 });
  const doorGlowMat = new T.MeshStandardMaterial({ color: 0x295944, emissive: 0x3bf094, emissiveIntensity: 0.0 });
  const led = makeCanvasTex(256, 64, () => {});
  const ledMat = new T.MeshBasicMaterial({ map: led.tex });

  add(geo.busChassis, mat.chassis, 0, 0.56, 0);
  add(geo.busBody, mat.body, 0, 1.84, 0);
  add(new T.BoxGeometry(2.54, 0.52, 9.85), stripeMat, 0, 1.14, 0);
  add(new T.BoxGeometry(2.38, 0.24, 0.08), stripeMat, 0, 1.24, 5.15);
  add(geo.busWin, mat.win, 0, 2.22, 0.1);
  add(geo.busGlassF, mat.win, 0, 2.02, 5.15);
  add(geo.busGlassB, mat.win, 0, 2.22, -5.15);
  add(geo.busAc, mat.ac, 0, 3.12, -0.2);

  add(geo.busLight, mat.headlight, -0.82, 0.86, 5.16);
  add(geo.busLight, mat.headlight, 0.82, 0.86, 5.16);
  add(geo.busLight, brakeMat, -0.84, 0.96, -5.16);
  add(geo.busLight, brakeMat, 0.84, 0.96, -5.16);
  add(new T.BoxGeometry(1.1, 0.09, 0.06), brakeMat, 0, 2.84, -5.16);

  add(new T.PlaneGeometry(1.62, 0.36), ledMat, 0, 2.75, 5.17);
  add(new T.PlaneGeometry(1.36, 0.3), ledMat, -1.27, 2.66, 1.85, -Math.PI / 2);
  add(new T.BoxGeometry(0.06, 0.09, 3.8), doorGlowMat, -1.28, 2.68, 1.6);

  const doorF = add(geo.busDoor, mat.door, -1.26, 1.48, 3.65);
  const doorM = add(geo.busDoor, mat.door, -1.26, 1.48, -0.35);

  const wheels = [];
  for (const [wx, wz] of [[-1.16, 3.15], [1.16, 3.15], [-1.16, -3.15], [1.16, -3.15]]) {
    const wg = new T.Group();
    wg.position.set(wx, WHEEL_R, wz);
    wg.add(new T.Mesh(geo.wheel, mat.tire), new T.Mesh(geo.hub, mat.hub));
    root.add(wg);
    wheels.push(wg);
  }
  return { root, wheels, doorF, doorM, brakeMat, doorGlowMat, led };
}

export function initBusFleet() {
  const { lineRoutes } = ensureWorldData();
  if (fleetRoot) scene.remove(fleetRoot);
  fleetRoot = new T.Group();
  fleetRoot.name = 'BusFleet';
  fleet = [];

  lineRoutes.forEach((lr, idx) => {
    const visual = createBusMesh(lr.line);
    const legIndex = idx % lr.legs.length;
    const leg = lr.legs[legIndex];
    const s = Math.max(0, leg.stopS - 34);
    const pt = sampleTangent(leg.path, s);
    const bus = {
      line: lr.line,
      legs: lr.legs,
      legIndex,
      s,
      speed: 7.5,
      state: 'drive',
      dwellTimer: 0,
      doorOpen: 0,
      distToStop: Math.max(0, leg.stopS - s),
      x: pt.x,
      z: pt.z,
      fx: pt.fx,
      fz: pt.fz,
      nativeYaw: pt.yaw,
      meshYaw: pt.meshYaw,
      departX: pt.x,
      departZ: pt.z,
      mergeLen: 0,
      ...visual,
    };
    drawBusLed(bus.led, bus.line, `下站:${leg.toStop.name}`, false);
    bus.root.position.set(bus.x, groundY(bus.x, bus.z), bus.z);
    bus.root.rotation.y = bus.meshYaw;
    fleetRoot.add(bus.root);
    fleet.push(bus);
  });

  scene.add(fleetRoot);
  return fleet;
}

function detectRiding(player, drive) {
  const src = drive?.bus && (drive.bus.active || drive.bus.riding || drive.bus.on) ? drive.bus : drive;
  const riding = !!(
    src?.mode === 'bus' || src?.vehicle === 'bus' || src?.type === 'bus' || src?.kind === 'bus' ||
    src?.inBus || src?.onBus || src?.ridingBus || src?.transit ||
    player?.mode === 'bus' || player?.inBus || player?.onBus
  );
  const rawLine = src?.lineId || src?.busLineId || src?.busLine?.id || (typeof src?.busLine === 'string' ? src.busLine : null) ||
    src?.line?.id || (typeof src?.line === 'string' ? src.line : null) || player?.lineId || player?.busLineId || null;
  return { riding: riding || !!rawLine, lineId: rawLine };
}

export function busFleetFrame(dt, player, drive) {
  if (!fleet.length && !busStopList.length) return;
  const step = clamp(dt || 0, 0, 0.1);
  const pPos = getPos(player);
  const { riding, lineId: ridingLineId } = detectRiding(player, drive);
  const night = !!(sim && (sim.night || sim.isNight || (typeof sim.sun === 'number' && sim.sun < 0.25)));

  if (pPos) {
    for (const st of busStopList) {
      if (st.group) st.group.visible = Math.hypot(st.x - pPos.x, st.z - pPos.z) <= STOP_CULL_DIST;
    }
  }

  for (const bus of fleet) {
    let leg = bus.legs[bus.legIndex];
    if (bus.state === 'dwell') {
      bus.speed = 0;
      bus.distToStop = 0;
      bus.dwellTimer -= step;
      bus.doorOpen = Math.min(1, bus.doorOpen + step * 2.6);
      if (bus.dwellTimer <= 0) {
        bus.state = 'drive';
        bus.legIndex = (bus.legIndex + 1) % bus.legs.length;
        leg = bus.legs[bus.legIndex];
        bus.s = 0;
        bus.departX = bus.x;
        bus.departZ = bus.z;
        bus.mergeLen = 7;
        drawBusLed(bus.led, bus.line, `下站:${leg.toStop.name}`, false);
      }
    } else {
      bus.doorOpen = Math.max(0, bus.doorOpen - step * 3.0);
      const rem = Math.max(0, leg.stopS - bus.s);
      const targetV = rem <= DECEL_DIST ? Math.max(1.35, CRUISE_SPEED * Math.pow(rem / DECEL_DIST, 0.72)) : CRUISE_SPEED;
      const rate = targetV < bus.speed ? 5.2 : 3.4;
      bus.speed += clamp(targetV - bus.speed, -rate * step, rate * step);
      bus.s += bus.speed * step;

      const pt = sampleTangent(leg.path, Math.min(bus.s, leg.path.total));
      const newRem = Math.max(0, leg.stopS - bus.s);
      const pull = newRem < 20 ? smoothstep(1 - newRem / 20) : (bus.s < 8 ? 1 - smoothstep(bus.s / 8) : 0);
      let tx = pt.x - pt.fz * (pull * 0.85);
      let tz = pt.z + pt.fx * (pull * 0.85);
      if (bus.mergeLen > 0 && bus.s < bus.mergeLen) {
        const u = smoothstep(bus.s / bus.mergeLen);
        tx = bus.departX + (tx - bus.departX) * u;
        tz = bus.departZ + (tz - bus.departZ) * u;
      }
      bus.x = tx; bus.z = tz;
      bus.fx = pt.fx; bus.fz = pt.fz;
      bus.nativeYaw = pt.yaw;
      bus.meshYaw = pt.meshYaw;
      bus.distToStop = newRem;

      if (bus.s >= leg.stopS - 0.15) {
        bus.state = 'dwell';
        bus.dwellTimer = DWELL_TIME;
        bus.speed = 0;
        bus.distToStop = 0;
        drawBusLed(bus.led, bus.line, `停靠:${leg.toStop.name}`, true);
      }
    }

    const dPlayer = pPos ? Math.hypot(bus.x - pPos.x, bus.z - pPos.z) : 0;
    const hideSelf = riding && (ridingLineId ? ridingLineId === bus.line.id : dPlayer < 20);
    const visible = !hideSelf && (!pPos || dPlayer <= BUS_CULL_DIST);
    bus.root.visible = visible;
    if (!visible) continue;

    bus.root.position.set(bus.x, groundY(bus.x, bus.z), bus.z);
    bus.root.rotation.y = bus.meshYaw;
    orientToGrade(bus.root, bus.x, bus.z, bus.nativeYaw, bus.fx, bus.fz);

    const spin = (bus.speed * step) / WHEEL_R;
    for (const w of bus.wheels) w.rotation.x += spin;

    bus.doorF.position.set(-1.26 - bus.doorOpen * 0.06, 1.48, 3.65 + bus.doorOpen * 0.44);
    bus.doorM.position.set(-1.26 - bus.doorOpen * 0.06, 1.48, -0.35 - bus.doorOpen * 0.44);
    bus.doorGlowMat.emissiveIntensity = bus.doorOpen > 0.15 ? 1.25 : 0;
    const braking = bus.state === 'dwell' || (bus.distToStop <= DECEL_DIST && bus.speed > 0.4);
    bus.brakeMat.emissiveIntensity = braking ? 1.55 : (night ? 0.7 : 0.35);
  }
}

export function nearestBusStopStatus(player) {
  const p = getPos(player);
  if (!p || !busStopList.length) return null;
  let bestStop = null, bestDist = 18;
  for (const st of busStopList) {
    const d = Math.min(Math.hypot(st.x - p.x, st.z - p.z), Math.hypot(st.bayX - p.x, st.bayZ - p.z));
    if (d < bestDist) { bestDist = d; bestStop = st; }
  }
  if (!bestStop) return null;

  let bestBus = null, bestScore = Infinity, bestBusDist = Infinity, bestDwelling = false, bestArriving = false;
  for (const bus of fleet) {
    if (!bestStop.lineIds.includes(bus.line.id)) continue;
    const leg = bus.legs[bus.legIndex];
    const d = Math.hypot(bus.x - bestStop.bayX, bus.z - bestStop.bayZ);
    const dwelling = bus.state === 'dwell' && (leg.toStop.id === bestStop.id || d < 16);
    const arriving = dwelling || (leg.toStop.id === bestStop.id && bus.distToStop <= 65);
    const score = d - (dwelling ? 500 : arriving ? 200 : 0);
    if (score < bestScore) {
      bestScore = score; bestBus = bus; bestBusDist = d;
      bestDwelling = dwelling; bestArriving = arriving;
    }
  }

  return {
    stopId: bestStop.id,
    stopName: bestStop.name,
    distance: +bestDist.toFixed(1),
    lines: bestStop.lines,
    lineNames: bestStop.lines.map((l) => l.short),
    busDistance: bestBus ? +bestBusDist.toFixed(1) : Infinity,
    busArriving: bestArriving,
    busDwelling: bestDwelling,
    busLineId: bestBus ? bestBus.line.id : null,
    busLineShort: bestBus ? bestBus.line.short : '',
    dwellLeft: bestDwelling && bestBus ? +bestBus.dwellTimer.toFixed(1) : 0,
    nearestBus: bestBus ? {
      lineId: bestBus.line.id,
      lineShort: bestBus.line.short,
      lineName: bestBus.line.name,
      lineColor: bestBus.line.color,
      distance: +bestBusDist.toFixed(1),
      state: bestBus.state,
      arriving: bestArriving,
      dwelling: bestDwelling,
      dwellLeft: bestDwelling ? +bestBus.dwellTimer.toFixed(1) : 0,
    } : null,
  };
}

export function boardNearbyBus(player) {
  const p = getPos(player);
  if (!p || !fleet.length) return null;
  let picked = null, bestD = 7.5;
  for (const bus of fleet) {
    const d = Math.hypot(bus.x - p.x, bus.z - p.z);
    if (d >= bestD) continue;
    const boardable = bus.state === 'dwell' || (bus.speed <= 5.0 && bus.distToStop <= 32) || bus.speed <= 3.5;
    if (boardable) { bestD = d; picked = bus; }
  }
  if (!picked) return null;
  const leg = picked.legs[picked.legIndex];
  const stopIndex = (picked.state === 'dwell' || picked.distToStop <= 32) ? leg.toIndex : leg.fromIndex;
  return { lineId: picked.line.id, stopIndex, x: picked.x, z: picked.z, yaw: picked.nativeYaw };
}



