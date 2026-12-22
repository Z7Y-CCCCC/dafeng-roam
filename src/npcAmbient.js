// Ambient Street Passerby Speech Bubble System for Dafeng Roam.
// Projects subtle, translucent, context-aware mini speech bubbles above nearby
// street pedestrians (strictly capped at 1–2 simultaneous bubbles with a 7–12 s
// per-passerby cooldown so street chatter feels organic and never spammy).

import { T } from './gfx.js';
import { terrainY } from './terrain.js';
import { nearbyVisitors } from './visitors.js';
import { nearestFishingSpot } from './fishingSpots.js';
import { fishingActive } from './fishing.js';

const MAX_BUBBLES = 2;
const SCAN_RADIUS = 22;
const AMBIENT_MIN_DIST = 1.6;
const AMBIENT_MAX_DIST = 17.5;
const JETPACK_MAX_DIST = 22;
const WAVE_MAX_DIST = 18;
const COOLDOWN_MIN = 7.0;
const COOLDOWN_MAX = 12.0;
const FADE_IN_SEC = 0.28;
const FADE_OUT_SEC = 0.42;
const RECENT_MEMORY = 14;

// Context-aware Dafeng everyday speech pools (76 varied, warm, authentic lines).
const LINES = {
  jetpack: [
    '哇！天上那是什么，喷气背包吗？！',
    '快看头顶！有人在大丰上空飞呢！',
    '这装备太拉风了，比无人机还稳！',
    '哎哟吓我一跳，差点以为钢铁侠来大丰了。',
    '飞这么高，能望见荷兰花海和黄海吧？',
    '哇塞，这喷气尾焰好帅，飞慢点让我拍张照！',
    '大丰现在都流行背着喷气包出门逛街啦？',
    '注意树梢和路灯啊，飞得真潇洒！',
  ],
  climb: [
    '哎！上面高，当心脚下别滑着了！',
    '身手真利落，一下子就翻上去了！',
    '屋顶上风大吧，视野看着一定挺开阔！',
    '小伙子玩跑酷呢？注意安全啊！',
    '站那么高，整条街都能望到头咯。',
    '这攀爬功夫可以啊，平时没少练吧？',
    '慢点慢点，踩稳了再往前走！',
  ],
  fishing: [
    '今天水清，河边鱼口怎么样呀？',
    '这儿常有人钓到野生鲫鱼，运气好还能上大翘嘴！',
    '在河边甩两竿吹吹风，这日子最惬意了。',
    '刚看见水面冒鱼星了，说不定马上要咬钩！',
    '钓鱼最讲究耐心，慢慢等大货上钩。',
    '二卯酉河这片水草边，鱼儿最爱藏着呢。',
    '要是钓上条大青鱼，今晚就能炖锅鲜鱼汤咯！',
  ],
  vehicleStunt: [
    '车速挺快呀，路口记得慢一点！',
    '哎哟还会翘头，技术真可以，当心安全！',
    '这漂移过弯帅呆了，像拍电影一样！',
    '慢点开慢点开，这条街行人挺多的！',
  ],
  vehicleTwoWheel: [
    '骑车逛大丰最舒服，想停哪儿看风景都方便。',
    '这车看着真精神，骑着一定很顺手吧？',
    '前面路口绿灯挺快的，骑慢点吹吹风。',
    '叮铃铃——让一让，骑车的朋友过去啦！',
    '风吹着真爽，沿着河边骑一圈多自在。',
  ],
  vehicleCar: [
    '这车漆在阳光底下真亮堂！',
    '前面街口车位紧，去广场那边好停些。',
    '开车兜风呢？待会儿可以去疏港大道那头转转。',
    '大丰的路越修越宽敞，开起来真顺畅。',
  ],
  vehicleBus: [
    '这趟公交挺准点，坐着看街景挺安逸。',
    '坐公交逛城区省心又凉快！',
    '下一站好像快到商业街那边咯。',
  ],
  rain: [
    '下雨咯，路面有点滑，走路当心点。',
    '小雨淅淅沥沥的，街上空气反倒更清新了。',
    '哎呀出门忘带伞了，赶紧去前面屋檐下避避雨。',
    '大丰下小雨的时候，河面起一层雾气真好看。',
    '雨天最适合找家小店，来碗热乎乎的鱼汤面！',
    '雨丝飘在脸上凉凉的，行道树洗得绿油油的。',
  ],
  snow: [
    '下雪啦！屋檐和树梢都落了层白霜。',
    '瑞雪兆丰年，今年大丰的冬天真有味道！',
    '手有点凉，买个热乎的烤红薯暖暖手吧。',
    '雪花飘得真轻，街灯底下看着像画一样。',
    '下雪天路滑，骑车出门可得放慢点。',
    '难得飘起小雪，待会儿拍几张雪景留个念！',
  ],
  mist: [
    '今天雾气好柔和，远处的楼都朦朦胧胧的。',
    '海边城市起薄雾的时候，真像水墨画。',
    '雾蒙蒙的，过马路可得多留意左右来车。',
    '薄雾散开以后，估计就是个大晴天咯。',
    '空气湿润润的，深吸一口全是草木清香。',
  ],
  sunset: [
    '快看天边的晚霞，把整条街都染成金橘色了！',
    '黄昏这时候风最柔和，吃完晚饭出来散散步正好。',
    '夕阳照在河面上波光粼粼的，真治愈。',
    '下班放学啦，街上的烟火气一下子就热闹起来了。',
    '趁天还没全黑，再去广场那头走一圈吧。',
    '这会儿光线太温柔了，随手一拍都是明信片。',
  ],
  night: [
    '夜里路灯一亮，大丰的街景别有一番韵味。',
    '晚风凉丝丝的，正好去金街逛逛吃点夜宵。',
    '晚上散步的人真不少，广场那边可热闹了。',
    '夜里的霓虹倒映在水面上，看着真舒服。',
    '这么晚还在外面逛呢？早点回去休息呀。',
    '夜深了街道静悄悄的，听着风声特别放松。',
  ],
  everyday: [
    '早起那碗大丰鱼汤面，汤白味鲜，喝完浑身舒坦！',
    '刚路过早点摊，草炉烧饼刚出炉，香得走不动道。',
    '待会儿去吾悦广场转转，顺便买杯奶茶。',
    '听说荷兰花海那边的花又开了，周末带家人去看看！',
    '二卯酉河两岸修得真漂亮，每天来走两圈神清气爽。',
    '大丰的街道干净敞亮，走着心里都敞快。',
    '今天从黄海那边吹过来的风，带着股清甜味儿。',
    '鸿基汇金那边新开了几家小店，回头去逛逛。',
    '大丰中学门口这条路，一到放学就充满青春气息。',
    '买点新鲜菜回家做饭，顺道再去桥头吹吹风。',
    '听说麋鹿园那边最近能看见好多小鹿在草地上跑呢。',
    '大华路这边老字号多，烟火气一直这么足。',
    '难得好天气，慢悠悠散个步比啥都强。',
    '这街边树荫真凉快，在大丰生活节奏就是舒心。',
  ],
  passerbyRider: [
    '借过一下哈，骑车慢行～',
    '骑着单车吹吹风，转眼就到家咯！',
  ],
  wave: [
    '嗨！你好呀，今天在大丰逛得开心吗？',
    '哈喽！难得碰见这么热情的朋友，祝你一路顺风！',
    '你好你好！大丰风景不错吧，多逛逛呀！',
    '嘿～你好呀！今天天气真给面子！',
    '你好呀！有空记得去河边和广场那头看看！',
    '挥手回应你啦～祝你在大丰玩得舒心！',
    '嗨朋友！刚路过就瞧见你了，心情不错嘛！',
    '你好呀！慢慢逛，大丰好看的地方可多着呢！',
    '哈喽！祝你今天在城里遇见好风景！',
    '你好！热情打招呼的感觉真棒，回头见呀！',
  ],
};

