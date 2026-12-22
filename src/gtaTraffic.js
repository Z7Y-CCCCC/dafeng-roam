// Wild Multi-State GTA NPC AI Reactions, Road-Block Speech Bubbles,
// Playful Dafeng Street Heat System & Police Patrol Siren Audio.
// Strictly adheres to Apple Light Glass UI (frosted white, #1d1d1f ink, #0066cc accent, zero emojis).

import {T, scene as defaultScene, cam as defaultCam, sim as defaultSim} from './gfx.js';
import {PI, TAU, clamp} from './layout.js';
import {terrainY as defaultTerrainY} from './terrain.js';
import {bridgeLift as defaultBridgeLift} from './defengGrade.js';
import {person} from './peopleRig.js';
import {soundEnabled} from './audio.js';

const MAX_ACTIVE_NPCS = 5;
const HEAT_COOLDOWN_SEC = 35;

const DRIVER_OUTFITS = [
  ['#2b5d7a', '#2c3849'],
  ['#a84b3c', '#313a47'],
  ['#3c7662', '#3a4654'],
  ['#68548c', '#2e3645'],
  ['#b8823c', '#3c434d'],
  ['#4e6d88', '#26303d'],
  ['#7e4d5a', '#353e4a'],
  ['#3a6f75', '#2f3c48'],
];

const BLOCKED_LINES = [
  '喂！怎么站马路正中间？！',
  '看路啊朋友，急着去上班呢！',
  '滴滴滴！让一让呀！',
  '前面那位朋友，这儿是行车道啊！',
  '急着去接娃呢，借过一下好不好！',
  '大丰的马路这么宽，怎么偏站车头前？',
];

const CHASER_LINES = (label) => [
  `喂！我的${label}！给我停下！`,
  '大白天的借车不打招呼啊？！',
  '跑这么快，我记住你了！',
  '大哥，车钥匙还在里头呢，慢点开！',
];

const FLEE_LINES = [
  '妈呀！车给你了别撞我！',
  '救命啊，有人大马路抢车啦！',
  '别追我！车归你了，我走人！',
  '今天出门没看黄历啊！',
];

const FILMER_LINES = [
  '好家伙，大丰真人版GTA！发小红书必火！',
  '别跑，我拍下来发抖音了！',
  '兄弟稳住，给大丰车神一个特写！',
  '这波操作太秀了，大丰街头名场面！',
];

const BYSTANDER_HEAT_LINES = [
  '快看快看，那边有人街头飙车！',
  '大丰今天也太热闹了吧！',
  '这车技不去拍电影可惜了！',
];

const deps = {
  scene: defaultScene,
  cam: defaultCam,
  toast: null,
  collides: null,
  terrainY: defaultTerrainY,
  bridgeLift: defaultBridgeLift,
};

let initialized = false;
let uiStyleEl = null;
let bubbleLayerEl = null;
let heatPillEl = null;
let lastHeatKey = '';
let nextNpcId = 1;
let nextBubbleId = 1;
let lastSimTimeSeen = -1;
let lastWallMs = 0;

// Active displaced driver NPCs
const activeNpcs = [];
// Active floating speech bubbles (for both blocked cars & displaced NPCs)
const activeBubbles = [];
// Playful heat state ("大丰街头关注度", 0..3 stars, cools cleanly after 35s)
const heat = {
  level: 0,
  cooldown: 0,
  totalHijacks: 0,
  sirenOn: false,
  lastCalmCheck: 0,
};

// Shared projection vector
const projVec = new T.Vector3();
// Shared phone mesh geometry/materials for 'filmer' NPCs
let phoneGeo = null;
let phoneBodyMat = null;
let phoneScreenMat = null;

// Web Audio police patrol siren state (clean, self-contained, polite volume)
let sirenCtx = null;
let sirenOsc1 = null;
let sirenOsc2 = null;
let sirenGain = null;
let sirenPhase = 0;
let sirenActive = false;

function ensurePhonePropAssets() {
  if (phoneGeo) return;
  phoneGeo = new T.BoxGeometry(0.072, 0.142, 0.011);
  phoneBodyMat = new T.MeshStandardMaterial({
    color: 0x22262c,
    roughness: 0.25,
    metalness: 0.65,
  });
  phoneScreenMat = new T.MeshStandardMaterial({
    color: 0x0a1826,
    emissive: 0x4da6ff,
    emissiveIntensity: 1.35,
    roughness: 0.12,
  });
}

