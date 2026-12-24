// Dafeng Roam — 「大丰超能力实验局」 4 Sandbox Superpowers & Sky Wonders
// 1. Cinema Bullet Time (0.25x slow-motion via chaosTimeScale(), bass whoosh SFX, frosted Apple-light restore badge)
// 2. 3.2m Giant Inflatable Street Balls (up to 3 glossy striped mega balls with 3D quaternion rolling,
//    0.78 restitution elastic ground/wall/ball bounces, volume-preserving squash-and-stretch, player/vehicle/jetpack kick physics & rubber boing SFX)
// 3. Flash Speed Mode (2.4x sprint scale via chaosSpeedScale(), 24 electric-cyan & gold 3D lightning afterimage streaks, frosted active pill)
// 4. Dafeng Sky Wonders (3 sweeping GLSL Northern-Lights Aurora Curtains with logdepthbuf + 3D Wishing Meteor Shower with golden trails,
//    twinkling sparkles, chime SFX, and 1-click Starry Night + Aurora + Meteors photo setup)
// 5. Strict Apple Light-First DESIGN.md Modal & Frosted Pills (#ffffff, #f5f5f7, rgba(255,255,255,0.88),
//    #1d1d1f ink, #6e6e73 muted, 1px solid #e0e0e0, single #0066cc Action Blue CTA, zero dark panels, zero gradients, zero Unicode emojis)

import {
  T,
  scene as defaultScene,
  sim as defaultSim,
  setTime as defaultSetTime,
  setWeatherLook as defaultSetWeatherLook
} from './gfx.js';
import { terrainY } from './terrain.js';
import { PI, TAU, clamp, groundHeight, collisions } from './layout.js';

const MAX_GIANT_BALLS = 3;
const BALL_RADIUS = 1.6; // 3.2m diameter mega inflatable ball
const BALL_GRAVITY = 19.6;
const BALL_RESTITUTION = 0.78;
const FLASH_STREAK_COUNT = 24;
const MAX_METEORS = 10;
const MAX_METEOR_SPARKLES = 72;
const MAX_IMPACT_RINGS = 10;
const MAX_IMPACT_SPARKS = 48;

const SKY_MODES = [
  { id: 'none', label: '关闭' },
  { id: 'aurora', label: '极光幕布' },
  { id: 'meteors', label: '许愿流星雨' },
  { id: 'both', label: '极光 + 流星' }
];

// ---------- Monochrome 1.5px Inline SVG Icons (Zero Unicode Emojis) ----------
const ICONS = {
  lab: '<path d="M9.5 3.5h5M10.5 3.5v5.2l-5.2 8.7a2 2 0 0 0 1.72 3.1h9.96a2 2 0 0 0 1.72-3.1l-5.2-8.7V3.5"/><path d="M8.1 14.5h7.8"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v4.8l3.2 2"/>',
  bolt: '<path d="M13.2 2.8L5.2 13h6l-1.4 8.2L18.8 11h-6l.4-8.2z"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c2.6 2.3 4 5.2 4 8.5s-1.4 6.2-4 8.5M12 3.5c-2.6 2.3-4 5.2-4 8.5s1.4 6.2 4 8.5"/><path d="M3.8 12h16.4"/>',
  aurora: '<path d="M3.5 16.5c2.2-5 4.6-8 7-8 2.2 0 3.3 3.2 5.4 3.2 1.8 0 3.3-2 4.6-5.2"/><path d="M3.5 20c2.2-3.4 4.6-5.4 7-5.4 2.2 0 3.3 2.2 5.4 2.2 1.8 0 3.3-1.4 4.6-3.6"/><circle cx="7" cy="5.5" r="1"/><circle cx="18" cy="4.8" r="1"/>',
  moon: '<path d="M19.5 14.2A7.5 7.5 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7z"/>',
  reset: '<path d="M4.5 11.5a7.5 7.5 0 1 1 2.2 5.3"/><path d="M4.5 16.5v-5h5"/>',
  trash: '<path d="M4.5 7h15"/><path d="M9.5 7V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v2"/><path d="M6.5 7l1 12.5a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>'
};