const tmpVec = new T.Vector3();

let initialized = false;
let rootEl = null;
let bubbleEls = [];
let simClock = 0;
let nextSpawnAt = 2.2;
let nextTrackId = 1;
let lastPhaseKey = 'day';
let lastCam = null;
let lastHidden = false;

// Tracked pedestrians survive visitorSlots index shifts across frames so
// active bubbles and 7–12 s cooldowns stay locked to the exact same person.
const tracked = [];
const activeBubbles = [];
const recentLines = [];

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function resolveWeatherId(weather) {
  if (typeof weather === 'string') return weather;
  if (weather && typeof weather.id === 'string') return weather.id;
  return 'clear';
}

function resolvePhaseKey(phase) {
  if (typeof phase === 'number') return phase === 2 ? 'night' : phase === 1 ? 'sunset' : 'day';
  if (typeof phase === 'string') {
    if (phase === 'night') return 'night';
    if (phase === 'sunset' || phase === 'dusk') return 'sunset';
    return 'day';
  }
  if (phase && typeof phase === 'object') {
    if (phase.night || phase.phase === 2) return 'night';
    if (phase.sunset || phase.phase === 1) return 'sunset';
  }
  return 'day';
}

function injectStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('df-npc-ambient-style')) return;
  const style = document.createElement('style');
  style.id = 'df-npc-ambient-style';
  style.textContent = `
#df-npc-ambient{
  position:fixed;
  inset:0;
  pointer-events:none;
  overflow:hidden;
  z-index:18;
  font-family:"Microsoft YaHei UI","Microsoft YaHei","PingFang SC",system-ui,sans-serif;
  user-select:none;
  -webkit-user-select:none;
}
.df-npc-bubble{
  position:absolute;
  top:0;
  left:0;
  max-width:196px;
  padding:5px 10px 6px;
  border-radius:13px;
  font-size:12px;
  font-weight:500;
  line-height:1.38;
  letter-spacing:.2px;
  color:#1a2f32;
  background:rgba(252,250,244,.82);
  border:1px solid rgba(255,255,255,.72);
  box-shadow:0 4px 14px rgba(10,28,36,.15),inset 0 1px 0 rgba(255,255,255,.55);
  backdrop-filter:blur(8px);
  -webkit-backdrop-filter:blur(8px);
  transform-origin:50% 100%;
  will-change:transform,opacity;
  white-space:normal;
  word-break:break-word;
  text-align:left;
  opacity:0;
  display:none;
}
.df-npc-bubble::after{
  content:"";
  position:absolute;
  left:50%;
  bottom:-5px;
  width:8px;
  height:8px;
  margin-left:-4px;
  background:rgba(252,250,244,.82);
  border-right:1px solid rgba(255,255,255,.62);
  border-bottom:1px solid rgba(255,255,255,.62);
  transform:rotate(45deg);
  border-bottom-right-radius:2px;
}
#df-npc-ambient[data-phase="sunset"] .df-npc-bubble{
  color:#27241e;
  background:rgba(255,247,235,.82);
  border-color:rgba(255,221,176,.74);
  box-shadow:0 4px 16px rgba(42,22,12,.18),inset 0 1px 0 rgba(255,252,245,.6);
}
#df-npc-ambient[data-phase="sunset"] .df-npc-bubble::after{
  background:rgba(255,247,235,.82);
  border-right-color:rgba(255,221,176,.72);
  border-bottom-color:rgba(255,221,176,.72);
}
#df-npc-ambient[data-phase="night"] .df-npc-bubble{
  color:#f4eee2;
  background:rgba(19,32,40,.78);
  border-color:rgba(198,224,232,.26);
  box-shadow:0 6px 18px rgba(4,10,16,.38),inset 0 1px 0 rgba(255,255,255,.1);
}
#df-npc-ambient[data-phase="night"] .df-npc-bubble::after{
  background:rgba(19,32,40,.78);
  border-right-color:rgba(198,224,232,.24);
  border-bottom-color:rgba(198,224,232,.24);
}
.df-npc-bubble[data-kind="wave"]{
  border-color:rgba(24,132,108,.62);
  box-shadow:0 5px 16px rgba(16,66,56,.22),inset 0 1px 0 rgba(255,255,255,.65);
}
#df-npc-ambient[data-phase="night"] .df-npc-bubble[data-kind="wave"]{
  border-color:rgba(128,224,196,.55);
  box-shadow:0 6px 18px rgba(8,28,24,.42),inset 0 1px 0 rgba(164,244,220,.18);
}
@media(max-width:640px){
  .df-npc-bubble{
    max-width:168px;
    font-size:11.5px;
    padding:4px 9px 5px;
  }
}
`;
  document.head.appendChild(style);
}

