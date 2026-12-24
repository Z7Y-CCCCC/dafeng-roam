// Dafeng Roam — 「大丰航拍穿越机 · 3D 无人机自由飞与一键电影运镜」
// Features:
// 1. 3D Sculpted Quadcopter Drone Prop (`createDroneMesh`):
//    Pearl-white & matte-graphite compact aerial quadcopter with 4 articulating
//    folding arms, 4 high-speed spinning semi-transparent rotor blur discs,
//    glowing red/green aviation navigation LEDs + rear strobes, and an active
//    front 3-axis gimbal camera lens. Launches smoothly from above the player's
//    shoulder and remains visible in 3rd-person chase view or during takeoff.
// 2. Full Free-Flight FPV Drone Controls (`launchDrone()`):
//    Detaches the camera smoothly up to 260m altitude & 380m radius while the
//    player stands/waves below. Supports WASD horizontal flight, Space/E ascend,
//    C/Q descend (clamped >= terrainY + 1.2m), Shift Sport Mode (38 m/s),
//    mouse drag / Arrow keys gimbal pan & tilt, wheel zoom, and procedural
//    WebAudio quadcopter electric hum scaled by throttle.
// 3. 4 One-Click Hollywood Cinema Auto-Shots (live-compatible with photo shutter
//    and Free-Roam video recorder):
//    - `dronie`   : 渐远拉升 (starts right in front of waving hero, climbs +45m)
//    - `orbit360` : 360° 环绕主角 (silky golden-ratio cinematic orbit)
//    - `helix`    : 螺旋冲天 (dramatic spiraling crane shot climbing +80m)
//    - `flyby`    : 低空掠过追踪 (sweeping cinematic low-altitude street pass)
// 4. Strict Apple DESIGN.md Light UI:
//    Pure white #ffffff, frosted light glass rgba(255,255,255,0.88), #1d1d1f ink,
//    #6e6e73 muted text, 1px solid rgba(0,0,0,0.08), single #0066cc Action Blue
//    active pill, zero dark obsidian panels, zero Unicode emojis.

import { T, scene as defaultScene, cam as defaultCam, sim as defaultSim } from './gfx.js';
import { terrainY } from './terrain.js';
import { setPhotoCamera, photoCameraActive } from './viewRig.js';
import { poseActorForPhoto, setActorPhotoPose } from './character.js';
import { playShutterSound, soundEnabled, getVolume } from './audio.js';
import { toggleRoamRecorder, isRecording } from './viralEngines.js';

const PI = Math.PI;
const TAU = PI * 2;

const MAX_ALTITUDE = 260;
const MIN_CLEARANCE = 1.2;
const MAX_RADIUS = 380;
const NORMAL_SPEED = 18;
const SPORT_SPEED = 38;
const NORMAL_CLIMB = 11;
const SPORT_CLIMB = 18;
const LAUNCH_DURATION = 0.92;
const DEFAULT_FOV = 66;
const MIN_FOV = 34;
const MAX_FOV = 84;
const MIN_PITCH = -1.42;
const MAX_PITCH = 0.62;

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = t => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const easeInOutCubic = t => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const wrapAngle = a => ((a + PI) % TAU + TAU) % TAU - PI;
const lerpAngle = (a, b, t) => wrapAngle(a + wrapAngle(b - a) * t);

export const DRONE_MODES = [
  { id: 'free',     label: '自由飞',   title: '自由航拍 FPV',     key: '1' },
  { id: 'dronie',   label: '渐远拉升', title: '渐远拉升 Dronie',  key: '2' },
  { id: 'orbit360', label: '360°环绕', title: '360° 环绕主角',     key: '3' },
  { id: 'helix',    label: '螺旋冲天', title: '螺旋冲天 80m',      key: '4' },
  { id: 'flyby',    label: '低空掠过', title: '低空掠过追踪',      key: '5' }
];

const VALID_MODES = new Set(DRONE_MODES.map(m => m.id));

const MODE_LABELS = {
  free: '自由飞',
  dronie: '渐远拉升',
  orbit360: '360°环绕',
  helix: '螺旋冲天',
  flyby: '低空掠过'
};

// ── Module State ──────────────────────────────────────────────────────────
let deps = {};
let initialized = false;
let droneMesh = null;
let droneSceneRef = null;
let rotorBlurTex = null;

// HUD DOM refs
let hudRoot = null;
let dragStageEl = null;
let flashEl = null;
let telModeEl = null;
let telAltEl = null;
let telDistEl = null;
let telSpeedEl = null;
let telSportBadgeEl = null;
let telLimitBadgeEl = null;
let viewToggleBtn = null;
let recBtnEl = null;
let recLabelEl = null;
let modeBtnMap = new Map();
let hudMainBackupHidden = false;
let hudMainManagedByUs = false;

// Input state
const heldKeys = new Set();
const activePointers = new Map();
let lastHudStamp = '';
let lastHudTick = 0;
let limitToastAt = 0;

// Cached references from latest frame / init
let lastPlayer = null;
let lastDrive = null;
let lastCam = null;
let lastSim = null;

// Flight & Camera State
const st = {
  active: false,
  mode: 'free',       // 'free' | 'dronie' | 'orbit360' | 'helix' | 'flyby'
  viewMode: 'fpv',    // 'fpv' | 'chase'
  uiClean: false,
  sport: false,
  atCeiling: false,
  atRangeEdge: false,

  // Launch transition (0 -> 1)
  launchT: 0,
  launchOrigin: { x: 0, y: 2, z: 0 },
  launchTarget: { x: 0, y: 5, z: 0 },

  // World position & velocity of the quadcopter
  x: 0,
  y: 4,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,

  // Orientation & gimbal
  yaw: 0,             // radians, forward = (sin(yaw), 0, -cos(yaw))
  pitch: -0.18,       // radians, negative = looking down
  roll: 0,            // subtle FPV bank angle
  bodyPitch: 0,       // quadcopter chassis acceleration pitch
  bodyRoll: 0,        // quadcopter chassis lateral roll
  fov: DEFAULT_FOV,
  targetFov: DEFAULT_FOV,
  savedFov: DEFAULT_FOV,

  // Telemetry metrics
  altitude: 0,        // meters above local terrainY
  distToHero: 0,      // 3D distance to hero
  speed: 0,           // m/s magnitude
  throttle: 0.25,     // 0..1 normalized motor load

  // Auto-cinema shot timer & blend
  shotTime: 0,
  shotBlend: 1,
  shotAnchorYaw: 0,
  shotFrom: { x: 0, y: 4, z: 0 },

  // Hero anchor snapshot
  hero: { x: 0, y: 0, z: 0, yaw: 0, h: 0 },

  // Rotor phase & strobe clock
  rotorAngle: 0,
  strobeClock: 0,
  cameraPos: { x: 0, y: 4, z: 0 },
  capturing: false
};

// ── Procedural WebAudio Quadcopter Electric Hum ───────────────────────────
const audio = {
  ctx: null,
  master: null,
  osc1: null,
  osc2: null,
  oscSub: null,
  noiseSrc: null,
  humFilter: null,
  noiseFilter: null,
  noiseGain: null,
  humGain: null,
  running: false
};

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!audio.ctx) {
    try {
      audio.ctx = new AC();
    } catch {
      return null;
    }
  }
  if (audio.ctx.state === 'suspended') {
    audio.ctx.resume().catch(() => {});
  }
  return audio.ctx;
}

function isAudioAllowed() {
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (typeof deps.soundEnabled === 'function') return !!deps.soundEnabled();
  try {
    return soundEnabled();
  } catch {
    return true;
  }
}

function currentAudioVolume() {
  if (typeof deps.getVolume === 'function') return clamp(Number(deps.getVolume()) || 0, 0, 1);
  try {
    return clamp(Number(getVolume()) || 0.7, 0, 1);
  } catch {
    return 0.7;
  }
}

function playDroneChime(kind = 'launch') {
  if (!isAudioAllowed()) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const vol = currentAudioVolume();
  if (vol <= 0.005) return;

  const now = ctx.currentTime;
  const notes = kind === 'launch'
    ? [659.25, 880.0, 1174.66]
    : kind === 'mode'
      ? [783.99, 1046.5]
      : [987.77, 739.99, 523.25];

  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.068);
    g.gain.setValueAtTime(0.0001, now + i * 0.068);
    g.gain.linearRampToValueAtTime(0.032 * vol, now + i * 0.068 + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.068 + 0.19);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + i * 0.068);
    osc.stop(now + i * 0.068 + 0.21);
  });
}