function svg(name, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.lab}</svg>`;
}

// ---------- Module State ----------
let deps = {};
let initialized = false;
let rootGroup = null;
let sharedRes = null;

// Power states
let bulletTime = false;
let flashSpeed = false;
let skyWonder = 'none'; // 'none' | 'aurora' | 'meteors' | 'both'

// Giant Balls
const giantBalls = [];
let ballPaletteCursor = 0;
let lastBoingSfxAt = 0;
const impactRings = [];
const impactSparks = [];

// Flash Speed 24 Afterimage Lightning Streaks
let flashStreakPool = null;
let flashCursor = 0;
let flashSpawnAccum = 0;
let lastFlashSfxAt = 0;

// Sky Wonders: 3 Aurora Curtains + 3D Meteors
let auroraGroup = null;
let auroraMats = [];
let auroraBlend = 0;
let auroraClock = 0;
const meteors = [];
const meteorSparkles = [];
let meteorTimer = 0.6;
let lastChimeSfxAt = 0;

// Player / Frame tracking
let lastPlayer = null;
let lastDrive = null;
let lastSim = null;
let prevPx = null;
let prevPy = null;
let prevPz = null;
let lastRealMs = 0;

// UI / DOM state
let modalOpen = false;
let modalBackdropEl = null;
let modalSheetEl = null;
let hudBarEl = null;
let lastHudKey = '';
let sfxCtx = null;

// Reusable temp math objects (zero hot-loop GC)
const _axis = new T.Vector3();
const _deltaQuat = new T.Quaternion();
const _dir = new T.Vector3();
const _pos = new T.Vector3();

function getScene() {
  return deps.scene || defaultScene;
}

function markDirty() {
  if (typeof deps.dirty === 'function') deps.dirty();
}

function notifyToast(msg, ms = 2200) {
  if (typeof deps.toast === 'function') {
    deps.toast(msg, ms);
    return;
  }
  if (typeof document !== 'undefined') {
    const el = document.getElementById('toast');
    if (el) {
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._chaosTimer);
      el._chaosTimer = setTimeout(() => el.classList.remove('show'), ms);
    }
  }
}

// ---------- Synthesized WebAudio SFX (Zero External Files) ----------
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

function playChaosSfx(kind, intensity = 1) {
  if (typeof document !== 'undefined' && document.hidden) return;
  if (typeof deps.soundEnabled === 'function' && !deps.soundEnabled()) return;
  const ac = getSfxContext();
  if (!ac) return;
  try {
    const now = ac.currentTime;
    const master = ac.createGain();
    master.gain.setValueAtTime(0.24, now);
    master.connect(ac.destination);

    if (kind === 'bullet_on') {
      // Silky bass dive whoosh (155Hz -> 42Hz) + soft filtered air sweep
      const sub = ac.createOscillator();
      const subGain = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(155, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.56);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.48, now + 0.045);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
      sub.connect(subGain);
      subGain.connect(master);
      sub.start(now);
      sub.stop(now + 0.64);

      const harmonic = ac.createOscillator();
      const hGain = ac.createGain();
      harmonic.type = 'triangle';
      harmonic.frequency.setValueAtTime(310, now);
      harmonic.frequency.exponentialRampToValueAtTime(84, now + 0.48);
      hGain.gain.setValueAtTime(0.001, now);
      hGain.gain.linearRampToValueAtTime(0.16, now + 0.03);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      harmonic.connect(hGain);
      hGain.connect(master);
      harmonic.start(now);
      harmonic.stop(now + 0.54);

      // Filtered pink-ish air whoosh
      const len = Math.floor(ac.sampleRate * 0.45);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const filt = ac.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(1100, now);
      filt.frequency.exponentialRampToValueAtTime(140, now + 0.44);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      src.connect(filt);
      filt.connect(nGain);
      nGain.connect(master);
      src.start(now);
    } else if (kind === 'bullet_off') {
      // Rising reverse bass whoosh back to real-time 1.0x
      const sub = ac.createOscillator();
      const subGain = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(52, now);
      sub.frequency.exponentialRampToValueAtTime(210, now + 0.32);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(0.36, now + 0.16);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      sub.connect(subGain);
      subGain.connect(master);
      sub.start(now);
      sub.stop(now + 0.38);

      const chime = ac.createOscillator();
      const cGain = ac.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(587.33, now + 0.14);
      chime.frequency.exponentialRampToValueAtTime(880, now + 0.28);
      cGain.gain.setValueAtTime(0.001, now + 0.14);
      cGain.gain.linearRampToValueAtTime(0.14, now + 0.17);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      chime.connect(cGain);
      cGain.connect(master);
      chime.start(now + 0.14);
      chime.stop(now + 0.36);
    } else if (kind === 'boing') {
      // Hilarious elastic rubber beach-ball boing!
      const power = clamp(intensity, 0.22, 1.35);
      const baseFreq = 92 + power * 34 + (Math.random() - 0.5) * 14;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, now + 0.085);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.05, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, now + 0.32);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, now + 0.42);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.42 * clamp(power, 0.25, 1.0), now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.46);

      // Vinyl slap transient
      const slap = ac.createOscillator();
      const sGain = ac.createGain();
      slap.type = 'triangle';
      slap.frequency.setValueAtTime(340 * (0.9 + power * 0.2), now);
      slap.frequency.exponentialRampToValueAtTime(115, now + 0.06);
      sGain.gain.setValueAtTime(0.001, now);
      sGain.gain.linearRampToValueAtTime(0.2 * clamp(power, 0.25, 1.0), now + 0.006);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      slap.connect(sGain);
      sGain.connect(master);
      slap.start(now);
      slap.stop(now + 0.08);
    } else if (kind === 'flash_on' || kind === 'flash_crackle') {
      // Electric Speed-Force crackle + bright zap sweep
      const isShort = kind === 'flash_crackle';
      const dur = isShort ? 0.16 : 0.36;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(isShort ? 420 : 280, now);
      osc.frequency.exponentialRampToValueAtTime(isShort ? 1320 : 1680, now + dur * 0.45);
      osc.frequency.exponentialRampToValueAtTime(640, now + dur);
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.Q.value = 3.2;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(isShort ? 0.12 : 0.24, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(bp);
      bp.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      if (!isShort) {
        [659.25, 987.77, 1318.5].forEach((freq, idx) => {
          const o2 = ac.createOscillator();
          const g2 = ac.createGain();
          o2.type = 'sine';
          o2.frequency.setValueAtTime(freq, now + idx * 0.04);
          g2.gain.setValueAtTime(0.001, now + idx * 0.04);
          g2.gain.linearRampToValueAtTime(0.14, now + idx * 0.04 + 0.015);
          g2.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.24);
          o2.connect(g2);
          g2.connect(master);
          o2.start(now + idx * 0.04);
          o2.stop(now + idx * 0.04 + 0.26);
        });
      }
    } else if (kind === 'meteor_chime') {
      // Twinkling celestial pentatonic bell shimmer
      const notes = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
      const base = notes[Math.floor(Math.random() * notes.length)];
      [base, base * 1.5].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.012, now + idx * 0.055 + 0.55);
        g.gain.setValueAtTime(0.001, now + idx * 0.055);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.11 : 0.065, now + idx * 0.055 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.62);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.65);
      });
    } else if (kind === 'aurora_on') {
      // Ethereal shimmering major-9th sky pad chord
      [261.63, 329.63, 392.0, 493.88, 587.33].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        g.gain.setValueAtTime(0.001, now + idx * 0.05);
        g.gain.linearRampToValueAtTime(0.085, now + idx * 0.05 + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 1.15);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 1.2);
      });
    } else if (kind === 'reset') {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.18);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.16, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  } catch {
    // Ignore audio context errors on locked tabs
  }
}

// ---------- Shared 3D Resources & Textures ----------
function ensureRoot() {
  const sc = getScene();
  if (!sc) return null;
  if (!rootGroup) {
    rootGroup = new T.Group();
    rootGroup.name = 'cityChaos:root';
    sc.add(rootGroup);
  }
  ensureSharedResources();
  return rootGroup;
}

function makeSoftShadowTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const rad = g.createRadialGradient(64, 64, 6, 64, 64, 60);
  rad.addColorStop(0, 'rgba(18, 22, 30, 0.38)');
  rad.addColorStop(0.55, 'rgba(18, 22, 30, 0.16)');
  rad.addColorStop(1, 'rgba(18, 22, 30, 0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

const BALL_PALETTES = [
  // 0: Classic Coastal Carnival
  ['#ff3b5c', '#ffffff', '#0095ff', '#ffffff', '#ffbe0b', '#ffffff', '#10c48b', '#ffffff'],
  // 1: Tropical Citrus
  ['#ff6b35', '#ffffff', '#00b4d8', '#ffffff', '#f72585', '#ffffff', '#ffd166', '#ffffff'],
  // 2: Sunset Regatta
  ['#0066cc', '#ffffff', '#ff595e', '#ffffff', '#ffca3a', '#ffffff', '#8ac926', '#ffffff']
];

function makeBeachBallTexture(paletteIndex) {
  const colors = BALL_PALETTES[paletteIndex % BALL_PALETTES.length];
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');

  const panelW = c.width / colors.length;
  for (let i = 0; i < colors.length; i++) {
    const x = i * panelW;
    g.fillStyle = colors[i];
    g.fillRect(x, 0, panelW + 1, c.height);

    // Subtle glossy panel shading & stitched vinyl seam line
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.fillRect(x + panelW * 0.18, 0, panelW * 0.24, c.height);
    g.fillStyle = 'rgba(0,0,0,0.08)';
    g.fillRect(x, 0, 3, c.height);
  }

  // Subtle decorative equatorial accent stripe
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.fillRect(0, c.height * 0.475, c.width, c.height * 0.05);

  // Crisp polar end-caps (top & bottom bands on equirectangular UV map)
  const capH = 56;
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, c.width, capH);
  g.fillRect(0, c.height - capH, c.width, capH);

  // Accent ring bordering polar caps
  g.fillStyle = colors[0];
  g.fillRect(0, capH - 8, c.width, 8);
  g.fillStyle = colors[2];
  g.fillRect(0, c.height - capH, c.width, 8);

  // Neat inflatable air valve patch near north pole
  g.fillStyle = '#e5e5ea';
  g.beginPath();
  g.ellipse(c.width * 0.22, capH * 0.56, 18, 12, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#9ca3af';
  g.lineWidth = 3;
  g.stroke();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = T.RepeatWrapping;
  tex.wrapT = T.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createLightningStreakGeo() {
  // Crossed double-ribbon jagged lightning bolt along -Z (length ~2.4m)
  const segs = 9;
  const positions = [];
  const uvs = [];
  const indices = [];

  function addPlane(rotAngle) {
    const baseVertex = positions.length / 3;
    const ca = Math.cos(rotAngle);
    const sa = Math.sin(rotAngle);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs; // 0 = front tip, 1 = tail end
      const z = -t * 2.55;
      // Organic jagged bolt offset
      const jag = Math.sin(t * PI) * (((i % 2 === 0 ? 1 : -1) * 0.12) + Math.sin(t * 14.0) * 0.055);
      const jagY = Math.sin(t * PI) * Math.cos(t * 11.0) * 0.08;
      const halfW = (0.045 + 0.115 * Math.sin(t * PI)) * (1 - t * 0.35);

      const ox = jag;
      const oy = jagY;
      // Left and right vertices of ribbon
      positions.push(ox - halfW * ca, oy - halfW * sa, z);
      positions.push(ox + halfW * ca, oy + halfW * sa, z);
      uvs.push(0, t, 1, t);

      if (i < segs) {
        const a = baseVertex + i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  addPlane(0);
  addPlane(PI * 0.5);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createMeteorTrailGeo() {
  // Crossed tapered ribbon along -Z (head at 0, tail at -1) so it reads brightly from all sky angles
  const segs = 12;
  const positions = [];
  const uvs = [];
  const indices = [];

  function addPlane(rotAngle) {
    const base = positions.length / 3;
    const ca = Math.cos(rotAngle);
    const sa = Math.sin(rotAngle);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs; // 0 = head, 1 = tail
      const z = -t;
      const halfW = (1 - t) * (0.28 + 0.72 * Math.pow(1 - t, 1.5));
      positions.push(-halfW * ca, -halfW * sa, z);
      positions.push(halfW * ca, halfW * sa, z);
      uvs.push(0, t, 1, t);
      if (i < segs) {
        const a = base + i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
  }
  addPlane(0);
  addPlane(PI * 0.5);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function ensureSharedResources() {
  if (sharedRes) return sharedRes;
  const shadowTex = makeSoftShadowTex();
  const shadowGeo = new T.CircleGeometry(1, 24);
  shadowGeo.rotateX(-PI * 0.5);
  const shadowMat = new T.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.78
  });

  const ballGeo = new T.SphereGeometry(BALL_RADIUS, 40, 28);
  const ballMats = [0, 1, 2].map(idx => new T.MeshPhysicalMaterial({
    map: makeBeachBallTexture(idx),
    roughness: 0.14,
    metalness: 0.03,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07
  }));

  const ringGeo = new T.RingGeometry(0.65, 1.0, 32);
  ringGeo.rotateX(-PI * 0.5);
  const sparkGeo = new T.OctahedronGeometry(0.14, 0);
  const streakGeo = createLightningStreakGeo();
  const meteorTrailGeo = createMeteorTrailGeo();
  const meteorHeadGeo = new T.OctahedronGeometry(1.15, 1);
  const sparkleGeo = new T.OctahedronGeometry(0.55, 0);

  sharedRes = {
    shadowTex,
    shadowGeo,
    shadowMat,
    ballGeo,
    ballMats,
    ringGeo,
    sparkGeo,
    streakGeo,
    meteorTrailGeo,
    meteorHeadGeo,
    sparkleGeo
  };
  return sharedRes;
}

// ---------- Ground & Placement Helpers ----------
function sampleGroundAt(x, z, refLocalH = 0) {
  const gh = groundHeight(x, z, refLocalH);
  const localH = Number.isFinite(gh) ? gh : 0;
  const worldY = terrainY(x, z) + localH;
  return { localH, worldY };
}

function getActivePlayerPose() {
  const p = lastPlayer || (typeof deps.getPlayer === 'function' ? deps.getPlayer() : null) || { x: 0, z: 0, h: 0, yaw: 0 };
  const yaw = lastDrive && lastDrive.mode ? (lastDrive.heading ?? p.yaw ?? 0) : (p.yaw ?? 0);
  const fx = Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const px = p.x || 0;
  const pz = p.z || 0;
  const ph = p.h || 0;
  const worldY = terrainY(px, pz) + ph;
  return { p, px, pz, ph, worldY, yaw, fx, fz };
}

// =========================================================================
// POWER 1: Cinema Bullet Time (0.25x Slow-Motion)
// =========================================================================
export function setBulletTime(on) {
  const next = !!on;
  if (bulletTime === next) {
    syncHudPills();
    if (modalOpen) renderModal();
    return bulletTime;
  }
  bulletTime = next;
  playChaosSfx(bulletTime ? 'bullet_on' : 'bullet_off');
  notifyToast(
    bulletTime ? '电影子弹时间 (0.25x 慢动作) 已开启，跳跃漂移烟花全慢镜！' : '已恢复正常时间流速 (1.0x)',
    2400
  );
  markDirty();
  syncHudPills();
  if (modalOpen) renderModal();
  return bulletTime;
}

export function chaosTimeScale() {
  return bulletTime ? 0.25 : 1.0;
}

// =========================================================================
// POWER 2: 3.2m Giant Inflatable Street Balls (Up to 3 Simultaneous)
// =========================================================================
function spawnImpactVfx(x, y, z, colorHex = 0x0066cc, power = 1) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;

  if (impactRings.length >= MAX_IMPACT_RINGS) {
    const old = impactRings.shift();
    old.mat.dispose?.();
    root.remove(old.mesh);
  }
  const ringMat = new T.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0.78,
    side: T.DoubleSide,
    depthWrite: false
  });
  const ring = new T.Mesh(res.ringGeo, ringMat);
  ring.position.set(x, y + 0.06, z);
  ring.scale.setScalar(0.9);
  root.add(ring);
  impactRings.push({ mesh: ring, mat: ringMat, age: 0, maxAge: 0.42, power });

  const sparkPalette = [0xffbe0b, 0x0095ff, 0xff3b5c, 0x10c48b, 0xffffff];
  const count = 8;
  for (let i = 0; i < count; i++) {
    if (impactSparks.length >= MAX_IMPACT_SPARKS) {
      const oldS = impactSparks.shift();
      oldS.mat.dispose?.();
      root.remove(oldS.mesh);
    }
    const ang = (i / count) * TAU + Math.random() * 0.45;
    const spd = (3.5 + Math.random() * 5.2) * clamp(power, 0.7, 1.5);
    const mat = new T.MeshBasicMaterial({
      color: sparkPalette[i % sparkPalette.length],
      transparent: true,
      opacity: 0.95
    });
    const m = new T.Mesh(res.sparkGeo, mat);
    m.position.set(x, y + 0.45, z);
    root.add(m);
    impactSparks.push({
      mesh: m,
      mat,
      vx: Math.cos(ang) * spd,
      vy: 3.8 + Math.random() * 4.5,
      vz: Math.sin(ang) * spd,
      age: 0,
      maxAge: 0.48 + Math.random() * 0.24
    });
  }
}

function triggerBoingSfx(intensity) {
  const now = performance.now();
  if (now - lastBoingSfxAt < 75) return;
  lastBoingSfxAt = now;
  playChaosSfx('boing', intensity);
}

function removeGiantBallAt(idx) {
  const b = giantBalls[idx];
  if (!b) return;
  if (rootGroup) {
    rootGroup.remove(b.group);
    rootGroup.remove(b.shadow);
  }
  b.shadowMat.dispose?.();
  giantBalls.splice(idx, 1);
}

function clearGiantBalls() {
  while (giantBalls.length > 0) removeGiantBallAt(0);
  markDirty();
  if (modalOpen) renderModal();
}

export function spawnGiantBall() {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return null;

  if (giantBalls.length >= MAX_GIANT_BALLS) {
    removeGiantBallAt(0);
  }

  const pose = getActivePlayerPose();
  const distAhead = 5.6;
  const x = pose.px + pose.fx * distAhead;
  const z = pose.pz + pose.fz * distAhead;
  const gnd = sampleGroundAt(x, z, pose.ph);
  // Drop from 2.4m above ground so it immediately bounces & squashes joyfully
  const startY = Math.max(gnd.worldY, pose.worldY) + BALL_RADIUS + 2.4;

  const paletteIdx = ballPaletteCursor++ % res.ballMats.length;
  const group = new T.Group();
  group.name = 'cityChaos:giantBall';
  group.position.set(x, startY, z);

  const mesh = new T.Mesh(res.ballGeo, res.ballMats[paletteIdx]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  // Give a jaunty initial tilt so stripes read richly right away
  mesh.quaternion.setFromEuler(new T.Euler(0.35, pose.yaw + 0.6, 0.22));
  group.add(mesh);

  const shadowMat = res.shadowMat.clone();
  const shadow = new T.Mesh(res.shadowGeo, shadowMat);
  shadow.position.set(x, gnd.worldY + 0.04, z);
  shadow.scale.setScalar(BALL_RADIUS * 1.15);

  root.add(group, shadow);

  const ball = {
    group,
    mesh,
    shadow,
    shadowMat,
    x,
    y: startY,
    z,
    localH: gnd.localH + 2.4,
    vx: pose.fx * 3.8 + (Math.random() - 0.5) * 1.4,
    vy: 1.5,
    vz: pose.fz * 3.8 + (Math.random() - 0.5) * 1.4,
    squash: 0,
    squashVel: 0,
    kickCooldown: 0.18,
    paletteIdx
  };

  giantBalls.push(ball);
  triggerBoingSfx(0.85);
  spawnImpactVfx(x, gnd.worldY, z, 0x0066cc, 0.85);
  notifyToast(`3.2m 巨型弹力球已投放 (${giantBalls.length}/${MAX_GIANT_BALLS})，快冲过去踢飞或开车撞飞它！`, 2600);
  markDirty();
  if (modalOpen) renderModal();
  return ball;
}

function resolveBallWallCollisions(ball) {
  // Check nearby static building/pillar colliders from layout.js so balls bounce off walls
  const R = BALL_RADIUS;
  const ballBot = ball.localH;
  const ballTop = ball.localH + R * 2;

  for (let i = 0; i < collisions.length; i++) {
    const c = collisions[i];
    if (ballTop < c.base || ballBot > c.top) continue;

    if (c.r !== undefined) {
      // Circular pillar/tree collider
      const dx = ball.x - c.x;
      const dz = ball.z - c.z;
      const minD = R + c.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        ball.x = c.x + nx * minD;
        ball.z = c.z + nz * minD;
        const vn = ball.vx * nx + ball.vz * nz;
        if (vn < 0) {
          ball.vx -= 1.72 * vn * nx;
          ball.vz -= 1.72 * vn * nz;
          const imp = Math.abs(vn);
          if (imp > 2.2) {
            ball.squashVel += clamp(imp * 0.22, 0.6, 2.8);
            triggerBoingSfx(clamp(imp / 14, 0.3, 1.1));
          }
        }
      }
    } else {
      // Axis-aligned building/wall box collider (center x,z, half-extents a,b)
      if (Math.abs(ball.x - c.x) > c.a + R || Math.abs(ball.z - c.z) > c.b + R) continue;
      const cx = clamp(ball.x, c.x - c.a, c.x + c.a);
      const cz = clamp(ball.z, c.z - c.b, c.z + c.b);
      let dx = ball.x - cx;
      let dz = ball.z - cz;
      const d2 = dx * dx + dz * dz;
      if (d2 >= R * R) continue;

      let nx = 0;
      let nz = 0;
      let pen = 0;
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        nx = dx / d;
        nz = dz / d;
        pen = R - d;
      } else {
        const ox = c.a - Math.abs(ball.x - c.x);
        const oz = c.b - Math.abs(ball.z - c.z);
        if (ox < oz) {
          nx = ball.x >= c.x ? 1 : -1;
          pen = ox + R;
        } else {
          nz = ball.z >= c.z ? 1 : -1;
          pen = oz + R;
        }
      }
      ball.x += nx * pen;
      ball.z += nz * pen;
      const vn = ball.vx * nx + ball.vz * nz;
      if (vn < 0) {
        ball.vx -= 1.72 * vn * nx;
        ball.vz -= 1.72 * vn * nz;
        const imp = Math.abs(vn);
        if (imp > 2.2) {
          ball.squashVel += clamp(imp * 0.22, 0.6, 2.8);
          triggerBoingSfx(clamp(imp / 14, 0.3, 1.1));
        }
      }
    }
  }
}

function updateGiantBalls(dt, p, drive, actorVx, actorVy, actorVz) {
  if (giantBalls.length === 0) return;

  const px = p.x || 0;
  const pz = p.z || 0;
  const ph = p.h || 0;
  const pWorldY = terrainY(px, pz) + ph;
  const inVehicle = !!(drive && drive.mode && drive.mode !== 5);
  const inJetpack = !!(drive && drive.mode === 5);
  const actorRadius = inVehicle ? 2.15 : inJetpack ? 1.25 : 0.85;
  const actorCenterY = pWorldY + (inVehicle ? 1.15 : 1.0);
  const actorHorizSpd = Math.hypot(actorVx, actorVz);

  for (let i = 0; i < giantBalls.length; i++) {
    const b = giantBalls[i];
    if (b.kickCooldown > 0) b.kickCooldown = Math.max(0, b.kickCooldown - dt);

    // Gravity & air drag
    b.vy -= BALL_GRAVITY * dt;
    const airDrag = Math.exp(-0.18 * dt);
    b.vx *= airDrag;
    b.vz *= airDrag;

    // Integrate position
    const prevX = b.x;
    const prevZ = b.z;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;

    // Ground contact & 0.78 restitution elastic bounce
    const terr = terrainY(b.x, b.z);
    const localEst = b.y - BALL_RADIUS - terr;
    const gh = groundHeight(b.x, b.z, Math.max(0, localEst));
    const localFloor = Number.isFinite(gh) ? gh : 0;
    const groundY = terr + localFloor;
    b.localH = Math.max(localFloor, b.y - BALL_RADIUS - terr);

    let grounded = false;
    if (b.y - BALL_RADIUS <= groundY) {
      b.y = groundY + BALL_RADIUS;
      b.localH = localFloor;
      if (b.vy < -1.15) {
        const impactSpd = -b.vy;
        b.vy = impactSpd * BALL_RESTITUTION;
        b.squash = clamp(b.squash + clamp(impactSpd * 0.022, 0.05, 0.34), -0.25, 0.38);
        b.squashVel -= clamp(impactSpd * 0.25, 0.8, 3.8);
        if (impactSpd > 2.2) {
          triggerBoingSfx(clamp(impactSpd / 16, 0.24, 1.2));
        }
        if (impactSpd > 9.5) {
          spawnImpactVfx(b.x, groundY, b.z, 0x0066cc, clamp(impactSpd / 15, 0.7, 1.3));
        }
      } else {
        b.vy = 0;
        grounded = true;
        // Rolling friction on ground
        const rollFriction = Math.exp(-0.46 * dt);
        b.vx *= rollFriction;
        b.vz *= rollFriction;
      }
    }

    // Wall / building deflection
    resolveBallWallCollisions(b);

    // Player / Vehicle / Jetpack Kick Physics
    const dx = b.x - px;
    const dy = b.y - actorCenterY;
    const dz = b.z - pz;
    const touchDist = BALL_RADIUS + actorRadius;
    const distSq = dx * dx + dy * dy + dz * dz;
    if (distSq < touchDist * touchDist && distSq > 1e-6) {
      const dist = Math.sqrt(distSq);
      let nx = dx / dist;
      let nz = dz / dist;
      const horizLen = Math.hypot(nx, nz);
      if (horizLen < 0.15) {
        const yaw = inVehicle ? (drive.heading ?? p.yaw ?? 0) : (p.yaw ?? 0);
        nx = Math.sin(yaw);
        nz = -Math.cos(yaw);
      } else {
        nx /= horizLen;
        nz /= horizLen;
      }

      // Separate overlap cleanly
      const overlap = touchDist - dist;
      b.x += nx * (overlap + 0.08);
      b.z += nz * (overlap + 0.08);

      if (b.kickCooldown <= 0) {
        const vehicleMult = inVehicle ? 1.55 : inJetpack ? 1.48 : flashSpeed ? 1.45 : 1.0;
        const speedDrive = inVehicle ? Math.abs(drive.speed || 0) : actorHorizSpd;
        const kickHoriz = clamp((9.5 + speedDrive * 1.65) * vehicleMult, 9.5, 42.0);
        const kickUp = clamp((5.6 + speedDrive * 0.52) * (inJetpack ? 1.25 : 1.0) + Math.max(0, actorVy * 0.45), 5.6, 20.5);

        // Blend contact normal with actor travel direction for accurate aiming down avenues
        let dirX = nx;
        let dirZ = nz;
        if (actorHorizSpd > 1.2) {
          const avx = actorVx / actorHorizSpd;
          const avz = actorVz / actorHorizSpd;
          dirX = nx * 0.45 + avx * 0.55;
          dirZ = nz * 0.45 + avz * 0.55;
          const dLen = Math.hypot(dirX, dirZ) || 1;
          dirX /= dLen;
          dirZ /= dLen;
        }

        b.vx = dirX * kickHoriz;
        b.vz = dirZ * kickHoriz;
        b.vy = Math.max(b.vy * 0.35, kickUp);
        b.kickCooldown = 0.24;

        // Dramatic elastic squash pop + rubber boing + kinetic sparks!
        b.squash = clamp(0.28 + kickHoriz * 0.005, 0.24, 0.42);
        b.squashVel = -3.6;
        triggerBoingSfx(clamp(kickHoriz / 20, 0.55, 1.35));
        spawnImpactVfx(b.x, Math.max(groundY, b.y - BALL_RADIUS), b.z, flashSpeed ? 0x00c8ff : 0x0066cc, clamp(kickHoriz / 22, 0.85, 1.4));
      }
    }

    // Clamp max runaway speed & keep finite
    const hSpd = Math.hypot(b.vx, b.vz);
    if (hSpd > 52) {
      b.vx = (b.vx / hSpd) * 52;
      b.vz = (b.vz / hSpd) * 52;
    }

    // True 3D Quaternion Rolling aligned to horizontal displacement
    const stepX = b.x - prevX;
    const stepZ = b.z - prevZ;
    const moved = Math.hypot(stepX, stepZ);
    if (moved > 1e-5) {
      _axis.set(stepZ / moved, 0, -stepX / moved);
      const rollAngle = moved / BALL_RADIUS;
      _deltaQuat.setFromAxisAngle(_axis, rollAngle);
      b.mesh.quaternion.premultiply(_deltaQuat).normalize();
    }

    // Damped Harmonic Squash-and-Stretch Oscillator
    const springK = 140;
    const dampC = 9.5;
    const targetSquash = grounded ? 0 : clamp(-Math.abs(b.vy) * 0.0085, -0.14, 0);
    const accel = -springK * (b.squash - targetSquash) - dampC * b.squashVel;
    b.squashVel += accel * dt;
    b.squash = clamp(b.squash + b.squashVel * dt, -0.26, 0.44);

    // Volume-preserving squash & stretch
    const scaleY = clamp(1 - b.squash, 0.62, 1.28);
    const scaleXZ = 1 / Math.sqrt(scaleY);
    // Keep bottom surface planted during squash
    const squashOffset = (scaleY - 1) * BALL_RADIUS;

    b.group.position.set(b.x, b.y + squashOffset, b.z);
    b.group.scale.set(scaleXZ, scaleY, scaleXZ);

    // Dynamic ground contact shadow
    const heightAboveGround = Math.max(0, b.y - BALL_RADIUS - groundY);
    const shadowScale = BALL_RADIUS * (1.12 + heightAboveGround * 0.055) * scaleXZ;
    b.shadow.position.set(b.x, groundY + 0.04, b.z);
    b.shadow.scale.setScalar(clamp(shadowScale, BALL_RADIUS * 0.85, BALL_RADIUS * 2.2));
    b.shadowMat.opacity = clamp(0.76 * Math.exp(-heightAboveGround * 0.095), 0.12, 0.78);
  }

  // Ball-to-ball elastic collisions
  for (let i = 0; i < giantBalls.length; i++) {
    for (let j = i + 1; j < giantBalls.length; j++) {
      const a = giantBalls[i];
      const b = giantBalls[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dz = b.z - a.z;
      const minD = BALL_RADIUS * 2;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < minD * minD && d2 > 1e-6) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;
        const nz = dz / d;
        const pen = (minD - d) * 0.5;
        a.x -= nx * pen;
        a.y -= ny * pen;
        a.z -= nz * pen;
        b.x += nx * pen;
        b.y += ny * pen;
        b.z += nz * pen;

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const rvz = b.vz - a.vz;
        const vn = rvx * nx + rvy * ny + rvz * nz;
        if (vn < 0) {
          const imp = -(1 + 0.84) * vn * 0.5;
          a.vx -= imp * nx;
          a.vy -= imp * ny;
          a.vz -= imp * nz;
          b.vx += imp * nx;
          b.vy += imp * ny;
          b.vz += imp * nz;
          const mag = Math.abs(vn);
          if (mag > 1.8) {
            a.squash = clamp(a.squash + 0.22, -0.2, 0.38);
            b.squash = clamp(b.squash + 0.22, -0.2, 0.38);
            triggerBoingSfx(clamp(mag / 14, 0.35, 1.15));
          }
        }
      }
    }
  }
}

function updateImpactVfx(dt) {
  for (let i = impactRings.length - 1; i >= 0; i--) {
    const r = impactRings[i];
    r.age += dt;
    const u = r.age / r.maxAge;
    if (u >= 1) {
      r.mat.dispose?.();
      rootGroup?.remove(r.mesh);
      impactRings.splice(i, 1);
      continue;
    }
    const ease = 1 - Math.pow(1 - u, 2.4);
    r.mesh.scale.setScalar(0.9 + ease * 3.8 * r.power);
    r.mat.opacity = 0.78 * (1 - u);
  }

  for (let i = impactSparks.length - 1; i >= 0; i--) {
    const sp = impactSparks[i];
    sp.age += dt;
    const u = sp.age / sp.maxAge;
    if (u >= 1) {
      sp.mat.dispose?.();
      rootGroup?.remove(sp.mesh);
      impactSparks.splice(i, 1);
      continue;
    }
    sp.vy -= 14.5 * dt;
    sp.mesh.position.x += sp.vx * dt;
    sp.mesh.position.y += sp.vy * dt;
    sp.mesh.position.z += sp.vz * dt;
    sp.mesh.rotation.x += dt * 9;
    sp.mesh.rotation.y += dt * 7;
    sp.mat.opacity = 1 - u;
    sp.mesh.scale.setScalar(Math.max(0.08, 1 - u * 0.8));
  }
}

// =========================================================================
// POWER 3: Flash Speed Mode (2.4x Sprint + 24 Cyan & Gold Lightning Streaks)
// =========================================================================
function createLightningStreakMaterial(colorHex) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: {
      uColor: { value: new T.Color(colorHex) },
      uOpacity: { value: 0 },
      uPhase: { value: Math.random() * TAU },
      uTime: { value: 0 }
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uPhase;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        #include <logdepthbuf_fragment>
        float edge = 1.0 - abs(vUv.x * 2.0 - 1.0);
        float core = pow(clamp(edge, 0.0, 1.0), 1.6);
        float along = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.32, 1.0, vUv.y));
        float flicker = 0.72 + 0.28 * sin(uTime * 38.0 + uPhase + vUv.y * 16.0);
        vec3 col = mix(uColor, vec3(1.0, 0.99, 0.94), pow(core, 2.2) * 0.75);
        float alpha = core * along * uOpacity * flicker;
        if (alpha < 0.005) discard;
        gl_FragColor = vec4(col * 1.45, alpha);
        #include <colorspace_fragment>
      }
    `
  });
}

