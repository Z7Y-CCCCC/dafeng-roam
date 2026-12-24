// Dafeng Roam — 「大丰奇妙魔法盒」 3D Interactive Sandbox Toybox & Physics Mods
// 1. 3D Super Launch Pad (up to 6 simultaneous blue-gold octagonal jump pads with shockwave + 18 sparks + hydraulic SFX)
// 2. 3D Instant Xiaohongshu Photo Sets (sakura_arch, star_camp, fountain_stage, balloon_release + clearAllProps)
// 3. 3D Iridescent Rainbow Bubble Gun (36 Fresnel-shimmering soap bubbles with pop rings)
// 4. Body Size Magic (0.48x Mini / 1.0x Normal / 2.6x Giant smooth character rig & eye scaling)
// 5. Lunar Low Gravity Mode (0.28G slow-motion lunar jumps + stardust motes)
// 6. Ambient Atmosphere Magic (72 orbiting 3D sakura petals / fireflies / celebratory confetti)
// 7. Strict Apple Light DESIGN.md 2-Tab Modal (#ffffff, #f5f5f7, #1d1d1f, #6e6e73, #e0e0e0, #0066cc, zero gradients/emojis)

import { T, scene as defaultScene, sim as defaultSim } from './gfx.js';
import { terrainY } from './terrain.js';
import { PI, TAU, clamp, groundHeight } from './layout.js';

const MAX_JUMP_PADS = 6;
const MAX_SCENE_PROPS = 12;
const MAX_BUBBLES = 108;
const MAX_BALLOONS = 84;
const AMBIENT_COUNT = 72;
const SCALE_PRESETS = [
  { value: 0.48, label: '迷你小人', badge: '0.48x', desc: '拇指视角漫游花坛与校猫身旁' },
  { value: 1.0, label: '正常体型', badge: '1.0x', desc: '标准大丰漫游身高比例' },
  { value: 2.6, label: '巨人模式', badge: '2.6x', desc: '俯瞰校园林荫与人民路街景' }
];
const AMBIENT_MODES = [
  { id: 'none', label: '关闭' },
  { id: 'sakura', label: '樱花雨' },
  { id: 'fireflies', label: '漫天萤火虫' },
  { id: 'confetti', label: '庆典彩带' }
];
const SCENE_PROP_CATALOG = [
  {
    kind: 'sakura_arch',
    title: '繁花爱心打卡拱门',
    tag: '氛围花艺',
    icon: 'arch',
    desc: '洁白雕花心形拱门点缀粉白樱花簇与暖光串灯，花瓣随海风缓缓飘落，随手定格浪漫大片。',
    cta: '一键搭建'
  },
  {
    kind: 'star_camp',
    title: '星空露营天幕与暖灯营地',
    tag: '野趣露营',
    icon: 'camp',
    desc: '奶油色帆布露营天幕、跃动暖光篝火、木质折叠椅与营地串灯柱，街头秒变海滨露营地。',
    cta: '一键搭建'
  },
  {
    kind: 'fountain_stage',
    title: '街头彩虹音乐喷泉',
    tag: '律动水景',
    icon: 'fountain',
    desc: '阶梯石雕水池配柔彩水底光环，24 道晶莹水珠弧线随音乐节拍起伏跃动。',
    cta: '一键搭建'
  },
  {
    kind: 'balloon_release',
    title: '放飞 28 只马卡龙氦气球',
    tag: '天空仪式',
    icon: 'balloon',
    desc: '瞬间释放 28 只柔和糖果色亮面氦气球与飘带，迎着大丰晴空与晚霞缓缓升腾。',
    cta: '立即放飞'
  }
];

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Unicode Emojis) ----------
const ICONS = {
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  jump: '<polygon points="12 3.5 18.5 7.2 21 12 18.5 16.8 12 20.5 5.5 16.8 3 12 5.5 7.2"/><path d="M12 15.5V8.5M9 11.5l3-3 3 3"/>',
  bubbles: '<circle cx="9.5" cy="14" r="4.5"/><circle cx="16.5" cy="8.5" r="3"/><circle cx="17" cy="16.5" r="1.8"/><path d="M8 12.2a2.2 2.2 0 0 1 2.2-1"/>',
  scale: '<path d="M4 19V5M4 19h16"/><path d="M8.5 14.5l7-7M12 7.5h3.5V11M8.5 11v3.5H12"/>',
  moon: '<path d="M19.5 14.2A7.5 7.5 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7z"/>',
  spark: '<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  arch: '<path d="M5 20v-8a7 7 0 0 1 14 0v8"/><path d="M3.5 20h17"/><path d="M12 7.8c-1.1-1.6-3.4-1.4-3.6.5-.2 1.8 2.1 3.3 3.6 4.4 1.5-1.1 3.8-2.6 3.6-4.4-.2-1.9-2.5-2.1-3.6-.5z"/>',
  camp: '<path d="M3 19h18"/><path d="M5 19L12 5l7 14"/><path d="M9.5 19l2.5-5.5 2.5 5.5"/><path d="M12 5V3.5"/>',
  fountain: '<path d="M4 18h16l-1.5 2.5h-13L4 18z"/><path d="M12 18V9.5"/><path d="M12 9.5C12 6.2 8.2 5.5 6.8 9.2"/><path d="M12 9.5c0-3.3 3.8-4 5.2-.3"/><path d="M12 11.5C12 8.8 9.6 8.2 8.8 11"/><path d="M12 11.5c0-2.7 2.4-3.3 3.2-.5"/>',
  balloon: '<path d="M12 14.5c3 0 5.5-2.6 5.5-5.8S15 3.5 12 3.5 6.5 5.5 6.5 8.7s2.5 5.8 5.5 5.8z"/><path d="M12 14.5l-1 1.6h2l-1-1.6z"/><path d="M12 16.1c0 1.8-1.4 2.2-1 3.6.3 1 1.2 1.3 1.2 1.8"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2"/><path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>'
};