function startRotorAudio() {
  if (audio.running) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  try {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    // Warm bandpass + lowpass chain for brushless motor hum
    const humFilter = ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.setValueAtTime(520, ctx.currentTime);
    humFilter.Q.setValueAtTime(1.4, ctx.currentTime);

    const humGain = ctx.createGain();
    humGain.gain.setValueAtTime(0.62, ctx.currentTime);
    humFilter.connect(humGain);
    humGain.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(148, ctx.currentTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(299, ctx.currentTime);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.16, ctx.currentTime);

    const oscSub = ctx.createOscillator();
    oscSub.type = 'sine';
    oscSub.frequency.setValueAtTime(74, ctx.currentTime);
    const oscSubGain = ctx.createGain();
    oscSubGain.gain.setValueAtTime(0.28, ctx.currentTime);

    osc1.connect(humFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(humFilter);
    oscSub.connect(oscSubGain);
    oscSubGain.connect(humFilter);

    // Soft aerodynamic prop-wash noise buffer
    const bufLen = ctx.sampleRate * 2;
    const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 0.55;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuf;
    noiseSrc.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(860, ctx.currentTime);
    noiseFilter.Q.setValueAtTime(1.1, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.22, ctx.currentTime);

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(master);

    osc1.start();
    osc2.start();
    oscSub.start();
    noiseSrc.start();

    audio.master = master;
    audio.osc1 = osc1;
    audio.osc2 = osc2;
    audio.oscSub = oscSub;
    audio.noiseSrc = noiseSrc;
    audio.humFilter = humFilter;
    audio.noiseFilter = noiseFilter;
    audio.noiseGain = noiseGain;
    audio.humGain = humGain;
    audio.running = true;
  } catch {
    audio.running = false;
  }
}

function updateRotorAudio() {
  if (!audio.running || !audio.ctx || !audio.master) return;
  const now = audio.ctx.currentTime;
  const allowed = st.active && isAudioAllowed();
  const vol = allowed ? currentAudioVolume() : 0;

  // Throttle & spool factor
  const spool = st.active ? clamp(0.45 + st.launchT * 0.55, 0.35, 1) : 0;
  const thr = clamp(st.throttle, 0, 1);
  const targetGain = allowed ? (0.018 + thr * 0.034 + (st.sport ? 0.008 : 0)) * spool * vol : 0.0001;

  const baseFreq = (138 + thr * 112 + (st.sport ? 26 : 0)) * (0.7 + 0.3 * spool);
  const filterCut = 420 + thr * 820 + (st.sport ? 220 : 0);
  const washFreq = 720 + thr * 900;

  try {
    audio.master.gain.setTargetAtTime(targetGain, now, 0.08);
    audio.osc1.frequency.setTargetAtTime(baseFreq, now, 0.07);
    audio.osc2.frequency.setTargetAtTime(baseFreq * 2.018, now, 0.07);
    audio.oscSub.frequency.setTargetAtTime(baseFreq * 0.502, now, 0.08);
    audio.humFilter.frequency.setTargetAtTime(filterCut, now, 0.08);
    audio.noiseFilter.frequency.setTargetAtTime(washFreq, now, 0.09);
    audio.noiseGain.gain.setTargetAtTime(0.16 + thr * 0.34, now, 0.08);
  } catch {}
}

function stopRotorAudio() {
  if (!audio.running) return;
  audio.running = false;
  try {
    const ctx = audio.ctx;
    const now = ctx ? ctx.currentTime : 0;
    if (audio.master && ctx) {
      audio.master.gain.setTargetAtTime(0.0001, now, 0.04);
    }
    const nodes = [audio.osc1, audio.osc2, audio.oscSub, audio.noiseSrc];
    setTimeout(() => {
      for (const n of nodes) {
        try { n?.stop?.(); n?.disconnect?.(); } catch {}
      }
      try { audio.master?.disconnect?.(); } catch {}
    }, 160);
  } catch {}
  audio.master = null;
  audio.osc1 = null;
  audio.osc2 = null;
  audio.oscSub = null;
  audio.noiseSrc = null;
  audio.humFilter = null;
  audio.noiseFilter = null;
  audio.noiseGain = null;
  audio.humGain = null;
}

// ── 1. 3D Sculpted Quadcopter Drone Prop (`createDroneMesh`) ──────────────
function makeRotorBlurTexture() {
  if (rotorBlurTex) return rotorBlurTex;
  if (typeof document === 'undefined') return null;
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;
  const rMax = size * 0.48;

  g.clearRect(0, 0, size, size);

  // Subtle translucent swept disc base
  const rad = g.createRadialGradient(cx, cy, rMax * 0.08, cx, cy, rMax);
  rad.addColorStop(0, 'rgba(42,46,52,0.28)');
  rad.addColorStop(0.55, 'rgba(68,74,84,0.16)');
  rad.addColorStop(0.88, 'rgba(220,226,236,0.22)');
  rad.addColorStop(0.96, 'rgba(255,255,255,0.42)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad;
  g.beginPath();
  g.arc(cx, cy, rMax, 0, TAU);
  g.fill();

  // Two opposing motion-blurred blade streaks
  for (let k = 0; k < 2; k++) {
    g.save();
    g.translate(cx, cy);
    g.rotate(k * PI);
    const bladeGrad = g.createLinearGradient(0, -rMax * 0.16, 0, rMax * 0.16);
    bladeGrad.addColorStop(0, 'rgba(30,32,36,0)');
    bladeGrad.addColorStop(0.5, 'rgba(34,38,44,0.44)');
    bladeGrad.addColorStop(1, 'rgba(30,32,36,0)');
    g.fillStyle = bladeGrad;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, rMax * 0.96, -0.34, 0.34);
    g.closePath();
    g.fill();
    g.restore();
  }

  // Crisp silver blade-tip safety ring
  g.strokeStyle = 'rgba(245,247,250,0.52)';
  g.lineWidth = 3.2;
  g.beginPath();
  g.arc(cx, cy, rMax * 0.93, 0, TAU);
  g.stroke();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  rotorBlurTex = tex;
  return tex;
}

export function createDroneMesh() {
  const root = new T.Group();
  root.name = 'dafengDroneQuadcopter';

  const bodyTilt = new T.Group();
  root.add(bodyTilt);

  // Materials: Apple-inspired pearl-white & matte-graphite palette
  const pearlWhiteMat = new T.MeshPhysicalMaterial({
    color: 0xf4f6f8,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.58,
    clearcoatRoughness: 0.18
  });
  const graphiteMat = new T.MeshStandardMaterial({
    color: 0x35383e,
    roughness: 0.52,
    metalness: 0.32
  });
  const darkTrimMat = new T.MeshStandardMaterial({
    color: 0x222428,
    roughness: 0.44,
    metalness: 0.4
  });
  const aluminumMat = new T.MeshStandardMaterial({
    color: 0xc5cad2,
    roughness: 0.26,
    metalness: 0.78
  });
  const lensGlassMat = new T.MeshPhysicalMaterial({
    color: 0x0b2948,
    roughness: 0.06,
    metalness: 0.28,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });
  const batteryLedMat = new T.MeshBasicMaterial({ color: 0x34c759 });

  // ── Main Aerodynamic Fuselage (facing -Z) ───────────────────────────────
  // Upper sculpted pearl-white shell
  const upperHull = new T.Mesh(new T.BoxGeometry(0.155, 0.048, 0.27), pearlWhiteMat);
  upperHull.position.set(0, 0.022, 0.008);
  bodyTilt.add(upperHull);

  // Crown dome ridge
  const crownGeo = new T.CylinderGeometry(0.056, 0.078, 0.23, 12);
  crownGeo.rotateX(PI / 2);
  crownGeo.scale(1.0, 0.34, 1.0);
  const crownMesh = new T.Mesh(crownGeo, pearlWhiteMat);
  crownMesh.position.set(0, 0.046, 0.012);
  bodyTilt.add(crownMesh);

  // Chamfered aerodynamic front brow cowl
  const noseCowl = new T.Mesh(new T.BoxGeometry(0.142, 0.036, 0.072), pearlWhiteMat);
  noseCowl.position.set(0, 0.024, -0.145);
  noseCowl.rotation.x = 0.22;
  bodyTilt.add(noseCowl);

  // Stereo obstacle-avoidance vision eyes on front brow
  for (const s of [-1, 1]) {
    const sensorRing = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, 0.008, 12), aluminumMat);
    sensorRing.rotation.x = PI / 2;
    sensorRing.position.set(s * 0.042, 0.027, -0.18);
    bodyTilt.add(sensorRing);

    const sensorEye = new T.Mesh(new T.CylinderGeometry(0.0075, 0.0075, 0.01, 10), lensGlassMat);
    sensorEye.rotation.x = PI / 2;
    sensorEye.position.set(s * 0.042, 0.027, -0.181);
    bodyTilt.add(sensorEye);
  }

  // Lower matte-graphite thermal chassis belly
  const lowerBelly = new T.Mesh(new T.BoxGeometry(0.132, 0.038, 0.245), graphiteMat);
  lowerBelly.position.set(0, -0.015, 0.012);
  bodyTilt.add(lowerBelly);

  // Cooling vent fins along lower sides
  for (let i = 0; i < 4; i++) {
    const vent = new T.Mesh(new T.BoxGeometry(0.14, 0.006, 0.014), darkTrimMat);
    vent.position.set(0, -0.012, -0.045 + i * 0.034);
    bodyTilt.add(vent);
  }

  // Tapered tail battery pack + 4 micro green charge dots
  const tailPack = new T.Mesh(new T.BoxGeometry(0.118, 0.042, 0.074), graphiteMat);
  tailPack.position.set(0, 0.008, 0.148);
  bodyTilt.add(tailPack);

  for (let i = 0; i < 4; i++) {
    const dot = new T.Mesh(new T.BoxGeometry(0.011, 0.005, 0.004), batteryLedMat);
    dot.position.set(-0.024 + i * 0.016, 0.014, 0.187);
    bodyTilt.add(dot);
  }

  // ── Front 3-Axis Gimbal Camera Assembly ─────────────────────────────────
  const gimbalMount = new T.Group();
  gimbalMount.position.set(0, -0.024, -0.145);
  bodyTilt.add(gimbalMount);

  // Vibration-damping top bridge & graphite yoke
  const yokeTop = new T.Mesh(new T.BoxGeometry(0.068, 0.012, 0.042), darkTrimMat);
  yokeTop.position.set(0, 0.018, 0.008);
  gimbalMount.add(yokeTop);

  for (const s of [-1, 1]) {
    const yokeArm = new T.Mesh(new T.BoxGeometry(0.009, 0.042, 0.018), graphiteMat);
    yokeArm.position.set(s * 0.034, -0.002, 0.002);
    gimbalMount.add(yokeArm);
  }

  const gimbalPitchPivot = new T.Group();
  gimbalPitchPivot.position.set(0, -0.012, -0.002);
  gimbalMount.add(gimbalPitchPivot);

  // Camera cube body
  const camBody = new T.Mesh(new T.BoxGeometry(0.052, 0.044, 0.05), graphiteMat);
  gimbalPitchPivot.add(camBody);

  // Brushed aluminum lens bezel & sapphire optical glass
  const lensBarrel = new T.Mesh(new T.CylinderGeometry(0.019, 0.021, 0.022, 18), darkTrimMat);
  lensBarrel.rotation.x = PI / 2;
  lensBarrel.position.set(0, 0, -0.029);
  gimbalPitchPivot.add(lensBarrel);

  const lensRing = new T.Mesh(new T.TorusGeometry(0.018, 0.0028, 10, 22), aluminumMat);
  lensRing.position.set(0, 0, -0.039);
  gimbalPitchPivot.add(lensRing);

  const lensGlass = new T.Mesh(new T.CylinderGeometry(0.0155, 0.0155, 0.006, 16), lensGlassMat);
  lensGlass.rotation.x = PI / 2;
  lensGlass.position.set(0, 0, -0.038);
  gimbalPitchPivot.add(lensGlass);

  // ── 4 Articulating Folding Arms, Rotors & Aviation Navigation LEDs ──────
  const blurTex = makeRotorBlurTexture();
  const armPivots = [];
  const rotorHubs = [];
  const rotorDiscMats = [];
  const navLeds = [];

  // Aviation standard: Front-Left = RED (port), Front-Right = GREEN (starboard),
  // Rear-Left & Rear-Right = bright white/amber status strobes
  const armSpecs = [
    { name: 'FL', sx: -1, sz: -1, mount: [-0.068, 0.012, -0.072], unfoldYaw:  0.64, foldYaw:  2.25, armLen: 0.255, ledColor: 0xff3b30, spinDir:  1, isFront: true },
    { name: 'FR', sx:  1, sz: -1, mount: [ 0.068, 0.012, -0.072], unfoldYaw: -0.64, foldYaw: -2.25, armLen: 0.255, ledColor: 0x34c759, spinDir: -1, isFront: true },
    { name: 'RL', sx: -1, sz:  1, mount: [-0.064, -0.004, 0.088], unfoldYaw:  2.42, foldYaw:  2.96, armLen: 0.242, ledColor: 0xffffff, spinDir: -1, isFront: false },
    { name: 'RR', sx:  1, sz:  1, mount: [ 0.064, -0.004, 0.088], unfoldYaw: -2.42, foldYaw: -2.96, armLen: 0.242, ledColor: 0xff9f0a, spinDir:  1, isFront: false }
  ];

  for (const spec of armSpecs) {
    const pivot = new T.Group();
    pivot.position.set(spec.mount[0], spec.mount[1], spec.mount[2]);
    pivot.rotation.y = spec.unfoldYaw;
    bodyTilt.add(pivot);

    // Metallic fold hinge knuckle
    const hinge = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.032, 12), aluminumMat);
    pivot.add(hinge);

    // Sleek tapered graphite arm extending along -Z of pivot
    const armGeo = new T.BoxGeometry(0.022, 0.018, spec.armLen);
    const armBeam = new T.Mesh(armGeo, graphiteMat);
    armBeam.position.set(0, 0.008, -spec.armLen * 0.5);
    armBeam.rotation.x = 0.045;
    pivot.add(armBeam);

    // Pearl-white top accent strip along arm
    const armCap = new T.Mesh(new T.BoxGeometry(0.014, 0.006, spec.armLen * 0.84), pearlWhiteMat);
    armCap.position.set(0, 0.019, -spec.armLen * 0.48);
    armCap.rotation.x = 0.045;
    pivot.add(armCap);

    // Motor pod housing at arm tip
    const tipZ = -spec.armLen;
    const tipY = 0.015;

    const motorHousing = new T.Mesh(new T.CylinderGeometry(0.026, 0.022, 0.034, 16), graphiteMat);
    motorHousing.position.set(0, tipY, tipZ);
    pivot.add(motorHousing);

    // Landing skid foot below motor pod
    const legH = spec.isFront ? 0.064 : 0.048;
    const skid = new T.Mesh(new T.CylinderGeometry(0.007, 0.005, legH, 8), darkTrimMat);
    skid.position.set(0, tipY - legH * 0.5 - 0.014, tipZ);
    pivot.add(skid);

    // Aviation navigation LED lens + soft emissive halo
    const ledMat = new T.MeshBasicMaterial({ color: spec.ledColor });
    const ledDot = new T.Mesh(new T.SphereGeometry(0.0095, 10, 10), ledMat);
    ledDot.position.set(0, tipY - 0.019, tipZ - (spec.isFront ? 0.014 : 0));
    pivot.add(ledDot);

    const haloMat = new T.MeshBasicMaterial({
      color: spec.ledColor,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide
    });
    const haloDisc = new T.Mesh(new T.CircleGeometry(0.036, 16), haloMat);
    haloDisc.position.copy(ledDot.position);
    haloDisc.rotation.x = PI / 2;
    pivot.add(haloDisc);

    navLeds.push({
      dot: ledDot,
      halo: haloDisc,
      ledMat,
      haloMat,
      baseColor: new T.Color(spec.ledColor),
      isFront: spec.isFront
    });

    // Brushed aluminum brushless motor bell
    const motorBell = new T.Mesh(new T.CylinderGeometry(0.022, 0.023, 0.014, 16), aluminumMat);
    motorBell.position.set(0, tipY + 0.023, tipZ);
    pivot.add(motorBell);

    // Spinning rotor assembly (dual carbon blades + translucent motion-blur disc)
    const hub = new T.Group();
    hub.position.set(0, tipY + 0.033, tipZ);
    pivot.add(hub);

    const spinner = new T.Mesh(new T.ConeGeometry(0.009, 0.012, 10), aluminumMat);
    spinner.position.y = 0.005;
    hub.add(spinner);

    // Two slender carbon blades
    for (const s of [-1, 1]) {
      const blade = new T.Mesh(new T.BoxGeometry(0.142, 0.003, 0.017), darkTrimMat);
      blade.position.set(s * 0.072, 0.001, 0);
      blade.rotation.x = s * 0.12 * spec.spinDir;
      hub.add(blade);

      // Subtle silver blade tip accent
      const tipStripe = new T.Mesh(new T.BoxGeometry(0.018, 0.0034, 0.0172), pearlWhiteMat);
      tipStripe.position.set(s * 0.132, 0.001, 0);
      hub.add(tipStripe);
    }

    // Semi-transparent high-speed spinning rotor blur disc
    const discMat = new T.MeshBasicMaterial({
      map: blurTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: T.DoubleSide
    });
    const disc = new T.Mesh(new T.CircleGeometry(0.152, 24), discMat);
    disc.rotation.x = -PI / 2;
    disc.position.y = 0.003;
    hub.add(disc);

    rotorHubs.push({ hub, spinDir: spec.spinDir });
    rotorDiscMats.push(discMat);
    armPivots.push({ pivot, unfoldYaw: spec.unfoldYaw, foldYaw: spec.foldYaw });
  }

  // Slight visual scale boost (1.42x) so the sleek quadcopter reads crisply in open sky
  root.scale.setScalar(1.42);
  root.visible = false;
  root.userData = {
    bodyTilt,
    gimbalPitchPivot,
    armPivots,
    rotorHubs,
    rotorDiscMats,
    navLeds
  };

  return root;
}