function ensureFlashStreakPool() {
  if (flashStreakPool) return flashStreakPool;
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return null;

  const palette = [0x00e5ff, 0xffd43b, 0x38bdf8, 0xffb703];
  flashStreakPool = Array.from({ length: FLASH_STREAK_COUNT }, (_, i) => {
    const mat = createLightningStreakMaterial(palette[i % palette.length]);
    const mesh = new T.Mesh(res.streakGeo, mat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.renderOrder = 140;
    root.add(mesh);
    return {
      mesh,
      mat,
      age: 99,
      maxAge: 0.45,
      vx: 0,
      vy: 0,
      vz: 0,
      baseLen: 1.0
    };
  });
  return flashStreakPool;
}

export function setFlashSpeed(on) {
  const next = !!on;
  if (flashSpeed === next) {
    syncHudPills();
    if (modalOpen) renderModal();
    return flashSpeed;
  }
  flashSpeed = next;
  if (flashSpeed) {
    ensureFlashStreakPool();
    playChaosSfx('flash_on');
    notifyToast('闪电侠极速模式 (2.4x 极速残影) 已启动，奔跑即拖出青金闪电！', 2500);
  } else {
    playChaosSfx('reset');
    notifyToast('已关闭闪电侠极速模式 (1.0x)', 1800);
  }
  markDirty();
  syncHudPills();
  if (modalOpen) renderModal();
  return flashSpeed;
}

export function chaosSpeedScale() {
  return flashSpeed ? 2.4 : 1.0;
}

function updateFlashStreaks(dt, p, drive, vx, vy, vz, t) {
  if (!flashStreakPool && !flashSpeed) return;
  const pool = ensureFlashStreakPool();
  if (!pool) return;

  const speed = Math.hypot(vx, vz);
  const px = p.x || 0;
  const pz = p.z || 0;
  const pWorldY = terrainY(px, pz) + (p.h || 0);

  // Emit electric-cyan & gold lightning afterimage streaks behind moving player
  if (flashSpeed && speed > 0.45) {
    const emitRate = clamp(18 + speed * 2.6, 18, 56); // streaks per second
    flashSpawnAccum += dt * emitRate;
    const moveYaw = Math.atan2(vx, vz); // +Z forward for our -Z tail mesh

    while (flashSpawnAccum >= 1) {
      flashSpawnAccum -= 1;
      const st = pool[flashCursor++ % FLASH_STREAK_COUNT];
      const lat = (Math.random() - 0.5) * 0.95;
      const heightOff = 0.25 + Math.random() * 1.45;
      const backOff = 0.25 + Math.random() * 0.55;
      const invSpd = 1 / Math.max(0.5, speed);
      const dx = vx * invSpd;
      const dz = vz * invSpd;
      const rx = -dz;
      const rz = dx;

      st.mesh.position.set(
        px - dx * backOff + rx * lat,
        pWorldY + heightOff,
        pz - dz * backOff + rz * lat
      );
      st.mesh.rotation.set(
        clamp(-vy * 0.025, -0.45, 0.45) + (Math.random() - 0.5) * 0.14,
        moveYaw + (Math.random() - 0.5) * 0.16,
        (Math.random() - 0.5) * 0.65
      );
      st.baseLen = clamp(0.85 + speed * 0.12, 0.9, 2.75) * (0.8 + Math.random() * 0.45);
      st.mesh.scale.set(0.9 + Math.random() * 0.5, 0.9 + Math.random() * 0.5, st.baseLen);
      st.vx = vx * 0.16;
      st.vy = (Math.random() - 0.35) * 0.85;
      st.vz = vz * 0.16;
      st.age = 0;
      st.maxAge = 0.36 + Math.random() * 0.22;
      st.mat.uniforms.uPhase.value = Math.random() * TAU;
      st.mat.uniforms.uOpacity.value = 0.96;
      st.mesh.visible = true;
    }

    // Periodic subtle speed-crackle SFX when sprinting hard
    const now = performance.now();
    if (speed > 7.5 && now - lastFlashSfxAt > 1850) {
      lastFlashSfxAt = now;
      playChaosSfx('flash_crackle');
    }
  } else {
    flashSpawnAccum = 0;
  }

  // Animate active streaks
  let anyVisible = false;
  for (let i = 0; i < pool.length; i++) {
    const st = pool[i];
    if (!st.mesh.visible) continue;
    st.age += dt;
    const u = st.age / st.maxAge;
    if (u >= 1) {
      st.mesh.visible = false;
      st.mat.uniforms.uOpacity.value = 0;
      continue;
    }
    anyVisible = true;
    st.mesh.position.x += st.vx * dt;
    st.mesh.position.y += st.vy * dt;
    st.mesh.position.z += st.vz * dt;
    st.mesh.scale.z = st.baseLen * (1 + u * 0.45);
    st.mat.uniforms.uOpacity.value = (1 - u) * (1 - u) * 0.95;
    st.mat.uniforms.uTime.value = t;
  }
  if (anyVisible || flashSpeed) markDirty();
}

// =========================================================================
// POWER 4: Dafeng Sky Wonders — 3 Northern-Lights Aurora Curtains + 3D Meteors
// =========================================================================
function buildAuroraRibbonGeo(radius, arcSpan, azOffset, yLow, yHigh, waveAmp, waveFreq, segW = 112, segH = 18) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let j = 0; j <= segH; j++) {
    const v = j / segH; // 0 = bottom bright edge, 1 = top fading tip
    const y = yLow + (yHigh - yLow) * v;
    for (let i = 0; i <= segW; i++) {
      const u = i / segW;
      const theta = azOffset + (u - 0.5) * arcSpan;
      // Graceful undulating geomagnetic arc in XZ
      const r = radius + Math.sin(u * PI * waveFreq) * waveAmp + Math.cos(u * PI * (waveFreq + 1.5)) * (waveAmp * 0.42);
      // Slight gentle outward tilt as altitude rises
      const tiltR = r + v * 28.0;
      const x = Math.sin(theta) * tiltR;
      const z = -Math.cos(theta) * tiltR;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const row = segW + 1;
  for (let j = 0; j < segH; j++) {
    for (let i = 0; i < segW; i++) {
      const a = j * row + i;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function createAuroraMaterial(seed, hueShift) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uSeed: { value: seed },
      uHueShift: { value: hueShift },
      uNightBoost: { value: 1.0 }
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float uTime;
      uniform float uSeed;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float t = uTime * 0.42 + uSeed * 6.2831;
        float w1 = sin(uv.x * 11.0 + t) * 16.0;
        float w2 = cos(uv.x * 21.0 - t * 1.35 + uv.y * 2.2) * 8.5;
        float sway = (w1 + w2) * (0.35 + 0.65 * uv.y);
        vec2 radDir = normalize(p.xz + vec2(0.0001));
        p.xz += radDir * sway;
        p.y += sin(uv.x * 7.5 - t * 0.8 + uSeed * 3.0) * 9.5 * uv.y;
        vWave = sin(uv.x * 16.0 + t * 1.45) * 0.5 + 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform float uTime;
      uniform float uOpacity;
      uniform float uSeed;
      uniform float uHueShift;
      uniform float uNightBoost;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        #include <logdepthbuf_fragment>
        float t = uTime * 0.52 + uSeed * 4.7;

        // Multi-frequency vertical curtain drapery folds
        float fold1 = 0.5 + 0.5 * sin(vUv.x * 34.0 + t * 1.15 + sin(vUv.x * 9.0 - t * 0.6) * 2.4);
        float fold2 = 0.5 + 0.5 * sin(vUv.x * 76.0 - t * 1.65 + vUv.y * 2.8);
        float fold3 = 0.5 + 0.5 * sin(vUv.x * 138.0 + t * 2.2 - vUv.y * 3.5);
        float rays = pow(fold1, 1.45) * 0.62 + pow(fold2, 2.2) * 0.28 + pow(fold3, 3.0) * 0.16;

        // Vertical curtain intensity profile: luminous bottom arc fading into lofty ribbons
        float bottomEdge = smoothstep(0.0, 0.13, vUv.y);
        float topFade = pow(1.0 - smoothstep(0.14, 1.0, vUv.y), 1.45);
        float horizFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

        // Rich emerald -> cyan-teal -> aurora-violet -> magenta upper crown
        vec3 emerald = vec3(0.07, 1.0, 0.62);
        vec3 teal    = vec3(0.06, 0.86, 0.96);
        vec3 violet  = vec3(0.56, 0.28, 1.0);
        vec3 magenta = vec3(0.88, 0.30, 0.88);

        float grad = clamp(vUv.y + uHueShift * 0.12 + (vWave - 0.5) * 0.14, 0.0, 1.0);
        vec3 col = mix(emerald, teal, smoothstep(0.05, 0.42, grad));
        col = mix(col, violet, smoothstep(0.38, 0.78, grad));
        col = mix(col, magenta, smoothstep(0.72, 1.0, grad));

        // Bright lower aurora rim glow
        float lowerRim = exp(-pow((vUv.y - 0.11) * 7.2, 2.0)) * 0.65;
        col += vec3(0.18, 1.0, 0.78) * lowerRim;

        float shimmer = 0.78 + 0.22 * sin(t * 1.9 + vUv.x * 24.0);
        float alpha = (rays * 0.88 + lowerRim * 0.45) * bottomEdge * topFade * horizFade * shimmer * uOpacity * uNightBoost;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * (1.15 + 0.35 * uNightBoost), clamp(alpha, 0.0, 0.92));
        #include <colorspace_fragment>
      }
    `
  });
}

function ensureAuroraSystem() {
  if (auroraGroup) return auroraGroup;
  const root = ensureRoot();
  if (!root) return null;

  auroraGroup = new T.Group();
  auroraGroup.name = 'cityChaos:aurora';
  auroraGroup.visible = false;

  // 3 sweeping Northern-Lights curtains positioned safely inside the 690m sky sphere & 830m far plane
  const specs = [
    { radius: 315, arcSpan: PI * 0.82, azOffset: -0.18, yLow: 112, yHigh: 228, waveAmp: 34, waveFreq: 2.2, seed: 0.11, hue: 0.0 },
    { radius: 390, arcSpan: PI * 0.74, azOffset: 0.52,  yLow: 132, yHigh: 256, waveAmp: 42, waveFreq: 2.8, seed: 0.47, hue: 0.42 },
    { radius: 265, arcSpan: PI * 0.68, azOffset: -1.15, yLow: 148, yHigh: 254, waveAmp: 28, waveFreq: 1.9, seed: 0.83, hue: -0.25 }
  ];

  auroraMats = specs.map((sp, idx) => {
    const geo = buildAuroraRibbonGeo(sp.radius, sp.arcSpan, sp.azOffset, sp.yLow, sp.yHigh, sp.waveAmp, sp.waveFreq);
    const mat = createAuroraMaterial(sp.seed, sp.hue);
    const mesh = new T.Mesh(geo, mat);
    mesh.name = `cityChaos:auroraCurtain_${idx}`;
    mesh.frustumCulled = false;
    mesh.renderOrder = 510; // Renders over sky sphere (500), still depth-tested against buildings via logdepthbuf!
    auroraGroup.add(mesh);
    return mat;
  });

  root.add(auroraGroup);
  return auroraGroup;
}

function createMeteorTrailMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 1.0 }
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        #include <logdepthbuf_fragment>
        float core = pow(1.0 - abs(vUv.x * 2.0 - 1.0), 1.65);
        float tail = pow(1.0 - vUv.y, 1.85);
        vec3 headCol = vec3(1.0, 0.99, 0.94);
        vec3 goldCol = vec3(1.0, 0.84, 0.42);
        vec3 iceCol  = vec3(0.62, 0.88, 1.0);
        vec3 col = mix(headCol, goldCol, smoothstep(0.0, 0.42, vUv.y));
        col = mix(col, iceCol, smoothstep(0.45, 1.0, vUv.y));
        float alpha = core * tail * uOpacity;
        if (alpha < 0.004) discard;
        gl_FragColor = vec4(col * 1.7, alpha);
        #include <colorspace_fragment>
      }
    `
  });
}