function svg(name, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.spark}</svg>`;
}

// ---------- Module State ----------
let deps = {};
let initialized = false;
let rootGroup = null;
let sharedRes = null;

const jumpPads = [];
const sceneProps = [];
const shockwaves = [];
const sparkParticles = [];
const bubbles = [];
const bubblePopRings = [];
const balloons = [];
const lunarMotes = [];
const pendingBubbleQueue = [];

let lowGravity = false;
let targetPlayerScale = 1.0;
let currentPlayerScale = 1.0;
let ambientMode = 'none';
let ambientPools = null;
let ambientSeeds = null;

let lastPlayer = null;
let lastDrive = null;
let lastSim = null;
let cachedTraveller = null;
let lunarMoteTimer = 0;

let modalOpen = false;
let activeTab = 'toys'; // 'toys' | 'props'
let modalBackdropEl = null;
let modalSheetEl = null;
let sfxCtx = null;

const _dummy = new T.Object3D();
const _color = new T.Color();

// ---------- Web Audio Synthesized Toy SFX (Local, Zero External Assets) ----------
function getSfxContext() {
  if (typeof window === 'undefined') return null;
  try {
    if (!sfxCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      sfxCtx = new AC();
    }
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    return sfxCtx;
  } catch {
    return null;
  }
}

function playToySfx(kind) {
  if (typeof document !== 'undefined' && document.hidden) return;
  if (typeof deps.soundEnabled === 'function' && !deps.soundEnabled()) return;
  const ac = getSfxContext();
  if (!ac) return;
  try {
    const now = ac.currentTime;
    const master = ac.createGain();
    master.gain.setValueAtTime(0.22, now);
    master.connect(ac.destination);

    if (kind === 'jump_launch') {
      // Crisp hydraulic spring launch + ascending harmonic shimmer
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.34);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.4);

      // Spring overtone twang
      [523.25, 783.99, 1046.5].forEach((freq, idx) => {
        const o2 = ac.createOscillator();
        const g2 = ac.createGain();
        o2.type = 'sine';
        o2.frequency.setValueAtTime(freq, now + idx * 0.032);
        o2.frequency.exponentialRampToValueAtTime(freq * 1.18, now + idx * 0.032 + 0.18);
        g2.gain.setValueAtTime(0.001, now + idx * 0.032);
        g2.gain.linearRampToValueAtTime(0.16, now + idx * 0.032 + 0.014);
        g2.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.032 + 0.22);
        o2.connect(g2);
        g2.connect(master);
        o2.start(now + idx * 0.032);
        o2.stop(now + idx * 0.032 + 0.24);
      });
    } else if (kind === 'place') {
      // Crisp wooden/glass placement pop
      [392, 587.33].forEach((freq, i) => {
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(0.001, now + i * 0.055);
        g.gain.linearRampToValueAtTime(0.24, now + i * 0.055 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.18);
        o.connect(g);
        g.connect(master);
        o.start(now + i * 0.055);
        o.stop(now + i * 0.055 + 0.2);
      });
    } else if (kind === 'bubbles') {
      // Playful bubbly arpeggio pops
      for (let i = 0; i < 6; i++) {
        const t = now + i * 0.055;
        const o = ac.createOscillator();
        const g = ac.createGain();
        const base = 520 + i * 115 + Math.random() * 60;
        o.type = 'sine';
        o.frequency.setValueAtTime(base * 0.85, t);
        o.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.075);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.16, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.1);
      }
    } else if (kind === 'scale_mini' || kind === 'scale_giant' || kind === 'scale_normal') {
      const notes = kind === 'scale_mini'
        ? [659.25, 880, 1174.66]
        : kind === 'scale_giant'
          ? [293.66, 220, 146.83]
          : [440, 554.37, 659.25];
      notes.forEach((f, i) => {
        const t = now + i * 0.06;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = kind === 'scale_giant' ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.28);
      });
    } else if (kind === 'lunar_on' || kind === 'lunar_off') {
      const freqs = kind === 'lunar_on' ? [330, 495, 740, 990] : [660, 440, 330];
      freqs.forEach((f, i) => {
        const t = now + i * 0.065;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.15, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.36);
      });
    } else if (kind === 'balloons') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const t = now + i * 0.07;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.15, t + 0.016);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        o.connect(g);
        g.connect(master);
        o.start(t);
        o.stop(t + 0.3);
      });
    } else if (kind === 'clear') {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(260, now + 0.16);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.2, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      o.connect(g);
      g.connect(master);
      o.start(now);
      o.stop(now + 0.2);
    }
  } catch {
    // Ignore audio context restrictions gracefully
  }
}

// ---------- Helpers ----------
function getScene() {
  return deps.scene || defaultScene;
}

function getPlayer() {
  if (typeof deps.getPlayer === 'function') {
    const cur = deps.getPlayer();
    if (cur) return cur;
  }
  return deps.p || lastPlayer;
}

function getDrive() {
  if (typeof deps.getDrive === 'function') {
    const cur = deps.getDrive();
    if (cur) return cur;
  }
  return deps.drive || lastDrive;
}

function notifyToast(msg, duration = 2200) {
  if (typeof deps.toast === 'function') {
    deps.toast(msg, duration);
  }
}

function markDirty() {
  if (typeof deps.dirty === 'function') deps.dirty();
}

function samplePlacement(distAhead = 3.6) {
  const p = getPlayer();
  const px = p?.x ?? 12.1;
  const pz = p?.z ?? 16.7;
  const ph = p?.h ?? 0;
  const yaw = p?.yaw ?? 0;
  const fx = Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const x = px + fx * distAhead;
  const z = pz + fz * distAhead;
  const gh = groundHeight(x, z, ph);
  const localH = Number.isFinite(gh) ? gh : Math.max(0, ph);
  const worldY = terrainY(x, z) + localH;
  return { x, z, localH, worldY, yaw, fx, fz };
}

function ensureRoot() {
  const sc = getScene();
  if (!sc) return null;
  if (!rootGroup) {
    rootGroup = new T.Group();
    rootGroup.name = 'worldToys:root';
    sc.add(rootGroup);
  }
  ensureSharedResources();
  return rootGroup;
}

function makeSoftShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  rad.addColorStop(0, 'rgba(18, 22, 30, 0.34)');
  rad.addColorStop(0.55, 'rgba(18, 22, 30, 0.14)');
  rad.addColorStop(1, 'rgba(18, 22, 30, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeArchSignTex() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 512, 128);
  g.strokeStyle = '#d4af68';
  g.lineWidth = 6;
  g.strokeRect(10, 10, 492, 108);
  g.fillStyle = '#1d1d1f';
  g.font = '600 38px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('大丰 · 浪漫打卡点', 256, 54);
  g.fillStyle = '#6e6e73';
  g.font = '500 20px -apple-system, BlinkMacSystemFont, system-ui, sans-serif';
  g.fillText('DAFENG ROMANTIC PHOTO SPOT', 256, 94);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createBubbleShaderMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.78 }
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uOpacity;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.25);
        float film = ndv * 7.5 + vLocalPos.y * 5.2 + vLocalPos.x * 3.1 + uTime * 2.4;
        vec3 rainbow = 0.56 + 0.44 * cos(film + vec3(0.0, 2.094, 4.188));
        vec3 lightDir = normalize(vec3(0.45, 0.85, 0.35));
        vec3 H = normalize(lightDir + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0);
        float spec2 = pow(max(dot(N, normalize(vec3(-0.6, 0.5, -0.5) + V)), 0.0), 20.0) * 0.45;
        vec3 col = mix(vec3(0.88, 0.96, 1.0), rainbow, 0.82) + vec3(1.0) * (spec * 1.15 + spec2);
        float alpha = clamp((0.12 + fresnel * 0.78 + spec * 0.65) * uOpacity, 0.0, 0.96);
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
}

function ensureSharedResources() {
  if (sharedRes) return sharedRes;
  const shadowTex = makeSoftShadowTex();
  const signTex = makeArchSignTex();

  // Sculpted sakura petal geometry
  const petalShape = new T.Shape();
  petalShape.moveTo(0, -0.09);
  petalShape.bezierCurveTo(0.08, -0.04, 0.09, 0.05, 0.03, 0.09);
  petalShape.lineTo(0, 0.065);
  petalShape.lineTo(-0.03, 0.09);
  petalShape.bezierCurveTo(-0.09, 0.05, -0.08, -0.04, 0, -0.09);
  const petalGeo = new T.ShapeGeometry(petalShape, 6);

  sharedRes = {
    shadowMat: new T.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72
    }),
    signTex,
    shadowGeo: new T.PlaneGeometry(1, 1),
    sparkGeo: new T.OctahedronGeometry(0.11, 0),
    shockRingGeo: new T.RingGeometry(0.82, 1.0, 32),
    shockTorusGeo: new T.TorusGeometry(0.92, 0.045, 8, 32),
    bubbleGeo: new T.SphereGeometry(1, 20, 16),
    bubbleMat: createBubbleShaderMaterial(),
    popRingGeo: new T.RingGeometry(0.75, 1.0, 20),
    petalGeo,
    fireflyGeo: new T.SphereGeometry(0.058, 8, 6),
    confettiGeo: new T.BoxGeometry(0.145, 0.014, 0.072),
    dropletGeo: new T.SphereGeometry(0.085, 8, 6),
    balloonGeo: new T.SphereGeometry(0.32, 18, 14),
    balloonKnotGeo: new T.ConeGeometry(0.05, 0.08, 8),
    moteGeo: new T.OctahedronGeometry(0.065, 0)
  };
  sharedRes.shadowGeo.rotateX(-PI * 0.5);
  sharedRes.shockRingGeo.rotateX(-PI * 0.5);
  sharedRes.shockTorusGeo.rotateX(PI * 0.5);
  return sharedRes;
}

// ---------- 1. 3D Super Jump Pad (超级弹射跳板) ----------
function buildJumpPadMesh(place) {
  const res = ensureSharedResources();
  const group = new T.Group();
  group.name = 'worldToys:jumpPad';
  group.position.set(place.x, place.worldY, place.z);

  const shadow = new T.Mesh(res.shadowGeo, res.shadowMat);
  shadow.scale.set(2.9, 1, 2.9);
  shadow.position.y = 0.015;
  group.add(shadow);

  // Outer sleek slate-metallic octagonal housing
  const baseMat = new T.MeshStandardMaterial({
    color: 0x2a3342,
    metalness: 0.65,
    roughness: 0.32
  });
  const goldMat = new T.MeshStandardMaterial({
    color: 0xf0c259,
    metalness: 0.84,
    roughness: 0.22,
    emissive: 0x6b470c,
    emissiveIntensity: 0.34
  });
  const coreMat = new T.MeshStandardMaterial({
    color: 0x1688ff,
    metalness: 0.2,
    roughness: 0.16,
    emissive: 0x0066cc,
    emissiveIntensity: 1.05
  });
  const glowRingMat = new T.MeshBasicMaterial({
    color: 0x68c6ff,
    transparent: true,
    opacity: 0.72,
    side: T.DoubleSide,
    depthWrite: false
  });
  const goldGlowMat = new T.MeshBasicMaterial({
    color: 0xffe082,
    transparent: true,
    opacity: 0.78,
    side: T.DoubleSide,
    depthWrite: false
  });

  const base = new T.Mesh(new T.CylinderGeometry(1.16, 1.28, 0.11, 8), baseMat);
  base.position.y = 0.055;
  base.rotation.y = PI / 8;
  group.add(base);

  const goldRim = new T.Mesh(new T.CylinderGeometry(1.06, 1.13, 0.13, 8), goldMat);
  goldRim.position.y = 0.075;
  goldRim.rotation.y = PI / 8;
  group.add(goldRim);

  // Recoil spring plate assembly
  const springPlate = new T.Group();
  springPlate.position.y = 0.12;
  group.add(springPlate);

  const innerDeck = new T.Mesh(new T.CylinderGeometry(0.94, 0.98, 0.07, 8), baseMat);
  innerDeck.rotation.y = PI / 8;
  springPlate.add(innerDeck);

  const energyCore = new T.Mesh(new T.CylinderGeometry(0.72, 0.76, 0.085, 8), coreMat);
  energyCore.rotation.y = PI / 8;
  energyCore.position.y = 0.012;
  springPlate.add(energyCore);

  const innerGoldTorus = new T.Mesh(new T.TorusGeometry(0.75, 0.036, 8, 8), goldMat);
  innerGoldTorus.rotation.x = PI * 0.5;
  innerGoldTorus.rotation.z = PI / 8;
  innerGoldTorus.position.y = 0.05;
  springPlate.add(innerGoldTorus);

  // 8 perimeter indicator studs
  const studGeo = new T.SphereGeometry(0.055, 8, 6);
  const studs = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + PI / 8;
    const stud = new T.Mesh(studGeo, i % 2 === 0 ? glowRingMat : goldGlowMat);
    stud.position.set(Math.cos(a) * 1.02, 0.145, Math.sin(a) * 1.02);
    group.add(stud);
    studs.push(stud);
  }

  // 3 floating holographic upward rings pulsing skyward
  const chevrons = [];
  for (let i = 0; i < 3; i++) {
    const ring = new T.Mesh(
      new T.RingGeometry(0.42 + i * 0.14, 0.50 + i * 0.14, 8),
      i === 1 ? goldGlowMat.clone() : glowRingMat.clone()
    );
    ring.rotation.x = -PI * 0.5;
    ring.rotation.z = PI / 8;
    ring.position.y = 0.35 + i * 0.36;
    group.add(ring);
    chevrons.push(ring);
  }

  return {
    group,
    springPlate,
    energyCore,
    chevrons,
    studs,
    x: place.x,
    z: place.z,
    localH: place.localH,
    worldY: place.worldY,
    cooldown: 0,
    recoil: 0,
    phase: Math.random() * TAU
  };
}

function spawnShockwaveAndSparks(x, worldY, z) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;

  // Expanding blue-gold dual shockwave ring
  const waveGroup = new T.Group();
  waveGroup.position.set(x, worldY + 0.16, z);

  const blueMat = new T.MeshBasicMaterial({
    color: 0x38b6ff,
    transparent: true,
    opacity: 0.92,
    side: T.DoubleSide,
    depthWrite: false
  });
  const goldMat = new T.MeshBasicMaterial({
    color: 0xffd56b,
    transparent: true,
    opacity: 0.88,
    side: T.DoubleSide,
    depthWrite: false
  });

  const ringMesh = new T.Mesh(res.shockRingGeo, blueMat);
  const torusMesh = new T.Mesh(res.shockTorusGeo, goldMat);
  waveGroup.add(ringMesh, torusMesh);
  root.add(waveGroup);
  shockwaves.push({
    group: waveGroup,
    mats: [blueMat, goldMat],
    age: 0,
    maxAge: 0.68
  });

  // 18 bright spark particles bursting skyward
  const sparkColors = [0x38b6ff, 0x0066cc, 0xffd666, 0xffffff, 0x80d8ff];
  for (let i = 0; i < 18; i++) {
    const mat = new T.MeshBasicMaterial({
      color: sparkColors[i % sparkColors.length],
      transparent: true,
      opacity: 1
    });
    const mesh = new T.Mesh(res.sparkGeo, mat);
    const angle = (i / 18) * TAU + (Math.random() - 0.5) * 0.32;
    const hSpeed = 2.4 + Math.random() * 4.4;
    const vSpeed = 5.5 + Math.random() * 6.8;
    mesh.position.set(
      x + Math.cos(angle) * 0.45,
      worldY + 0.25,
      z + Math.sin(angle) * 0.45
    );
    const s = 0.75 + Math.random() * 0.85;
    mesh.scale.setScalar(s);
    root.add(mesh);
    sparkParticles.push({
      mesh,
      mat,
      vx: Math.cos(angle) * hSpeed,
      vy: vSpeed,
      vz: Math.sin(angle) * hSpeed,
      age: 0,
      maxAge: 0.72 + Math.random() * 0.42
    });
  }
}

export function spawnJumpPad() {
  const root = ensureRoot();
  if (!root) return null;

  if (jumpPads.length >= MAX_JUMP_PADS) {
    const oldest = jumpPads.shift();
    disposeGroup(oldest.group);
    root.remove(oldest.group);
  }

  const place = samplePlacement(3.1);
  const pad = buildJumpPadMesh(place);
  root.add(pad.group);
  jumpPads.push(pad);

  playToySfx('place');
  notifyToast(`已放置超级弹射跳板 (${jumpPads.length}/${MAX_JUMP_PADS})，走上去或骑车冲过去起飞！`, 2400);
  markDirty();
  if (modalOpen) renderModal();
  return { x: pad.x, z: pad.z, count: jumpPads.length };
}

function triggerJumpPad(pad, p, drive) {
  pad.cooldown = 0.65;
  pad.recoil = 1.0;

  if (!drive || !drive.mode) {
    p.vy = 19.5;
    p.air = true;
    p.h = Math.max(p.h || 0, pad.localH) + 0.14;
  } else if (drive.mode === 5) {
    // Jetpack sky boost
    p.vy = 19.5;
    p.air = true;
    p.h = Math.max(p.h || 0, pad.localH) + 0.22;
    if (drive.jetpack) {
      drive.jetpack.vy = Math.max(drive.jetpack.vy || 0, 17.5);
      drive.jetpack.airborne = true;
    }
  } else {
    // Bike / Moto / Car / Bus super launch & speed surge
    p.vy = 19.5;
    p.air = true;
    p.h = Math.max(p.h || 0, pad.localH) + 0.35;
    if (Number.isFinite(drive.speed)) {
      drive.speed = Math.min(46, Math.max(drive.speed, 13.5) + 9.0);
    }
    if (drive.sport) {
      drive.sport.miniBoostTime = Math.max(drive.sport.miniBoostTime || 0, 1.5);
      drive.sport.fovBoost = Math.max(drive.sport.fovBoost || 0, 10);
    }
    if (drive.car && Number.isFinite(drive.car.heave)) {
      drive.car.heave = Math.max(drive.car.heave, 0.34);
    }
    if (drive.cycle && Number.isFinite(drive.cycle.pitch)) {
      drive.cycle.pitch = Math.max(drive.cycle.pitch, 0.22);
    }
  }

  spawnShockwaveAndSparks(pad.x, pad.worldY, pad.z);
  playToySfx('jump_launch');
  notifyToast('超级弹射起飞！', 1200);
  markDirty();
}

// ---------- 2. 3D Dreamy Xiaohongshu Photo Sets (梦幻打卡造景) ----------
function buildSakuraArchProp(place) {
  const res = ensureSharedResources();
  const group = new T.Group();
  group.name = 'worldToys:sakura_arch';
  group.position.set(place.x, place.worldY, place.z);
  group.rotation.y = -place.yaw;

  const shadow = new T.Mesh(res.shadowGeo, res.shadowMat);
  shadow.scale.set(5.4, 1, 2.8);
  shadow.position.y = 0.015;
  group.add(shadow);

  const ivoryMat = new T.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.42, metalness: 0.06 });
  const stoneMat = new T.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.72, metalness: 0.04 });
  const goldTrimMat = new T.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.28, metalness: 0.75 });
  const blushMats = [
    new T.MeshStandardMaterial({ color: 0xffb7ce, roughness: 0.65, metalness: 0.02 }),
    new T.MeshStandardMaterial({ color: 0xffd6e5, roughness: 0.62, metalness: 0.02 }),
    new T.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.58, metalness: 0.02 }),
    new T.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.68, metalness: 0.02 })
  ];
  const leafMat = new T.MeshStandardMaterial({ color: 0x86b984, roughness: 0.72 });
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff0b8 });
  const bulbHaloMat = new T.MeshBasicMaterial({
    color: 0xffe296,
    transparent: true,
    opacity: 0.42,
    depthWrite: false
  });

  // Twin sculpted columns & stone flower planters
  for (const side of [-1, 1]) {
    const px = side * 1.92;
    const planter = new T.Mesh(new T.BoxGeometry(0.92, 0.52, 0.88), stoneMat);
    planter.position.set(px, 0.26, 0);
    group.add(planter);

    const cap = new T.Mesh(new T.BoxGeometry(1.02, 0.08, 0.98), ivoryMat);
    cap.position.set(px, 0.55, 0);
    group.add(cap);

    const col = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 2.5, 12), ivoryMat);
    col.position.set(px, 1.82, 0);
    group.add(col);

    const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.032, 8, 16), goldTrimMat);
    ring.rotation.x = PI * 0.5;
    ring.position.set(px, 3.05, 0);
    group.add(ring);

    // Base planter flowers
    for (let k = 0; k < 6; k++) {
      const fl = new T.Mesh(new T.DodecahedronGeometry(0.14 + (k % 2) * 0.04, 0), blushMats[k % blushMats.length]);
      fl.position.set(px + (k - 2.5) * 0.14, 0.66 + (k % 2) * 0.07, ((k % 3) - 1) * 0.18);
      group.add(fl);
    }
  }

  // Heart-shaped floral archway using two mirrored smooth CatmullRom curves
  const heartPoints = [];
  for (const side of [-1, 1]) {
    const pts = [
      new T.Vector3(side * 1.92, 3.05, 0),
      new T.Vector3(side * 2.08, 3.72, 0),
      new T.Vector3(side * 1.78, 4.46, 0),
      new T.Vector3(side * 0.96, 4.74, 0),
      new T.Vector3(side * 0.26, 4.38, 0),
      new T.Vector3(0, 3.96, 0)
    ];
    const curve = new T.CatmullRomCurve3(pts);
    const tubeGeo = new T.TubeGeometry(curve, 26, 0.11, 10, false);
    const archMesh = new T.Mesh(tubeGeo, ivoryMat);
    group.add(archMesh);

    // Inner gold accent arch tube
    const innerPts = pts.map(v => new T.Vector3(v.x * 0.91, v.y - 0.14, 0));
    const innerCurve = new T.CatmullRomCurve3(innerPts);
    const innerTube = new T.Mesh(new T.TubeGeometry(innerCurve, 22, 0.032, 8, false), goldTrimMat);
    group.add(innerTube);

    for (let i = 0; i <= 18; i++) {
      heartPoints.push(curve.getPoint(i / 18));
    }
  }

  // Lush clustered cherry blossoms & foliage along the heart arch
  const blossomGeo = new T.IcosahedronGeometry(0.19, 1);
  const leafGeo = new T.SphereGeometry(0.13, 6, 5);
  heartPoints.forEach((pt, idx) => {
    const count = idx % 2 === 0 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      const m = new T.Mesh(blossomGeo, blushMats[(idx + j) % blushMats.length]);
      const angle = (idx * 2.1 + j * 3.1) % TAU;
      m.position.set(
        pt.x + Math.cos(angle) * 0.16,
        pt.y + Math.sin(angle) * 0.12,
        ((idx + j) % 2 === 0 ? 1 : -1) * (0.08 + (j * 0.06))
      );
      m.scale.setScalar(0.68 + ((idx * 37) % 10) * 0.055);
      group.add(m);
    }
    if (idx % 3 === 0) {
      const leaf = new T.Mesh(leafGeo, leafMat);
      leaf.scale.set(1.3, 0.45, 0.7);
      leaf.position.set(pt.x, pt.y - 0.11, 0.12);
      leaf.rotation.z = idx * 0.4;
      group.add(leaf);
    }
  });

  // Warm string-light fairy bulbs hanging below the heart arch
  const bulbs = [];
  const bulbGeo = new T.SphereGeometry(0.048, 8, 6);
  const haloGeo = new T.SphereGeometry(0.11, 8, 6);
  for (let i = 0; i < heartPoints.length; i += 2) {
    const pt = heartPoints[i];
    const bulb = new T.Mesh(bulbGeo, bulbMat);
    bulb.position.set(pt.x * 0.93, pt.y - 0.19, 0.06);
    const halo = new T.Mesh(haloGeo, bulbHaloMat.clone());
    halo.position.copy(bulb.position);
    group.add(bulb, halo);
    bulbs.push({ halo, phase: i * 0.45 });
  }

  // Tasteful Xiaohongshu photo check-in plaque on right base
  const signBoard = new T.Mesh(
    new T.BoxGeometry(0.84, 0.24, 0.04),
    [
      goldTrimMat, goldTrimMat, goldTrimMat, goldTrimMat,
      new T.MeshBasicMaterial({ map: res.signTex }),
      ivoryMat
    ]
  );
  signBoard.position.set(1.92, 0.34, 0.47);
  group.add(signBoard);

  // 16 live drifting sakura petals floating around the archway
  const petals = [];
  const petalMats = [
    new T.MeshBasicMaterial({ color: 0xffb7ce, side: T.DoubleSide, transparent: true, opacity: 0.9 }),
    new T.MeshBasicMaterial({ color: 0xffe4ee, side: T.DoubleSide, transparent: true, opacity: 0.88 })
  ];
  for (let i = 0; i < 16; i++) {
    const pMesh = new T.Mesh(res.petalGeo, petalMats[i % 2]);
    const sx = (Math.random() - 0.5) * 3.8;
    const sy = 0.6 + Math.random() * 3.9;
    const sz = (Math.random() - 0.5) * 1.9;
    pMesh.position.set(sx, sy, sz);
    group.add(pMesh);
    petals.push({
      mesh: pMesh,
      baseX: sx,
      y: sy,
      baseZ: sz,
      fallSpeed: 0.42 + Math.random() * 0.36,
      phase: Math.random() * TAU
    });
  }

  return {
    kind: 'sakura_arch',
    group,
    update(dt, t) {
      for (const b of bulbs) {
        const pulse = 0.72 + 0.34 * Math.sin(t * 2.6 + b.phase);
        b.halo.scale.setScalar(pulse);
        b.halo.material.opacity = 0.24 + 0.22 * pulse;
      }
      for (const pt of petals) {
        pt.y -= pt.fallSpeed * dt;
        if (pt.y < 0.25) pt.y = 4.35 + Math.random() * 0.4;
        pt.mesh.position.x = pt.baseX + Math.sin(t * 1.4 + pt.phase) * 0.45;
        pt.mesh.position.y = pt.y;
        pt.mesh.position.z = pt.baseZ + Math.cos(t * 1.1 + pt.phase) * 0.32;
        pt.mesh.rotation.set(t * 1.5 + pt.phase, t * 1.1 + pt.phase, t * 0.8);
      }
    }
  };
}

function buildStarCampProp(place) {
  const res = ensureSharedResources();
  const group = new T.Group();
  group.name = 'worldToys:star_camp';
  group.position.set(place.x, place.worldY, place.z);
  group.rotation.y = -place.yaw;

  const shadow = new T.Mesh(res.shadowGeo, res.shadowMat);
  shadow.scale.set(7.4, 1, 6.4);
  shadow.position.y = 0.015;
  group.add(shadow);

  const canvasMat = new T.MeshStandardMaterial({ color: 0xf7f1e3, roughness: 0.84, side: T.DoubleSide });
  const trimCanvasMat = new T.MeshStandardMaterial({ color: 0xdccbb1, roughness: 0.86, side: T.DoubleSide });
  const woodMat = new T.MeshStandardMaterial({ color: 0x8f623d, roughness: 0.76 });
  const darkWoodMat = new T.MeshStandardMaterial({ color: 0x4f3624, roughness: 0.85 });
  const stoneMat = new T.MeshStandardMaterial({ color: 0x8b8e93, roughness: 0.88 });
  const rugMat = new T.MeshStandardMaterial({ color: 0xd69f74, roughness: 0.9 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xd4a957, metalness: 0.72, roughness: 0.28 });
  const metalPoleMat = new T.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.55, roughness: 0.38 });
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff0b5 });

  // Cream glamping canopy tent (back half z = -1.65)
  const tentZ = -1.65;
  const rug = new T.Mesh(new T.BoxGeometry(3.2, 0.03, 2.3), rugMat);
  rug.position.set(0, 0.02, tentZ + 0.2);
  group.add(rug);

  // Two pitched canvas roof panels forming sleek A-frame glamping canopy
  for (const side of [-1, 1]) {
    const slopePanel = new T.Mesh(new T.PlaneGeometry(2.35, 3.1), canvasMat);
    slopePanel.position.set(side * 0.94, 1.98, tentZ);
    slopePanel.rotation.x = -PI * 0.5;
    slopePanel.rotation.y = side * 0.42;
    group.add(slopePanel);
  }
  // Ridge pole & 2 main cedar support poles
  const ridge = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 3.3, 8), woodMat);
  ridge.rotation.x = PI * 0.5;
  ridge.position.set(0, 2.44, tentZ);
  group.add(ridge);

  for (const pz of [tentZ - 1.48, tentZ + 1.48]) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.05, 0.055, 2.5, 8), woodMat);
    pole.position.set(0, 1.25, pz);
    group.add(pole);
  }
  // 4 low corner side poles
  for (const sx of [-1.96, 1.96]) {
    for (const sz of [tentZ - 1.45, tentZ + 1.45]) {
      const sp = new T.Mesh(new T.CylinderGeometry(0.032, 0.035, 1.56, 8), woodMat);
      sp.position.set(sx, 0.78, sz);
      group.add(sp);
    }
  }
  // Low camp table & glowing brass lantern inside canopy
  const tableTop = new T.Mesh(new T.BoxGeometry(0.95, 0.05, 0.58), woodMat);
  tableTop.position.set(0, 0.42, tentZ + 0.15);
  group.add(tableTop);
  for (const lx of [-0.38, 0.38]) {
    for (const lz of [-0.22, 0.22]) {
      const leg = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.42, 6), woodMat);
      leg.position.set(lx, 0.21, tentZ + 0.15 + lz);
      group.add(leg);
    }
  }
  const lanternBody = new T.Mesh(new T.CylinderGeometry(0.075, 0.085, 0.18, 10), bulbMat);
  lanternBody.position.set(0.18, 0.55, tentZ + 0.15);
  const lanternCap = new T.Mesh(new T.ConeGeometry(0.12, 0.07, 10), brassMat);
  lanternCap.position.set(0.18, 0.66, tentZ + 0.15);
  group.add(lanternBody, lanternCap);

  // Two folding camp chairs facing the campfire
  const chairSpecs = [
    { x: -1.68, z: 0.85, rotY: 0.78 },
    { x: 1.68, z: 0.85, rotY: -0.78 }
  ];
  for (const cs of chairSpecs) {
    const ch = new T.Group();
    ch.position.set(cs.x, 0, cs.z);
    ch.rotation.y = cs.rotY;
    const seat = new T.Mesh(new T.BoxGeometry(0.62, 0.05, 0.54), trimCanvasMat);
    seat.position.set(0, 0.44, 0);
    seat.rotation.x = -0.12;
    const back = new T.Mesh(new T.BoxGeometry(0.62, 0.58, 0.05), canvasMat);
    back.position.set(0, 0.74, -0.26);
    back.rotation.x = -0.22;
    ch.add(seat, back);
    for (const sx of [-0.28, 0.28]) {
      const arm = new T.Mesh(new T.BoxGeometry(0.05, 0.04, 0.52), woodMat);
      arm.position.set(sx, 0.62, -0.02);
      const legF = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.64, 6), woodMat);
      legF.position.set(sx, 0.31, 0.14);
      legF.rotation.x = -0.28;
      const legB = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.64, 6), woodMat);
      legB.position.set(sx, 0.31, -0.14);
      legB.rotation.x = 0.28;
      ch.add(arm, legF, legB);
    }
    group.add(ch);
  }

  // Central stone-ringed glowing campfire (z = 1.15)
  const fireZ = 1.15;
  const fireGroup = new T.Group();
  fireGroup.position.set(0, 0, fireZ);
  group.add(fireGroup);

  const stoneGeo = new T.DodecahedronGeometry(0.14, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const st = new T.Mesh(stoneGeo, stoneMat);
    st.position.set(Math.cos(a) * 0.56, 0.09, Math.sin(a) * 0.56);
    st.scale.set(1.1, 0.72, 0.95);
    fireGroup.add(st);
  }
  for (let i = 0; i < 4; i++) {
    const log = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 0.78, 7), darkWoodMat);
    log.position.y = 0.14;
    log.rotation.z = PI * 0.38;
    log.rotation.y = (i / 4) * PI + 0.2;
    fireGroup.add(log);
  }
  const emberBed = new T.Mesh(
    new T.CircleGeometry(0.46, 14),
    new T.MeshBasicMaterial({ color: 0xff6b24 })
  );
  emberBed.rotation.x = -PI * 0.5;
  emberBed.position.y = 0.04;
  fireGroup.add(emberBed);

  // 5 animated flame tongues
  const flames = [];
  const flameSpecs = [
    { x: 0, z: 0, r: 0.22, h: 0.78, col: 0xff6d1f },
    { x: 0.13, z: 0.08, r: 0.15, h: 0.56, col: 0xff9b26 },
    { x: -0.14, z: 0.06, r: 0.15, h: 0.6, col: 0xff851b },
    { x: 0.05, z: -0.12, r: 0.14, h: 0.52, col: 0xffb833 },
    { x: 0, z: 0.02, r: 0.11, h: 0.44, col: 0xfff099 }
  ];
  flameSpecs.forEach((fs, idx) => {
    const mat = new T.MeshBasicMaterial({
      color: fs.col,
      transparent: true,
      opacity: 0.88
    });
    const cone = new T.Mesh(new T.ConeGeometry(fs.r, fs.h, 8), mat);
    cone.position.set(fs.x, 0.18 + fs.h * 0.42, fs.z);
    fireGroup.add(cone);
    flames.push({ mesh: cone, baseY: 0.18 + fs.h * 0.42, baseH: fs.h, phase: idx * 1.4 });
  });

  // Rising warm campfire embers
  const embers = [];
  const emberGeo = new T.OctahedronGeometry(0.032, 0);
  const emberMat = new T.MeshBasicMaterial({ color: 0xffcf66 });
  for (let i = 0; i < 10; i++) {
    const em = new T.Mesh(emberGeo, emberMat);
    const ey = 0.3 + Math.random() * 1.5;
    em.position.set((Math.random() - 0.5) * 0.4, ey, (Math.random() - 0.5) * 0.4);
    fireGroup.add(em);
    embers.push({ mesh: em, y: ey, speed: 0.65 + Math.random() * 0.55, phase: Math.random() * TAU });
  }

  // Soft warm PointLight for campfire glow
  const fireLight = new T.PointLight(0xffa448, 2.2, 11, 1.8);
  fireLight.position.set(0, 0.9, fireZ);
  group.add(fireLight);

  // 4 glowing fairy-light perimeter poles with catenary warm bulb strings
  const poleCoords = [
    [-2.75, -0.35],
    [2.75, -0.35],
    [2.55, 2.25],
    [-2.55, 2.25]
  ];
  const cordMat = new T.MeshBasicMaterial({ color: 0x3b3d42 });
  const bulbGeo = new T.SphereGeometry(0.055, 8, 6);
  const campBulbs = [];

  for (const [px, pz] of poleCoords) {
    const pole = new T.Mesh(new T.CylinderGeometry(0.028, 0.035, 2.25, 8), metalPoleMat);
    pole.position.set(px, 1.125, pz);
    const finial = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), brassMat);
    finial.position.set(px, 2.26, pz);
    group.add(pole, finial);
  }
  const stringPairs = [[0, 1], [1, 2], [2, 3], [3, 0]];
  for (const [aIdx, bIdx] of stringPairs) {
    const [ax, az] = poleCoords[aIdx];
    const [bx, bz] = poleCoords[bIdx];
    const mid = new T.Vector3((ax + bx) * 0.5, 1.88, (az + bz) * 0.5);
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(ax, 2.2, az),
      mid,
      new T.Vector3(bx, 2.2, bz)
    ]);
    group.add(new T.Mesh(new T.TubeGeometry(curve, 12, 0.008, 5, false), cordMat));
    for (let k = 1; k <= 5; k++) {
      const pt = curve.getPoint(k / 6);
      const b = new T.Mesh(bulbGeo, bulbMat);
      b.position.set(pt.x, pt.y - 0.04, pt.z);
      group.add(b);
      campBulbs.push({ mesh: b, phase: k * 0.8 + aIdx });
    }
  }

  return {
    kind: 'star_camp',
    group,
    update(dt, t) {
      // Animate flickering flame tongues & warm light
      for (const fl of flames) {
        const flick = 0.82 + 0.28 * Math.sin(t * 11.5 + fl.phase) + 0.12 * Math.cos(t * 17.3 + fl.phase * 2);
        fl.mesh.scale.set(0.88 + 0.16 * Math.sin(t * 9 + fl.phase), flick, 0.88 + 0.16 * Math.cos(t * 8.5 + fl.phase));
        fl.mesh.position.y = 0.16 + fl.baseH * 0.42 * flick;
        fl.mesh.rotation.z = Math.sin(t * 7.2 + fl.phase) * 0.12;
      }
      fireLight.intensity = 1.9 + 0.55 * Math.sin(t * 10.2) + 0.25 * Math.cos(t * 16.4);

      for (const em of embers) {
        em.y += em.speed * dt;
        if (em.y > 2.05) em.y = 0.28;
        const life = 1 - (em.y - 0.28) / 1.77;
        em.mesh.position.set(Math.sin(t * 2.4 + em.phase) * 0.28, em.y, Math.cos(t * 2.1 + em.phase) * 0.28);
        em.mesh.scale.setScalar(Math.max(0.15, life));
      }

      for (const b of campBulbs) {
        b.mesh.scale.setScalar(0.88 + 0.18 * Math.sin(t * 2.2 + b.phase));
      }
    }
  };
}

function buildFountainStageProp(place) {
  const res = ensureSharedResources();
  const group = new T.Group();
  group.name = 'worldToys:fountain_stage';
  group.position.set(place.x, place.worldY, place.z);

  const shadow = new T.Mesh(res.shadowGeo, res.shadowMat);
  shadow.scale.set(5.4, 1, 5.4);
  shadow.position.y = 0.015;
  group.add(shadow);

  const graniteMat = new T.MeshStandardMaterial({ color: 0xe9eaec, roughness: 0.58, metalness: 0.06 });
  const trimStoneMat = new T.MeshStandardMaterial({ color: 0xf6f6f7, roughness: 0.45, metalness: 0.08 });
  const bronzeMat = new T.MeshStandardMaterial({ color: 0x9c835d, roughness: 0.32, metalness: 0.72 });
  const waterMat = new T.MeshStandardMaterial({
    color: 0x56c5e8,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.84
  });

  // Tiered octagonal stone fountain basin
  const stepBase = new T.Mesh(new T.CylinderGeometry(2.38, 2.48, 0.16, 8), graniteMat);
  stepBase.position.y = 0.08;
  group.add(stepBase);

  const basinWall = new T.Mesh(new T.CylinderGeometry(2.08, 2.18, 0.56, 8), graniteMat);
  basinWall.position.y = 0.42;
  group.add(basinWall);

  const rimTorus = new T.Mesh(new T.TorusGeometry(2.04, 0.12, 8, 8), trimStoneMat);
  rimTorus.rotation.x = PI * 0.5;
  rimTorus.position.y = 0.7;
  group.add(rimTorus);

  // Shimmering aqua water pool
  const waterPool = new T.Mesh(new T.CylinderGeometry(1.94, 1.94, 0.08, 16), waterMat);
  waterPool.position.y = 0.62;
  group.add(waterPool);

  // Raised center pedestal & lotus bowl & bronze nozzle spire
  const centerPed = new T.Mesh(new T.CylinderGeometry(0.42, 0.58, 0.82, 12), trimStoneMat);
  centerPed.position.y = 0.92;
  group.add(centerPed);

  const upperBowl = new T.Mesh(new T.CylinderGeometry(0.92, 0.46, 0.24, 12), trimStoneMat);
  upperBowl.position.y = 1.38;
  group.add(upperBowl);

  const spire = new T.Mesh(new T.CylinderGeometry(0.08, 0.18, 0.64, 10), bronzeMat);
  spire.position.y = 1.76;
  group.add(spire);

  // 8 rainbow underwater uplight lenses pulsing to music beat
  const rainbowHexes = [0x38b6ff, 0x72efdd, 0xffe066, 0xff9ebb, 0xc77dff, 0x4cc9f0, 0x80ed99, 0xffb703];
  const ledMats = [];
  const ledGeo = new T.CircleGeometry(0.16, 12);
  ledGeo.rotateX(-PI * 0.5);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const mat = new T.MeshBasicMaterial({
      color: rainbowHexes[i],
      transparent: true,
      opacity: 0.85
    });
    const led = new T.Mesh(ledGeo, mat);
    led.position.set(Math.cos(a) * 1.35, 0.675, Math.sin(a) * 1.35);
    group.add(led);
    ledMats.push({ mat, hueBase: i / 8 });
  }

  // 24 animated arcing shimmering water-droplet particles pulsing with music beat
  const droplets = [];
  for (let i = 0; i < 24; i++) {
    const ringTier = i < 12 ? 0 : 1; // 12 outer rainbow arcs + 12 high crown arcs
    const streamIdx = i % 12;
    const angle = (streamIdx / 12) * TAU;
    const mat = new T.MeshBasicMaterial({
      color: rainbowHexes[i % rainbowHexes.length],
      transparent: true,
      opacity: 0.88
    });
    const drop = new T.Mesh(res.dropletGeo, mat);
    group.add(drop);
    droplets.push({
      mesh: drop,
      mat,
      angle,
      tier: ringTier,
      phase: (i / 24) + (streamIdx % 3) * 0.17
    });
  }

  return {
    kind: 'fountain_stage',
    group,
    update(dt, t) {
      // Musical 116 BPM beat envelope
      const beatFreq = 116 / 60;
      const beat = Math.pow(0.5 + 0.5 * Math.sin(t * beatFreq * TAU), 1.7);
      const melody = 0.5 + 0.5 * Math.sin(t * 1.65);

      for (const l of ledMats) {
        _color.setHSL((l.hueBase + t * 0.16) % 1, 0.82, 0.64);
        l.mat.color.copy(_color);
        l.mat.opacity = 0.52 + 0.44 * beat;
      }

      for (const d of droplets) {
        const u = (t * (d.tier === 0 ? 0.92 : 1.08) + d.phase) % 1;
        if (d.tier === 0) {
          // Outer basin jets arcing inward/outward
          const startR = 1.42;
          const endR = 0.55;
          const r = startR + (endR - startR) * u;
          const peakH = 1.55 + beat * 1.05 + melody * 0.35;
          const y = 0.72 + 4 * peakH * u * (1 - u);
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
        } else {
          // High central spire jets arcing outward into basin
          const r = 0.12 + 1.48 * u;
          const peakH = 1.85 + beat * 1.35;
          const y = 2.02 * (1 - u) + 0.68 * u + 4 * peakH * u * (1 - u) * 0.65;
          d.mesh.position.set(Math.cos(d.angle) * r, y, Math.sin(d.angle) * r);
        }
        const sz = 0.7 + 0.75 * Math.sin(u * PI) * (0.8 + 0.35 * beat);
        d.mesh.scale.set(sz * 0.85, sz * 1.35, sz * 0.85);
        _color.setHSL(((d.angle / TAU) + t * 0.18 + u * 0.15) % 1, 0.68, 0.78);
        d.mat.color.copy(_color);
      }
    }
  };
}

function spawnBalloonRelease() {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return 0;

  const place = samplePlacement(3.0);
  const macaronPalette = [
    0xff9ebb, // blush rose
    0xa3e4d7, // mint cream
    0x8ecae6, // sky azure
    0xffe08a, // buttercup lemon
    0xcdb4db, // lavender mist
    0xffb48f, // peach coral
    0xb8e0d2, // seafoam
    0xffd6e0  // cotton pink
  ];
  const ribbonMat = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.78,
    side: T.DoubleSide
  });

  // Recycle oldest balloons if exceeding cap
  while (balloons.length + 28 > MAX_BALLOONS && balloons.length > 0) {
    const old = balloons.shift();
    disposeGroup(old.group);
    root.remove(old.group);
  }

  for (let i = 0; i < 28; i++) {
    const bg = new T.Group();
    const angle = Math.random() * TAU;
    const rad = Math.sqrt(Math.random()) * 2.1;
    const bx = place.x + Math.cos(angle) * rad;
    const bz = place.z + Math.sin(angle) * rad;
    const by = place.worldY + 0.75 + Math.random() * 1.45;
    bg.position.set(bx, by, bz);

    const hex = macaronPalette[i % macaronPalette.length];
    const mat = new T.MeshStandardMaterial({
      color: hex,
      roughness: 0.18,
      metalness: 0.08,
      transparent: true,
      opacity: 0.96
    });
    const body = new T.Mesh(res.balloonGeo, mat);
    body.scale.set(0.92, 1.14, 0.92);
    bg.add(body);

    const knot = new T.Mesh(res.balloonKnotGeo, mat);
    knot.position.y = -0.38;
    bg.add(knot);

    // Fluttering curly ribbon below knot
    const rPts = [
      new T.Vector3(0, -0.4, 0),
      new T.Vector3(0.05, -0.68, 0.03),
      new T.Vector3(-0.04, -0.98, -0.02),
      new T.Vector3(0.03, -1.28, 0.04)
    ];
    const ribbon = new T.Mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(rPts), 8, 0.009, 4, false),
      ribbonMat
    );
    bg.add(ribbon);

    const scale = 0.84 + Math.random() * 0.34;
    bg.scale.setScalar(scale);
    root.add(bg);

    balloons.push({
      group: bg,
      mat,
      ribbon,
      riseSpeed: 1.45 + Math.random() * 1.25,
      driftX: (Math.random() - 0.35) * 0.7,
      driftZ: (Math.random() - 0.5) * 0.7,
      phase: Math.random() * TAU,
      age: 0,
      maxAge: 24 + Math.random() * 6
    });
  }

  playToySfx('balloons');
  notifyToast('已放飞 28 只马卡龙氦气球！抬头欣赏大丰蓝天', 2600);
  markDirty();
  if (modalOpen) renderModal();
  return 28;
}

export function spawnSceneProp(kind) {
  const root = ensureRoot();
  if (!root) return null;

  if (kind === 'balloon_release') {
    const count = spawnBalloonRelease();
    return { kind, count };
  }

  if (sceneProps.length >= MAX_SCENE_PROPS) {
    const oldest = sceneProps.shift();
    disposeGroup(oldest.group);
    root.remove(oldest.group);
  }

  let prop = null;
  let label = '';
  if (kind === 'sakura_arch') {
    prop = buildSakuraArchProp(samplePlacement(4.4));
    label = '繁花爱心打卡拱门';
  } else if (kind === 'star_camp') {
    prop = buildStarCampProp(samplePlacement(5.2));
    label = '星空露营天幕与暖灯营地';
  } else if (kind === 'fountain_stage') {
    prop = buildFountainStageProp(samplePlacement(5.0));
    label = '街头彩虹音乐喷泉';
  } else {
    return null;
  }

  root.add(prop.group);
  sceneProps.push(prop);
  playToySfx('place');
  notifyToast(`已搭建「${label}」，快打开拍照模式打卡吧！`, 2600);
  markDirty();
  if (modalOpen) renderModal();
  return { kind, totalProps: sceneProps.length };
}

function disposeGroup(group) {
  if (!group) return;
  const res = sharedRes;
  const sharedGeos = new Set(res ? [
    res.shadowGeo, res.sparkGeo, res.shockRingGeo, res.shockTorusGeo,
    res.bubbleGeo, res.popRingGeo, res.petalGeo, res.fireflyGeo,
    res.confettiGeo, res.dropletGeo, res.balloonGeo, res.balloonKnotGeo, res.moteGeo
  ] : []);
  const sharedMats = new Set(res ? [res.shadowMat, res.bubbleMat] : []);

  group.traverse(obj => {
    if (obj.geometry && !sharedGeos.has(obj.geometry)) {
      obj.geometry.dispose?.();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && !sharedMats.has(m)) {
          if (m.map && m.map !== res?.signTex) m.map.dispose?.();
          m.dispose?.();
        }
      }
    }
  });
}

export function clearAllProps() {
  const root = ensureRoot();
  if (!root) return 0;
  const cleared = jumpPads.length + sceneProps.length + balloons.length;

  while (jumpPads.length) {
    const pad = jumpPads.pop();
    disposeGroup(pad.group);
    root.remove(pad.group);
  }
  while (sceneProps.length) {
    const sp = sceneProps.pop();
    disposeGroup(sp.group);
    root.remove(sp.group);
  }
  while (balloons.length) {
    const b = balloons.pop();
    disposeGroup(b.group);
    root.remove(b.group);
  }
  while (shockwaves.length) {
    const w = shockwaves.pop();
    w.mats.forEach(m => m.dispose?.());
    root.remove(w.group);
  }
  while (sparkParticles.length) {
    const sp = sparkParticles.pop();
    sp.mat.dispose?.();
    root.remove(sp.mesh);
  }

  if (cleared > 0) {
    playToySfx('clear');
    notifyToast(`已收回全部 ${cleared} 件场景道具与打卡造景`, 2200);
  } else {
    notifyToast('当前场景暂未摆放道具与造景', 1800);
  }
  markDirty();
  if (modalOpen) renderModal();
  return cleared;
}

// ---------- 3. 3D Iridescent Rainbow Bubble Gun (七彩泡泡枪) ----------
function emitOneBubble(origin) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;

  if (bubbles.length >= MAX_BUBBLES) {
    const old = bubbles.shift();
    root.remove(old.mesh);
  }

  const mesh = new T.Mesh(res.bubbleGeo, res.bubbleMat);
  const radius = 0.085 + Math.random() * 0.14;
  mesh.scale.setScalar(radius);

  const spread = (Math.random() - 0.5) * 0.72;
  const elev = 0.15 + (Math.random() - 0.35) * 0.55;
  const yaw = origin.yaw + spread;
  const speed = 2.6 + Math.random() * 2.4;

  mesh.position.set(
    origin.x + (Math.random() - 0.5) * 0.28,
    origin.y + (Math.random() - 0.5) * 0.24,
    origin.z + (Math.random() - 0.5) * 0.28
  );
  root.add(mesh);

  bubbles.push({
    mesh,
    baseRadius: radius,
    vx: Math.sin(yaw) * speed,
    vy: elev * speed + 0.45,
    vz: -Math.cos(yaw) * speed,
    breezeX: 0.48 + Math.random() * 0.35,
    breezeZ: (Math.random() - 0.5) * 0.45,
    phase: Math.random() * TAU,
    age: 0,
    maxAge: 4.8 + Math.random() * 3.4
  });
}

function spawnBubblePopRing(pos, radius) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;
  const mat = new T.MeshBasicMaterial({
    color: 0xd8f3ff,
    transparent: true,
    opacity: 0.7,
    side: T.DoubleSide,
    depthWrite: false
  });
  const mesh = new T.Mesh(res.popRingGeo, mat);
  mesh.position.copy(pos);
  mesh.rotation.set(Math.random() * PI, Math.random() * PI, 0);
  mesh.scale.setScalar(radius * 1.1);
  root.add(mesh);
  bubblePopRings.push({ mesh, mat, baseR: radius, age: 0, maxAge: 0.28 });
}

export function burstBubbles() {
  ensureRoot();
  const p = getPlayer();
  const px = p?.x ?? 12.1;
  const pz = p?.z ?? 16.7;
  const ph = p?.h ?? 0;
  const yaw = p?.yaw ?? 0;
  const fx = Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const origin = {
    x: px + fx * 0.85,
    y: terrainY(px, pz) + ph + 1.25 * currentPlayerScale,
    z: pz + fz * 0.85,
    yaw
  };

  // Emit 10 immediately and stagger the remaining 26 over 0.48s for a lush bubble stream
  for (let i = 0; i < 10; i++) emitOneBubble(origin);
  for (let i = 0; i < 26; i++) {
    pendingBubbleQueue.push({ delay: 0.018 * (i + 1) });
  }

  playToySfx('bubbles');
  notifyToast('发射 36 枚七彩彩虹泡泡！', 1600);
  markDirty();
  return 36;
}

// ---------- 4. Body Size Magic (体型魔法) ----------
export function setPlayerScale(scale) {
  const numeric = Number(scale);
  if (!Number.isFinite(numeric)) return currentPlayerScale;
  const clamped = clamp(numeric, 0.35, 3.2);
  targetPlayerScale = clamped;

  if (clamped < 0.75) {
    playToySfx('scale_mini');
    notifyToast('体型魔法：迷你小人模式 (0.48x) 已启动', 2200);
  } else if (clamped > 1.6) {
    playToySfx('scale_giant');
    notifyToast('体型魔法：巨人模式 (2.6x) 已启动', 2200);
  } else {
    playToySfx('scale_normal');
    notifyToast('已恢复正常体型 (1.0x)', 1800);
  }
  markDirty();
  if (modalOpen) renderModal();
  return targetPlayerScale;
}

export function worldToysPlayerScale() {
  return currentPlayerScale;
}

function getTravellerGroup() {
  if (typeof deps.getTraveller === 'function') {
    const t = deps.getTraveller();
    if (t) return t;
  }
  if (cachedTraveller && cachedTraveller.parent) return cachedTraveller;
  const sc = getScene();
  if (!sc) return null;
  cachedTraveller = sc.getObjectByName('traveller') || null;
  return cachedTraveller;
}

// ---------- 5. Lunar Low Gravity Mode (月球低重力 0.28G) ----------
export function setLowGravity(on) {
  const next = !!on;
  if (lowGravity === next) {
    if (modalOpen) renderModal();
    return lowGravity;
  }
  lowGravity = next;
  playToySfx(lowGravity ? 'lunar_on' : 'lunar_off');
  notifyToast(
    lowGravity ? '月球低重力漫步 (0.28G) 已开启，按空格体验漫步云端！' : '已恢复标准地球重力 (1.0G)',
    2500
  );
  markDirty();
  if (modalOpen) renderModal();
  return lowGravity;
}

export function worldToysGravityScale() {
  return lowGravity ? 0.28 : 1.0;
}

// ---------- 6. Ambient Atmosphere Magic (72 Orbiting 3D Particles) ----------
function ensureAmbientPools() {
  if (ambientPools) return ambientPools;
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return null;

  ambientSeeds = Array.from({ length: AMBIENT_COUNT }, (_, i) => ({
    angle: (i / AMBIENT_COUNT) * TAU + Math.random() * 0.4,
    radius: 1.5 + Math.sqrt(Math.random()) * 9.8,
    height: 0.4 + Math.random() * 5.8,
    speed: 0.24 + Math.random() * 0.44,
    bobSpeed: 0.9 + Math.random() * 1.4,
    spinSpeed: 1.1 + Math.random() * 2.2,
    phase: Math.random() * TAU,
    scale: 0.72 + Math.random() * 0.72
  }));

  const sakuraMat = new T.MeshBasicMaterial({
    color: 0xffffff,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.92
  });
  const sakuraMesh = new T.InstancedMesh(res.petalGeo, sakuraMat, AMBIENT_COUNT);
  sakuraMesh.frustumCulled = false;
  sakuraMesh.visible = false;
  const sakuraPalette = [0xffb7ce, 0xffd1e0, 0xffeef4, 0xff9fbe, 0xfff5f8];
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    _color.setHex(sakuraPalette[i % sakuraPalette.length]);
    sakuraMesh.setColorAt(i, _color);
  }
  if (sakuraMesh.instanceColor) sakuraMesh.instanceColor.needsUpdate = true;

  const fireflyMat = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92
  });
  const fireflyMesh = new T.InstancedMesh(res.fireflyGeo, fireflyMat, AMBIENT_COUNT);
  fireflyMesh.frustumCulled = false;
  fireflyMesh.visible = false;
  const fireflyPalette = [0xffe766, 0xd8ff72, 0xffd15c, 0xc3ff99, 0xfff5a8];
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    _color.setHex(fireflyPalette[i % fireflyPalette.length]);
    fireflyMesh.setColorAt(i, _color);
  }
  if (fireflyMesh.instanceColor) fireflyMesh.instanceColor.needsUpdate = true;

  const confettiMat = new T.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.55
  });
  const confettiMesh = new T.InstancedMesh(res.confettiGeo, confettiMat, AMBIENT_COUNT);
  confettiMesh.frustumCulled = false;
  confettiMesh.visible = false;
  const confettiPalette = [0x0066cc, 0x38b6ff, 0xff8fab, 0xffd166, 0x72efdd, 0xb388eb];
  for (let i = 0; i < AMBIENT_COUNT; i++) {
    _color.setHex(confettiPalette[i % confettiPalette.length]);
    confettiMesh.setColorAt(i, _color);
  }
  if (confettiMesh.instanceColor) confettiMesh.instanceColor.needsUpdate = true;

  root.add(sakuraMesh, fireflyMesh, confettiMesh);
  ambientPools = { sakura: sakuraMesh, fireflies: fireflyMesh, confetti: confettiMesh };
  return ambientPools;
}

export function setAmbientMagic(mode) {
  const valid = ['none', 'sakura', 'fireflies', 'confetti'].includes(mode) ? mode : 'none';
  ambientMode = valid;
  const pools = ensureAmbientPools();
  if (pools) {
    pools.sakura.visible = valid === 'sakura';
    pools.fireflies.visible = valid === 'fireflies';
    pools.confetti.visible = valid === 'confetti';
  }
  const labelMap = {
    none: '已关闭氛围粒子魔法',
    sakura: '氛围魔法：漫天樱花雨已开启',
    fireflies: '氛围魔法：漫天萤火虫已开启',
    confetti: '氛围魔法：庆典彩带飘舞已开启'
  };
  playToySfx(valid === 'none' ? 'clear' : 'place');
  notifyToast(labelMap[valid], 2200);
  markDirty();
  if (modalOpen) renderModal();
  return ambientMode;
}

function updateAmbientMagic(dt, p, t) {
  if (ambientMode === 'none') return;
  const pools = ensureAmbientPools();
  if (!pools || !ambientSeeds) return;

  const cx = p.x || 0;
  const cz = p.z || 0;
  const baseY = terrainY(cx, cz) + (p.h || 0);
  const mesh = pools[ambientMode];
  if (!mesh) return;

  for (let i = 0; i < AMBIENT_COUNT; i++) {
    const s = ambientSeeds[i];
    if (ambientMode === 'sakura') {
      const fall = ((s.height - t * (0.45 + s.speed * 0.55)) % 6.2 + 6.2) % 6.2;
      const orb = s.angle + t * 0.14 * s.speed;
      const rx = cx + Math.cos(orb) * s.radius + Math.sin(t * 1.2 + s.phase) * 0.6;
      const rz = cz + Math.sin(orb) * s.radius + Math.cos(t * 1.0 + s.phase) * 0.6;
      _dummy.position.set(rx, baseY + 0.25 + fall, rz);
      _dummy.rotation.set(t * s.spinSpeed + s.phase, t * 0.8 + s.phase, Math.sin(t * 2 + s.phase));
      _dummy.scale.setScalar(s.scale * 1.15);
    } else if (ambientMode === 'fireflies') {
      const orb = s.angle + Math.sin(t * 0.28 * s.speed + s.phase) * 0.85;
      const rad = s.radius * (0.78 + 0.22 * Math.sin(t * 0.45 + s.phase));
      const rx = cx + Math.cos(orb) * rad;
      const rz = cz + Math.sin(orb) * rad;
      const ry = baseY + 0.45 + (s.height % 4.4) + Math.sin(t * s.bobSpeed + s.phase) * 0.55;
      const glow = 0.42 + 0.92 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + s.phase * 2.0), 2.0);
      _dummy.position.set(rx, ry, rz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.setScalar(s.scale * glow);
    } else if (ambientMode === 'confetti') {
      const fall = ((s.height - t * (0.68 + s.speed * 0.72)) % 6.6 + 6.6) % 6.6;
      const orb = s.angle + t * 0.32 * s.speed;
      const rx = cx + Math.cos(orb) * s.radius + Math.sin(t * 2.1 + s.phase) * 0.45;
      const rz = cz + Math.sin(orb) * s.radius + Math.cos(t * 1.8 + s.phase) * 0.45;
      _dummy.position.set(rx, baseY + 0.25 + fall, rz);
      _dummy.rotation.set(t * s.spinSpeed * 2.1, t * s.spinSpeed * 1.4, t * s.spinSpeed + s.phase);
      _dummy.scale.setScalar(s.scale);
    }
    _dummy.updateMatrix();
    mesh.setMatrixAt(i, _dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

// ---------- Frame Update Loop ----------
export function worldToysFrame(dt, p, drive, sim) {
  if (!initialized) initWorldToys(deps);
  if (!p || !Number.isFinite(dt)) return;
  const stepDt = clamp(dt, 0, 0.085);
  lastPlayer = p;
  lastDrive = drive || null;
  lastSim = sim || defaultSim;
  const t = Number.isFinite(lastSim?.time) ? lastSim.time : performance.now() * 0.001;

  // 1. Update shared bubble iridescent shader clock
  if (sharedRes?.bubbleMat) {
    sharedRes.bubbleMat.uniforms.uTime.value = t;
  }

  // 2. Smoothly apply Body Size Magic to traveller group + eye height
  const scaleDiff = targetPlayerScale - currentPlayerScale;
  if (Math.abs(scaleDiff) > 0.0005) {
    currentPlayerScale += scaleDiff * (1 - Math.exp(-stepDt * 8.5));
    if (Math.abs(targetPlayerScale - currentPlayerScale) < 0.001) {
      currentPlayerScale = targetPlayerScale;
    }
    markDirty();
  }
  const traveller = getTravellerGroup();
  if (traveller) {
    const inVehicle = !!(drive && drive.mode && drive.mode !== 5);
    const rigScale = inVehicle ? 1.0 : currentPlayerScale;
    if (Math.abs(traveller.scale.x - rigScale) > 0.0005) {
      traveller.scale.setScalar(rigScale);
    }
  }
  if (!deps.handlesEyeScale && (!drive || !drive.mode) && !p.climbing && Math.abs(currentPlayerScale - 1.0) > 0.002) {
    const baseEye = (p.h || 0) + 1.72 * currentPlayerScale;
    p.eye = baseEye;
  }

  // 3. Process Jump Pads animation & player/vehicle launch detection
  for (const pad of jumpPads) {
    if (pad.cooldown > 0) pad.cooldown = Math.max(0, pad.cooldown - stepDt);
    if (pad.recoil > 0) {
      pad.recoil = Math.max(0, pad.recoil - stepDt * 3.8);
      pad.springPlate.position.y = 0.12 + Math.sin(pad.recoil * PI) * 0.24;
    } else {
      pad.springPlate.position.y = 0.12;
    }

    // Floating holographic upward rings animation
    pad.chevrons.forEach((ring, idx) => {
      const cycle = ((t * 1.05 + idx / 3 + pad.phase) % 1);
      ring.position.y = 0.24 + cycle * 1.15;
      ring.scale.setScalar(0.85 + cycle * 0.32);
      ring.material.opacity = Math.sin(cycle * PI) * 0.72;
    });
    const pulse = 0.85 + 0.35 * Math.sin(t * 4.2 + pad.phase);
    pad.energyCore.material.emissiveIntensity = 0.8 + 0.45 * pulse;

    // Trigger launch when player walks/sprints/rides within 2.1m
    if (pad.cooldown <= 0) {
      const dx = (p.x || 0) - pad.x;
      const dz = (p.z || 0) - pad.z;
      const distSq = dx * dx + dz * dz;
      const dy = Math.abs((p.h || 0) - pad.localH);
      if (distSq <= 2.1 * 2.1 && dy < 2.5) {
        triggerJumpPad(pad, p, drive);
      }
    }
  }

  // 4. Update Shockwave Rings & Spark Particles
  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const w = shockwaves[i];
    w.age += stepDt;
    const u = w.age / w.maxAge;
    if (u >= 1) {
      w.mats.forEach(m => m.dispose?.());
      rootGroup?.remove(w.group);
      shockwaves.splice(i, 1);
      continue;
    }
    const easeOut = 1 - Math.pow(1 - u, 2.5);
    const sc = 0.9 + easeOut * 4.4;
    w.group.scale.set(sc, 1, sc);
    w.group.position.y += stepDt * 1.2;
    const fade = 1 - u;
    w.mats[0].opacity = 0.86 * fade;
    w.mats[1].opacity = 0.82 * fade;
  }

  for (let i = sparkParticles.length - 1; i >= 0; i--) {
    const sp = sparkParticles[i];
    sp.age += stepDt;
    const u = sp.age / sp.maxAge;
    if (u >= 1) {
      sp.mat.dispose?.();
      rootGroup?.remove(sp.mesh);
      sparkParticles.splice(i, 1);
      continue;
    }
    sp.vy -= 13.5 * stepDt;
    sp.vx *= Math.exp(-stepDt * 1.4);
    sp.vz *= Math.exp(-stepDt * 1.4);
    sp.mesh.position.x += sp.vx * stepDt;
    sp.mesh.position.y += sp.vy * stepDt;
    sp.mesh.position.z += sp.vz * stepDt;
    sp.mesh.rotation.x += stepDt * 8;
    sp.mesh.rotation.y += stepDt * 6;
    sp.mat.opacity = 1 - u;
    sp.mesh.scale.setScalar(Math.max(0.05, 1 - u * 0.75));
  }

  // 5. Update 3D Scene Props (Arch petals, Camp flames, Fountain musical jets)
  for (const prop of sceneProps) {
    prop.update?.(stepDt, t);
  }

  // 6. Update Floating Macaron Helium Balloons
  for (let i = balloons.length - 1; i >= 0; i--) {
    const b = balloons[i];
    b.age += stepDt;
    if (b.age >= b.maxAge) {
      disposeGroup(b.group);
      rootGroup?.remove(b.group);
      balloons.splice(i, 1);
      continue;
    }
    b.group.position.y += b.riseSpeed * stepDt;
    b.group.position.x += (b.driftX + Math.sin(t * 1.3 + b.phase) * 0.38) * stepDt;
    b.group.position.z += (b.driftZ + Math.cos(t * 1.1 + b.phase) * 0.34) * stepDt;
    b.group.rotation.z = Math.sin(t * 1.9 + b.phase) * 0.14;
    b.group.rotation.x = Math.cos(t * 1.5 + b.phase) * 0.1;
    b.ribbon.rotation.z = Math.sin(t * 5.2 + b.phase) * 0.24;
    if (b.age > b.maxAge - 3.0) {
      b.mat.opacity = Math.max(0, ((b.maxAge - b.age) / 3.0) * 0.96);
    }
  }

  // 7. Process Staggered Bubble Gun Stream & Update Soap Bubbles
  for (let i = pendingBubbleQueue.length - 1; i >= 0; i--) {
    pendingBubbleQueue[i].delay -= stepDt;
    if (pendingBubbleQueue[i].delay <= 0) {
      pendingBubbleQueue.splice(i, 1);
      const px = p.x || 0;
      const pz = p.z || 0;
      const yaw = p.yaw || 0;
      emitOneBubble({
        x: px + Math.sin(yaw) * 0.85,
        y: terrainY(px, pz) + (p.h || 0) + 1.25 * currentPlayerScale,
        z: pz - Math.cos(yaw) * 0.85,
        yaw
      });
    }
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.age += stepDt;
    if (b.age >= b.maxAge) {
      spawnBubblePopRing(b.mesh.position, b.baseRadius);
      rootGroup?.remove(b.mesh);
      bubbles.splice(i, 1);
      continue;
    }
    const drag = Math.exp(-stepDt * 1.65);
    b.vx = b.vx * drag + b.breezeX * (1 - drag);
    b.vz = b.vz * drag + b.breezeZ * (1 - drag);
    b.vy = b.vy * Math.exp(-stepDt * 1.8) + 0.34 * stepDt;
    b.mesh.position.x += (b.vx + Math.sin(t * 2.1 + b.phase) * 0.24) * stepDt;
    b.mesh.position.y += (b.vy + Math.cos(t * 2.6 + b.phase) * 0.18) * stepDt;
    b.mesh.position.z += (b.vz + Math.cos(t * 1.9 + b.phase) * 0.24) * stepDt;

    // Gentle soap-bubble wobble
    const wob = 0.08 * Math.sin(t * 6.5 + b.phase);
    const intro = Math.min(1, b.age / 0.16);
    b.mesh.scale.set(
      b.baseRadius * intro * (1 + wob),
      b.baseRadius * intro * (1 - wob * 0.9),
      b.baseRadius * intro * (1 + wob * 0.5)
    );
  }

  for (let i = bubblePopRings.length - 1; i >= 0; i--) {
    const r = bubblePopRings[i];
    r.age += stepDt;
    const u = r.age / r.maxAge;
    if (u >= 1) {
      r.mat.dispose?.();
      rootGroup?.remove(r.mesh);
      bubblePopRings.splice(i, 1);
      continue;
    }
    r.mesh.scale.setScalar(r.baseR * (1.1 + u * 1.8));
    r.mat.opacity = 0.7 * (1 - u);
  }

  // 8. Lunar Low-Gravity Stardust Motes when airborne
  if (lowGravity && p.air && rootGroup) {
    lunarMoteTimer -= stepDt;
    if (lunarMoteTimer <= 0 && lunarMotes.length < 28) {
      lunarMoteTimer = 0.085;
      const res = ensureSharedResources();
      const mat = new T.MeshBasicMaterial({
        color: 0x99d6ff,
        transparent: true,
        opacity: 0.8
      });
      const m = new T.Mesh(res.moteGeo, mat);
      m.position.set(
        (p.x || 0) + (Math.random() - 0.5) * 0.7,
        terrainY(p.x || 0, p.z || 0) + (p.h || 0) + 0.15,
        (p.z || 0) + (Math.random() - 0.5) * 0.7
      );
      rootGroup.add(m);
      lunarMotes.push({ mesh: m, mat, age: 0, maxAge: 0.9 });
    }
  }
  for (let i = lunarMotes.length - 1; i >= 0; i--) {
    const lm = lunarMotes[i];
    lm.age += stepDt;
    const u = lm.age / lm.maxAge;
    if (u >= 1) {
      lm.mat.dispose?.();
      rootGroup?.remove(lm.mesh);
      lunarMotes.splice(i, 1);
      continue;
    }
    lm.mesh.position.y -= stepDt * 0.35;
    lm.mesh.rotation.y += stepDt * 4.5;
    lm.mat.opacity = 0.8 * (1 - u);
    lm.mesh.scale.setScalar(1 - u * 0.65);
  }

  // 9. Update Ambient Atmosphere Magic (72 orbiting particles)
  updateAmbientMagic(stepDt, p, t);
}

// ---------- 7. Strict Apple Light 「大丰奇妙魔法盒」 Modal ----------
const TOYS_MODAL_CSS = `
#worldToysBackdrop{position:fixed;inset:0;z-index:88;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(29,29,31,.24);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#worldToysBackdrop.open{display:flex}
#worldToysBackdrop *{box-sizing:border-box}
#worldToysBackdrop button{font-family:inherit}
#worldToysBackdrop button:focus-visible{outline:2px solid #0066cc;outline-offset:2px}
#worldToysSheet{width:min(640px,96vw);max-height:88dvh;display:flex;flex-direction:column;background:#ffffff;color:#1d1d1f;border:1px solid #e0e0e0;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.16)}
#worldToysSheet .wtHead{padding:18px 22px 14px;background:#ffffff;border-bottom:1px solid #e0e0e0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
#worldToysSheet .wtTitleWrap{display:flex;align-items:center;gap:12px;min-width:0}
#worldToysSheet .wtBrandIcon{width:40px;height:40px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;color:#0066cc;display:grid;place-items:center;flex:none}
#worldToysSheet .wtHead h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;line-height:1.25}
#worldToysSheet .wtHead small{display:block;margin-top:2px;font-size:12.5px;color:#6e6e73;line-height:1.35}
#worldToysSheet .wtClose{width:34px;height:34px;border-radius:50%;border:1px solid #e0e0e0;background:#f5f5f7;color:#6e6e73;display:grid;place-items:center;padding:0;cursor:pointer;flex:none;transition:background .15s ease,color .15s ease}
#worldToysSheet .wtClose:hover{background:#e8e8ed;color:#1d1d1f}
#worldToysSheet .wtTabsBar{padding:10px 22px;background:#ffffff;border-bottom:1px solid #e0e0e0}
#worldToysSheet .wtTabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0}
#worldToysSheet .wtTab{height:34px;border:0;border-radius:9px;background:transparent;color:#6e6e73;font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s ease,color .15s ease,box-shadow .15s ease}
#worldToysSheet .wtTab[aria-selected="true"]{background:#ffffff;color:#1d1d1f;box-shadow:0 1px 3px rgba(0,0,0,.08)}
#worldToysSheet .wtBody{flex:1;overflow-y:auto;padding:16px 20px;background:#f5f5f7;display:flex;flex-direction:column;gap:12px}
#worldToysSheet .wtCard{background:#ffffff;border:1px solid #e0e0e0;border-radius:16px;padding:15px 16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s ease}
#worldToysSheet .wtCard.isActive{border-color:#0066cc}
#worldToysSheet .wtCardRow{display:flex;align-items:center;justify-content:space-between;gap:14px}
#worldToysSheet .wtCardMeta{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1}
#worldToysSheet .wtIconChip{width:40px;height:40px;border-radius:11px;background:#f5f5f7;border:1px solid #e0e0e0;color:#1d1d1f;display:grid;place-items:center;flex:none}
#worldToysSheet .wtCard.isActive .wtIconChip{background:rgba(0,102,204,.08);border-color:rgba(0,102,204,.28);color:#0066cc}
#worldToysSheet .wtText{min-width:0;flex:1}
#worldToysSheet .wtTitleLine{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#worldToysSheet .wtTitleLine strong{font-size:15px;font-weight:600;letter-spacing:-0.01em;color:#1d1d1f}
#worldToysSheet .wtPillTag{font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73}
#worldToysSheet .wtPillTag.on{background:rgba(0,102,204,.1);border-color:rgba(0,102,204,.28);color:#0066cc}
#worldToysSheet .wtDesc{margin:3px 0 0;font-size:12.5px;line-height:1.45;color:#6e6e73}
#worldToysSheet .wtPrimaryBtn{height:34px;padding:0 16px;border-radius:9999px;border:1px solid #0066cc;background:#0066cc;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;flex:none;white-space:nowrap;transition:background .15s ease,border-color .15s ease}
#worldToysSheet .wtPrimaryBtn:hover{background:#0055b3;border-color:#0055b3}
#worldToysSheet .wtSecBtn{height:34px;padding:0 14px;border-radius:9999px;border:1px solid #d2d2d7;background:#f5f5f7;color:#1d1d1f;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;transition:background .15s ease,border-color .15s ease}
#worldToysSheet .wtSecBtn:hover{background:#e8e8ed;border-color:#b8b8bf}
#worldToysSheet .wtSegRow{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#worldToysSheet .wtSegRow.cols4{grid-template-columns:repeat(4,1fr)}
#worldToysSheet .wtSegBtn{padding:9px 10px;border-radius:12px;border:1px solid #d2d2d7;background:#f5f5f7;color:#1d1d1f;cursor:pointer;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px;transition:background .15s ease,border-color .15s ease,color .15s ease}
#worldToysSheet .wtSegBtn:hover{border-color:#86868b;background:#efeff2}
#worldToysSheet .wtSegBtn[aria-pressed="true"]{background:#0066cc;border-color:#0066cc;color:#ffffff}
#worldToysSheet .wtSegBtn strong{font-size:13px;font-weight:600}
#worldToysSheet .wtSegBtn span{font-size:11px;opacity:.78}
#worldToysSheet .wtSwitch{position:relative;width:50px;height:30px;border-radius:9999px;border:1px solid #d2d2d7;background:#e5e5ea;cursor:pointer;flex:none;padding:0;transition:background .18s ease,border-color .18s ease}
#worldToysSheet .wtSwitch[aria-checked="true"]{background:#0066cc;border-color:#0066cc}
#worldToysSheet .wtSwitchKnob{position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.22);transition:transform .18s ease}
#worldToysSheet .wtSwitch[aria-checked="true"] .wtSwitchKnob{transform:translateX(20px)}
#worldToysSheet .wtPropsGrid{display:grid;grid-template-columns:1fr;gap:10px}
#worldToysSheet .wtFoot{padding:13px 20px;background:#ffffff;border-top:1px solid #e0e0e0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#worldToysSheet .wtFootStat{font-size:12.5px;color:#6e6e73}
#worldToysSheet .wtFootActions{display:flex;align-items:center;gap:8px}
@media(max-width:540px){
 #worldToysSheet .wtHead{padding:14px 16px 12px}
 #worldToysSheet .wtTabsBar{padding:8px 16px}
 #worldToysSheet .wtBody{padding:12px 14px}
 #worldToysSheet .wtCardRow{flex-direction:column;align-items:stretch}
 #worldToysSheet .wtPrimaryBtn{width:100%}
 #worldToysSheet .wtSegRow.cols4{grid-template-columns:repeat(2,1fr)}
 #worldToysSheet .wtFoot{padding:12px 16px}
}
`;

function injectModalStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('worldToysStyles')) return;
  const st = document.createElement('style');
  st.id = 'worldToysStyles';
  st.textContent = TOYS_MODAL_CSS;
  document.head.appendChild(st);
}

function ensureModal() {
  if (typeof document === 'undefined') return null;
  injectModalStyles();
  if (modalBackdropEl) return modalBackdropEl;

  modalBackdropEl = document.createElement('div');
  modalBackdropEl.id = 'worldToysBackdrop';
  modalBackdropEl.setAttribute('role', 'dialog');
  modalBackdropEl.setAttribute('aria-modal', 'true');
  modalBackdropEl.setAttribute('aria-label', '大丰奇妙魔法盒');

  modalSheetEl = document.createElement('div');
  modalSheetEl.id = 'worldToysSheet';
  modalBackdropEl.appendChild(modalSheetEl);

  modalBackdropEl.addEventListener('click', e => {
    if (e.target === modalBackdropEl) closeWorldToys();
  });

  document.body.appendChild(modalBackdropEl);
  return modalBackdropEl;
}

function renderToysTabHtml() {
  const scaleButtons = SCALE_PRESETS.map(sp => {
    const active = Math.abs(targetPlayerScale - sp.value) < 0.06;
    return `
      <button type="button" class="wtSegBtn" data-action="scale" data-val="${sp.value}" aria-pressed="${active}">
        <strong>${sp.label}</strong>
        <span>${sp.badge}</span>
      </button>`;
  }).join('');

  const ambientButtons = AMBIENT_MODES.map(am => {
    const active = ambientMode === am.id;
    return `
      <button type="button" class="wtSegBtn" data-action="ambient" data-val="${am.id}" aria-pressed="${active}">
        <strong>${am.label}</strong>
      </button>`;
  }).join('');

  return `
    <div class="wtCard ${jumpPads.length > 0 ? 'isActive' : ''}">
      <div class="wtCardRow">
        <div class="wtCardMeta">
          <div class="wtIconChip">${svg('jump', 20)}</div>
          <div class="wtText">
            <div class="wtTitleLine">
              <strong>3D 超级弹射跳板</strong>
              <span class="wtPillTag ${jumpPads.length > 0 ? 'on' : ''}">已放置 ${jumpPads.length} / ${MAX_JUMP_PADS}</span>
            </div>
            <p class="wtDesc">在前方地面部署蓝金八角超级弹射板，步行或骑行经过瞬间一飞冲天并绽放冲击光环与火花。</p>
          </div>
        </div>
        <button type="button" class="wtPrimaryBtn" data-action="jump_pad">放置跳板</button>
      </div>
    </div>

    <div class="wtCard">
      <div class="wtCardRow">
        <div class="wtCardMeta">
          <div class="wtIconChip">${svg('bubbles', 20)}</div>
          <div class="wtText">
            <div class="wtTitleLine">
              <strong>3D 七彩泡泡枪</strong>
              <span class="wtPillTag">快捷键 O</span>
            </div>
            <p class="wtDesc">向前方释放 36 枚自带彩虹菲涅尔光泽的半透明肥皂泡，随大丰海风轻盈飘散。</p>
          </div>
        </div>
        <button type="button" class="wtPrimaryBtn" data-action="bubbles">发射泡泡</button>
      </div>
    </div>

    <div class="wtCard ${Math.abs(targetPlayerScale - 1.0) > 0.06 ? 'isActive' : ''}">
      <div class="wtCardMeta">
        <div class="wtIconChip">${svg('scale', 20)}</div>
        <div class="wtText">
          <div class="wtTitleLine">
            <strong>体型魔法</strong>
            <span class="wtPillTag ${Math.abs(targetPlayerScale - 1.0) > 0.06 ? 'on' : ''}">当前 ${targetPlayerScale.toFixed(2)}x</span>
          </div>
          <p class="wtDesc">平滑缩放角色体型与视角高度，化身拇指小人与胖大橘合影，或化身 2.6 倍巨人俯瞰街景。</p>
        </div>
      </div>
      <div class="wtSegRow">${scaleButtons}</div>
    </div>

    <div class="wtCard ${lowGravity ? 'isActive' : ''}">
      <div class="wtCardRow">
        <div class="wtCardMeta">
          <div class="wtIconChip">${svg('moon', 20)}</div>
          <div class="wtText">
            <div class="wtTitleLine">
              <strong>月球低重力漫步模式</strong>
              <span class="wtPillTag ${lowGravity ? 'on' : ''}">${lowGravity ? '已开启 · 0.28G' : '标准 1.0G'}</span>
            </div>
            <p class="wtDesc">重力降至 0.28G，每一次跳跃都将划出优雅慢动作弧线，轻松越过公交车与屋檐。</p>
          </div>
        </div>
        <button type="button" class="wtSwitch" role="switch" aria-checked="${lowGravity}" aria-label="切换月球低重力模式" data-action="lunar">
          <span class="wtSwitchKnob"></span>
        </button>
      </div>
    </div>

    <div class="wtCard ${ambientMode !== 'none' ? 'isActive' : ''}">
      <div class="wtCardMeta">
        <div class="wtIconChip">${svg('spark', 20)}</div>
        <div class="wtText">
          <div class="wtTitleLine">
            <strong>漫天氛围粒子魔法</strong>
            <span class="wtPillTag ${ambientMode !== 'none' ? 'on' : ''}">${AMBIENT_MODES.find(a => a.id === ambientMode)?.label || '关闭'}</span>
          </div>
          <p class="wtDesc">72 枚精致 3D 粒子环绕身旁随行飘舞，步行漫游或拍照打卡都自带电影氛围滤镜。</p>
        </div>
      </div>
      <div class="wtSegRow cols4">${ambientButtons}</div>
    </div>
  `;
}

function renderPropsTabHtml() {
  const cards = SCENE_PROP_CATALOG.map(item => `
    <div class="wtCard">
      <div class="wtCardRow">
        <div class="wtCardMeta">
          <div class="wtIconChip">${svg(item.icon, 20)}</div>
          <div class="wtText">
            <div class="wtTitleLine">
              <strong>${item.title}</strong>
              <span class="wtPillTag">${item.tag}</span>
            </div>
            <p class="wtDesc">${item.desc}</p>
          </div>
        </div>
        <button type="button" class="wtPrimaryBtn" data-action="prop" data-kind="${item.kind}">${item.cta}</button>
      </div>
    </div>
  `).join('');

  return `<div class="wtPropsGrid">${cards}</div>`;
}

function renderModal() {
  if (!modalSheetEl) return;
  const totalPlaced = jumpPads.length + sceneProps.length;

  modalSheetEl.innerHTML = `
    <div class="wtHead">
      <div class="wtTitleWrap">
        <div class="wtBrandIcon">${svg('box', 21)}</div>
        <div>
          <h2>大丰奇妙魔法盒</h2>
          <small>随时随地开启 3D 趣味道具、物理魔法与浪漫打卡造景</small>
        </div>
      </div>
      <button type="button" class="wtClose" data-action="close" aria-label="关闭魔法盒">${svg('close', 16)}</button>
    </div>

    <div class="wtTabsBar">
      <div class="wtTabs" role="tablist">
        <button type="button" class="wtTab" role="tab" data-action="tab" data-tab="toys" aria-selected="${activeTab === 'toys'}">趣味道具 &amp; 物理魔法</button>
        <button type="button" class="wtTab" role="tab" data-action="tab" data-tab="props" aria-selected="${activeTab === 'props'}">浪漫打卡造景</button>
      </div>
    </div>

    <div class="wtBody">
      ${activeTab === 'toys' ? renderToysTabHtml() : renderPropsTabHtml()}
    </div>

    <div class="wtFoot">
      <div class="wtFootStat">当前场景已摆放 ${totalPlaced} 处跳板与造景${balloons.length ? ` · 空中气球 ${balloons.length} 只` : ''}</div>
      <div class="wtFootActions">
        <button type="button" class="wtSecBtn" data-action="clear_all">${svg('trash', 14)}<span>收回全部造景</span></button>
        <button type="button" class="wtPrimaryBtn" data-action="close">完成</button>
      </div>
    </div>
  `;

  modalSheetEl.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'close') {
        closeWorldToys();
      } else if (action === 'tab') {
        activeTab = btn.dataset.tab === 'props' ? 'props' : 'toys';
        renderModal();
      } else if (action === 'jump_pad') {
        spawnJumpPad();
        closeWorldToys();
      } else if (action === 'bubbles') {
        burstBubbles();
        closeWorldToys();
      } else if (action === 'scale') {
        setPlayerScale(Number(btn.dataset.val));
      } else if (action === 'lunar') {
        setLowGravity(!lowGravity);
      } else if (action === 'ambient') {
        setAmbientMagic(btn.dataset.val);
      } else if (action === 'prop') {
        spawnSceneProp(btn.dataset.kind);
        closeWorldToys();
      } else if (action === 'clear_all') {
        clearAllProps();
      }
    });
  });
}

export function openWorldToys(tab) {
  if (tab === 'toys' || tab === 'props') activeTab = tab;
  if (typeof deps.onOpen === 'function') deps.onOpen();
  const el = ensureModal();
  if (!el) return;
  modalOpen = true;
  renderModal();
  el.classList.add('open');
}

export function closeWorldToys() {
  if (!modalOpen) return;
  modalOpen = false;
  modalBackdropEl?.classList.remove('open');
  if (typeof deps.onClose === 'function') deps.onClose();
}

export function worldToysModalOpen() {
  return modalOpen;
}

export function worldToysState() {
  return {
    jumpPads: jumpPads.length,
    maxJumpPads: MAX_JUMP_PADS,
    sceneProps: sceneProps.length,
    maxSceneProps: MAX_SCENE_PROPS,
    activeBubbles: bubbles.length,
    activeBalloons: balloons.length,
    lowGravity,
    gravityScale: worldToysGravityScale(),
    playerScale: +currentPlayerScale.toFixed(3),
    targetPlayerScale,
    ambientMagic: ambientMode,
    modalOpen
  };
}

// ---------- Initialization ----------
function onKeyDown(e) {
  if (e.key === 'Escape' && modalOpen) {
    closeWorldToys();
    e.preventDefault();
    return;
  }
  if (e.code === 'KeyO' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) return;
    if (modalOpen) return;
    if (typeof deps.isBlocked === 'function' && deps.isBlocked()) return;
    burstBubbles();
  }
}

export function initWorldToys(options = {}) {
  deps = { ...options };
  if (initialized) return worldToysState();
  initialized = true;
  ensureRoot();
  if (typeof document !== 'undefined') {
    injectModalStyles();
    document.addEventListener('keydown', onKeyDown);
  }
  return worldToysState();
}