export function initNpcAmbient() {
  if (initialized || typeof document === 'undefined') return;
  injectStyles();
  rootEl = document.getElementById('df-npc-ambient');
  if (!rootEl) {
    rootEl = document.createElement('div');
    rootEl.id = 'df-npc-ambient';
    rootEl.setAttribute('aria-hidden', 'true');
    rootEl.dataset.phase = lastPhaseKey;
    document.body.appendChild(rootEl);
  }
  bubbleEls = [];
  rootEl.textContent = '';
  for (let i = 0; i < MAX_BUBBLES; i++) {
    const el = document.createElement('div');
    el.className = 'df-npc-bubble';
    rootEl.appendChild(el);
    bubbleEls.push(el);
  }
  initialized = true;
}

function hideAllDom() {
  if (!rootEl) return;
  if (rootEl.style.display !== 'none') rootEl.style.display = 'none';
  for (let i = 0; i < bubbleEls.length; i++) {
    const el = bubbleEls[i];
    if (el.style.display !== 'none') {
      el.style.display = 'none';
      el.style.opacity = '0';
    }
  }
}

function pickFreshLine(pool) {
  if (!pool || !pool.length) return '';
  let candidates = pool.filter(line => !recentLines.includes(line));
  if (!candidates.length) candidates = pool;
  const line = candidates[Math.floor(Math.random() * candidates.length)];
  recentLines.push(line);
  if (recentLines.length > RECENT_MEMORY) recentLines.shift();
  return line;
}