function createMeteorHeadMaterial() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: T.AdditiveBlending,
    uniforms: {
      uOpacity: { value: 1.0 }
    },
    vertexShader: `
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      #include <logdepthbuf_pars_fragment>
      uniform float uOpacity;
      void main() {
        #include <logdepthbuf_fragment>
        gl_FragColor = vec4(1.5, 1.44, 1.24, uOpacity);
        #include <colorspace_fragment>
      }
    `
  });
}

function spawnShootingStar(p) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;

  if (meteors.length >= MAX_METEORS) {
    const old = meteors.shift();
    old.trailMat.dispose?.();
    old.headMat.dispose?.();
    root.remove(old.group);
  }

  const px = p?.x || 0;
  const pz = p?.z || 0;
  const baseY = terrainY(px, pz);
  const yaw = p?.yaw || 0;

  // Bias azimuth within a generous forward panoramic arc so the player sees gorgeous meteors in view
  const az = yaw + (Math.random() - 0.5) * PI * 1.35;
  const dist = 205 + Math.random() * 145;
  const startAlt = 155 + Math.random() * 75;
  const startX = px + Math.sin(az) * dist;
  const startY = baseY + startAlt;
  const startZ = pz - Math.cos(az) * dist;

  // Diagonal streak tangent across the sky dome + gentle downward plunge
  const sideSign = Math.random() < 0.5 ? 1 : -1;
  const tx = Math.cos(az) * sideSign;
  const tz = Math.sin(az) * sideSign;
  const speed = 98 + Math.random() * 54;
  const vx = (tx * 0.82 - Math.sin(az) * 0.16) * speed;
  const vy = -(0.34 + Math.random() * 0.24) * speed;
  const vz = (tz * 0.82 + Math.cos(az) * 0.16) * speed;

  const group = new T.Group();
  group.name = 'cityChaos:meteor';
  group.position.set(startX, startY, startZ);

  const trailMat = createMeteorTrailMaterial();
  const trailMesh = new T.Mesh(res.meteorTrailGeo, trailMat);
  trailMesh.frustumCulled = false;
  trailMesh.renderOrder = 512;
  const trailLen = 36 + Math.random() * 28;
  const trailW = 1.15 + Math.random() * 0.65;
  trailMesh.scale.set(trailW, trailW, trailLen);

  const headMat = createMeteorHeadMaterial();
  const headMesh = new T.Mesh(res.meteorHeadGeo, headMat);
  headMesh.frustumCulled = false;
  headMesh.renderOrder = 513;

  group.add(trailMesh, headMesh);

  // Align +Z forward along travel velocity so the -Z trail flows cleanly behind the star head
  _dir.set(vx, vy, vz).normalize();
  _pos.set(startX + _dir.x, startY + _dir.y, startZ + _dir.z);
  group.lookAt(_pos);

  root.add(group);
  meteors.push({
    group,
    trailMat,
    headMat,
    headMesh,
    vx,
    vy,
    vz,
    age: 0,
    maxAge: 1.15 + Math.random() * 0.55,
    sparkleTimer: 0
  });

  const now = performance.now();
  if (now - lastChimeSfxAt > 900) {
    lastChimeSfxAt = now;
    playChaosSfx('meteor_chime');
  }
}