function ensureDroneInScene() {
  const sc = deps.scene || defaultScene;
  if (!sc) return null;
  if (!droneMesh) {
    droneMesh = createDroneMesh();
  }
  if (droneSceneRef !== sc) {
    if (droneMesh.parent) droneMesh.parent.remove(droneMesh);
    sc.add(droneMesh);
    droneSceneRef = sc;
  }
  return droneMesh;
}

function updateDronePropVisuals(dt, simTime, nightFactor) {
  if (!droneMesh) return;
  const ud = droneMesh.userData;
  const showProp = st.active && st.viewMode === 'chase';
  droneMesh.visible = showProp;
  if (!showProp) return;

  // Gentle hover micro-stabilization bob
  const hoverBob = Math.sin(simTime * 3.4) * 0.025 + Math.cos(simTime * 5.7) * 0.01;
  droneMesh.position.set(st.x, st.y + hoverBob, st.z);
  droneMesh.rotation.set(0, -st.yaw, 0, 'YXZ');

  // Dynamic flight attitude pitch & roll
  ud.bodyTilt.rotation.set(st.bodyPitch, 0, st.bodyRoll, 'YXZ');

  // Smooth folding arm deployment during shoulder takeoff (launchT 0..0.48)
  const unfold = smoothstep(clamp(st.launchT / 0.48, 0, 1));
  for (const a of ud.armPivots) {
    a.pivot.rotation.y = lerp(a.foldYaw, a.unfoldYaw, unfold);
  }

  // Spin all 4 rotors proportional to motor throttle + sport mode
  const rpmRad = (38 + st.throttle * 38 + (st.sport ? 18 : 0)) * (0.35 + 0.65 * unfold);
  st.rotorAngle = (st.rotorAngle + dt * rpmRad) % TAU;
  for (let i = 0; i < ud.rotorHubs.length; i++) {
    const r = ud.rotorHubs[i];
    r.hub.rotation.y = st.rotorAngle * r.spinDir + i * 0.7;
  }
  const discOpacity = clamp(0.18 + st.throttle * 0.36 + (st.sport ? 0.12 : 0), 0.14, 0.64) * unfold;
  for (const dm of ud.rotorDiscMats) {
    dm.opacity = discOpacity;
  }

  // Front gimbal physically tracks camera tilt
  ud.gimbalPitchPivot.rotation.x = clamp(st.pitch - st.bodyPitch, -1.42, 0.55);

  // Realistic aviation double-strobe navigation LEDs
  st.strobeClock = (st.strobeClock + dt) % 1.35;
  const flash1 = st.strobeClock < 0.09;
  const flash2 = st.strobeClock > 0.18 && st.strobeClock < 0.27;
  const strobeOn = flash1 || flash2;
  const nightBoost = 1 + (nightFactor ? 0.55 : 0);

  for (const led of ud.navLeds) {
    if (led.isFront) {
      // Steady aviation red/green nav lights with soft breathing pulse
      const pulse = 0.78 + 0.22 * Math.sin(simTime * 4.2);
      led.haloMat.opacity = clamp(0.36 * pulse * nightBoost, 0.2, 0.88);
      led.halo.scale.setScalar(0.95 + 0.18 * pulse);
    } else {
      // Rear anti-collision double-flash strobe
      led.haloMat.opacity = strobeOn ? clamp(0.75 * nightBoost, 0.45, 0.98) : 0.1;
      led.halo.scale.setScalar(strobeOn ? 1.55 : 0.65);
    }
  }
}

// ── 2. Camera Rig Application & Actor Posing ──────────────────────────────
function getPlayerRef(pArg) {
  if (pArg) {
    lastPlayer = pArg;
    return pArg;
  }
  if (typeof deps.getPlayer === 'function') {
    const p = deps.getPlayer();
    if (p) {
      lastPlayer = p;
      return p;
    }
  }
  return lastPlayer;
}

function getDriveRef() {
  if (typeof deps.getDrive === 'function') {
    const q = deps.getDrive();
    if (q) {
      lastDrive = q;
      return q;
    }
  }
  return lastDrive || { mode: 0 };
}

function getCamRef(camArg) {
  if (camArg) {
    lastCam = camArg;
    return camArg;
  }
  return deps.cam || lastCam || defaultCam;
}