function syncTrackedVisitors(p, dt, maxDist = SCAN_RADIUS) {
  const list = nearbyVisitors(p.x, p.z, maxDist);
  const usedTrack = new Set();
  const matched = [];
  const stepPad = Math.max(0.05, dt);

  for (let i = 0; i < list.length; i++) {
    const v = list[i];
    const maxStep = v.riding ? Math.max(2.4, stepPad * 16) : Math.max(1.5, stepPad * 6.5);
    const maxStep2 = maxStep * maxStep;
    let best = null;
    let bestD2 = maxStep2;

    // Fast-path preference if the same slot index is still right here.
    for (let j = 0; j < tracked.length; j++) {
      const tr = tracked[j];
      if (usedTrack.has(tr.trackId) || tr.riding !== v.riding) continue;
      const dx = v.x - tr.x;
      const dz = v.z - tr.z;
      const d2 = dx * dx + dz * dz;
      const bonus = tr.visitorId === v.id ? 0.65 : 1.0;
      if (d2 <= maxStep2 && d2 * bonus < bestD2) {
        bestD2 = d2 * bonus;
        best = tr;
      }
    }

    if (best) {
      usedTrack.add(best.trackId);
      best.visitorId = v.id;
      best.x = v.x;
      best.z = v.z;
      best.y = v.y;
      best.height = v.height || 1.82;
      best.dist = v.dist;
      best.lastSeen = simClock;
      matched.push(best);
    } else {
      const rec = {
        trackId: nextTrackId++,
        visitorId: v.id,
        x: v.x,
        z: v.z,
        y: v.y,
        height: v.height || 1.82,
        riding: !!v.riding,
        dist: v.dist,
        lastSeen: simClock,
        cooldownUntil: 0,
      };
      tracked.push(rec);
      usedTrack.add(rec.trackId);
      matched.push(rec);
    }
  }

  // Prune records that have walked away and finished their cooldown.
  for (let i = tracked.length - 1; i >= 0; i--) {
    const tr = tracked[i];
    if (simClock - tr.lastSeen > 2.5 && simClock >= tr.cooldownUntil) {
      tracked.splice(i, 1);
    }
  }
  if (tracked.length > 36) {
    tracked.sort((a, b) => b.lastSeen - a.lastSeen);
    tracked.length = 36;
  }

  return matched;
}