function createPhoneMesh() {
  ensurePhonePropAssets();
  const group = new T.Group();
  group.name = 'gta npc smartphone';
  const body = new T.Mesh(phoneGeo, phoneBodyMat);
  const screen = new T.Mesh(new T.PlaneGeometry(0.062, 0.126), phoneScreenMat);
  screen.position.z = 0.0062;
  group.add(body, screen);
  return group;
}

function ensureGtaUi() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('gta-traffic-apple-styles')) {
    uiStyleEl = document.createElement('style');
    uiStyleEl.id = 'gta-traffic-apple-styles';
    uiStyleEl.textContent = `
      #gtaBubbleLayer{
        position:fixed;inset:0;pointer-events:none;z-index:11;overflow:hidden;
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
      }
      #hud.photoHidden ~ #gtaBubbleLayer,
      body.photoMode #gtaBubbleLayer{display:none!important}
      .gta-speech-bubble{
        position:absolute;left:0;top:0;
        transform:translate(-50%,-100%);
        max-width:260px;padding:7px 12px 8px;
        background:rgba(255,255,255,0.90);
        color:#1d1d1f;
        border:1px solid rgba(0,0,0,0.08);
        border-radius:14px;
        box-shadow:0 8px 26px rgba(0,0,0,0.11);
        backdrop-filter:saturate(180%) blur(20px);
        -webkit-backdrop-filter:saturate(180%) blur(20px);
        font-size:12.5px;line-height:1.38;font-weight:600;letter-spacing:-0.01em;
        white-space:nowrap;
        transition:opacity .22s ease;
        will-change:transform,opacity;
      }
      .gta-speech-bubble::after{
        content:"";position:absolute;left:50%;bottom:-6px;
        width:10px;height:10px;
        background:rgba(255,255,255,0.90);
        border-right:1px solid rgba(0,0,0,0.08);
        border-bottom:1px solid rgba(0,0,0,0.08);
        transform:translateX(-50%) rotate(45deg);
      }
      .gta-bubble-tag{
        display:inline-block;margin-right:6px;padding:1px 6px;border-radius:999px;
        background:rgba(0,102,204,0.10);color:#0066cc;
        font-size:10.5px;font-weight:700;vertical-align:1px;
      }
      .gta-speech-bubble[data-kind="chaser"] .gta-bubble-tag{
        background:rgba(0,102,204,0.13);color:#0066cc;
      }
      .gta-speech-bubble[data-kind="car"] .gta-bubble-tag{
        background:rgba(0,0,0,0.06);color:#6e6e73;
      }

      #gtaHeatPill{
        position:fixed;top:68px;right:18px;z-index:12;pointer-events:none;
        user-select:none;-webkit-user-select:none;
        display:flex;flex-direction:column;gap:4px;min-width:154px;
        padding:8px 13px 9px;
        background:rgba(255,255,255,0.88);
        color:#1d1d1f;
        border:1px solid rgba(0,0,0,0.08);
        border-radius:16px;
        box-shadow:0 8px 28px rgba(0,0,0,0.10);
        backdrop-filter:saturate(180%) blur(20px);
        -webkit-backdrop-filter:saturate(180%) blur(20px);
        font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif;
      }
      #gtaHeatPill[hidden]{display:none!important}
      .gta-heat-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
      .gta-heat-label{font-size:11.5px;font-weight:600;color:#6e6e73;letter-spacing:0.01em}
      .gta-heat-stars{display:inline-flex;align-items:center;gap:2px;font-size:14px;line-height:1;letter-spacing:1px}
      .gta-star-on{color:#0066cc}
      .gta-star-off{color:rgba(0,0,0,0.16)}
      .gta-heat-sub{
        display:flex;align-items:center;justify-content:space-between;gap:8px;
        font-size:11px;font-weight:500;color:#1d1d1f;font-variant-numeric:tabular-nums;
      }
      .gta-heat-sub span[data-role="cd"]{color:#6e6e73;font-size:10.5px}
      .gta-heat-bar{height:3px;width:100%;border-radius:999px;background:rgba(0,0,0,0.07);overflow:hidden}
      .gta-heat-fill{height:100%;width:100%;background:#0066cc;border-radius:999px;transition:width .25s linear}
      @media(max-width:720px){
        #gtaHeatPill{top:58px;right:12px;min-width:136px;padding:7px 11px}
        .gta-speech-bubble{max-width:210px;font-size:11.5px;padding:6px 10px}
      }
    `;
    document.head.appendChild(uiStyleEl);
  }
  if (!document.getElementById('gtaBubbleLayer')) {
    bubbleLayerEl = document.createElement('div');
    bubbleLayerEl.id = 'gtaBubbleLayer';
    document.body.appendChild(bubbleLayerEl);
  } else {
    bubbleLayerEl = document.getElementById('gtaBubbleLayer');
  }
  if (!document.getElementById('gtaHeatPill')) {
    heatPillEl = document.createElement('div');
    heatPillEl.id = 'gtaHeatPill';
    heatPillEl.hidden = true;
    heatPillEl.setAttribute('aria-label', '大丰街头关注度');
    heatPillEl.innerHTML = `
      <div class="gta-heat-top">
        <span class="gta-heat-label">街头关注</span>
        <span class="gta-heat-stars" data-role="stars"></span>
      </div>
      <div class="gta-heat-sub">
        <span data-role="status">路人围观中</span>
        <span data-role="cd">35s</span>
      </div>
      <div class="gta-heat-bar"><div class="gta-heat-fill" data-role="fill"></div></div>
    `;
    document.body.appendChild(heatPillEl);
  } else {
    heatPillEl = document.getElementById('gtaHeatPill');
  }
}