function spawnMeteorSparkle(x, y, z) {
  const root = ensureRoot();
  const res = ensureSharedResources();
  if (!root) return;
  if (meteorSparkles.length >= MAX_METEOR_SPARKLES) {
    const old = meteorSparkles.shift();
    old.mat.dispose?.();
    root.remove(old.mesh);
  }
  const palette = [0xfff4c2, 0xffd166, 0xffffff, 0xa5f3fc];
  const mat = new T.MeshBasicMaterial({
    color: palette[Math.floor(Math.random() * palette.length)],
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: T.AdditiveBlending
  });
  const mesh = new T.Mesh(res.sparkleGeo, mat);
  mesh.position.set(
    x + (Math.random() - 0.5) * 2.2,
    y + (Math.random() - 0.5) * 2.2,
    z + (Math.random() - 0.5) * 2.2
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 511;
  root.add(mesh);
  meteorSparkles.push({
    mesh,
    mat,
    age: 0,
    maxAge: 0.55 + Math.random() * 0.45,
    phase: Math.random() * TAU
  });
}

function updateSkyWonders(dt, realDt, p, sim) {
  const wantAurora = skyWonder === 'aurora' || skyWonder === 'both';
  const wantMeteors = skyWonder === 'meteors' || skyWonder === 'both';

  // 1. Aurora Curtains
  if (wantAurora || auroraBlend > 0.002) {
    const grp = ensureAuroraSystem();
    if (grp) {
      const targetBlend = wantAurora ? 1 : 0;
      auroraBlend += (targetBlend - auroraBlend) * (1 - Math.exp(-realDt * 3.0));
      if (!wantAurora && auroraBlend < 0.004) auroraBlend = 0;

      grp.visible = auroraBlend > 0.004;
      if (grp.visible) {
        const px = p?.x || 0;
        const pz = p?.z || 0;
        grp.position.set(px, terrainY(px, pz), pz);
        auroraClock += dt * (bulletTime ? 1.55 : 1.0);
        // Stronger radiance at night/sunset, still clearly visible as an ethereal sky curtain in daylight
        const nightBoost = sim?.night ? 1.18 : sim?.sunset ? 0.92 : 0.62;
        for (let i = 0; i < auroraMats.length; i++) {
          auroraMats[i].uniforms.uTime.value = auroraClock;
          auroraMats[i].uniforms.uOpacity.value = auroraBlend;
          auroraMats[i].uniforms.uNightBoost.value = nightBoost;
        }
        markDirty();
      }
    }
  }

  // 2. 3D Wishing Meteor Shower (every 1.2–2.5 seconds)
  if (wantMeteors) {
    meteorTimer -= dt;
    if (meteorTimer <= 0) {
      spawnShootingStar(p);
      meteorTimer = 1.2 + Math.random() * 1.3;
    }
  }

  if (meteors.length > 0) {
    markDirty();
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.age += dt;
      const u = m.age / m.maxAge;
      if (u >= 1) {
        m.trailMat.dispose?.();
        m.headMat.dispose?.();
        rootGroup?.remove(m.group);
        meteors.splice(i, 1);
        continue;
      }
      m.group.position.x += m.vx * dt;
      m.group.position.y += m.vy * dt;
      m.group.position.z += m.vz * dt;

      const env = Math.sin(clamp(u, 0, 1) * PI);
      const bright = Math.pow(env, 0.55);
      m.trailMat.uniforms.uOpacity.value = bright * 0.96;
      m.headMat.uniforms.uOpacity.value = bright;
      m.headMesh.scale.setScalar(0.75 + 0.55 * bright);

      m.sparkleTimer += dt;
      if (m.sparkleTimer >= 0.055 && u > 0.06 && u < 0.88) {
        m.sparkleTimer = 0;
        spawnMeteorSparkle(m.group.position.x, m.group.position.y, m.group.position.z);
      }
    }
  }

  if (meteorSparkles.length > 0) {
    markDirty();
    for (let i = meteorSparkles.length - 1; i >= 0; i--) {
      const sp = meteorSparkles[i];
      sp.age += dt;
      const u = sp.age / sp.maxAge;
      if (u >= 1) {
        sp.mat.dispose?.();
        rootGroup?.remove(sp.mesh);
        meteorSparkles.splice(i, 1);
        continue;
      }
      const twinkle = 0.5 + 0.5 * Math.sin(sp.age * 24 + sp.phase);
      sp.mat.opacity = (1 - u) * (0.45 + 0.55 * twinkle);
      sp.mesh.scale.setScalar((1 - u * 0.65) * (0.7 + 0.65 * twinkle));
      sp.mesh.rotation.y += dt * 4;
    }
  }
}