function projectHead(rec, cam, width, height) {
  if (!cam || !cam.matrixWorldInverse || !cam.projectionMatrix) return null;
  const worldY = terrainY(rec.x, rec.z) + rec.y + (rec.height || 1.82) + (rec.riding ? 0.34 : 0.24);
  tmpVec.set(rec.x, worldY, rec.z);
  tmpVec.applyMatrix4(cam.matrixWorldInverse);
  // Behind camera or clipped against near plane
  if (tmpVec.z >= -0.45) return null;
  const viewDist = -tmpVec.z;
  tmpVec.applyMatrix4(cam.projectionMatrix);
  if (!Number.isFinite(tmpVec.x) || !Number.isFinite(tmpVec.y) || tmpVec.z > 1) return null;
  const sx = (tmpVec.x * 0.5 + 0.5) * width;
  const sy = (-tmpVec.y * 0.5 + 0.5) * height;
  return { sx, sy, ndcX: tmpVec.x, ndcY: tmpVec.y, viewDist };
}

function chooseContextLine(rec, p, drive, weatherId, phaseKey) {
  const mode = drive?.mode || 0;
  const isJetpack = mode === 5;
  const isClimbing = Boolean(p?.climbing) || (!mode && ((p?.h || 0) - rec.y > 2.15 || (p?.h || 0) > 2.8));

  // Highest-priority reactions: player doing something remarkable!
  if (isJetpack && Math.random() < 0.88) {
    return pickFreshLine(LINES.jetpack);
  }
  if (isClimbing && Math.random() < 0.82) {
    return pickFreshLine(LINES.climb);
  }

  // Fishing reaction (actively fishing or hanging out by a riverbank fishing spot)
  const isFishing = fishingActive() || (!mode && Boolean(nearestFishingSpot(p.x, p.z, 9.5)));
  if (isFishing && Math.random() < 0.68) {
    return pickFreshLine(LINES.fishing);
  }

  // Vehicle reactions
  if (mode >= 1 && mode <= 4) {
    const speed = Math.abs(drive?.speed || 0);
    const stunt = Boolean(drive?.sport?.wheelie) || (drive?.sport?.drift || 0) > 0.22 || speed > 13.5;
    if (stunt && Math.random() < 0.72) {
      return pickFreshLine(LINES.vehicleStunt);
    }
    if (Math.random() < 0.56) {
      if (mode === 1 || mode === 4) return pickFreshLine(LINES.vehicleTwoWheel);
      if (mode === 2) return pickFreshLine(LINES.vehicleCar);
      if (mode === 3) return pickFreshLine(LINES.vehicleBus);
    }
  }

  // Weather reactions (rain / snow / mist)
  if (weatherId === 'rain' && Math.random() < 0.54) return pickFreshLine(LINES.rain);
  if (weatherId === 'snow' && Math.random() < 0.58) return pickFreshLine(LINES.snow);
  if (weatherId === 'mist' && Math.random() < 0.48) return pickFreshLine(LINES.mist);

  // Time-of-day reactions (sunset / night)
  if (phaseKey === 'sunset' && Math.random() < 0.46) return pickFreshLine(LINES.sunset);
  if (phaseKey === 'night' && Math.random() < 0.48) return pickFreshLine(LINES.night);

  // Occasional flavor when the speaking passerby is riding a bicycle
  if (rec.riding && Math.random() < 0.28) {
    return pickFreshLine(LINES.passerbyRider);
  }

  // Everyday Dafeng street life
  return pickFreshLine(LINES.everyday);
}