function groundY(x, z) {
  const ty = typeof deps.terrainY === 'function' ? Number(deps.terrainY(x, z)) || 0 : 0;
  const bl = typeof deps.bridgeLift === 'function' ? Number(deps.bridgeLift(x, z)) || 0 : 0;
  return ty + bl;
}

function createBubble({key, tag, text, kind, x, y, z, duration = 3.2, npcRef = null, carRef = null}) {
  ensureGtaUi();
  if (!bubbleLayerEl) return null;
  // Refresh existing bubble with the same key instead of stacking duplicates
  const existing = activeBubbles.find(b => b.key === key);
  if (existing) {
    existing.text = text;
    existing.tag = tag;
    existing.kind = kind;
    existing.x = x;
    existing.y = y;
    existing.z = z;
    existing.ttl = duration;
    existing.maxTtl = duration;
    existing.npcRef = npcRef;
    existing.carRef = carRef;
    existing.el.dataset.kind = kind;
    existing.el.innerHTML = (tag ? `<span class="gta-bubble-tag">${tag}</span>` : '') + escapeHtml(text);
    existing.el.style.opacity = '1';
    return existing;
  }
  // Keep screen clean: cap simultaneous bubbles at 6
  if (activeBubbles.length >= 6) {
    const oldest = activeBubbles.shift();
    oldest?.el?.remove();
  }
  const el = document.createElement('div');
  el.className = 'gta-speech-bubble';
  el.dataset.kind = kind || 'npc';
  el.innerHTML = (tag ? `<span class="gta-bubble-tag">${tag}</span>` : '') + escapeHtml(text);
  el.style.opacity = '0';
  bubbleLayerEl.appendChild(el);
  const entry = {
    id: nextBubbleId++,
    key,
    tag,
    text,
    kind,
    x,
    y,
    z,
    ttl: duration,
    maxTtl: duration,
    npcRef,
    carRef,
    el,
  };
  activeBubbles.push(entry);
  return entry;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function updateHeatUi(hidden) {
  if (!heatPillEl) return;
  const show = !hidden && heat.level > 0;
  if (heatPillEl.hidden === show) heatPillEl.hidden = !show;
  if (!show) {
    lastHeatKey = '';
    return;
  }
  const cdSec = Math.max(0, Math.ceil(heat.cooldown));
  const pct = Math.round(clamp(heat.cooldown / HEAT_COOLDOWN_SEC, 0, 1) * 100);
  const statusList = ['', '路人围观中', '街头热议升级', '大丰全城焦点'];
  const status = heat.sirenOn ? '警灯巡街 · 周边避让' : (statusList[heat.level] || '街头关注中');
  const key = `${heat.level}|${cdSec}|${status}|${Math.round(pct / 2)}`;
  if (key === lastHeatKey) return;
  lastHeatKey = key;

  let starsHtml = '';
  for (let i = 1; i <= 3; i++) {
    starsHtml += i <= heat.level
      ? '<span class="gta-star-on">★</span>'
      : '<span class="gta-star-off">☆</span>';
  }
  const starsEl = heatPillEl.querySelector('[data-role="stars"]');
  const statusEl = heatPillEl.querySelector('[data-role="status"]');
  const cdEl = heatPillEl.querySelector('[data-role="cd"]');
  const fillEl = heatPillEl.querySelector('[data-role="fill"]');
  if (starsEl) starsEl.innerHTML = starsHtml;
  if (statusEl) statusEl.textContent = status;
  if (cdEl) cdEl.textContent = cdSec + 's 冷却';
  if (fillEl) fillEl.style.width = pct + '%';
}

function removeNpc(index) {
  const npc = activeNpcs[index];
  if (!npc) return;
  if (npc.rig?.mesh) npc.rig.mesh.removeFromParent();
  if (npc.phone) npc.phone.removeFromParent();
  activeNpcs.splice(index, 1);
}

function pickPersonality() {
  const r = Math.random();
  if (r < 0.45) return 'chaser';
  if (r < 0.80) return 'flee';
  return 'filmer';
}

export function initGtaTraffic(customDeps = {}) {
  if (customDeps && typeof customDeps === 'object') {
    if (customDeps.scene) deps.scene = customDeps.scene;
    if (customDeps.cam) deps.cam = customDeps.cam;
    if (customDeps.toast) deps.toast = customDeps.toast;
    if (customDeps.collides) deps.collides = customDeps.collides;
    if (customDeps.terrainY) deps.terrainY = customDeps.terrainY;
    if (customDeps.bridgeLift) deps.bridgeLift = customDeps.bridgeLift;
  }
  ensureGtaUi();
  initialized = true;
}

export function notifyBlockedCar(car, camArg) {
  if (!car) return;
  if (!initialized) initGtaTraffic();
  const line = BLOCKED_LINES[Math.floor(Math.random() * BLOCKED_LINES.length)];
  const carY = Number.isFinite(car.y) ? car.y : groundY(car.x, car.z);
  createBubble({
    key: 'car:' + car.id,
    tag: car.label || '车主',
    text: line,
    kind: 'car',
    x: car.x,
    y: carY + 2.05,
    z: car.z,
    duration: 2.9,
    carRef: car,
  });
}

export function onCarHijacked(car, p, toastFn) {
  if (!initialized) initGtaTraffic();
  const notify = typeof toastFn === 'function' ? toastFn : deps.toast;
  if (!car) return null;

  // Increment playful Dafeng Street Heat (1..3 stars, cools down after 35s)
  heat.totalHijacks += 1;
  heat.level = Math.min(3, heat.level + 1);
  heat.cooldown = HEAT_COOLDOWN_SEC;

  // Compute driver-door street spawn point (left side of car)
  const yaw = Number.isFinite(car.yaw) ? car.yaw : (p?.yaw || 0);
  const leftX = -Math.cos(yaw);
  const leftZ = -Math.sin(yaw);
  const backX = -Math.sin(yaw);
  const backZ = Math.cos(yaw);

  let sx = (car.x ?? p.x) + leftX * 1.65 + backX * 0.25;
  let sz = (car.z ?? p.z) + leftZ * 1.65 + backZ * 0.25;
  // If driver side is blocked by a curb wall, try right side or behind bumper
  if (typeof deps.collides === 'function' && deps.collides(sx, sz, 0, 0.35)) {
    const rx = (car.x ?? p.x) - leftX * 1.65;
    const rz = (car.z ?? p.z) - leftZ * 1.65;
    if (!deps.collides(rx, rz, 0, 0.35)) {
      sx = rx;
      sz = rz;
    } else {
      sx = (car.x ?? p.x) + backX * 2.8;
      sz = (car.z ?? p.z) + backZ * 2.8;
    }
  }
  const sy = groundY(sx, sz);

  // Enforce NPC pool cap cleanly
  while (activeNpcs.length >= MAX_ACTIVE_NPCS) {
    removeNpc(0);
  }

  const female = Math.random() < 0.42;
  const outfitIdx = Math.floor(Math.random() * DRIVER_OUTFITS.length);
  const palette = DRIVER_OUTFITS[outfitIdx];
  const rig = person(female, false, palette);
  rig.dress(palette, outfitIdx);
  const mesh = rig.mesh;
  mesh.name = 'gta displaced driver ' + nextNpcId;
  mesh.position.set(sx, sy, sz);
  mesh.visible = true;
  (deps.scene || defaultScene).add(mesh);

  const personality = pickPersonality();
  const label = car.label || '汽车';
  const lines = personality === 'chaser'
    ? CHASER_LINES(label)
    : personality === 'flee'
      ? FLEE_LINES
      : FILMER_LINES;

  const fleeDirYaw = yaw + (Math.random() < 0.5 ? PI * 0.58 : -PI * 0.58) + (Math.random() - 0.5) * 0.4;
  let phone = null;
  if (personality === 'filmer') {
    phone = createPhoneMesh();
    const rightHand = mesh.skeleton?.bones?.[23];
    if (rightHand) {
      phone.position.set(0.02, -0.05, 0.045);
      phone.rotation.set(0.2, 0.35, -0.15);
      rightHand.add(phone);
    } else {
      mesh.add(phone);
      phone.position.set(-0.22, 1.48, 0.35);
    }
  }

  const npc = {
    id: nextNpcId++,
    rig,
    mesh,
    phone,
    personality,
    carLabel: label,
    x: sx,
    y: sy,
    z: sz,
    yaw: Math.atan2((p?.x ?? car.x) - sx, -((p?.z ?? car.z) - sz)),
    age: 0,
    maxAge: personality === 'chaser' ? 25 : personality === 'flee' ? 18 : 22,
    walkPhase: Math.random() * TAU,
    fleeYaw: fleeDirYaw,
    lineIndex: 0,
    lines,
    nextShoutAt: 2.6,
    panted: false,
    tag: personality === 'chaser' ? '愤怒车主' : personality === 'flee' ? '惊慌车主' : '吃瓜路人',
  };
  activeNpcs.push(npc);

  // Immediately pop opening speech bubble above the displaced driver
  createBubble({
    key: 'npc:' + npc.id,
    tag: npc.tag,
    text: lines[0],
    kind: personality,
    x: sx,
    y: sy + 1.98,
    z: sz,
    duration: 3.4,
    npcRef: npc,
  });

  // Occasional bystander exclamation when heat rises to 2-3 stars
  if (heat.level >= 2 && p) {
    const sideAngle = yaw + (Math.random() < 0.5 ? PI * 0.5 : -PI * 0.5);
    const bx = p.x + Math.sin(sideAngle) * 5.4;
    const bz = p.z - Math.cos(sideAngle) * 5.4;
    createBubble({
      key: 'bystander:' + (nextBubbleId + 1),
      tag: '路人围观',
      text: BYSTANDER_HEAT_LINES[heat.totalHijacks % BYSTANDER_HEAT_LINES.length],
      kind: 'filmer',
      x: bx,
      y: groundY(bx, bz) + 2.0,
      z: bz,
      duration: 2.8,
    });
  }

  if (notify) {
    const reactHint = personality === 'chaser'
      ? '原车主正挥拳狂追！'
      : personality === 'flee'
        ? '原车主吓得拔腿狂奔！'
        : '原车主举起手机拍起视频！';
    const extraHint = car.hasSiren ? ' · 按 E 开启警灯警笛' : '';
    notify(`已借开「${label}」 · ${reactHint}${extraHint}`, 2700);
  }
  return npc;
}

function stepDisplacedNpc(npc, dt, p, simTime) {
  npc.age += dt;
  const dxP = (p?.x ?? npc.x) - npc.x;
  const dzP = (p?.z ?? npc.z) - npc.z;
  const distToPlayer = Math.hypot(dxP, dzP);
  const yawToPlayer = Math.atan2(dxP, -dzP);

  if (npc.personality === 'chaser') {
    if (npc.age < 12.0) {
      // Sprint directly toward the player's car while shaking fist!
      const stopDist = 3.2;
      npc.yaw = yawToPlayer;
      if (distToPlayer > stopDist) {
        const speed = distToPlayer > 14 ? 5.6 : 4.8;
        const step = Math.min(speed * dt, distToPlayer - stopDist + 0.2);
        const nx = npc.x + Math.sin(npc.yaw) * step;
        const nz = npc.z - Math.cos(npc.yaw) * step;
        if (!deps.collides || !deps.collides(nx, nz, 0, 0.32)) {
          npc.x = nx;
          npc.z = nz;
        }
        npc.walkPhase += step * 2.55;
        npc.rig.walk(npc.walkPhase, 1, 1, simTime);
        // Fist-shake overlay while chasing
        const bones = npc.mesh.skeleton?.bones;
        if (bones?.[21] && bones?.[22]) {
          bones[21].rotation.x -= 1.05 + Math.sin(simTime * 15) * 0.35;
          bones[22].rotation.x -= 0.75 + Math.cos(simTime * 15) * 0.25;
        }
      } else {
        // Right beside the car: furious fist-shaking wave!
        npc.rig.studioPose('wave', simTime * 2.2, 0, 0);
      }
      if (npc.age >= npc.nextShoutAt && npc.age < 11.4) {
        npc.lineIndex = (npc.lineIndex + 1) % npc.lines.length;
        npc.nextShoutAt = npc.age + 3.4;
        createBubble({
          key: 'npc:' + npc.id,
          tag: npc.tag,
          text: npc.lines[npc.lineIndex],
          kind: 'chaser',
          x: npc.x,
          y: npc.y + 1.98,
          z: npc.z,
          duration: 3.1,
          npcRef: npc,
        });
      }
    } else if (npc.age < 18.5) {
      // Exhausted! Bend over panting after 12s sprint
      npc.yaw = yawToPlayer;
      npc.rig.walk(npc.walkPhase, 0, 0, simTime);
      const bones = npc.mesh.skeleton?.bones;
      const heave = Math.sin(simTime * 5.8) * 0.06;
      if (bones?.[9]) bones[9].rotation.x += 0.32 + heave;
      if (bones?.[10]) bones[10].rotation.x += 0.24 + heave;
      if (bones?.[16]) bones[16].rotation.x -= 0.22;
      if (!npc.panted) {
        npc.panted = true;
        createBubble({
          key: 'npc:' + npc.id,
          tag: '气喘吁吁',
          text: '呼……跑不动了，算你厉害……',
          kind: 'chaser',
          x: npc.x,
          y: npc.y + 1.85,
          z: npc.z,
          duration: 3.4,
          npcRef: npc,
        });
      }
    } else {
      // Slowly stroll back toward curb before despawning
      const step = 1.45 * dt;
      npc.x += Math.sin(npc.fleeYaw) * step;
      npc.z -= Math.cos(npc.fleeYaw) * step;
      npc.yaw = npc.fleeYaw;
      npc.walkPhase += step * 3.4;
      npc.rig.walk(npc.walkPhase, 0.85, 0, simTime);
    }
  } else if (npc.personality === 'flee') {
    if (npc.age < 1.15) {
      // Initial shock: throw both arms up!
      npc.yaw = yawToPlayer;
      npc.rig.studioPose('cheer', simTime * 2.6, 0, 0);
    } else {
      // Bolt down sidewalk away from player!
      const awayYaw = Math.atan2(-dxP, dzP);
      // Blend flee direction away from player with sidewalk angle
      const delta = Math.atan2(Math.sin(awayYaw - npc.fleeYaw), Math.cos(awayYaw - npc.fleeYaw));
      npc.fleeYaw += clamp(delta, -1.6 * dt, 1.6 * dt);
      npc.yaw = npc.fleeYaw;
      const speed = 5.5;
      const step = speed * dt;
      const nx = npc.x + Math.sin(npc.yaw) * step;
      const nz = npc.z - Math.cos(npc.yaw) * step;
      if (!deps.collides || !deps.collides(nx, nz, 0, 0.34)) {
        npc.x = nx;
        npc.z = nz;
      } else {
        npc.fleeYaw += 0.9;
      }
      npc.walkPhase += step * 2.6;
      npc.rig.walk(npc.walkPhase, 1, 1, simTime);
      // Keep arms slightly panicked/flailing while sprinting away
      const bones = npc.mesh.skeleton?.bones;
      if (bones?.[13] && bones?.[21]) {
        const flail = Math.sin(simTime * 14) * 0.22;
        bones[13].rotation.x -= 0.82 + flail;
        bones[21].rotation.x -= 0.82 - flail;
      }
      if (npc.age >= npc.nextShoutAt && npc.age < 12) {
        npc.lineIndex = (npc.lineIndex + 1) % npc.lines.length;
        npc.nextShoutAt = npc.age + 3.6;
        createBubble({
          key: 'npc:' + npc.id,
          tag: npc.tag,
          text: npc.lines[npc.lineIndex],
          kind: 'flee',
          x: npc.x,
          y: npc.y + 1.98,
          z: npc.z,
          duration: 2.9,
          npcRef: npc,
        });
      }
    }
  } else {
    // 'filmer': step 2m aside, raise phone and continuously track player's car!
    if (npc.age < 1.3) {
      const step = 1.9 * dt;
      const nx = npc.x + Math.sin(npc.fleeYaw) * step;
      const nz = npc.z - Math.cos(npc.fleeYaw) * step;
      if (!deps.collides || !deps.collides(nx, nz, 0, 0.34)) {
        npc.x = nx;
        npc.z = nz;
      }
      npc.yaw = npc.fleeYaw;
      npc.walkPhase += step * 3.2;
      npc.rig.walk(npc.walkPhase, 0.9, 0, simTime);
    } else if (npc.age < 16.5) {
      npc.yaw = yawToPlayer;
      npc.rig.studioPose('peace', simTime, 0, 0.08);
      if (npc.age >= npc.nextShoutAt && npc.age < 15.0) {
        npc.lineIndex = (npc.lineIndex + 1) % npc.lines.length;
        npc.nextShoutAt = npc.age + 4.0;
        createBubble({
          key: 'npc:' + npc.id,
          tag: npc.tag,
          text: npc.lines[npc.lineIndex],
          kind: 'filmer',
          x: npc.x,
          y: npc.y + 1.98,
          z: npc.z,
          duration: 3.3,
          npcRef: npc,
        });
      }
    } else {
      const step = 1.4 * dt;
      npc.x += Math.sin(npc.fleeYaw) * step;
      npc.z -= Math.cos(npc.fleeYaw) * step;
      npc.yaw = npc.fleeYaw;
      npc.walkPhase += step * 3.2;
      npc.rig.walk(npc.walkPhase, 0.8, 0, simTime);
    }
  }

  npc.y = groundY(npc.x, npc.z);
  npc.mesh.position.set(npc.x, npc.y, npc.z);
  npc.mesh.rotation.y = PI - npc.yaw;

  return npc.age < npc.maxAge && distToPlayer < 105;
}

function updateBubbles(dt, camArg, hidden) {
  const camera = camArg || deps.cam || defaultCam;
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const h = typeof window !== 'undefined' ? window.innerHeight : 720;

  for (let i = activeBubbles.length - 1; i >= 0; i--) {
    const b = activeBubbles[i];
    b.ttl -= dt;
    if (b.ttl <= 0) {
      b.el.remove();
      activeBubbles.splice(i, 1);
      continue;
    }
    if (hidden || !camera) {
      b.el.style.display = 'none';
      continue;
    }
    // Follow attached NPC or live AI car smoothly
    if (b.npcRef) {
      b.x = b.npcRef.x;
      b.y = b.npcRef.y + (b.npcRef.panted ? 1.78 : 1.98);
      b.z = b.npcRef.z;
    } else if (b.carRef && !b.carRef.hijacked) {
      b.x = b.carRef.x;
      b.y = (Number.isFinite(b.carRef.y) ? b.carRef.y : groundY(b.carRef.x, b.carRef.z)) + 2.08;
      b.z = b.carRef.z;
    }

    projVec.set(b.x, b.y, b.z);
    const camDist = camera.position.distanceTo(projVec);
    projVec.project(camera);

    // Hide if behind camera or too far
    if (projVec.z > 1 || projVec.z < -1 || camDist > 48) {
      b.el.style.display = 'none';
      continue;
    }
    const sx = (projVec.x * 0.5 + 0.5) * w;
    const sy = (-projVec.y * 0.5 + 0.5) * h;
    if (sx < -120 || sx > w + 120 || sy < -60 || sy > h + 60) {
      b.el.style.display = 'none';
      continue;
    }
    const clampedX = clamp(sx, 110, Math.max(110, w - 110));
    const clampedY = clamp(sy, 56, Math.max(56, h - 84));
    const fadeIn = clamp((b.maxTtl - b.ttl) / 0.18, 0, 1);
    const fadeOut = clamp(b.ttl / 0.35, 0, 1);
    const alpha = Math.min(fadeIn, fadeOut);
    b.el.style.display = 'block';
    b.el.style.opacity = alpha.toFixed(3);
    b.el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
  }
}

export function updatePoliceSirenAudio(active, dt = 0.016) {
  const shouldPlay = Boolean(active && soundEnabled() && (typeof document === 'undefined' || !document.hidden));
  heat.sirenOn = Boolean(active);

  if (!shouldPlay) {
    if (sirenActive && sirenGain && sirenCtx) {
      try {
        sirenGain.gain.setTargetAtTime(0.0001, sirenCtx.currentTime, 0.05);
      } catch {}
    }
    sirenActive = false;
    return;
  }

  try {
    if (!sirenCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      sirenCtx = new AC();
      sirenOsc1 = sirenCtx.createOscillator();
      sirenOsc2 = sirenCtx.createOscillator();
      const filter = sirenCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1120;
      filter.Q.value = 1.6;
      sirenGain = sirenCtx.createGain();
      sirenGain.gain.value = 0.0001;
      sirenOsc1.type = 'sawtooth';
      sirenOsc2.type = 'triangle';
      sirenOsc1.frequency.value = 720;
      sirenOsc2.frequency.value = 724;
      sirenOsc1.connect(filter);
      sirenOsc2.connect(filter);
      filter.connect(sirenGain);
      sirenGain.connect(sirenCtx.destination);
      sirenOsc1.start();
      sirenOsc2.start();
    }
    if (sirenCtx.state === 'suspended') {
      sirenCtx.resume().catch(() => {});
    }
    sirenPhase = (sirenPhase + Math.max(0.001, Math.min(0.1, dt)) * 1.45) % 1;
    // Smooth Chinese/international patrol wail-yelp sweep (680Hz <-> 1220Hz)
    const sweep = 0.5 - 0.5 * Math.cos(sirenPhase * TAU);
    const freq = 680 + sweep * 540;
    const now = sirenCtx.currentTime;
    sirenOsc1.frequency.setTargetAtTime(freq, now, 0.03);
    sirenOsc2.frequency.setTargetAtTime(freq * 1.005, now, 0.03);
    if (!sirenActive) {
      sirenGain.gain.setTargetAtTime(0.055, now, 0.06);
      sirenActive = true;
    }
  } catch {
    sirenActive = false;
  }
}

export function gtaTrafficFrame(dt, p, camArg, drive, simArg, hidden = false) {
  if (!initialized) initGtaTraffic({cam: camArg});
  const simObj = simArg || defaultSim;
  const simTime = Number.isFinite(simObj?.time) ? simObj.time : performance.now() * 0.001;

  // Deduplicate if both main.js and transit.js invoke gtaTrafficFrame in the same simulation tick
  const nowMs = performance.now();
  if (simTime === lastSimTimeSeen && nowMs - lastWallMs < 6) {
    return;
  }
  lastSimTimeSeen = simTime;
  lastWallMs = nowMs;

  const stepDt = clamp(Number.isFinite(dt) && dt > 0 ? dt : 0.016, 0.001, 0.1);

  // Update police siren audio when player drives police car
  const policeSirenLive = Boolean(drive?.mode === 2 && drive?.carStyle === 'police' && drive?.sirenOn);
  updatePoliceSirenAudio(policeSirenLive, stepDt);

  // Update playful heat cooldown (cools down smoothly after 35s of calm driving or parking)
  if (heat.level > 0) {
    const speedKmh = Math.abs(drive?.speed || 0) * 3.6;
    const calmRate = drive?.mode === 0 ? 1.35 : speedKmh < 45 ? 1.0 : 0.72;
    heat.cooldown -= stepDt * calmRate;
    if (heat.cooldown <= 0) {
      heat.level = Math.max(0, heat.level - 1);
      heat.cooldown = heat.level > 0 ? HEAT_COOLDOWN_SEC : 0;
    }
  }

  // Step all active displaced driver NPCs
  for (let i = activeNpcs.length - 1; i >= 0; i--) {
    const alive = stepDisplacedNpc(activeNpcs[i], stepDt, p, simTime);
    if (!alive) {
      removeNpc(i);
    }
  }

  // Project and update floating Apple-light speech bubbles
  updateBubbles(stepDt, camArg, hidden);
  // Update Apple-light top-right heat star pill
  updateHeatUi(hidden);
}

export function resetGtaTraffic() {
  for (let i = activeNpcs.length - 1; i >= 0; i--) {
    removeNpc(i);
  }
  for (let i = activeBubbles.length - 1; i >= 0; i--) {
    activeBubbles[i].el?.remove();
    activeBubbles.splice(i, 1);
  }
  heat.level = 0;
  heat.cooldown = 0;
  heat.sirenOn = false;
  updatePoliceSirenAudio(false, 0.016);
  updateHeatUi(true);
}

export function gtaHeatState() {
  return {
    level: heat.level,
    maxLevel: 3,
    cooldown: +heat.cooldown.toFixed(1),
    totalHijacks: heat.totalHijacks,
    activeNpcs: activeNpcs.length,
    activeBubbles: activeBubbles.length,
    sirenOn: heat.sirenOn,
  };
}