export function setSkyWonder(mode) {
  const valid = ['none', 'aurora', 'meteors', 'both'].includes(mode) ? mode : 'none';
  const prev = skyWonder;
  skyWonder = valid;

  if (valid === 'aurora' || valid === 'both') {
    ensureAuroraSystem();
  }
  if (valid === 'meteors' || valid === 'both') {
    // Immediate welcome meteor + quick follow-up so players see shooting stars right away
    if (lastPlayer) spawnShootingStar(lastPlayer);
    meteorTimer = 0.75;
  }

  if (valid !== prev) {
    if (valid === 'none') {
      playChaosSfx('reset');
      notifyToast('已关闭大丰奇观天象', 1800);
    } else if (valid === 'aurora') {
      playChaosSfx('aurora_on');
      notifyToast('大丰天象：绚丽北极光幕布已铺满天际！', 2500);
    } else if (valid === 'meteors') {
      playChaosSfx('meteor_chime');
      notifyToast('大丰天象：3D 许愿流星雨已开启，抬头许个愿吧！', 2500);
    } else {
      playChaosSfx('aurora_on');
      notifyToast('大丰天象：极光幕布 + 3D 许愿流星雨同步盛放！', 2600);
    }
  }

  markDirty();
  if (modalOpen) renderModal();
  return skyWonder;
}

function activateNightSkyWonder() {
  // Switch to clear starry night + launch full Aurora & Meteor Shower for instant viral photos
  try {
    if (typeof deps.setWeatherLook === 'function') deps.setWeatherLook('clear');
    else defaultSetWeatherLook?.('clear');

    if (typeof deps.setNight === 'function') deps.setNight();
    else if (typeof deps.setTime === 'function') deps.setTime(false, true);
    else defaultSetTime?.(false, true);
  } catch {
    // Ignore optional weather/time sync failure
  }
  setSkyWonder('both');
  notifyToast('已切换星空夜景并开启极光流星雨，快去丰中明德楼或二卯酉河打卡！', 3000);
  markDirty();
  if (modalOpen) renderModal();
}

function resetNormalWorld() {
  const hadAny = bulletTime || flashSpeed || skyWonder !== 'none' || giantBalls.length > 0;
  bulletTime = false;
  flashSpeed = false;
  skyWonder = 'none';
  clearGiantBalls();
  if (flashStreakPool) {
    for (const st of flashStreakPool) {
      st.mesh.visible = false;
      st.age = 99;
    }
  }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.trailMat.dispose?.();
    m.headMat.dispose?.();
    rootGroup?.remove(m.group);
    meteors.splice(i, 1);
  }
  playChaosSfx('reset');
  notifyToast(hadAny ? '已恢复正常大丰世界' : '当前已是正常世界状态', 2000);
  markDirty();
  syncHudPills();
  if (modalOpen) renderModal();
}

// =========================================================================
// Main Frame Loop
// =========================================================================
export function cityChaosFrame(dt, p, drive, sim) {
  if (!initialized) initCityChaos(deps);
  if (!p || !Number.isFinite(dt)) return;

  const stepDt = clamp(dt, 0, 0.085);
  lastPlayer = p;
  lastDrive = drive || null;
  lastSim = sim || defaultSim;

  const nowMs = performance.now();
  const realDt = lastRealMs > 0 ? clamp((nowMs - lastRealMs) * 0.001, 0.004, 0.06) : Math.max(0.016, stepDt);
  lastRealMs = nowMs;

  const px = p.x || 0;
  const pz = p.z || 0;
  const pWorldY = terrainY(px, pz) + (p.h || 0);

  // Derive reliable world velocity across walk, sprint, vehicle, jetpack, glider
  let actorVx = Number.isFinite(p.vx) ? p.vx : 0;
  let actorVy = Number.isFinite(p.vy) ? p.vy : 0;
  let actorVz = Number.isFinite(p.vz) ? p.vz : 0;
  if (prevPx !== null && stepDt > 1e-4) {
    const dvx = (px - prevPx) / stepDt;
    const dvy = (pWorldY - prevPy) / stepDt;
    const dvz = (pz - prevPz) / stepDt;
    // Guard against sudden teleports
    if (Math.hypot(dvx, dvz) < 95) {
      actorVx = dvx;
      actorVy = dvy;
      actorVz = dvz;
    }
  }
  prevPx = px;
  prevPy = pWorldY;
  prevPz = pz;

  const t = Number.isFinite(lastSim?.time) ? lastSim.time : nowMs * 0.001;

  if (giantBalls.length > 0) {
    updateGiantBalls(stepDt, p, drive, actorVx, actorVy, actorVz);
    markDirty();
  }
  if (impactRings.length > 0 || impactSparks.length > 0) {
    updateImpactVfx(stepDt);
    markDirty();
  }

  updateFlashStreaks(stepDt, p, drive, actorVx, actorVy, actorVz, t);
  updateSkyWonders(stepDt, realDt, p, lastSim);

  // Keep HUD pills synchronized with state & modal visibility
  syncHudPills();
}