function applyDroneCamera(targetCam) {
  const c = targetCam || getCamRef();
  if (!c || !st.active) return;

  const fx = Math.sin(st.yaw);
  const fz = -Math.cos(st.yaw);

  if (st.launchT < 1) {
    // Smooth shoulder launch camera: briefly watches the pearl-white quadcopter
    // unfold and rise right off the hero's shoulder, then seamlessly merges into
    // the drone's FPV/chase lens!
    const u = smoothstep(st.launchT);
    const chaseDist = lerp(1.55, st.viewMode === 'chase' ? 2.15 : 0.0, u);
    const chaseLift = lerp(0.28, st.viewMode === 'chase' ? 0.62 : 0.0, u);
    const cx = st.x - fx * chaseDist;
    const cz = st.z - fz * chaseDist;
    let cy = st.y + chaseLift;
    const floor = terrainY(cx, cz) + 0.85;
    if (cy < floor) cy = floor;

    c.position.set(cx, cy, cz);
    c.rotation.order = 'YXZ';
    if (u < 0.72) {
      // Gently look slightly at the rising drone then align to drone gimbal
      const lookYaw = Math.atan2(st.x - cx, -(st.z - cz));
      const lookPitch = Math.atan2(st.y - cy, Math.max(0.01, Math.hypot(st.x - cx, st.z - cz)));
      const blend = smoothstep(u / 0.72);
      const ry = lerpAngle(lookYaw, st.yaw, blend);
      const rp = lerp(lookPitch, st.pitch, blend);
      c.rotation.set(rp, -ry, st.roll * blend, 'YXZ');
    } else {
      c.rotation.set(st.pitch, -st.yaw, st.roll, 'YXZ');
    }
    st.cameraPos.x = cx;
    st.cameraPos.y = cy;
    st.cameraPos.z = cz;
  } else if (st.viewMode === 'chase') {
    // 3rd-person aerial chase behind & slightly above the sculpted quadcopter
    const cp = Math.cos(st.pitch * 0.45);
    const chaseDist = st.sport ? 2.45 : 2.05;
    const cx = st.x - fx * chaseDist * cp;
    const cz = st.z - fz * chaseDist * cp;
    let cy = st.y + 0.56 - Math.sin(st.pitch * 0.45) * 0.72;
    const floor = terrainY(cx, cz) + 0.9;
    if (cy < floor) cy = floor;

    c.position.set(cx, cy, cz);
    c.rotation.order = 'YXZ';
    c.rotation.set(st.pitch, -st.yaw, st.roll * 0.55, 'YXZ');
    st.cameraPos.x = cx;
    st.cameraPos.y = cy;
    st.cameraPos.z = cz;
  } else {
    // Clean front gimbal FPV lens position
    c.position.set(st.x, st.y, st.z);
    c.rotation.order = 'YXZ';
    c.rotation.set(st.pitch, -st.yaw, st.roll, 'YXZ');
    st.cameraPos.x = st.x;
    st.cameraPos.y = st.y;
    st.cameraPos.z = st.z;
  }

  if (Math.abs(c.fov - st.fov) > 0.02) {
    c.fov = st.fov;
    c.updateProjectionMatrix();
  }
}

function poseHeroBelow(p, q, simTime) {
  if (!p || !st.active) return;
  const poseFn = deps.poseActorForPhoto || poseActorForPhoto;
  if (typeof poseFn !== 'function') return;

  // Face toward the hovering drone and wave happily when nearby or in hero shots
  const dx = st.x - p.x;
  const dz = st.z - p.z;
  const horiz = Math.hypot(dx, dz);
  const towardDrone = horiz > 0.35 ? Math.atan2(dx, -dz) : (p.yaw || 0);
  const waving = st.mode === 'dronie' || st.mode === 'orbit360' || (horiz < 36 && st.altitude < 28);
  const heroHeadPitch = clamp(Math.atan2(st.y - (st.hero.y + 1.55), Math.max(2, horiz)) * 0.55, -0.2, 0.42);

  try {
    poseFn(p, q, {
      visible: true,
      yaw: st.mode === 'free' && horiz > 55 ? (p.yaw || 0) : towardDrone,
      headYaw: 0,
      headPitch: heroHeadPitch,
      pose: waving ? 'wave' : 'natural',
      expression: 'smile',
      lookAtCamera: true,
      cameraPos: { ...st.cameraPos }
    }, simTime);
  } catch {}
}

// ── 3. 4 One-Click Hollywood Cinema Auto-Shots ────────────────────────────
function computeAutoShotTarget(mode, t) {
  const hx = st.hero.x;
  const hy = st.hero.y;
  const hz = st.hero.z;
  const baseYaw = st.shotAnchorYaw;
  const hfx = Math.sin(baseYaw);
  const hfz = -Math.cos(baseYaw);
  const hrx = Math.cos(baseYaw);
  const hrz = Math.sin(baseYaw);

  let tx = hx, ty = hy + 5, tz = hz;
  let lx = hx, ly = hy + 1.38, lz = hz;
  let roll = 0;
  let fov = 62;

  if (mode === 'dronie') {
    // 「渐远拉升 (Dronie)」: starts right in front of smiling hero (3.2m),
    // smoothly pulls back 68m and climbs +45m revealing 丰中 / 人民桥 / 大丰城!
    const climbDur = 12.0;
    const holdDur = 2.6;
    const returnDur = 9.0;
    const cycle = climbDur + holdDur + returnDur + 1.4;
    const ct = t % cycle;
    let u;
    if (ct < climbDur) {
      u = easeInOutCubic(ct / climbDur);
    } else if (ct < climbDur + holdDur) {
      u = 1;
    } else if (ct < climbDur + holdDur + returnDur) {
      u = 1 - easeInOutCubic((ct - climbDur - holdDur) / returnDur);
    } else {
      u = 0;
    }

    const dist = lerp(3.2, 68.0, u);
    const climb = lerp(1.75, 46.75, Math.pow(u, 0.92)); // +45m vertical reveal!
    const lateral = Math.sin(u * PI) * 7.5;

    tx = hx + hfx * dist + hrx * lateral;
    tz = hz + hfz * dist + hrz * lateral;
    ty = hy + climb;

    // Subtle upward skyline reveal tilt as drone reaches peak
    ly = hy + lerp(1.38, 6.2, u * u);
    fov = lerp(56, 70, u);
  } else if (mode === 'orbit360') {
    // 「360° 环绕主角」: silky golden-ratio cinematic orbit (R = 16.18m, H = 10.0m)
    const omega = TAU / 18.0; // 18s per 360 deg revolution
    const angle = baseYaw + t * omega;
    const radius = 16.18 + Math.sin(t * 0.35) * 1.1;
    const height = 10.0 + Math.sin(t * 0.52) * 1.25;

    tx = hx + Math.sin(angle) * radius;
    tz = hz - Math.cos(angle) * radius;
    ty = hy + height;

    ly = hy + 1.32;
    fov = 60;
  } else if (mode === 'helix') {
    // 「螺旋冲天」: dramatic spiraling crane shot climbing +80m above city skyline
    const climbDur = 18.0;
    const holdDur = 3.0;
    const descendDur = 12.0;
    const cycle = climbDur + holdDur + descendDur + 1.2;
    const ct = t % cycle;
    let u;
    if (ct < climbDur) {
      u = easeInOutCubic(ct / climbDur);
    } else if (ct < climbDur + holdDur) {
      u = 1;
    } else if (ct < climbDur + holdDur + descendDur) {
      u = 1 - easeInOutCubic((ct - climbDur - holdDur) / descendDur);
    } else {
      u = 0;
    }

    const angle = baseYaw + u * TAU * 1.85;
    const radius = lerp(7.5, 72.0, Math.pow(u, 0.95));
    const height = lerp(3.4, 83.4, u); // +80m climb!

    tx = hx + Math.sin(angle) * radius;
    tz = hz - Math.cos(angle) * radius;
    ty = hy + height;

    ly = hy + lerp(1.35, 11.5, u * u);
    fov = lerp(58, 72, u);
  } else if (mode === 'flyby') {
    // 「低空掠过追踪」: sweeping cinematic low-altitude curved pass across the street
    const period = 13.0;
    const phase = (t % period) / period; // 0..1
    const theta = phase * TAU;
    // Smooth figure-pass sweeping right past the hero along the street axis
    const along = Math.sin(theta) * 62.0;
    const offsetSide = 6.2 + (1 - Math.cos(theta)) * 8.5;
    const passAlt = 4.4 + (1 - Math.cos(theta)) * 5.2 + Math.sin(theta * 2) * 1.1;

    tx = hx + hrx * along + hfx * offsetSide;
    tz = hz + hrz * along + hfz * offsetSide;
    ty = hy + passAlt;

    ly = hy + 1.35;
    // Subtle cinematic banking roll into the low-altitude curve
    roll = clamp(-Math.cos(theta) * 0.085, -0.1, 0.1);
    fov = 68;
  }

  // Enforce geofence (altitude 1.2m..260m & horizontal radius <= 380m)
  const dx = tx - hx;
  const dz = tz - hz;
  const hDist = Math.hypot(dx, dz);
  if (hDist > MAX_RADIUS) {
    const s = MAX_RADIUS / hDist;
    tx = hx + dx * s;
    tz = hz + dz * s;
  }
  const gY = terrainY(tx, tz);
  ty = clamp(ty, gY + MIN_CLEARANCE, gY + MAX_ALTITUDE);

  // Compute silky look-at yaw & pitch toward hero focal target
  const ldx = lx - tx;
  const ldy = ly - ty;
  const ldz = lz - tz;
  const lHoriz = Math.max(0.01, Math.hypot(ldx, ldz));
  const yaw = Math.atan2(ldx, -ldz);
  const pitch = clamp(Math.atan2(ldy, lHoriz), MIN_PITCH, MAX_PITCH);

  return { x: tx, y: ty, z: tz, yaw, pitch, roll, fov };
}

// ── 4. Flight Controls & Physics Step ─────────────────────────────────────
function keyDown(keys, code) {
  if (heldKeys.has(code)) return true;
  if (!keys) return false;
  if (typeof keys.has === 'function') return keys.has(code);
  return Boolean(keys[code]);
}