function durationForText(text) {
  return Math.min(4.6, Math.max(3.3, 2.35 + (text ? text.length : 10) * 0.085));
}

function spawnBubble(rec, text, kind = 'ambient') {
  const duration = kind === 'wave' ? 3.8 : durationForText(text);
  const entry = {
    trackId: rec.trackId,
    x: rec.x,
    z: rec.z,
    y: rec.y,
    height: rec.height || 1.82,
    riding: !!rec.riding,
    text,
    kind,
    age: 0,
    duration,
    lostFor: 0,
  };

  // Replace any existing bubble belonging to the same person first.
  const sameIdx = activeBubbles.findIndex(b => b.trackId === rec.trackId);
  if (sameIdx >= 0) {
    activeBubbles[sameIdx] = entry;
  } else if (activeBubbles.length >= MAX_BUBBLES) {
    // Respect strict cap: prefer evicting the oldest non-wave bubble.
    let evictIdx = 0;
    for (let i = 0; i < activeBubbles.length; i++) {
      if (activeBubbles[i].kind !== 'wave') {
        evictIdx = i;
        break;
      }
    }
    activeBubbles[evictIdx] = entry;
  } else {
    activeBubbles.push(entry);
  }

  // Enforce 7–12 s cooldown for this passerby.
  rec.cooldownUntil = simClock + randRange(COOLDOWN_MIN, COOLDOWN_MAX);
  return entry;
}