// =========================================================================
// Strict Apple Light DESIGN.md UI: Modal + Minimal Frosted Status Pills
// =========================================================================
const MODAL_CSS = `
#cityChaosHud{position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:62;display:none;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;pointer-events:none;max-width:calc(100vw - 24px);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#cityChaosHud.visible{display:flex}
#cityChaosHud .ccPill{pointer-events:auto;display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 6px 0 12px;border-radius:9999px;background:rgba(255,255,255,0.88);backdrop-filter:saturate(180%) blur(18px);-webkit-backdrop-filter:saturate(180%) blur(18px);border:1px solid #e0e0e0;color:#1d1d1f;font-size:13px;font-weight:600;letter-spacing:-0.01em;box-shadow:0 6px 20px rgba(0,0,0,0.08)}
#cityChaosHud .ccPillDot{width:7px;height:7px;border-radius:50%;background:#0066cc;flex:none}
#cityChaosHud .ccPillIcon{display:inline-flex;color:#0066cc}
#cityChaosHud .ccPillBtn{height:24px;padding:0 10px;border-radius:9999px;border:1px solid #d2d2d7;background:#f5f5f7;color:#1d1d1f;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;transition:background .15s ease,border-color .15s ease}
#cityChaosHud .ccPillBtn:hover{background:#e8e8ed;border-color:#b8b8bf}
#cityChaosHud .ccPillBtn:focus-visible{outline:2px solid #0066cc;outline-offset:2px}

#cityChaosBackdrop{position:fixed;inset:0;z-index:89;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(29,29,31,0.24);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#cityChaosBackdrop.open{display:flex}
#cityChaosBackdrop *{box-sizing:border-box}
#cityChaosBackdrop button{font-family:inherit}
#cityChaosBackdrop button:focus-visible{outline:2px solid #0066cc;outline-offset:2px}

#cityChaosSheet{width:min(640px,96vw);max-height:88dvh;display:flex;flex-direction:column;background:#ffffff;color:#1d1d1f;border:1px solid #e0e0e0;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.16)}
#cityChaosSheet .ccHead{padding:18px 22px 15px;background:#ffffff;border-bottom:1px solid #e0e0e0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
#cityChaosSheet .ccTitleWrap{display:flex;align-items:center;gap:12px;min-width:0}
#cityChaosSheet .ccBrandIcon{width:40px;height:40px;border-radius:12px;background:#f5f5f7;border:1px solid #e0e0e0;color:#0066cc;display:grid;place-items:center;flex:none}
#cityChaosSheet .ccHead h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;line-height:1.25}
#cityChaosSheet .ccHead small{display:block;margin-top:2px;font-size:12.5px;color:#6e6e73;line-height:1.35}
#cityChaosSheet .ccClose{width:34px;height:34px;border-radius:50%;border:1px solid #e0e0e0;background:#f5f5f7;color:#6e6e73;display:grid;place-items:center;padding:0;cursor:pointer;flex:none;transition:background .15s ease,color .15s ease}
#cityChaosSheet .ccClose:hover{background:#e8e8ed;color:#1d1d1f}

#cityChaosSheet .ccBody{flex:1;overflow-y:auto;padding:16px 20px 18px;background:#f5f5f7;display:flex;flex-direction:column;gap:16px}
#cityChaosSheet .ccSection{display:flex;flex-direction:column;gap:10px}
#cityChaosSheet .ccSecTitle{display:flex;align-items:center;justify-content:space-between;padding:0 4px}
#cityChaosSheet .ccSecTitle span{font-size:12px;font-weight:600;letter-spacing:0.02em;color:#6e6e73;text-transform:uppercase}
#cityChaosSheet .ccSecTitle small{font-size:12px;color:#6e6e73}

#cityChaosSheet .ccCard{background:#ffffff;border:1px solid #e0e0e0;border-radius:16px;padding:15px 16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s ease}
#cityChaosSheet .ccCard.isActive{border-color:#0066cc}
#cityChaosSheet .ccCardRow{display:flex;align-items:center;justify-content:space-between;gap:14px}
#cityChaosSheet .ccCardMeta{display:flex;align-items:flex-start;gap:12px;min-width:0;flex:1}
#cityChaosSheet .ccIconChip{width:40px;height:40px;border-radius:11px;background:#f5f5f7;border:1px solid #e0e0e0;color:#1d1d1f;display:grid;place-items:center;flex:none}
#cityChaosSheet .ccCard.isActive .ccIconChip{background:rgba(0,102,204,0.08);border-color:rgba(0,102,204,0.28);color:#0066cc}
#cityChaosSheet .ccText{min-width:0;flex:1}
#cityChaosSheet .ccTitleLine{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#cityChaosSheet .ccTitleLine strong{font-size:15px;font-weight:600;letter-spacing:-0.01em;color:#1d1d1f}
#cityChaosSheet .ccBadge{font-size:11px;font-weight:600;padding:2px 8px;border-radius:9999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;font-variant-numeric:tabular-nums}
#cityChaosSheet .ccBadge.on{background:rgba(0,102,204,0.1);border-color:rgba(0,102,204,0.28);color:#0066cc}
#cityChaosSheet .ccDesc{margin:3px 0 0;font-size:12.5px;line-height:1.45;color:#6e6e73}

#cityChaosSheet .ccSwitch{position:relative;width:50px;height:30px;border-radius:9999px;border:1px solid #d2d2d7;background:#e5e5ea;cursor:pointer;flex:none;padding:0;transition:background .18s ease,border-color .18s ease}
#cityChaosSheet .ccSwitch[aria-checked="true"]{background:#0066cc;border-color:#0066cc}
#cityChaosSheet .ccSwitchKnob{position:absolute;top:2px;left:2px;width:24px;height:24px;border-radius:50%;background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,0.22);transition:transform .18s ease}
#cityChaosSheet .ccSwitch[aria-checked="true"] .ccSwitchKnob{transform:translateX(20px)}

#cityChaosSheet .ccBtnGroup{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#cityChaosSheet .ccPrimaryBtn{height:34px;padding:0 16px;border-radius:9999px;border:1px solid #0066cc;background:#0066cc;color:#ffffff;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;flex:none;transition:background .15s ease,border-color .15s ease}
#cityChaosSheet .ccPrimaryBtn:hover{background:#0055b3;border-color:#0055b3}
#cityChaosSheet .ccSecBtn{height:34px;padding:0 14px;border-radius:9999px;border:1px solid #d2d2d7;background:#f5f5f7;color:#1d1d1f;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;transition:background .15s ease,border-color .15s ease}
#cityChaosSheet .ccSecBtn:hover{background:#e8e8ed;border-color:#b8b8bf}

#cityChaosSheet .ccSegRow{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#cityChaosSheet .ccSegBtn{height:36px;padding:0 8px;border-radius:10px;border:1px solid #d2d2d7;background:#f5f5f7;color:#1d1d1f;font-size:12.5px;font-weight:600;cursor:pointer;transition:background .15s ease,border-color .15s ease,color .15s ease}
#cityChaosSheet .ccSegBtn:hover{background:#efeff2;border-color:#86868b}
#cityChaosSheet .ccSegBtn[aria-pressed="true"]{background:#0066cc;border-color:#0066cc;color:#ffffff}

#cityChaosSheet .ccPhotoRow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;border-top:1px solid #e0e0e0;flex-wrap:wrap}
#cityChaosSheet .ccPhotoTip{font-size:12px;color:#6e6e73;line-height:1.4;flex:1;min-width:180px}

#cityChaosSheet .ccFoot{padding:13px 20px;background:#ffffff;border-top:1px solid #e0e0e0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#cityChaosSheet .ccFootStat{font-size:12.5px;color:#6e6e73}
#cityChaosSheet .ccFootActions{display:flex;align-items:center;gap:8px}

@media (max-width:600px){
 #cityChaosHud{top:60px}
 #cityChaosSheet .ccHead{padding:14px 16px 12px}
 #cityChaosSheet .ccBody{padding:12px 14px}
 #cityChaosSheet .ccCardRow{flex-direction:column;align-items:stretch}
 #cityChaosSheet .ccSegRow{grid-template-columns:repeat(2,1fr)}
 #cityChaosSheet .ccPrimaryBtn{width:100%}
 #cityChaosSheet .ccBtnGroup{width:100%}
 #cityChaosSheet .ccFoot{padding:12px 16px}
}
`;

function injectStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('cityChaosStyles')) return;
  const st = document.createElement('style');
  st.id = 'cityChaosStyles';
  st.textContent = MODAL_CSS;
  document.head.appendChild(st);
}

function ensureHudBar() {
  if (typeof document === 'undefined') return null;
  injectStyles();
  if (hudBarEl && hudBarEl.isConnected) return hudBarEl;
  hudBarEl = document.createElement('div');
  hudBarEl.id = 'cityChaosHud';
  hudBarEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(hudBarEl);
  return hudBarEl;
}