function updateFreeFlight(dt, keys) {
  const fwd = (keyDown(keys, 'KeyW') ? 1 : 0) - (keyDown(keys, 'KeyS') ? 1 : 0);
  const strafe = (keyDown(keys, 'KeyD') ? 1 : 0) - (keyDown(keys, 'KeyA') ? 1 : 0);
  const climb = ((keyDown(keys, 'Space') || keyDown(keys, 'KeyE')) ? 1 : 0)
              - ((keyDown(keys, 'KeyC') || keyDown(keys, 'KeyQ')) ? 1 : 0);
  const yawIn = (keyDown(keys, 'ArrowRight') ? 1 : 0) - (keyDown(keys, 'ArrowLeft') ? 1 : 0);
  const pitchIn = (keyDown(keys, 'ArrowUp') ? 1 : 0) - (keyDown(keys, 'ArrowDown') ? 1 : 0);

  st.sport = keyDown(keys, 'ShiftLeft') || keyDown(keys, 'ShiftRight');

  // Smooth gimbal yaw & pitch via Arrow keys
  const yawRate = st.sport ? 2.15 : 1.55;
  const pitchRate = 1.25;
  if (yawIn) st.yaw = wrapAngle(st.yaw + yawIn * yawRate * dt);
  if (pitchIn) st.pitch = clamp(st.pitch + pitchIn * pitchRate * dt, MIN_PITCH, MAX_PITCH);

  // Horizontal movement relative to drone yaw
  const fx = Math.sin(st.yaw);
  const fz = -Math.cos(st.yaw);
  const rx = Math.cos(st.yaw);
  const rz = Math.sin(st.yaw);

  let ix = fx * fwd + rx * strafe;
  let iz = fz * fwd + rz * strafe;
  const mag = Math.hypot(ix, iz);
  if (mag > 1) {
    ix /= mag;
    iz /= mag;
  }

  const maxH = st.sport ? SPORT_SPEED : NORMAL_SPEED;
  const maxV = st.sport ? SPORT_CLIMB : NORMAL_CLIMB;
  const accelResp = st.sport ? 6.8 : 4.9;
  const vResp = st.sport ? 7.2 : 5.4;

  const targetVx = ix * maxH;
  const targetVz = iz * maxH;
  const targetVy = climb * maxV;

  const kH = 1 - Math.exp(-dt * accelResp);
  const kV = 1 - Math.exp(-dt * vResp);
  st.vx += (targetVx - st.vx) * kH;
  st.vz += (targetVz - st.vz) * kH;
  st.vy += (targetVy - st.vy) * kV;

  // Integrate position
  let nx = st.x + st.vx * dt;
  let ny = st.y + st.vy * dt;
  let nz = st.z + st.vz * dt;

  // Enforce 380m radius geofence around hero
  const rdx = nx - st.hero.x;
  const rdz = nz - st.hero.z;
  const rDist = Math.hypot(rdx, rdz);
  st.atRangeEdge = false;
  if (rDist > MAX_RADIUS) {
    const s = MAX_RADIUS / rDist;
    nx = st.hero.x + rdx * s;
    nz = st.hero.z + rdz * s;
    // Remove outward radial velocity smoothly
    const nrx = rdx / rDist;
    const nrz = rdz / rDist;
    const outward = st.vx * nrx + st.vz * nrz;
    if (outward > 0) {
      st.vx -= outward * nrx;
      st.vz -= outward * nrz;
    }
    st.atRangeEdge = true;
    notifyLimitOnce('已达航拍 380m 图传边界');
  }

  // Enforce terrain clearance (>= terrainY + 1.2m) & 260m ceiling
  const groundY = terrainY(nx, nz);
  const minY = groundY + MIN_CLEARANCE;
  const maxY = groundY + MAX_ALTITUDE;
  st.atCeiling = false;

  if (ny < minY) {
    ny = minY;
    if (st.vy < 0) st.vy = 0;
  } else if (ny > maxY) {
    ny = maxY;
    if (st.vy > 0) st.vy = 0;
    st.atCeiling = true;
    notifyLimitOnce('已达 260m 航拍限高');
  }

  st.x = nx;
  st.y = ny;
  st.z = nz;

  // Local velocity components for realistic quadcopter tilt & subtle FPV banking
  const localFwd = st.vx * fx + st.vz * fz;
  const localRight = st.vx * rx + st.vz * rz;
  const speedRatio = clamp(Math.hypot(st.vx, st.vz) / SPORT_SPEED, 0, 1);

  const targetBodyPitch = clamp(-localFwd * 0.015, -0.34, 0.34);
  const targetBodyRoll = clamp(-localRight * 0.016 - yawIn * 0.08, -0.36, 0.36);
  const targetCamRoll = st.sport
    ? clamp(-localRight * 0.0042 - yawIn * 0.045, -0.14, 0.14)
    : clamp(-localRight * 0.0018, -0.045, 0.045);

  const tiltK = 1 - Math.exp(-dt * 8.5);
  st.bodyPitch += (targetBodyPitch - st.bodyPitch) * tiltK;
  st.bodyRoll += (targetBodyRoll - st.bodyRoll) * tiltK;
  st.roll += (targetCamRoll - st.roll) * (1 - Math.exp(-dt * 7.0));

  // Sport speed FOV sensation
  const sportFovBoost = st.sport ? speedRatio * 9.5 : speedRatio * 2.5;
  const desiredFov = clamp(st.targetFov + sportFovBoost, MIN_FOV, MAX_FOV + 6);
  st.fov += (desiredFov - st.fov) * (1 - Math.exp(-dt * 6.5));
}

function updateAutoCinema(dt, keys) {
  // Any manual flight key seamlessly hands control back to free flight
  const manualInput =
    keyDown(keys, 'KeyW') || keyDown(keys, 'KeyS') ||
    keyDown(keys, 'KeyA') || keyDown(keys, 'KeyD') ||
    keyDown(keys, 'Space') || keyDown(keys, 'KeyE') ||
    keyDown(keys, 'KeyC') || keyDown(keys, 'KeyQ');
  if (manualInput) {
    setDroneAutoMode('free', { silent: false, reason: '手动接管 · 自由飞' });
    updateFreeFlight(dt, keys);
    return;
  }

  st.sport = false;
  st.atCeiling = false;
  st.atRangeEdge = false;
  st.shotTime += dt;
  st.shotBlend = clamp(st.shotBlend + dt * 1.85, 0, 1);

  const prevX = st.x;
  const prevY = st.y;
  const prevZ = st.z;

  const target = computeAutoShotTarget(st.mode, st.shotTime);
  const blendU = smoothstep(st.shotBlend);

  if (blendU < 1) {
    st.x = lerp(st.shotFrom.x, target.x, blendU);
    st.y = lerp(st.shotFrom.y, target.y, blendU);
    st.z = lerp(st.shotFrom.z, target.z, blendU);
  } else {
    const smoothK = 1 - Math.exp(-dt * 8.0);
    st.x += (target.x - st.x) * smoothK;
    st.y += (target.y - st.y) * smoothK;
    st.z += (target.z - st.z) * smoothK;
  }

  // Re-verify ground clearance after blend
  const gY = terrainY(st.x, st.z);
  if (st.y < gY + MIN_CLEARANCE) st.y = gY + MIN_CLEARANCE;

  const angK = 1 - Math.exp(-dt * 7.5);
  st.yaw = lerpAngle(st.yaw, target.yaw, angK);
  st.pitch += (target.pitch - st.pitch) * angK;
  st.roll += (target.roll - st.roll) * angK;
  st.fov += (target.fov - st.fov) * (1 - Math.exp(-dt * 4.5));

  if (dt > 0.0001) {
    st.vx = (st.x - prevX) / dt;
    st.vy = (st.y - prevY) / dt;
    st.vz = (st.z - prevZ) / dt;
  }

  // Subtle quadcopter body attitude matching auto-shot motion
  const fx = Math.sin(st.yaw);
  const fz = -Math.cos(st.yaw);
  const rx = Math.cos(st.yaw);
  const rz = Math.sin(st.yaw);
  const lf = st.vx * fx + st.vz * fz;
  const lr = st.vx * rx + st.vz * rz;
  const tk = 1 - Math.exp(-dt * 6.5);
  st.bodyPitch += (clamp(-lf * 0.012, -0.22, 0.22) - st.bodyPitch) * tk;
  st.bodyRoll += (clamp(-lr * 0.014, -0.24, 0.24) - st.bodyRoll) * tk;
}

function notifyLimitOnce(msg) {
  const now = performance.now();
  if (now - limitToastAt > 2400) {
    limitToastAt = now;
    deps.toast?.(msg, 1200);
  }
}