export function ambientNpcFrame(dt, p, cam, drive, weather, phase, hidden) {
  if (typeof document === 'undefined') return;
  if (!initialized) initNpcAmbient();

  const phaseKey = resolvePhaseKey(phase);
  if (phaseKey !== lastPhaseKey) {
    lastPhaseKey = phaseKey;
    if (rootEl) rootEl.dataset.phase = phaseKey;
  }

  lastCam = cam || lastCam;
  const shouldHide = Boolean(hidden) || document.hidden || !p || !cam;
  if (shouldHide) {
    if (!lastHidden) {
      activeBubbles.length = 0;
      hideAllDom();
      lastHidden = true;
    }
    return;
  }
  if (lastHidden) {
    lastHidden = false;
    nextSpawnAt = simClock + randRange(1.4, 2.8);
  }

  const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.12) : 0.016;
  simClock += safeDt;

  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const mode = drive?.mode || 0;
  const isJetpack = mode === 5;
  const isClimbing = Boolean(p.climbing) || (!mode && (p.h || 0) > 2.8);
  const weatherId = resolveWeatherId(weather);

  // Ensure camera matrixWorldInverse reflects this frame's pose before projection.
  if (typeof cam.updateMatrixWorld === 'function') cam.updateMatrixWorld();

  const nearby = syncTrackedVisitors(p, safeDt, isJetpack ? JETPACK_MAX_DIST : SCAN_RADIUS);
  const byTrackId = new Map();
  for (let i = 0; i < nearby.length; i++) byTrackId.set(nearby[i].trackId, nearby[i]);

  // Update active bubbles (follow moving pedestrian, age out cleanly).
  for (let i = activeBubbles.length - 1; i >= 0; i--) {
    const b = activeBubbles[i];
    b.age += safeDt;
    const tr = byTrackId.get(b.trackId);
    if (tr) {
      b.x = tr.x;
      b.z = tr.z;
      b.y = tr.y;
      b.height = tr.height;
      b.riding = tr.riding;
      b.lostFor = 0;
    } else {
      b.lostFor += safeDt;
      // Gently accelerate fade-out if the pedestrian walked out of tracking range.
      if (b.lostFor > 0.35 && b.duration - b.age > FADE_OUT_SEC) {
        b.duration = b.age + FADE_OUT_SEC;
      }
    }
    if (b.age >= b.duration) {
      activeBubbles.splice(i, 1);
    }
  }

  // Decide whether to spawn a subtle new ambient speech bubble.
  const canSpawnSecond = activeBubbles.length === 0 || (activeBubbles.length < MAX_BUBBLES && activeBubbles[0].age > 2.2);
  if (simClock >= nextSpawnAt && canSpawnSecond && nearby.length > 0) {
    const maxDist = isJetpack ? JETPACK_MAX_DIST : AMBIENT_MAX_DIST;
    const minDist = isJetpack ? 0.5 : AMBIENT_MIN_DIST;
    const candidates = [];

    for (let i = 0; i < nearby.length; i++) {
      const rec = nearby[i];
      if (rec.dist < minDist || rec.dist > maxDist) continue;
      if (simClock < rec.cooldownUntil) continue;
      if (activeBubbles.some(b => b.trackId === rec.trackId)) continue;
      if (!isJetpack && !isClimbing && Math.abs((p.h || 0) - rec.y) > 7.5) continue;

      // Require clear world spacing from any currently speaking pedestrian.
      let tooCloseToSpeaker = false;
      for (let k = 0; k < activeBubbles.length; k++) {
        const ab = activeBubbles[k];
        const dx = rec.x - ab.x;
        const dz = rec.z - ab.z;
        if (dx * dx + dz * dz < 11.5) {
          tooCloseToSpeaker = true;
          break;
        }
      }
      if (tooCloseToSpeaker) continue;

      const proj = projectHead(rec, cam, vw, vh);
      if (!proj) continue;
      if (Math.abs(proj.ndcX) > 0.80 || proj.ndcY < -0.64 || proj.ndcY > 0.72) continue;
      if (proj.sx < 72 || proj.sx > vw - 72 || proj.sy < 72 || proj.sy > vh - 86) continue;

      candidates.push({ rec, proj });
    }

    if (candidates.length > 0) {
      // Favor pedestrians closer to center-view and mid-near distance.
      candidates.sort((a, b) => {
        const scoreA = a.rec.dist * 0.65 + Math.abs(a.proj.ndcX) * 6;
        const scoreB = b.rec.dist * 0.65 + Math.abs(b.proj.ndcX) * 6;
        return scoreA - scoreB;
      });
      const pickPool = candidates.slice(0, Math.min(3, candidates.length));
      const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
      const line = chooseContextLine(chosen.rec, p, drive, weatherId, phaseKey);
      if (line) {
        spawnBubble(chosen.rec, line, 'ambient');
      }
      // Shorter cadence during jetpack/climbing so reactions feel responsive, calm otherwise.
      nextSpawnAt = simClock + (isJetpack || isClimbing ? randRange(2.2, 3.8) : randRange(3.8, 6.6));
    } else {
      // Retry quietly in ~1 s without burning CPU.
      nextSpawnAt = simClock + randRange(0.9, 1.5);
    }
  }

  // Render active bubbles into the pre-allocated 2-element DOM pool.
  if (!activeBubbles.length) {
    hideAllDom();
    return;
  }

  if (rootEl.style.display !== 'block') rootEl.style.display = 'block';

  const projectedSlots = [];
  for (let i = 0; i < activeBubbles.length; i++) {
    const b = activeBubbles[i];
    const proj = projectHead(b, cam, vw, vh);
    projectedSlots.push({ b, proj });
  }

  // Prevent screen-space overlap if two bubbles drift near each other.
  if (projectedSlots.length === 2 && projectedSlots[0].proj && projectedSlots[1].proj) {
    const p0 = projectedSlots[0].proj;
    const p1 = projectedSlots[1].proj;
    if (Math.abs(p0.sx - p1.sx) < 168 && Math.abs(p0.sy - p1.sy) < 46) {
      // Lift the farther bubble slightly above the nearer one.
      if (p0.viewDist > p1.viewDist) p0.sy -= 42;
      else p1.sy -= 42;
    }
  }

  const maxViewDist = isJetpack ? 32 : 23;
  for (let i = 0; i < bubbleEls.length; i++) {
    const el = bubbleEls[i];
    const slot = projectedSlots[i];
    if (!slot || !slot.proj) {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
        el.style.opacity = '0';
      }
      continue;
    }

    const { b, proj } = slot;
    // Cull cleanly outside safe HUD margins so bubbles never collide with top/bottom HUD bars.
    if (proj.sx < 44 || proj.sx > vw - 44 || proj.sy < 54 || proj.sy > vh - 58 || proj.viewDist > maxViewDist) {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
        el.style.opacity = '0';
      }
      continue;
    }

    // Smooth fade-in and fade-out envelope.
    const fadeIn = Math.min(1, b.age / FADE_IN_SEC);
    const fadeOut = Math.min(1, Math.max(0, (b.duration - b.age) / FADE_OUT_SEC));
    // Gentle distance attenuation.
    const distAlpha = proj.viewDist <= 13 ? 1 : Math.max(0, 1 - (proj.viewDist - 13) / (maxViewDist - 13));
    const edgeX = Math.min(proj.sx - 44, vw - 44 - proj.sx);
    const edgeAlpha = edgeX < 44 ? Math.max(0, edgeX / 44) : 1;
    const opacity = fadeIn * fadeOut * distAlpha * edgeAlpha;

    if (opacity <= 0.015) {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
        el.style.opacity = '0';
      }
      continue;
    }

    const distScale = Math.max(0.82, Math.min(1.0, 1.04 - proj.viewDist * 0.011));
    const popLift = (1 - fadeIn) * 7;
    const scale = distScale * (0.94 + 0.06 * fadeIn);
    const xPx = Math.round(proj.sx * 2) * 0.5;
    const yPx = Math.round((proj.sy - 8 + popLift) * 2) * 0.5;

    if (el.textContent !== b.text) el.textContent = b.text;
    if (el.dataset.kind !== b.kind) el.dataset.kind = b.kind;
    if (el.style.display !== 'block') el.style.display = 'block';
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(${xPx}px,${yPx}px,0) translate(-50%,-100%) scale(${scale.toFixed(3)})`;
  }
}

export function waveAtPassersby(p, toast) {
  if (!p) return false;
  if (typeof document !== 'undefined' && !initialized) initNpcAmbient();

  const nearby = syncTrackedVisitors(p, 0.05, WAVE_MAX_DIST);
  if (!nearby.length) {
    if (typeof toast === 'function') {
      toast('附近暂时没有路人，走近街区再打招呼吧', 1600);
    }
    return false;
  }

  // Prefer the closest passerby who is currently inside the player's view,
  // falling back to the overall closest passerby within range.
  let chosen = null;
  if (lastCam && typeof window !== 'undefined') {
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    if (typeof lastCam.updateMatrixWorld === 'function') lastCam.updateMatrixWorld();
    for (let i = 0; i < nearby.length; i++) {
      const proj = projectHead(nearby[i], lastCam, vw, vh);
      if (proj && Math.abs(proj.ndcX) <= 0.92 && proj.ndcY >= -0.75 && proj.ndcY <= 0.82) {
        chosen = nearby[i];
        break;
      }
    }
  }
  if (!chosen) chosen = nearby[0];

  const text = pickFreshLine(LINES.wave);
  spawnBubble(chosen, text, 'wave');
  nextSpawnAt = Math.max(nextSpawnAt, simClock + randRange(3.2, 5.2));

  if (typeof toast === 'function') {
    toast('向路过的市民挥手打了个招呼', 1400);
  }
  return { id: chosen.visitorId, text, dist: chosen.dist };
}