function syncHudPills() {
  if (typeof document === 'undefined') return;
  const hideBecauseBlocked = modalOpen || (typeof deps.isHudHidden === 'function' && deps.isHudHidden());
  const showBullet = bulletTime && !hideBecauseBlocked;
  const showFlash = flashSpeed && !hideBecauseBlocked;
  const key = `${showBullet ? 1 : 0}|${showFlash ? 1 : 0}`;
  if (key === lastHudKey) return;
  lastHudKey = key;

  const bar = ensureHudBar();
  if (!bar) return;

  if (!showBullet && !showFlash) {
    bar.classList.remove('visible');
    bar.innerHTML = '';
    return;
  }

  let html = '';
  if (showBullet) {
    html += `
      <div class="ccPill" role="status">
        <span class="ccPillDot"></span>
        <span class="ccPillIcon">${svg('clock', 14)}</span>
        <span>子弹时间 0.25x</span>
        <button type="button" class="ccPillBtn" data-hud-action="restore_bullet">恢复 1.0x</button>
      </div>
    `;
  }
  if (showFlash) {
    html += `
      <div class="ccPill" role="status">
        <span class="ccPillDot"></span>
        <span class="ccPillIcon">${svg('bolt', 14)}</span>
        <span>极速残影 2.4x</span>
        <button type="button" class="ccPillBtn" data-hud-action="restore_flash">关闭</button>
      </div>
    `;
  }
  bar.innerHTML = html;
  bar.classList.add('visible');

  bar.querySelector('[data-hud-action="restore_bullet"]')?.addEventListener('click', () => {
    setBulletTime(false);
  });
  bar.querySelector('[data-hud-action="restore_flash"]')?.addEventListener('click', () => {
    setFlashSpeed(false);
  });
}

function ensureModal() {
  if (typeof document === 'undefined') return null;
  injectStyles();
  if (modalBackdropEl && modalBackdropEl.isConnected) return modalBackdropEl;

  modalBackdropEl = document.createElement('div');
  modalBackdropEl.id = 'cityChaosBackdrop';
  modalBackdropEl.setAttribute('role', 'dialog');
  modalBackdropEl.setAttribute('aria-modal', 'true');
  modalBackdropEl.setAttribute('aria-label', '大丰超能力实验局');

  modalSheetEl = document.createElement('div');
  modalSheetEl.id = 'cityChaosSheet';
  modalBackdropEl.appendChild(modalSheetEl);

  modalBackdropEl.addEventListener('click', e => {
    if (e.target === modalBackdropEl) closeCityChaosHub();
  });

  document.body.appendChild(modalBackdropEl);
  return modalBackdropEl;
}

function renderModal() {
  if (!modalSheetEl) return;

  const activePowers = [];
  if (bulletTime) activePowers.push('子弹时间 0.25x');
  if (flashSpeed) activePowers.push('极速残影 2.4x');
  if (giantBalls.length > 0) activePowers.push(`弹力球 ${giantBalls.length} 颗`);
  if (skyWonder !== 'none') {
    const skyLabel = SKY_MODES.find(m => m.id === skyWonder)?.label || '';
    if (skyLabel) activePowers.push(skyLabel);
  }
  const footStatText = activePowers.length > 0
    ? `当前已激活：${activePowers.join(' · ')}`
    : '当前为标准物理与自然天象';

  const skyActive = skyWonder !== 'none';
  const skyBadgeLabel = SKY_MODES.find(m => m.id === skyWonder)?.label || '关闭';

  modalSheetEl.innerHTML = `
    <div class="ccHead">
      <div class="ccTitleWrap">
        <div class="ccBrandIcon">${svg('lab', 20)}</div>
        <div>
          <h2>大丰超能力实验局</h2>
          <small>自由切换电影子弹时间、闪电极速、3.2m 巨型弹力球与极光流星雨天象</small>
        </div>
      </div>
      <button type="button" class="ccClose" data-action="close" aria-label="关闭">${svg('close', 16)}</button>
    </div>

    <div class="ccBody">
      <section class="ccSection" aria-label="物理与速度超能力">
        <div class="ccSecTitle">
          <span>物理与速度超能力</span>
          <small>支持步行、飙车与火箭背包联动</small>
        </div>

        <div class="ccCard${bulletTime ? ' isActive' : ''}">
          <div class="ccCardRow">
            <div class="ccCardMeta">
              <div class="ccIconChip">${svg('clock', 19)}</div>
              <div class="ccText">
                <div class="ccTitleLine">
                  <strong>电影子弹时间</strong>
                  <span class="ccBadge${bulletTime ? ' on' : ''}">${bulletTime ? '0.25x 慢动作中' : '1.0x 正常'}</span>
                </div>
                <p class="ccDesc">将时间流速降至 0.25x，让飞跃、漂移甩尾、烟花绽放与高空滑翔全部进入丝滑电影慢镜头。</p>
              </div>
            </div>
            <button type="button" class="ccSwitch" role="switch" aria-checked="${bulletTime}" aria-label="切换电影子弹时间" data-action="bullet">
              <span class="ccSwitchKnob"></span>
            </button>
          </div>
        </div>

        <div class="ccCard${flashSpeed ? ' isActive' : ''}">
          <div class="ccCardRow">
            <div class="ccCardMeta">
              <div class="ccIconChip">${svg('bolt', 19)}</div>
              <div class="ccText">
                <div class="ccTitleLine">
                  <strong>闪电侠极速模式</strong>
                  <span class="ccBadge${flashSpeed ? ' on' : ''}">${flashSpeed ? '2.4x 极速残影' : '1.0x 标准'}</span>
                </div>
                <p class="ccDesc">赋予 2.4x 极速冲刺能力，奔跑时在身后拖出 24 道青金 3D 电光残影，横穿幸福大街只需数秒。</p>
              </div>
            </div>
            <button type="button" class="ccSwitch" role="switch" aria-checked="${flashSpeed}" aria-label="切换闪电侠极速模式" data-action="flash">
              <span class="ccSwitchKnob"></span>
            </button>
          </div>
        </div>

        <div class="ccCard${giantBalls.length > 0 ? ' isActive' : ''}">
          <div class="ccCardRow">
            <div class="ccCardMeta">
              <div class="ccIconChip">${svg('ball', 19)}</div>
              <div class="ccText">
                <div class="ccTitleLine">
                  <strong>3.2m 街头巨型弹力球</strong>
                  <span class="ccBadge${giantBalls.length > 0 ? ' on' : ''}">已投放 ${giantBalls.length}/${MAX_GIANT_BALLS}</span>
                </div>
                <p class="ccDesc">在前方街头或明德广场投放巨型条纹亮面弹力球，支持 3D 滚动、弹性压缩形变，奔跑、开车或火箭背包冲撞可一脚踢飞。</p>
              </div>
            </div>
            <div class="ccBtnGroup">
              ${giantBalls.length > 0 ? `<button type="button" class="ccSecBtn" data-action="clear_balls">${svg('trash', 14)}<span>收回</span></button>` : ''}
              <button type="button" class="ccPrimaryBtn" data-action="spawn_ball">投放弹力球</button>
            </div>
          </div>
        </div>
      </section>

      <section class="ccSection" aria-label="大丰奇观天象">
        <div class="ccSecTitle">
          <span>大丰奇观天象</span>
          <small>高空极光幕布与 3D 许愿流星雨</small>
        </div>

        <div class="ccCard${skyActive ? ' isActive' : ''}">
          <div class="ccCardMeta">
            <div class="ccIconChip">${svg('aurora', 19)}</div>
            <div class="ccText">
              <div class="ccTitleLine">
                <strong>绚丽极光幕布 + 3D 许愿流星雨</strong>
                <span class="ccBadge${skyActive ? ' on' : ''}">${skyBadgeLabel}</span>
              </div>
              <p class="ccDesc">3 道翡翠青紫 3D 北极光幕布在高空缓缓起伏，每隔 1.2–2.5 秒划过金白尾焰许愿流星并伴随清脆风铃星芒。</p>
            </div>
          </div>

          <div class="ccSegRow" role="group" aria-label="选择天象奇观模式">
            ${SKY_MODES.map(m => `
              <button type="button" class="ccSegBtn" data-action="sky" data-mode="${m.id}" aria-pressed="${skyWonder === m.id}">${m.label}</button>
            `).join('')}
          </div>

          <div class="ccPhotoRow">
            <div class="ccPhotoTip">推荐机位：丰中明德楼中轴、二卯酉河与人民桥，一键切入星空夜景拍摄绝美大片。</div>
            <button type="button" class="ccPrimaryBtn" data-action="night_wonder">${svg('moon', 15)}<span>切换星空夜景 + 开启极光流星雨</span></button>
          </div>
        </div>
      </section>
    </div>

    <div class="ccFoot">
      <div class="ccFootStat">${footStatText}</div>
      <div class="ccFootActions">
        <button type="button" class="ccSecBtn" data-action="reset_world">${svg('reset', 14)}<span>恢复正常世界</span></button>
        <button type="button" class="ccPrimaryBtn" data-action="close">完成</button>
      </div>
    </div>
  `;

  modalSheetEl.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'close') {
        closeCityChaosHub();
      } else if (action === 'bullet') {
        setBulletTime(!bulletTime);
      } else if (action === 'flash') {
        setFlashSpeed(!flashSpeed);
      } else if (action === 'spawn_ball') {
        spawnGiantBall();
        closeCityChaosHub();
      } else if (action === 'clear_balls') {
        clearGiantBalls();
        notifyToast('已收回全部街头巨型弹力球', 1800);
      } else if (action === 'sky') {
        setSkyWonder(btn.dataset.mode);
      } else if (action === 'night_wonder') {
        activateNightSkyWonder();
        closeCityChaosHub();
      } else if (action === 'reset_world') {
        resetNormalWorld();
      }
    });
  });
}

export function openCityChaosHub() {
  if (typeof deps.onOpen === 'function') deps.onOpen();
  const el = ensureModal();
  if (!el) return;
  modalOpen = true;
  renderModal();
  el.classList.add('open');
  syncHudPills();
}

export function closeCityChaosHub() {
  if (!modalOpen) return;
  modalOpen = false;
  modalBackdropEl?.classList.remove('open');
  if (typeof deps.onClose === 'function') deps.onClose();
  syncHudPills();
}

export function chaosModalOpen() {
  return modalOpen;
}

export function cityChaosState() {
  return {
    bulletTime,
    timeScale: chaosTimeScale(),
    flashSpeed,
    speedScale: chaosSpeedScale(),
    giantBalls: giantBalls.length,
    maxGiantBalls: MAX_GIANT_BALLS,
    skyWonder,
    activeMeteors: meteors.length,
    modalOpen
  };
}

// ---------- Initialization ----------
function onKeyDown(e) {
  if (e.key === 'Escape' && modalOpen) {
    closeCityChaosHub();
    e.preventDefault();
  }
}

export function initCityChaos(options = {}) {
  deps = { ...options };
  if (initialized) return cityChaosState();
  initialized = true;
  ensureRoot();
  if (typeof document !== 'undefined') {
    injectStyles();
    ensureHudBar();
    document.addEventListener('keydown', onKeyDown);
  }
  return cityChaosState();
}