// ── 5. Apple-Light Translucent Drone Telemetry HUD ────────────────────────
function injectDroneStyles() {
  if (typeof document === 'undefined' || document.getElementById('droneStudioStyles')) return;
  const style = document.createElement('style');
  style.id = 'droneStudioStyles';
  style.textContent = `
#droneShutterFlash{
  position:fixed;inset:0;z-index:97;background:#ffffff;opacity:0;
  pointer-events:none;transition:opacity .24s ease-out;
}
#droneShutterFlash.fire{opacity:.9;transition:none}

#droneStudioHUD{
  position:fixed;inset:0;z-index:58;pointer-events:none;
  color:#1d1d1f;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;
  user-select:none;-webkit-user-select:none;
}
#droneStudioHUD,#droneStudioHUD *{box-sizing:border-box}
#droneStudioHUD[hidden]{display:none!important}
#droneStudioHUD button:focus-visible{outline:2px solid #0066cc;outline-offset:2px}

.dsDragStage{
  position:absolute;inset:0;pointer-events:auto;
  cursor:grab;touch-action:none;
}
.dsDragStage:active{cursor:grabbing}

/* Subtle minimalist center crosshair (no clutter) */
.dsReticle{
  position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
  width:28px;height:28px;pointer-events:none;opacity:.62;
  transition:opacity .2s ease;
}
#droneStudioHUD.dsClean .dsReticle,
#droneStudioHUD.dsClean .dsTopWrap,
#droneStudioHUD.dsClean .dsBottomWrap{
  opacity:0;pointer-events:none;transform:translateY(-6px);
}
#droneStudioHUD.dsClean .dsBottomWrap{transform:translate(-50%,10px)}

/* Pure Apple Light Frosted Glass Surface */
.dsGlass{
  background:rgba(255,255,255,0.88);
  border:1px solid rgba(0,0,0,0.08);
  backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px);
  box-shadow:0 4px 20px rgba(0,0,0,0.06);
}

/* Top-Center Telemetry Pill */
.dsTopWrap{
  position:absolute;
  top:max(14px,env(safe-area-inset-top));
  left:16px;right:16px;
  display:flex;align-items:center;justify-content:center;gap:8px;
  flex-wrap:wrap;
  pointer-events:none;
  transition:opacity .2s ease,transform .2s ease;
  z-index:3;
}
.dsTelemetryPill{
  pointer-events:auto;
  display:inline-flex;align-items:center;gap:10px;
  padding:7px 16px;border-radius:9999px;
  font-size:13px;line-height:1.25;color:#1d1d1f;
  max-width:calc(100vw - 32px);
}
.dsBrand{
  display:inline-flex;align-items:center;gap:6px;
  font-weight:600;letter-spacing:-.01em;color:#1d1d1f;white-space:nowrap;
}
.dsBrand svg{width:15px;height:15px;color:#0066cc;flex:none}
.dsDot{
  width:3px;height:3px;border-radius:50%;
  background:rgba(0,0,0,0.22);flex:none;
}
.dsMetric{
  display:inline-flex;align-items:baseline;gap:4px;
  color:#6e6e73;font-size:12.5px;white-space:nowrap;
}
.dsMetric b{
  color:#1d1d1f;font-weight:600;font-variant-numeric:tabular-nums;
}
.dsBadgeBlue{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:9999px;
  background:#0066cc;color:#ffffff;font-size:11px;font-weight:600;
  letter-spacing:.01em;white-space:nowrap;
}
.dsBadgeBlue[hidden]{display:none!important}
.dsBadgeMuted{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:9999px;
  background:#f5f5f7;border:1px solid rgba(0,0,0,0.08);
  color:#1d1d1f;font-size:11px;font-weight:500;white-space:nowrap;
}
.dsBadgeMuted[hidden]{display:none!important}

.dsTopActions{
  pointer-events:auto;
  display:inline-flex;align-items:center;gap:4px;
  padding:4px 5px;border-radius:9999px;
}

/* Bottom Quick-Mode Dock + Hint Strip */
.dsBottomWrap{
  position:absolute;
  bottom:max(16px,env(safe-area-inset-bottom));
  left:50%;transform:translateX(-50%);
  display:flex;flex-direction:column;align-items:center;gap:8px;
  max-width:calc(100vw - 24px);
  pointer-events:none;
  transition:opacity .2s ease,transform .2s ease;
  z-index:3;
}
.dsHintBar{
  pointer-events:none;
  padding:5px 14px;border-radius:9999px;
  font-size:11.5px;color:#6e6e73;letter-spacing:.005em;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  max-width:calc(100vw - 32px);
}
.dsDock{
  pointer-events:auto;
  display:flex;align-items:center;justify-content:center;gap:4px;
  flex-wrap:wrap;
  padding:5px 7px;border-radius:9999px;
}
.dsSep{
  width:1px;height:18px;background:rgba(0,0,0,0.09);
  margin:0 3px;flex:none;
}
.dsBtn{
  height:32px;padding:0 12px;border-radius:9999px;
  border:1px solid transparent;background:transparent;
  color:#1d1d1f;font-size:12.5px;font-weight:500;font-family:inherit;
  display:inline-flex;align-items:center;justify-content:center;gap:5px;
  white-space:nowrap;cursor:pointer;
  transition:background .15s ease,color .15s ease,border-color .15s ease,transform .1s ease;
}
.dsBtn svg{width:14px;height:14px;flex:none}
.dsBtn:hover{background:rgba(0,0,0,0.05);color:#1d1d1f}
.dsBtn:active{transform:scale(0.97)}
.dsBtn.dsActive,
.dsBtn[aria-pressed="true"]{
  background:#0066cc;color:#ffffff;border-color:#0066cc;font-weight:600;
}
.dsBtn.dsActive:hover,
.dsBtn[aria-pressed="true"]:hover{
  background:#0055b3;border-color:#0055b3;color:#ffffff;
}
.dsBtn.dsSurface{
  background:#ffffff;border-color:rgba(0,0,0,0.08);
}
.dsBtn.dsSurface:hover{
  background:#f5f5f7;border-color:rgba(0,0,0,0.12);
}
.dsBtn kbd{
  font-size:10px;min-width:17px;height:17px;padding:0 4px;
  border-radius:5px;border:1px solid rgba(0,0,0,0.1);
  background:#f5f5f7;color:#6e6e73;
  display:inline-flex;align-items:center;justify-content:center;
  font-family:inherit;font-weight:600;
}
.dsBtn.dsActive kbd,
.dsBtn[aria-pressed="true"] kbd{
  background:rgba(255,255,255,0.2);border-color:rgba(255,255,255,0.32);color:#ffffff;
}
.dsRecDot{
  width:7px;height:7px;border-radius:50%;
  background:#1d1d1f;flex:none;
}
.dsBtn.dsActive .dsRecDot,
.dsBtn[aria-pressed="true"] .dsRecDot{
  background:#ffffff;
  animation:dsRecPulse 1.1s ease-in-out infinite;
}
@keyframes dsRecPulse{
  0%,100%{opacity:1;transform:scale(1)}
  50%{opacity:.45;transform:scale(0.8)}
}

/* Restore HUD pill visible only in clean preview mode */
.dsRestoreBtn{
  position:absolute;
  right:max(16px,env(safe-area-inset-right));
  bottom:max(16px,env(safe-area-inset-bottom));
  pointer-events:auto;
  display:none;align-items:center;gap:6px;
  height:34px;padding:0 14px;border-radius:9999px;
  color:#1d1d1f;font-size:12.5px;font-weight:500;font-family:inherit;
  cursor:pointer;z-index:4;
}
.dsRestoreBtn svg{width:14px;height:14px}
#droneStudioHUD.dsClean .dsRestoreBtn{display:inline-flex}

@media (max-width:820px){
  .dsTelemetryPill{gap:7px;padding:6px 12px;font-size:12px}
  .dsMetric{font-size:11.5px}
  .dsHintBar{display:none}
  .dsDock{border-radius:20px;padding:6px 8px}
  .dsBtn{height:30px;padding:0 10px;font-size:12px}
  .dsSep{display:none}
}
`;
  document.head.appendChild(style);
}

function ensureDroneHUD() {
  if (typeof document === 'undefined') return;
  injectDroneStyles();

  if (!flashEl) {
    flashEl = document.createElement('div');
    flashEl.id = 'droneShutterFlash';
    document.body.appendChild(flashEl);
  }

  if (hudRoot) return;

  hudRoot = document.createElement('div');
  hudRoot.id = 'droneStudioHUD';
  hudRoot.hidden = true;
  hudRoot.setAttribute('aria-label', '大丰航拍无人机控制台');

  hudRoot.innerHTML = `
    <div class="dsDragStage" data-ds-stage aria-label="拖拽旋转无人机云台"></div>

    <svg class="dsReticle" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M14 5v4M14 19v4M5 14h4M19 14h4" stroke="rgba(255,255,255,0.88)" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="14" cy="14" r="2.2" stroke="rgba(255,255,255,0.9)" stroke-width="1.2"/>
    </svg>

    <div class="dsTopWrap">
      <div class="dsTelemetryPill dsGlass" role="status" aria-live="polite">
        <span class="dsBrand">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="5.5" cy="5.5" r="2.6"/><circle cx="18.5" cy="5.5" r="2.6"/>
            <circle cx="5.5" cy="18.5" r="2.6"/><circle cx="18.5" cy="18.5" r="2.6"/>
            <path d="M7.5 7.5 10 10M16.5 7.5 14 10M7.5 16.5 10 14M16.5 16.5 14 14"/>
            <rect x="9.5" y="9.5" width="5" height="5" rx="1.4"/>
          </svg>
          <span>大丰航拍无人机</span>
        </span>
        <span class="dsBadgeMuted" data-ds-mode>自由飞</span>
        <span class="dsDot" aria-hidden="true"></span>
        <span class="dsMetric">高度 <b data-ds-alt>0m</b></span>
        <span class="dsDot" aria-hidden="true"></span>
        <span class="dsMetric">距主角 <b data-ds-dist>0m</b></span>
        <span class="dsDot" aria-hidden="true"></span>
        <span class="dsMetric">速度 <b data-ds-speed>0 m/s</b></span>
        <span class="dsBadgeBlue" data-ds-sport hidden>运动</span>
        <span class="dsBadgeMuted" data-ds-limit hidden>边界</span>
      </div>

      <div class="dsTopActions dsGlass">
        <button type="button" class="dsBtn" data-ds-view aria-pressed="false" title="切换 FPV 航拍与跟飞观赏机身视角 (V)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>
          </svg>
          <span>跟飞机身</span>
          <kbd>V</kbd>
        </button>
        <button type="button" class="dsBtn" data-ds-clean title="隐藏界面纯净航拍 (H)">
          <span>净屏</span>
          <kbd>H</kbd>
        </button>
      </div>
    </div>

    <div class="dsBottomWrap">
      <div class="dsHintBar dsGlass">WASD 飞行 · Space/E 上升 · C/Q 下降 · Shift 运动极速 38m/s · 拖拽/方向键 调云台 · 滚轮 焦距</div>
      <div class="dsDock dsGlass" role="toolbar" aria-label="无人机运镜与拍摄控制">
        ${DRONE_MODES.map(m => `
          <button type="button" class="dsBtn" data-ds-auto="${m.id}" aria-pressed="${m.id === st.mode}" title="${m.title} (${m.key})">
            <span>${m.label}</span>
          </button>
        `).join('')}
        <span class="dsSep" aria-hidden="true"></span>
        <button type="button" class="dsBtn dsSurface" data-ds-photo title="立即拍摄纯净航拍照片 (P)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2l1.4-2h4.2l1.4 2h2A2.5 2.5 0 0 1 20 8.5v9A2.5 2.5 0 0 1 17.5 20h-11A2.5 2.5 0 0 1 4 17.5v-9Z"/>
            <circle cx="12" cy="13" r="3.2"/>
          </svg>
          <span>立即拍照</span>
        </button>
        <button type="button" class="dsBtn dsSurface" data-ds-rec aria-pressed="false" title="一键录制航拍大片 (R)">
          <span class="dsRecDot" aria-hidden="true"></span>
          <span data-ds-rec-label>一键录屏</span>
        </button>
        <button type="button" class="dsBtn dsSurface" data-ds-stop title="无人机返航收回 (Z / Esc)">
          <span>返航收回</span>
          <kbd>Z</kbd>
        </button>
      </div>
    </div>

    <button type="button" class="dsRestoreBtn dsGlass" data-ds-restore title="恢复无人机仪表盘 (H)">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>
      </svg>
      <span>恢复界面 (H)</span>
    </button>
  `;

  document.body.appendChild(hudRoot);

  dragStageEl = hudRoot.querySelector('[data-ds-stage]');
  telModeEl = hudRoot.querySelector('[data-ds-mode]');
  telAltEl = hudRoot.querySelector('[data-ds-alt]');
  telDistEl = hudRoot.querySelector('[data-ds-dist]');
  telSpeedEl = hudRoot.querySelector('[data-ds-speed]');
  telSportBadgeEl = hudRoot.querySelector('[data-ds-sport]');
  telLimitBadgeEl = hudRoot.querySelector('[data-ds-limit]');
  viewToggleBtn = hudRoot.querySelector('[data-ds-view]');
  recBtnEl = hudRoot.querySelector('[data-ds-rec]');
  recLabelEl = hudRoot.querySelector('[data-ds-rec-label]');

  modeBtnMap.clear();
  hudRoot.querySelectorAll('[data-ds-auto]').forEach(btn => {
    const id = btn.dataset.dsAuto;
    modeBtnMap.set(id, btn);
    btn.onclick = () => setDroneAutoMode(id);
  });

  viewToggleBtn.onclick = () => toggleDroneViewMode();
  hudRoot.querySelector('[data-ds-clean]').onclick = () => setCleanUI(true);
  hudRoot.querySelector('[data-ds-restore]').onclick = () => setCleanUI(false);
  hudRoot.querySelector('[data-ds-photo]').onclick = () => triggerDronePhoto();
  recBtnEl.onclick = () => triggerDroneRecord();
  hudRoot.querySelector('[data-ds-stop]').onclick = () => stopDrone();

  // Smooth mouse / touch drag on the live viewfinder for gimbal pan & tilt
  dragStageEl.addEventListener('contextmenu', e => e.preventDefault());
  dragStageEl.addEventListener('pointerdown', e => {
    if (!st.active) return;
    dragStageEl.setPointerCapture?.(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  dragStageEl.addEventListener('pointermove', e => {
    if (!st.active || !activePointers.has(e.pointerId)) return;
    const prev = activePointers.get(e.pointerId);
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // If user drags gimbal during an auto-shot, gracefully transition to free flight
    if (st.mode !== 'free' && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
      setDroneAutoMode('free', { silent: true });
    }
    st.yaw = wrapAngle(st.yaw + dx * 0.0046);
    st.pitch = clamp(st.pitch - dy * 0.0042, MIN_PITCH, MAX_PITCH);
    deps.dirty?.();
  });
  const endPointer = e => {
    activePointers.delete(e.pointerId);
    try { dragStageEl.releasePointerCapture?.(e.pointerId); } catch {}
  };
  dragStageEl.addEventListener('pointerup', endPointer);
  dragStageEl.addEventListener('pointercancel', endPointer);
  dragStageEl.addEventListener('wheel', e => {
    if (!st.active) return;
    e.preventDefault();
    const step = e.deltaY > 0 ? 3.5 : -3.5;
    st.targetFov = clamp(st.targetFov + step, MIN_FOV, MAX_FOV);
    deps.dirty?.();
  }, { passive: false });
}

function setCleanUI(clean) {
  st.uiClean = !!clean;
  if (hudRoot) hudRoot.classList.toggle('dsClean', st.uiClean);
}

function toggleDroneViewMode() {
  st.viewMode = st.viewMode === 'fpv' ? 'chase' : 'fpv';
  syncModeButtons();
  deps.toast?.(st.viewMode === 'chase' ? '已切换：3D 机身跟飞视角' : '已切换：FPV 航拍云台视角', 1200);
  deps.dirty?.();
}

function syncModeButtons() {
  for (const [id, btn] of modeBtnMap) {
    const active = st.mode === id;
    btn.classList.toggle('dsActive', active);
    btn.setAttribute('aria-pressed', String(active));
  }
  if (telModeEl) {
    telModeEl.textContent = MODE_LABELS[st.mode] || '自由飞';
  }
  if (viewToggleBtn) {
    const chase = st.viewMode === 'chase';
    viewToggleBtn.classList.toggle('dsActive', chase);
    viewToggleBtn.setAttribute('aria-pressed', String(chase));
  }
}

function getRecordingNow() {
  try {
    if (typeof deps.isRecording === 'function') return !!deps.isRecording();
    return isRecording();
  } catch {
    return false;
  }
}

function updateTelemetryHUD(force = false) {
  if (!hudRoot || !st.active) return;
  const now = performance.now();
  if (!force && now - lastHudTick < 75) return;
  lastHudTick = now;

  const altInt = Math.max(0, Math.round(st.altitude));
  const distInt = Math.max(0, Math.round(st.distToHero));
  const spdInt = Math.max(0, Math.round(st.speed));
  const rec = getRecordingNow();
  const limitTxt = st.atCeiling ? '限高 260m' : st.atRangeEdge ? '边界 380m' : '';
  const stamp = `${altInt}|${distInt}|${spdInt}|${st.sport ? 1 : 0}|${rec ? 1 : 0}|${limitTxt}|${st.mode}`;
  if (!force && stamp === lastHudStamp) return;
  lastHudStamp = stamp;

  if (telAltEl) telAltEl.textContent = `${altInt}m`;
  if (telDistEl) telDistEl.textContent = `${distInt}m`;
  if (telSpeedEl) telSpeedEl.textContent = `${spdInt} m/s`;
  if (telSportBadgeEl) telSportBadgeEl.hidden = !st.sport;
  if (telLimitBadgeEl) {
    telLimitBadgeEl.hidden = !limitTxt;
    if (limitTxt) telLimitBadgeEl.textContent = limitTxt;
  }
  if (recBtnEl) {
    recBtnEl.classList.toggle('dsActive', rec);
    recBtnEl.setAttribute('aria-pressed', String(rec));
  }
  if (recLabelEl) {
    recLabelEl.textContent = rec ? '停止录屏' : '一键录屏';
  }
}

async function triggerDronePhoto() {
  if (!st.active || st.capturing) return;
  st.capturing = true;

  try {
    // Shutter click SFX
    if (typeof deps.playShutter === 'function') deps.playShutter();
    else {
      try { playShutterSound(); } catch {}
    }

    // Crisp Apple-light white shutter flash
    if (flashEl) {
      flashEl.classList.add('fire');
      requestAnimationFrame(() => requestAnimationFrame(() => flashEl.classList.remove('fire')));
    }

    // Hide HUD for a clean full-resolution aerial frame
    const prevVis = hudRoot ? hudRoot.style.visibility : '';
    if (hudRoot) hudRoot.style.visibility = 'hidden';

    deps.dirty?.();
    if (typeof deps.renderFrame === 'function') {
      deps.renderFrame();
    } else {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }

    if (typeof deps.photo === 'function') {
      await deps.photo();
    } else if (typeof document !== 'undefined') {
      const world = document.getElementById('world');
      if (world && world.width > 0 && world.height > 0) {
        const snap = document.createElement('canvas');
        snap.width = world.width;
        snap.height = world.height;
        const g = snap.getContext('2d');
        g.drawImage(world, 0, 0);
        const blob = await new Promise(res => snap.toBlob(b => res(b), 'image/png'));
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `dafeng-drone-${Date.now()}.png`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          deps.toast?.(`航拍大片已保存 · 高度 ${Math.round(st.altitude)}m`, 1800);
        }
      } else {
        deps.toast?.('航拍画布未就绪，请稍后重试', 1400);
      }
    }

    if (hudRoot) hudRoot.style.visibility = prevVis;
  } catch {
    if (hudRoot) hudRoot.style.visibility = '';
    deps.toast?.('拍照失败，请稍后重试', 1400);
  } finally {
    st.capturing = false;
  }
}

function triggerDroneRecord() {
  try {
    if (typeof deps.toggleRecorder === 'function') {
      deps.toggleRecorder();
    } else {
      toggleRoamRecorder();
    }
  } catch {
    deps.toast?.('当前环境暂不支持录屏', 1500);
  }
  setTimeout(() => updateTelemetryHUD(true), 60);
}

// ── 6. Public API Exports ─────────────────────────────────────────────────
export function initDroneStudio(options = {}) {
  deps = { ...deps, ...options };
  if (options.p) lastPlayer = options.p;
  if (options.drive) lastDrive = options.drive;
  if (options.cam) lastCam = options.cam;
  if (options.sim) lastSim = options.sim;

  ensureDroneInScene();
  ensureDroneHUD();

  if (!initialized && typeof window !== 'undefined') {
    initialized = true;
    window.addEventListener('blur', () => {
      heldKeys.clear();
      activePointers.clear();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        heldKeys.clear();
        activePointers.clear();
        updateRotorAudio();
      }
    });
  }
}

export function launchDrone(autoMode = 'free') {
  ensureDroneInScene();
  ensureDroneHUD();

  let requestedMode = 'free';
  let requestedView = null;
  if (typeof autoMode === 'string' && VALID_MODES.has(autoMode)) {
    requestedMode = autoMode;
  } else if (autoMode && typeof autoMode === 'object') {
    if (VALID_MODES.has(autoMode.mode)) requestedMode = autoMode.mode;
    if (autoMode.view === 'chase' || autoMode.view === 'fpv') requestedView = autoMode.view;
  }

  // If already active, switch smoothly to requested mode instead of re-launching
  if (st.active) {
    if (requestedView) st.viewMode = requestedView;
    setDroneAutoMode(requestedMode);
    return true;
  }

  const p = getPlayerRef();
  const c = getCamRef();
  const px = p?.x ?? 0;
  const pz = p?.z ?? 0;
  const ph = p?.h ?? 0;
  const pyaw = p?.yaw ?? 0;
  const heroGroundY = terrainY(px, pz) + ph;

  st.hero.x = px;
  st.hero.y = heroGroundY;
  st.hero.z = pz;
  st.hero.yaw = pyaw;
  st.hero.h = ph;

  // Release pointer lock cleanly so drag & dock pills work immediately
  if (typeof document !== 'undefined' && document.pointerLockElement) {
    try { document.exitPointerLock?.(); } catch {}
  }

  // Save camera FOV to restore cleanly on stopDrone()
  st.savedFov = c?.fov || DEFAULT_FOV;
  st.fov = DEFAULT_FOV;
  st.targetFov = DEFAULT_FOV;

  // Spawn quadcopter right above player's right shoulder for dramatic liftoff
  const fx = Math.sin(pyaw);
  const fz = -Math.cos(pyaw);
  const rx = Math.cos(pyaw);
  const rz = Math.sin(pyaw);

  const startX = px + rx * 0.62 + fx * 0.48;
  const startZ = pz + rz * 0.62 + fz * 0.48;
  const startY = Math.max(terrainY(startX, startZ) + MIN_CLEARANCE, heroGroundY + 1.85);

  // Initial climb target in front & above hero
  const climbX = px + fx * 3.8 + rx * 0.5;
  const climbZ = pz + fz * 3.8 + rz * 0.5;
  const climbY = Math.max(terrainY(climbX, climbZ) + MIN_CLEARANCE, heroGroundY + 5.2);

  st.active = true;
  st.mode = requestedMode;
  st.viewMode = requestedView || 'fpv';
  st.uiClean = false;
  st.sport = false;
  st.atCeiling = false;
  st.atRangeEdge = false;

  st.launchT = 0;
  st.launchOrigin = { x: startX, y: startY, z: startZ };
  st.launchTarget = { x: climbX, y: climbY, z: climbZ };

  st.x = startX;
  st.y = startY;
  st.z = startZ;
  st.vx = 0;
  st.vy = 0;
  st.vz = 0;

  st.yaw = pyaw;
  st.pitch = -0.18;
  st.roll = 0;
  st.bodyPitch = 0;
  st.bodyRoll = 0;
  st.throttle = 0.55;

  st.shotTime = 0;
  st.shotBlend = 0;
  st.shotAnchorYaw = pyaw;
  st.shotFrom = { x: climbX, y: climbY, z: climbZ };

  heldKeys.clear();
  activePointers.clear();

  // Take over camera rig via setPhotoCamera
  const setCamFn = deps.setPhotoCamera || setPhotoCamera;
  if (typeof setCamFn === 'function') {
    setCamFn(camArg => applyDroneCamera(camArg));
  }

  // Hide regular HUD if integrator did not supply onToggle
  if (typeof deps.onToggle === 'function') {
    deps.onToggle(true);
    hudMainManagedByUs = false;
  } else if (typeof document !== 'undefined') {
    const mainHud = document.getElementById('hud');
    if (mainHud) {
      hudMainBackupHidden = mainHud.classList.contains('photoHidden');
      mainHud.classList.add('photoHidden');
      hudMainManagedByUs = true;
    }
  }
  deps.onLaunch?.();

  if (hudRoot) {
    hudRoot.hidden = false;
    hudRoot.classList.remove('dsClean');
  }
  syncModeButtons();
  updateTelemetryHUD(true);

  playDroneChime('launch');
  startRotorAudio();

  const label = MODE_LABELS[requestedMode] || '自由飞';
  deps.toast?.(`大丰航拍无人机已起飞 · ${label}（Z / Esc 返航）`, 2000);
  deps.dirty?.();
  return true;
}

export function stopDrone(opts = {}) {
  if (!st.active) return false;

  st.active = false;
  st.sport = false;
  st.atCeiling = false;
  st.atRangeEdge = false;
  st.launchT = 0;
  st.vx = 0;
  st.vy = 0;
  st.vz = 0;
  heldKeys.clear();
  activePointers.clear();

  // Hide 3D drone prop
  if (droneMesh) droneMesh.visible = false;

  // Release camera rig and restore FOV cleanly
  const setCamFn = deps.setPhotoCamera || setPhotoCamera;
  if (typeof setCamFn === 'function') {
    setCamFn(null);
  }
  const c = getCamRef();
  if (c && Number.isFinite(st.savedFov)) {
    c.fov = st.savedFov;
    c.updateProjectionMatrix();
  }

  // Restore actor normal pose state
  try { setActorPhotoPose(null); } catch {}

  // Hide drone HUD and restore main HUD
  if (hudRoot) {
    hudRoot.hidden = true;
    hudRoot.classList.remove('dsClean');
  }
  if (typeof deps.onToggle === 'function') {
    deps.onToggle(false);
  } else if (hudMainManagedByUs && typeof document !== 'undefined') {
    const mainHud = document.getElementById('hud');
    if (mainHud && !hudMainBackupHidden) {
      mainHud.classList.remove('photoHidden');
    }
    hudMainManagedByUs = false;
  }
  deps.onStop?.();

  stopRotorAudio();
  if (!opts.silent) {
    playDroneChime('stop');
    deps.toast?.('航拍无人机已安全返航收回', 1400);
    if (typeof document !== 'undefined') {
      document.getElementById('world')?.focus?.({ preventScroll: true });
    }
  }
  deps.dirty?.();
  return true;
}

export function droneActive() {
  return !!st.active;
}

export function setDroneAutoMode(mode = 'free', opts = {}) {
  const next = VALID_MODES.has(mode) ? mode : 'free';
  if (!st.active) {
    return launchDrone(next);
  }

  st.mode = next;
  st.shotTime = 0;
  st.shotBlend = 0;
  st.shotAnchorYaw = st.hero.yaw || 0;
  st.shotFrom = { x: st.x, y: st.y, z: st.z };

  if (next === 'free') {
    st.targetFov = clamp(st.fov, MIN_FOV, MAX_FOV);
  }

  syncModeButtons();
  updateTelemetryHUD(true);
  if (!opts.silent) {
    playDroneChime('mode');
    deps.toast?.(opts.reason || `航拍模式切换 · ${MODE_LABELS[next]}`, 1350);
  }
  deps.dirty?.();
  return next;
}

export function handleDroneKey(e, down = true) {
  if (!e) return false;
  const code = e.code;

  if (!down) {
    heldKeys.delete(code);
    return false;
  }

  if (!st.active) return false;

  // Never hijack typing inside an input/textarea
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return false;

  // Return-to-home & exit on Esc or Z
  if ((code === 'Escape' || code === 'KeyZ') && !e.repeat) {
    e.preventDefault();
    stopDrone();
    return true;
  }

  // Flight control keys consumed exclusively by drone while active
  if ([
    'KeyW', 'KeyA', 'KeyS', 'KeyD',
    'Space', 'KeyE', 'KeyC', 'KeyQ',
    'ShiftLeft', 'ShiftRight',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
  ].includes(code)) {
    heldKeys.add(code);
    e.preventDefault();
    return true;
  }

  if (e.repeat) return true;

  // Quick cinema mode hotkeys (1-5)
  if (code === 'Digit1') { e.preventDefault(); setDroneAutoMode('free'); return true; }
  if (code === 'Digit2') { e.preventDefault(); setDroneAutoMode('dronie'); return true; }
  if (code === 'Digit3') { e.preventDefault(); setDroneAutoMode('orbit360'); return true; }
  if (code === 'Digit4') { e.preventDefault(); setDroneAutoMode('helix'); return true; }
  if (code === 'Digit5') { e.preventDefault(); setDroneAutoMode('flyby'); return true; }

  // Viewpoint toggle (FPV vs 3D Quadcopter Chase)
  if (code === 'KeyV') {
    e.preventDefault();
    toggleDroneViewMode();
    return true;
  }

  // Clean HUD hide/restore for cinema recording
  if (code === 'KeyH') {
    e.preventDefault();
    setCleanUI(!st.uiClean);
    return true;
  }

  // Quick aerial photo capture
  if (code === 'KeyP') {
    e.preventDefault();
    triggerDronePhoto();
    return true;
  }

  // Quick live video recording toggle
  if (code === 'KeyR') {
    e.preventDefault();
    triggerDroneRecord();
    return true;
  }

  return false;
}

export function droneFrame(dt, pArg, camArg, simArg, keys) {
  const p = getPlayerRef(pArg);
  const c = getCamRef(camArg);
  const s = simArg || lastSim || defaultSim;
  if (simArg) lastSim = simArg;

  if (!st.active) {
    if (droneMesh && droneMesh.visible) droneMesh.visible = false;
    return;
  }

  const simTime = s?.time ?? (performance.now() * 0.001);
  const q = getDriveRef();

  // Keep hero anchor synced to player position in world
  if (p) {
    st.hero.x = p.x;
    st.hero.z = p.z;
    st.hero.h = p.h || 0;
    st.hero.y = terrainY(p.x, p.z) + st.hero.h;
    st.hero.yaw = p.yaw || 0;
  }

  // Support dt === 0 render-prep calls (like photoModeFrame(0, t)) to keep
  // hero posed and camera synced without double-stepping physics.
  const stepDt = dt > 0 ? Math.min(dt, 0.085) : 0;

  if (stepDt > 0) {
    if (st.launchT < 1) {
      // Smooth takeoff arc rising right from above the player's shoulder
      st.launchT = clamp(st.launchT + stepDt / LAUNCH_DURATION, 0, 1);
      const u = easeInOutCubic(st.launchT);
      const dest = st.mode === 'free'
        ? st.launchTarget
        : computeAutoShotTarget(st.mode, 0);

      const prevX = st.x;
      const prevY = st.y;
      const prevZ = st.z;

      st.x = lerp(st.launchOrigin.x, dest.x, u);
      st.z = lerp(st.launchOrigin.z, dest.z, u);
      // Slight arched climb boost during liftoff
      const arcBoost = Math.sin(u * PI) * 1.15;
      st.y = Math.max(
        terrainY(st.x, st.z) + MIN_CLEARANCE,
        lerp(st.launchOrigin.y, dest.y, u) + arcBoost
      );

      st.vx = (st.x - prevX) / stepDt;
      st.vy = (st.y - prevY) / stepDt;
      st.vz = (st.z - prevZ) / stepDt;

      if (st.mode !== 'free') {
        st.yaw = lerpAngle(st.yaw, dest.yaw, 1 - Math.exp(-stepDt * 6));
        st.pitch = lerp(st.pitch, dest.pitch, 1 - Math.exp(-stepDt * 6));
      } else {
        st.pitch = lerp(-0.08, -0.22, u);
      }

      st.bodyPitch = -0.09 * Math.sin(u * PI);
      st.bodyRoll = 0;

      if (st.launchT >= 1) {
        st.shotFrom = { x: st.x, y: st.y, z: st.z };
        st.shotBlend = st.mode === 'free' ? 1 : 0.65;
      }
    } else if (st.mode === 'free') {
      updateFreeFlight(stepDt, keys);
    } else {
      updateAutoCinema(stepDt, keys);
    }

    // Update live telemetry metrics
    const groundHere = terrainY(st.x, st.z);
    st.altitude = Math.max(0, st.y - groundHere);
    st.distToHero = Math.hypot(
      st.x - st.hero.x,
      st.y - (st.hero.y + 1.35),
      st.z - st.hero.z
    );
    st.speed = Math.hypot(st.vx, st.vy, st.vz);

    // Compute normalized motor throttle for audio & rotor visual intensity
    const horizLoad = clamp(Math.hypot(st.vx, st.vz) / SPORT_SPEED, 0, 1);
    const climbLoad = clamp(Math.max(0, st.vy) / SPORT_CLIMB, 0, 1);
    const desiredThrottle = clamp(0.26 + horizLoad * 0.44 + climbLoad * 0.32 + (st.sport ? 0.14 : 0), 0.18, 1);
    st.throttle += (desiredThrottle - st.throttle) * (1 - Math.exp(-stepDt * 8));

    updateDronePropVisuals(stepDt, simTime, !!s?.night);
    updateRotorAudio();
    updateTelemetryHUD(false);
    deps.dirty?.();
  }

  // Always keep hero standing/waving visibly below & apply drone camera
  poseHeroBelow(p, q, simTime);
  applyDroneCamera(c);
}

export function droneStudioState() {
  return {
    active: st.active,
    mode: st.mode,
    modeLabel: MODE_LABELS[st.mode] || '自由飞',
    viewMode: st.viewMode,
    uiClean: st.uiClean,
    sport: st.sport,
    launching: st.active && st.launchT < 1,
    position: {
      x: Math.round(st.x * 100) / 100,
      y: Math.round(st.y * 100) / 100,
      z: Math.round(st.z * 100) / 100
    },
    yaw: Math.round(st.yaw * 1000) / 1000,
    pitch: Math.round(st.pitch * 1000) / 1000,
    fov: Math.round(st.fov * 10) / 10,
    altitude: Math.round(st.altitude * 10) / 10,
    distToHero: Math.round(st.distToHero * 10) / 10,
    speed: Math.round(st.speed * 10) / 10,
    throttle: Math.round(st.throttle * 100) / 100,
    atCeiling: st.atCeiling,
    atRangeEdge: st.atRangeEdge,
    recording: getRecordingNow(),
    photoCameraActive: photoCameraActive()
  };
}
