// Procedural Coastal-Aerospace Twin-Thruster Jetpack 3D Model
// Pearl-white & deep-ocean-teal contoured dual pods, gold/cyan arc core,
// deployable swept aero-wings, gimbaled titanium nozzles, custom volumetric GLSL plasma
// flame plumes with animated Mach shock diamonds, nozzle bloom halos + thruster light,
// and 56 pooled zero-GC multi-type exhaust particles (sparks, plasma blobs, vapor rings).
import { T, canvas } from './gfx.js';
import { clamp, TAU } from './layout.js';

const SPARK_COUNT = 24;
const PLASMA_COUNT = 20;
const RING_COUNT = 12;
const TRAIL_COUNT = SPARK_COUNT + PLASMA_COUNT + RING_COUNT; // 56 pooled zero-GC particles

const PARTICLE_SPARK = 0;
const PARTICLE_PLASMA = 1;
const PARTICLE_RING = 2;

const PLUME_VERT = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uTime;
uniform float uThrottle;
uniform float uBoost;
uniform float uLayer;
uniform float uSeed;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  vUv = uv;
  vec3 pos = position;

  float y = clamp(uv.y, 0.0, 1.0);
  float pin = smoothstep(0.0, 0.16, y);
  float speed = 32.0 + uThrottle * 16.0 + uBoost * 26.0;
  float phase = y * 13.0 - uTime * speed + uSeed * 6.2831853;

  // Supersonic radial breathing wave on sculpted 3D plume shells
  if (uLayer < 1.5) {
    float expandWave = sin(phase) * (0.055 + 0.048 * uBoost)
                     + cos(phase * 1.93 + 1.1) * 0.028;
    float radialScale = 1.0 + expandWave * pin * (1.0 - 0.35 * y);
    pos.xz *= radialScale;
  }

  // Synchronized high-frequency tail whip across shells & crossed cards
  float swayAmt = (0.007 + 0.013 * uThrottle + 0.016 * uBoost) * pow(max(y, 0.0001), 1.55);
  float swayT = uTime * (22.0 + uBoost * 16.0) + uSeed * 4.7;
  pos.x += sin(swayT - y * 9.5) * swayAmt;
  pos.z += cos(swayT * 1.17 - y * 8.3 + 0.9) * swayAmt;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
  #include <logdepthbuf_vertex>
}
`;

const PLUME_FRAG = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uTime;
uniform float uThrottle;
uniform float uBoost;
uniform float uClimb;
uniform float uLayer;
uniform float uSeed;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// Horizontally periodic 2D value noise (integer period per) -> zero cylindrical UV seam
float pnoise(vec2 p, float per) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float ix0 = mod(i.x, per);
  float ix1 = mod(i.x + 1.0, per);
  float a = hash21(vec2(ix0, i.y));
  float b = hash21(vec2(ix1, i.y));
  float c = hash21(vec2(ix0, i.y + 1.0));
  float d = hash21(vec2(ix1, i.y + 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbmFlame(vec2 uv, float scroll, float seed) {
  float val = 0.0;
  float amp = 0.54;
  float per = 6.0;
  vec2 p = vec2(uv.x * per, uv.y * 3.6 - scroll + seed * 3.7);
  for (int i = 0; i < 3; i++) {
    val += amp * pnoise(p, per);
    per *= 2.0;
    p = vec2(uv.x * per + val * 0.55, p.y * 2.08 - scroll * 0.32);
    amp *= 0.48;
  }
  return val;
}

vec3 evalFlamePalette(float heat, float cruise, float boost) {
  float h = clamp(heat, 0.0, 1.0);

  // Hover / Idle: pure vivid cobalt-blue -> electric cyan -> bright ion core (zero muddy mix)
  vec3 idleLow = vec3(0.010, 0.120, 0.960);
  vec3 idleMid = vec3(0.020, 0.680, 1.000);
  vec3 idleHot = vec3(0.760, 0.970, 1.000);
  vec3 colIdle = mix(idleLow, idleMid, smoothstep(0.06, 0.54, h));
  colIdle = mix(colIdle, idleHot, smoothstep(0.68, 0.96, h));

  // Climb / Cruise / Afterburner: pure blazing rocket fire (deep crimson -> vivid rocket orange -> molten gold -> hot yellow-white core)
  // Avoids mixing cyan + orange which cancels into washed-out white!
  vec3 fireEdge = vec3(0.780, 0.018, 0.002);
  vec3 fireMid  = vec3(1.000, 0.165, 0.004);
  vec3 fireGold = vec3(1.000, 0.560, 0.025);
  vec3 fireHot  = vec3(1.000, 0.920, 0.480);
  vec3 colFire = mix(fireEdge, fireMid, smoothstep(0.05, 0.38, h));
  colFire = mix(colFire, fireGold, smoothstep(0.38, 0.74, h));
  colFire = mix(colFire, fireHot, smoothstep(0.76, 0.96, h));

  // Crisp S-curve switch between electric blue hover jet and fiery orange-gold rocket thrust
  float fireMix = smoothstep(0.18, 0.55, boost * 1.15 + cruise * 0.65);
  return mix(colIdle, colFire, fireMix);
}

void main() {
  float y = clamp(vUv.y, 0.0, 1.0);
  float ndotv = abs(dot(normalize(vNormalView), normalize(vViewDir)));

  float flowSpeed = 7.8 + uThrottle * 5.6 + uBoost * 9.8 + uClimb * 3.2;
  float scroll = uTime * flowSpeed;

  float n1 = fbmFlame(vUv, scroll, uSeed);
  float n2 = fbmFlame(vec2(vUv.x * 1.5 + 0.27, y * 1.45), scroll * 1.48, uSeed + 2.3);
  float turb = n1 * 0.65 + n2 * 0.35;
  float streaks = 0.5 + 0.5 * sin(vUv.x * 37.6991118 + n1 * 4.5 - scroll * 0.9);
  float flicker = 0.92 + 0.08 * sin(uTime * 46.0 + uSeed * 9.0) * cos(uTime * 71.0 + uSeed * 4.0);

  float cruiseBlend = clamp(smoothstep(0.32, 0.82, uThrottle + uClimb * 0.45), 0.0, 1.0);

  // Standing Mach shock diamond nodes (3 to 4 incandescent compression cells along jet)
  float nodeCount = 3.5 + uBoost * 1.1 + uClimb * 0.4;
  float waveOsc = sin(uTime * 30.0 + uSeed * 5.2) * 0.035;
  float nodePhase = y * nodeCount - 0.28 + waveOsc;
  float cellY = fract(nodePhase) - 0.5;
  float diamondZone = smoothstep(0.05, 0.17, y) * smoothstep(0.90, 0.26, y);

  float headIn = smoothstep(0.0, 0.065, y);

  vec3 color = vec3(0.0);
  float alpha = 0.0;

  if (uLayer < 0.5) {
    // Layer 0: Inner sculpted Mach jet core shell (always visible from every chase angle!)
    float fresnel = mix(0.42, 1.0, pow(max(ndotv, 0.0001), 0.75));
    float tailErode = 1.0 - smoothstep(0.45 + uBoost * 0.20 - turb * 0.22, 0.99 - turb * 0.14, y);

    float shockBand = smoothstep(0.42, 0.04, abs(cellY)) * diamondZone * (0.45 + 0.55 * uBoost + 0.25 * uClimb);
    float jetHeat = (1.0 - y * 0.82) * 0.56
                  + fresnel * 0.30
                  + (turb - 0.48) * 0.24
                  + shockBand * 0.38;

    color = evalFlamePalette(jetHeat, cruiseBlend, uBoost);
    float coreHot = smoothstep(0.84, 1.05, jetHeat) * (0.28 + 0.26 * uBoost);
    color = mix(color, vec3(1.0, 0.96, 0.78), coreHot);
    color = clamp(color * (0.94 + 0.14 * streaks) * flicker, 0.0, 1.0);

    alpha = headIn * tailErode * fresnel * (0.88 + 0.12 * uThrottle);
    alpha *= smoothstep(0.08, 0.46, turb + (1.0 - y) * 0.68);
    alpha = clamp(alpha, 0.0, 0.96);
  } else if (uLayer < 1.5) {
    // Layer 1: Outer soft volumetric plasma sheath (NormalBlending so fiery red-orange/cobalt rim pops over bright plazas)
    float fresnel = pow(max(ndotv, 0.0001), 1.35);
    float tailErode = 1.0 - smoothstep(0.30 + uBoost * 0.20 - turb * 0.26, 0.98 - turb * 0.16, y);

    float auraHeat = (1.0 - y * 0.90) * 0.38
                   + fresnel * 0.22
                   + (turb - 0.45) * 0.30;

    color = evalFlamePalette(auraHeat * 0.78, cruiseBlend, uBoost);
    color = clamp(color * (0.90 + 0.18 * turb) * flicker, 0.0, 1.0);

    alpha = headIn * tailErode * fresnel * (0.46 + 0.24 * uThrottle + 0.18 * uBoost);
    alpha *= smoothstep(0.16, 0.64, turb + (1.0 - y) * 0.46);
    alpha = clamp(alpha, 0.0, 0.76);
  } else {
    // Layer 2: Crossed volumetric Mach flame cards (NormalBlending with crisp incandescent Mach diamonds)
    float r = abs(vUv.x - 0.5) * 2.0;
    float widthEnv = mix(0.88, 0.14, pow(max(y, 0.0001), 0.78));
    float radialFade = smoothstep(widthEnv, widthEnv * 0.05, r);
    float cardFacing = smoothstep(0.08, 0.44, ndotv);
    float tailErode = 1.0 - smoothstep(0.36 + uBoost * 0.18 - turb * 0.24, 0.98 - turb * 0.16, y);

    float diamondD = abs(cellY) * 1.65 + r * (2.30 + y * 1.35);
    float diamond = smoothstep(0.60, 0.06, diamondD) * diamondZone;
    float diamondStrength = 0.45 + 0.45 * uThrottle + 0.85 * uBoost + 0.40 * uClimb;
    float diamondCore = pow(max(diamond, 0.0001), 1.25) * diamondStrength;

    float flameBody = radialFade * tailErode * headIn * (0.50 + 0.50 * turb) * (0.72 + 0.28 * streaks);
    float cardHeat = (1.0 - y * 0.82) * 0.50 + (1.0 - r) * 0.28 + (turb - 0.45) * 0.20 + diamondCore * 0.45;

    color = evalFlamePalette(cardHeat, cruiseBlend, uBoost);
    vec3 diamondTint = mix(vec3(0.70, 0.96, 1.0), vec3(1.0, 0.95, 0.70), clamp(uBoost * 1.15 + cruiseBlend * 0.35, 0.0, 1.0));
    color = mix(color, diamondTint, clamp(diamondCore * 0.72, 0.0, 0.92));
    color = clamp(color * flicker, 0.0, 1.0);

    float bodyAlpha = flameBody * (0.54 + 0.26 * uThrottle + 0.18 * uBoost);
    float diaAlpha = diamond * diamondStrength * 0.62;
    alpha = clamp((bodyAlpha + diaAlpha) * cardFacing, 0.0, 0.92);
  }

  float visGate = smoothstep(0.01, 0.12, uThrottle + uBoost * 0.5);
  alpha *= visGate;

  if (alpha < 0.004) discard;
  gl_FragColor = vec4(color, alpha);
  #include <logdepthbuf_fragment>
}
`;

function makeHaloTexture() {
  const c = canvas(128, 128, (g, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const grad = g.createRadialGradient(cx, cy, 1, cx, cy, cx);
    grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.16, 'rgba(255,252,244,0.92)');
    grad.addColorStop(0.36, 'rgba(220,242,255,0.48)');
    grad.addColorStop(0.66, 'rgba(175,220,255,0.14)');
    grad.addColorStop(1.0, 'rgba(120,180,255,0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePlasmaTexture() {
  const c = canvas(64, 64, (g, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const grad = g.createRadialGradient(cx, cy, 1, cx, cy, cx);
    grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.26, 'rgba(242,252,255,0.82)');
    grad.addColorStop(0.58, 'rgba(180,228,255,0.32)');
    grad.addColorStop(1.0, 'rgba(100,170,220,0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeSparkTexture() {
  const c = canvas(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w * 0.5, h * 0.5);
    g.scale(0.36, 1.0);
    const grad = g.createRadialGradient(0, -4, 0.5, 0, 0, w * 0.48);
    grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.22, 'rgba(255,250,235,0.95)');
    grad.addColorStop(0.52, 'rgba(255,220,185,0.42)');
    grad.addColorStop(1.0, 'rgba(255,160,120,0.0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, w * 0.48, 0, TAU);
    g.fill();
    g.restore();
  });
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeHeatRingTexture() {
  const c = canvas(128, 128, (g, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const outerR = w * 0.48;
    const grad = g.createRadialGradient(cx, cy, 0, cx, cy, outerR);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.38, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.60, 'rgba(255,255,255,0.52)');
    grad.addColorStop(0.74, 'rgba(255,255,255,0.40)');
    grad.addColorStop(0.88, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Subtle organic turbulent wisp accents along the ring perimeter
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const rr = outerR * (0.64 + 0.06 * Math.sin(i * 2.7));
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      const wispR = outerR * (0.19 + 0.04 * Math.cos(i * 3.1));
      const wg = g.createRadialGradient(px, py, 0, px, py, wispR);
      wg.addColorStop(0.0, 'rgba(255,255,255,0.20)');
      wg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      g.fillStyle = wg;
      g.beginPath();
      g.arc(px, py, wispR, 0, TAU);
      g.fill();
    }
  });
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeWingGeometry(side) {
  // Swept-back tapered aerodynamic foil blade extending along +X (scaled by side)
  // Root at x = 0, tip at x = 0.44 * side, swept rear (+Z) and slightly upward
  const shape = new T.Shape();
  shape.moveTo(0, 0.055);
  shape.lineTo(0.42, -0.025);
  shape.lineTo(0.45, -0.085);
  shape.lineTo(0.26, -0.105);
  shape.lineTo(0, -0.075);
  shape.closePath();

  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.007);
  // Rotate so wing sweeps slightly back into +Z
  if (side < 0) {
    geo.scale(-1, 1, 1);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeHarnessCurve(side) {
  // Wraps cleanly over the character's shoulders from backplate (+Z=0) forward (-Z=-0.14)
  return new T.CatmullRomCurve3([
    new T.Vector3(side * 0.088, 0.145, -0.01),
    new T.Vector3(side * 0.112, 0.218, -0.048),
    new T.Vector3(side * 0.122, 0.205, -0.118),
    new T.Vector3(side * 0.118, 0.115, -0.152),
    new T.Vector3(side * 0.108, -0.015, -0.142),
  ]);
}

// Sculpted parabolic tear-drop exhaust shell pivoted at nozzle mouth (y = 0 -> -height)
// UV.y = 0 at nozzle lip, UV.y = 1 at flame tail tip
function makePlumeLatheGeometry(radiusTop, bulge, height, radialSegs = 24, heightSegs = 18) {
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    // Under-expanded nozzle swell near lip, then smooth parabolic supersonic taper to feathered tip
    const swell = 1.0 + (bulge - 1.0) * Math.sin(Math.min(1, v / 0.26) * Math.PI * 0.5);
    const taper = Math.pow(Math.max(0.0001, 1.0 - Math.max(0, (v - 0.12) / 0.88)), 0.74);
    const machPinch = 1.0 + 0.045 * Math.sin(v * Math.PI * 5.0) * (1.0 - v);
    const r = Math.max(0.0018, radiusTop * swell * taper * machPinch);
    const y = -v * height;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * TAU;
      positions.push(Math.cos(theta) * r, y, Math.sin(theta) * r);
      uvs.push(u, v);
    }
  }

  const row = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Three intersecting vertical flame cards (0, 60, 120 deg) so Mach shock diamonds & flame volume
// read lushly from every camera angle including directly behind in 3rd-person chase view
function makeCrossedCardsGeometry(width, height, heightSegs = 12) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const angles = [0, Math.PI / 3, (2 * Math.PI) / 3];
  const halfW = width * 0.5;
  let vertOffset = 0;

  for (let k = 0; k < angles.length; k++) {
    const a = angles[k];
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Plane tangent is (ca, 0, sa); normal is (-sa, 0, ca)
    const nx = -sa;
    const nz = ca;

    for (let iy = 0; iy <= heightSegs; iy++) {
      const v = iy / heightSegs;
      const y = -v * height;
      // Slightly wider near nozzle swell, gracefully tapered toward tip
      const wScale = 0.85 + 0.25 * Math.sin(Math.min(1, v / 0.25) * Math.PI * 0.5);
      const hw = halfW * wScale;
      for (let ix = 0; ix <= 2; ix++) {
        const u = ix * 0.5;
        const s = (u - 0.5) * 2.0 * hw;
        positions.push(ca * s, y, sa * s);
        normals.push(nx, 0, nz);
        uvs.push(u, v);
      }
    }

    for (let iy = 0; iy < heightSegs; iy++) {
      for (let ix = 0; ix < 2; ix++) {
        const a0 = vertOffset + iy * 3 + ix;
        const b0 = a0 + 1;
        const c0 = a0 + 3;
        const d0 = c0 + 1;
        indices.push(a0, c0, b0);
        indices.push(b0, c0, d0);
      }
    }
    vertOffset += (heightSegs + 1) * 3;
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

function makePlumeShaderMaterial(layer, seed, additive) {
  return new T.ShaderMaterial({
    vertexShader: PLUME_VERT,
    fragmentShader: PLUME_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uThrottle: { value: 0.35 },
      uBoost: { value: 0 },
      uClimb: { value: 0 },
      uLayer: { value: layer },
      uSeed: { value: seed },
    },
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: T.DoubleSide,
    blending: additive ? T.AdditiveBlending : T.NormalBlending,
  });
}

export function createJetpackModel() {
  const group = new T.Group();
  group.name = 'aerospace jetpack';

  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = (g) => { geometries.push(g); return g; };
  const trackMat = (m) => { materials.push(m); return m; };
  const trackTex = (tx) => { textures.push(tx); return tx; };

  const haloTex = trackTex(makeHaloTexture());
  const plasmaTex = trackTex(makePlasmaTexture());
  const sparkTex = trackTex(makeSparkTexture());
  const heatRingTex = trackTex(makeHeatRingTexture());

  // ── Coastal-Aerospace PBR Material Palette ──
  const matPearl = trackMat(new T.MeshPhysicalMaterial({
    color: 0xf2f6f7,
    roughness: 0.24,
    metalness: 0.14,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  }));
  const matTeal = trackMat(new T.MeshStandardMaterial({
    color: 0x11525c,
    roughness: 0.34,
    metalness: 0.38,
  }));
  const matTitanium = trackMat(new T.MeshStandardMaterial({
    color: 0x909fa8,
    roughness: 0.26,
    metalness: 0.84,
  }));
  const matCarbon = trackMat(new T.MeshStandardMaterial({
    color: 0x1c252c,
    roughness: 0.56,
    metalness: 0.24,
  }));
  const matGold = trackMat(new T.MeshStandardMaterial({
    color: 0xddb25e,
    roughness: 0.22,
    metalness: 0.88,
  }));
  const matCyanGlow = trackMat(new T.MeshBasicMaterial({
    color: 0x4df4ff,
    transparent: true,
    opacity: 0.92,
  }));
  const matGoldGlow = trackMat(new T.MeshBasicMaterial({
    color: 0xffdc7d,
    transparent: true,
    opacity: 0.9,
  }));
  const matCoreOrb = trackMat(new T.MeshBasicMaterial({
    color: 0xc2ffff,
    transparent: true,
    opacity: 0.96,
  }));
  const matNozzleGlow = trackMat(new T.MeshBasicMaterial({
    map: haloTex,
    color: 0x70f6ff,
    transparent: true,
    opacity: 0.95,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  }));

  // ── 1. Ergonomic Backplate & Central Spine Chassis ──
  const backplateGeo = trackGeo(new T.BoxGeometry(0.26, 0.38, 0.042));
  const backplate = new T.Mesh(backplateGeo, matCarbon);
  backplate.position.set(0, 0.0, -0.015);
  group.add(backplate);

  const spineGeo = trackGeo(new T.BoxGeometry(0.125, 0.34, 0.088));
  const spine = new T.Mesh(spineGeo, matTeal);
  spine.position.set(0, 0.01, 0.036);
  group.add(spine);

  // Upper aero cowling cap
  const cowlGeo = trackGeo(new T.BoxGeometry(0.17, 0.085, 0.095));
  const cowl = new T.Mesh(cowlGeo, matPearl);
  cowl.position.set(0, 0.165, 0.03);
  cowl.rotation.x = -0.18;
  group.add(cowl);

  // Upper gold trim bar
  const cowlTrimGeo = trackGeo(new T.BoxGeometry(0.176, 0.014, 0.098));
  const cowlTrim = new T.Mesh(cowlTrimGeo, matGold);
  cowlTrim.position.set(0, 0.132, 0.036);
  group.add(cowlTrim);

  // Lower titanium heat shield
  const shieldGeo = trackGeo(new T.BoxGeometry(0.24, 0.055, 0.075));
  const shield = new T.Mesh(shieldGeo, matTitanium);
  shield.position.set(0, -0.155, 0.025);
  group.add(shield);

  // ── 2. Central Glowing Cyan-Gold Arc Energy Core ──
  const coreBezelGeo = trackGeo(new T.TorusGeometry(0.042, 0.0085, 10, 24));
  const coreBezel = new T.Mesh(coreBezelGeo, matTitanium);
  coreBezel.position.set(0, 0.025, 0.084);
  group.add(coreBezel);

  const coreGoldRingGeo = trackGeo(new T.TorusGeometry(0.033, 0.0042, 8, 24));
  const coreGoldRing = new T.Mesh(coreGoldRingGeo, matGold);
  coreGoldRing.position.set(0, 0.025, 0.087);
  group.add(coreGoldRing);

  const coreArcGeo = trackGeo(new T.TorusGeometry(0.025, 0.0048, 8, 20));
  const coreArcMesh = new T.Mesh(coreArcGeo, matCyanGlow);
  coreArcMesh.position.set(0, 0.025, 0.089);
  group.add(coreArcMesh);

  const coreOrbGeo = trackGeo(new T.SphereGeometry(0.017, 12, 10));
  const coreOrbMesh = new T.Mesh(coreOrbGeo, matCoreOrb);
  coreOrbMesh.position.set(0, 0.025, 0.086);
  group.add(coreOrbMesh);

  // 3 micro vertical telemetry bars beneath the arc core
  const statusBars = [];
  const barGeo = trackGeo(new T.BoxGeometry(0.016, 0.007, 0.008));
  for (let i = 0; i < 3; i++) {
    const barMat = trackMat(new T.MeshBasicMaterial({ color: 0x3ef2ff }));
    const bar = new T.Mesh(barGeo, barMat);
    bar.position.set((i - 1) * 0.024, -0.052, 0.082);
    group.add(bar);
    statusBars.push(bar);
  }

  // Lightweight thruster PointLight positioned behind nozzles (won't bleach character's white jacket!)
  const thrusterLight = new T.PointLight(0x38c8ff, 0, 4.2, 2.0);
  thrusterLight.position.set(0, -0.58, 0.34);
  group.add(thrusterLight);

  // ── 3. Contoured Dual Fuel Pods + Twin Gimbaled Rocket Nozzles ──
  const podMainGeo = trackGeo(new T.CylinderGeometry(0.052, 0.048, 0.25, 18));
  const podNoseGeo = trackGeo(new T.SphereGeometry(0.052, 16, 12, 0, TAU, 0, Math.PI * 0.55));
  const podLowerGeo = trackGeo(new T.CylinderGeometry(0.048, 0.036, 0.068, 16));
  const bandGoldGeo = trackGeo(new T.TorusGeometry(0.0525, 0.0046, 8, 20));
  const bandCyanGeo = trackGeo(new T.TorusGeometry(0.0512, 0.0034, 8, 20));
  const nozzleBellGeo = trackGeo(new T.CylinderGeometry(0.024, 0.042, 0.072, 16, 1, true));
  const nozzleCollarGeo = trackGeo(new T.TorusGeometry(0.031, 0.0055, 8, 16));
  const nozzleCoreGeo = trackGeo(new T.CircleGeometry(0.034, 18));
  const finGeo = trackGeo(new T.BoxGeometry(0.01, 0.14, 0.048));

  // Shared sculpted volumetric plasma jet geometries (heroic supersonic scale visible in 3rd-person chase view)
  const corePlumeGeo = trackGeo(makePlumeLatheGeometry(0.048, 1.28, 1.05, 24, 18));
  const auraPlumeGeo = trackGeo(makePlumeLatheGeometry(0.062, 1.48, 1.24, 24, 18));
  const machCardsGeo = trackGeo(makeCrossedCardsGeometry(0.168, 1.12, 12));

  const nozzles = [];
  const flames = [];
  const wings = [];

  for (let idx = 0; idx < 2; idx++) {
    const side = idx === 0 ? -1 : 1;
    const podGroup = new T.Group();
    podGroup.position.set(side * 0.106, 0.015, 0.042);
    // Subtle heroic outward splay
    podGroup.rotation.z = -side * 0.055;
    group.add(podGroup);

    // Pearl white main tank body
    const tank = new T.Mesh(podMainGeo, matPearl);
    podGroup.add(tank);

    // Teal upper cap & nose dome
    const nose = new T.Mesh(podNoseGeo, matTeal);
    nose.position.y = 0.123;
    podGroup.add(nose);

    // Lower titanium cone adapter
    const lower = new T.Mesh(podLowerGeo, matTeal);
    lower.position.y = -0.152;
    podGroup.add(lower);

    // Gold & glowing cyan trim rings
    const goldRing = new T.Mesh(bandGoldGeo, matGold);
    goldRing.rotation.x = Math.PI * 0.5;
    goldRing.position.y = 0.118;
    podGroup.add(goldRing);

    const goldRingLow = new T.Mesh(bandGoldGeo, matGold);
    goldRingLow.rotation.x = Math.PI * 0.5;
    goldRingLow.scale.setScalar(0.95);
    goldRingLow.position.y = -0.115;
    podGroup.add(goldRingLow);

    const cyanRing = new T.Mesh(bandCyanGeo, matCyanGlow);
    cyanRing.rotation.x = Math.PI * 0.5;
    cyanRing.position.y = 0.018;
    podGroup.add(cyanRing);

    // Side cooling stabilizer fin
    const fin = new T.Mesh(finGeo, matTitanium);
    fin.position.set(side * 0.054, -0.02, 0.0);
    podGroup.add(fin);

    // ── Gimbaled Rocket Nozzle ──
    const nozzlePivot = new T.Group();
    nozzlePivot.position.set(0, -0.188, 0.004);
    // Slight natural downward-rearward exhaust angle (~12 deg)
    nozzlePivot.rotation.x = 0.05;
    podGroup.add(nozzlePivot);

    const collar = new T.Mesh(nozzleCollarGeo, matGold);
    collar.rotation.x = Math.PI * 0.5;
    nozzlePivot.add(collar);

    const bell = new T.Mesh(nozzleBellGeo, matTitanium);
    bell.position.y = -0.036;
    nozzlePivot.add(bell);

    // Glowing inner nozzle throat afterglow disc
    const plasmaRing = new T.Mesh(nozzleCoreGeo, matNozzleGlow);
    plasmaRing.rotation.x = Math.PI * 0.5;
    plasmaRing.position.y = -0.058;
    nozzlePivot.add(plasmaRing);

    // Soft radial nozzle mouth glow (NormalBlending with saturated color so it never washes white in daylight)
    const haloMat = trackMat(new T.SpriteMaterial({
      map: haloTex,
      color: 0xff6a14,
      transparent: true,
      opacity: 0.62,
      blending: T.NormalBlending,
      depthWrite: false,
    }));
    const nozzleHalo = new T.Sprite(haloMat);
    nozzleHalo.position.set(0, -0.074, 0);
    nozzleHalo.scale.setScalar(0.22);
    nozzleHalo.renderOrder = 4;
    nozzleHalo.frustumCulled = false;
    nozzlePivot.add(nozzleHalo);

    // ── Volumetric Multi-Layer GLSL Plasma Jet Plume ──
    const plume = new T.Group();
    // Tucked slightly inside nozzle mouth so zero gap appears during pitch/boost
    plume.position.set(0, -0.056, 0);
    nozzlePivot.add(plume);

    const seed = idx === 0 ? 0.0 : 1.73;
    const coreMat = trackMat(makePlumeShaderMaterial(0.0, seed, false));
    const auraMat = trackMat(makePlumeShaderMaterial(1.0, seed + 0.41, false));
    const cardsMat = trackMat(makePlumeShaderMaterial(2.0, seed + 0.89, false));

    const coreMesh = new T.Mesh(corePlumeGeo, coreMat);
    coreMesh.renderOrder = 6;
    coreMesh.frustumCulled = false;

    const cardsMesh = new T.Mesh(machCardsGeo, cardsMat);
    cardsMesh.renderOrder = 7;
    cardsMesh.frustumCulled = false;

    const auraMesh = new T.Mesh(auraPlumeGeo, auraMat);
    auraMesh.renderOrder = 5;
    auraMesh.frustumCulled = false;

    plume.add(coreMesh, cardsMesh, auraMesh);
    nozzles.push({
      side,
      pivot: nozzlePivot,
      tipLocal: new T.Vector3(0, -0.088, 0),
    });
    flames.push({
      plume,
      coreMesh,
      auraMesh,
      cardsMesh,
      coreMat,
      auraMat,
      cardsMat,
      nozzleHalo,
      haloMat,
    });

    // ── 4. Shoulder Harness Strap + Waist Tab ──
    const strapGeo = trackGeo(new T.TubeGeometry(makeHarnessCurve(side), 16, 0.0155, 7, false));
    const strap = new T.Mesh(strapGeo, matCarbon);
    group.add(strap);

    const buckleGeo = trackGeo(new T.BoxGeometry(0.034, 0.022, 0.012));
    const buckle = new T.Mesh(buckleGeo, matGold);
    buckle.position.set(side * 0.118, 0.105, -0.156);
    group.add(buckle);

    const waistTabGeo = trackGeo(new T.BoxGeometry(0.026, 0.046, 0.095));
    const waistTab = new T.Mesh(waistTabGeo, matTeal);
    waistTab.position.set(side * 0.132, -0.11, -0.048);
    waistTab.rotation.y = side * 0.28;
    group.add(waistTab);

    // ── 5. Deployable Twin Swept Aero-Wings ──
    const wingPivot = new T.Group();
    wingPivot.position.set(side * 0.138, 0.068, 0.036);
    group.add(wingPivot);

    const wingMainGeo = trackGeo(makeWingGeometry(side));
    const wingMain = new T.Mesh(wingMainGeo, matPearl);
    wingMain.rotation.y = -side * 0.22; // Sweep back slightly
    wingPivot.add(wingMain);

    // Deep-teal accent inboard panel
    const wingInboardGeo = trackGeo(new T.BoxGeometry(0.20, 0.068, 0.019));
    const wingInboard = new T.Mesh(wingInboardGeo, matTeal);
    wingInboard.position.set(side * 0.115, -0.018, 0.022);
    wingInboard.rotation.y = -side * 0.22;
    wingInboard.rotation.z = -side * 0.18;
    wingPivot.add(wingInboard);

    // Metallic gold leading-edge trim & cyan glowing wingtip strip
    const tipStripGeo = trackGeo(new T.BoxGeometry(0.068, 0.016, 0.022));
    const tipGold = new T.Mesh(tipStripGeo, matGold);
    tipGold.position.set(side * 0.365, -0.042, 0.082);
    tipGold.rotation.y = -side * 0.22;
    tipGold.rotation.z = -side * 0.2;
    wingPivot.add(tipGold);

    const tipGlowGeo = trackGeo(new T.BoxGeometry(0.056, 0.011, 0.024));
    const tipGlow = new T.Mesh(tipGlowGeo, side < 0 ? matCyanGlow : matGoldGlow);
    tipGlow.position.set(side * 0.415, -0.062, 0.094);
    tipGlow.rotation.y = -side * 0.22;
    wingPivot.add(tipGlow);

    wings.push({ side, pivot: wingPivot, tipGlow });
  }

  // ── 6. 56 Pooled Zero-GC Multi-Type Exhaust Particles (Sparks, Plasma Blobs, Vapor Rings) ──
  const trailGroup = new T.Group();
  trailGroup.name = 'jetpack exhaust trail';

  const particles = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    let kind = PARTICLE_SPARK;
    let map = sparkTex;
    let blending = T.AdditiveBlending;
    let renderOrder = 4;

    if (i >= SPARK_COUNT && i < SPARK_COUNT + PLASMA_COUNT) {
      kind = PARTICLE_PLASMA;
      map = plasmaTex;
      blending = T.NormalBlending;
      renderOrder = 3;
    } else if (i >= SPARK_COUNT + PLASMA_COUNT) {
      kind = PARTICLE_RING;
      map = heatRingTex;
      blending = T.NormalBlending;
      renderOrder = 1;
    } else {
      blending = T.NormalBlending;
    }

    const pMat = trackMat(new T.SpriteMaterial({
      map,
      color: 0x8ef4ff,
      transparent: true,
      opacity: 0,
      blending,
      depthWrite: false,
    }));
    const sprite = new T.Sprite(pMat);
    sprite.visible = false;
    sprite.frustumCulled = false;
    sprite.renderOrder = renderOrder;
    trailGroup.add(sprite);

    particles.push({
      kind,
      sprite,
      mat: pMat,
      age: 99,
      life: 0.4,
      vx: 0,
      vy: 0,
      vz: 0,
      drag: 3.6,
      size0: 0.12,
      size1: 0.48,
      aspect: 1.0,
      boosted: 0,
      cruise: 0,
      baseAlpha: 0.65,
      seed: (i * 1.6180339) % 1,
    });
  }

  // Per-type ring buffer cursors & emission accumulators
  let sparkCursor = 0;
  let plasmaCursor = 0;
  let ringCursor = 0;
  let sparkAccum = 0;
  let plasmaAccum = 0;
  let ringAccum = 0;
  let emitSideIdx = 0;
  let wingAnim = 0.15;

  // Deterministic fast LCG (zero GC)
  let rngState = 0x51a7c3d1;
  function nextRand() {
    rngState = (Math.imul(rngState, 1664525) + 1013904223) | 0;
    return (rngState >>> 0) / 4294967296;
  }

  // Scratch vectors, euler, and colors (zero per-frame heap allocation)
  const tmpPos = new T.Vector3();
  const tmpDir = new T.Vector3();
  const tmpExpected = new T.Vector3();
  const tmpLocal = new T.Vector3();
  const tmpDelta = new T.Vector3();
  const tmpEuler = new T.Euler(0, 0, 0, 'YXZ');

  let hasPrevPose = false;
  let prevPoseX = 0;
  let prevPoseY = 0;
  let prevPoseZ = 0;

  const colIonCyan = new T.Color(0x58e6ff);
  const colElectricBlue = new T.Color(0x1976ff);
  const colAmber = new T.Color(0xff9634);
  const colFieryOrange = new T.Color(0xff5a18);
  const colRedEmber = new T.Color(0xff3b14);
  const colHotGold = new T.Color(0xfff0a8);
  const colWhiteHot = new T.Color(0xffffff);
  const colVaporCool = new T.Color(0xbce6f5);
  const colVaporWarm = new T.Color(0xf2d4bc);
  const tmpColA = new T.Color();
  const tmpColB = new T.Color();
  const tmpColWork = new T.Color();

  // Compute exact world nozzle mouth position and world downward exhaust direction
  function computeNozzleWorldFrame(side, worldPose, outPos, outDir) {
    const nObj = nozzles[side < 0 ? 0 : 1];
    let analyticValid = false;

    if (worldPose) {
      analyticValid = true;
      const yaw = worldPose.yaw || 0;
      const pitch = worldPose.pitch || 0;
      const bank = worldPose.bank || 0;
      tmpEuler.set(-pitch, -yaw, bank, 'YXZ');

      // Analytic fallback nozzle position & exhaust vector in world space
      tmpExpected.set(side * 0.118, -0.255, 0.145 + 0.062).applyEuler(tmpEuler);
      tmpExpected.x += worldPose.x;
      tmpExpected.y += worldPose.y + 1.18;
      tmpExpected.z += worldPose.z;

      outDir.set(side * 0.04, -1, 0.18 + pitch * 0.48 + 0.14).normalize().applyEuler(tmpEuler);
    }

    if (group.parent) {
      nObj.pivot.updateWorldMatrix(true, false);
      outPos.copy(nObj.tipLocal).applyMatrix4(nObj.pivot.matrixWorld);
      tmpLocal.set(0, -1, 0).transformDirection(nObj.pivot.matrixWorld).normalize();

      if (analyticValid) {
        // Character/VRM pose updates after vehicleFrame; compensate 1-frame velocity delta cleanly
        if (hasPrevPose) {
          outPos.x += tmpDelta.x;
          outPos.y += tmpDelta.y;
          outPos.z += tmpDelta.z;
        }
        // Guard against detached or uninitialized character matrix
        if (outPos.distanceToSquared(tmpExpected) < 9.0) {
          outDir.copy(tmpLocal);
          return;
        }
        outPos.copy(tmpExpected);
        return;
      }

      outDir.copy(tmpLocal);
      return;
    }

    if (analyticValid) {
      outPos.copy(tmpExpected);
    } else {
      outPos.set(side * 0.118, 0.92, 0.2);
      outDir.set(0, -1, 0.18).normalize();
    }
  }

  function spawnParticle(kind, worldPose, throttle, boostBlend, climb, cruiseBlend) {
    let p;
    if (kind === PARTICLE_SPARK) {
      p = particles[sparkCursor];
      sparkCursor = (sparkCursor + 1) % SPARK_COUNT;
    } else if (kind === PARTICLE_PLASMA) {
      p = particles[SPARK_COUNT + plasmaCursor];
      plasmaCursor = (plasmaCursor + 1) % PLASMA_COUNT;
    } else {
      p = particles[SPARK_COUNT + PLASMA_COUNT + ringCursor];
      ringCursor = (ringCursor + 1) % RING_COUNT;
    }

    const side = emitSideIdx === 0 ? -1 : 1;
    emitSideIdx = 1 - emitSideIdx;

    computeNozzleWorldFrame(side, worldPose, tmpPos, tmpDir);

    const r1 = nextRand() - 0.5;
    const r2 = nextRand() - 0.5;
    const r3 = nextRand() - 0.5;
    const r4 = nextRand();

    const spreadPos = kind === PARTICLE_SPARK ? 0.036 : kind === PARTICLE_PLASMA ? 0.028 : 0.022;
    p.sprite.position.set(
      tmpPos.x + r1 * spreadPos,
      tmpPos.y + r2 * spreadPos * 0.6,
      tmpPos.z + r3 * spreadPos
    );
    p.sprite.visible = true;
    p.age = 0;
    p.boosted = boostBlend;
    p.cruise = cruiseBlend;
    p.seed = r4;

    const climbPos = Math.max(0, climb);
    const yaw = worldPose?.yaw || 0;
    const backX = -Math.sin(yaw);
    const backZ = Math.cos(yaw);

    if (kind === PARTICLE_SPARK) {
      // Fast high-velocity incandescent sparks/embers shooting out of nozzles
      p.life = 0.17 + 0.15 * boostBlend + r4 * 0.10;
      p.drag = 2.4;
      const jetSpeed = 6.2 + 6.8 * throttle + 9.8 * boostBlend + climbPos * 3.4 + r4 * 2.6;
      const coneScatter = 1.2 + 1.6 * boostBlend;
      p.vx = tmpDir.x * jetSpeed + backX * (0.9 + boostBlend * 3.2) + r1 * coneScatter;
      p.vy = tmpDir.y * jetSpeed + r2 * 0.8;
      p.vz = tmpDir.z * jetSpeed + backZ * (0.9 + boostBlend * 3.2) + r3 * coneScatter;
      p.size0 = 0.085 + 0.045 * throttle + 0.065 * boostBlend;
      p.size1 = 0.025 + 0.025 * boostBlend;
      p.aspect = 2.1 + 1.1 * boostBlend + r4 * 0.6;
      p.baseAlpha = 0.82 + 0.18 * boostBlend;
      p.mat.rotation = (r1 * 0.9);
      p.sprite.scale.set(p.size0 * 0.52, p.size0 * p.aspect, 1);
    } else if (kind === PARTICLE_PLASMA) {
      // Plasma Core Embers (compact vibrant orbs trailing cleanly below the plume)
      p.life = 0.24 + 0.16 * boostBlend + r4 * 0.10;
      p.drag = 4.2;
      const jetSpeed = 4.5 + 4.8 * throttle + 6.5 * boostBlend + climbPos * 2.0;
      p.vx = tmpDir.x * jetSpeed + backX * (0.8 + boostBlend * 1.8) + r1 * 0.28;
      p.vy = tmpDir.y * jetSpeed + r2 * 0.16;
      p.vz = tmpDir.z * jetSpeed + backZ * (0.8 + boostBlend * 1.8) + r3 * 0.28;
      p.size0 = 0.055 + 0.03 * throttle + 0.04 * boostBlend;
      p.size1 = 0.18 + 0.10 * throttle + 0.16 * boostBlend;
      p.aspect = 1.0;
      p.baseAlpha = 0.45 + 0.25 * boostBlend;
      p.mat.rotation = r4 * TAU;
      p.sprite.scale.setScalar(p.size0);
    } else {
      // Translucent exhaust smoke / expanding heat vapor rings spawning downstream of the flame tip
      p.sprite.position.addScaledVector(tmpDir, 0.55 + 0.35 * boostBlend);
      p.life = 0.36 + 0.22 * boostBlend + r4 * 0.12;
      p.drag = 5.2;
      const jetSpeed = 2.6 + 2.8 * throttle + 4.2 * boostBlend + climbPos * 1.4;
      p.vx = tmpDir.x * jetSpeed + backX * (1.2 + boostBlend * 2.6) + r1 * 0.36;
      p.vy = tmpDir.y * jetSpeed + 0.16;
      p.vz = tmpDir.z * jetSpeed + backZ * (1.2 + boostBlend * 2.6) + r3 * 0.36;
      p.size0 = 0.12 + 0.05 * throttle + 0.06 * boostBlend;
      p.size1 = 0.44 + 0.20 * throttle + 0.34 * boostBlend;
      p.aspect = 1.0;
      p.baseAlpha = 0.14 + 0.08 * throttle + 0.10 * boostBlend;
      p.mat.rotation = r4 * TAU;
      p.sprite.scale.setScalar(p.size0);
    }
    p.mat.opacity = 0;
  }

  function update(arg0, arg1, arg2, arg3) {
    let dt, state, t, worldPose;
    if (arg0 && typeof arg0 === 'object') {
      state = arg0;
      dt = arg1 ?? 0.016;
      t = arg2 ?? 0;
      worldPose = arg3 ?? null;
    } else {
      dt = arg0 ?? 0.016;
      state = arg1 || {};
      t = arg2 ?? 0;
      worldPose = arg3 ?? null;
    }

    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.08);
    const active = state.active !== false;
    const throttle = clamp(state.throttle ?? 0.25, 0, 1);
    const boostBlend = clamp(state.boostBlend ?? 0, 0, 1);
    const climb = clamp(state.climb ?? 0, -1, 1);
    const climbPos = Math.max(0, climb);
    const bank = clamp(state.bank ?? 0, -0.7, 0.7);
    const pitch = clamp(state.pitch ?? 0, -0.6, 0.6);
    const airborne = !!state.airborne;
    const fuel = clamp(state.fuel ?? 100, 0, 100);

    // Track 1-frame pose delta for zero-lag bone-attached nozzle particle emission
    if (worldPose) {
      if (hasPrevPose) {
        tmpDelta.set(
          worldPose.x - prevPoseX,
          worldPose.y - prevPoseY,
          worldPose.z - prevPoseZ
        );
        if (tmpDelta.lengthSq() > 9.0) tmpDelta.set(0, 0, 0);
      } else {
        tmpDelta.set(0, 0, 0);
      }
      prevPoseX = worldPose.x;
      prevPoseY = worldPose.y;
      prevPoseZ = worldPose.z;
      hasPrevPose = true;
    } else {
      hasPrevPose = false;
      tmpDelta.set(0, 0, 0);
    }

    // 1. Deployable Swept Aero-Wings: fold cleanly at rest, unfold heroically in cruise & boost
    const speedRatio = clamp((state.speed || 0) / 26, 0, 1);
    const targetSpread = !active ? 0.05 : clamp(
      (airborne ? 0.36 : 0.12) + speedRatio * 0.32 + boostBlend * 0.58 + climbPos * 0.15,
      0.1,
      1.0
    );
    wingAnim += (targetSpread - wingAnim) * (1 - Math.exp(-safeDt * 7.5));

    for (let i = 0; i < wings.length; i++) {
      const w = wings[i];
      // Folded: swept downward along pods (z ≈ ±1.05 rad); Unfolded: swept flat with slight heroic dihedral
      const foldAngle = (1 - wingAnim) * 1.05 - wingAnim * 0.14;
      w.pivot.rotation.z = -w.side * foldAngle;
      // Subtle aerodynamic sweep-back during afterburner
      w.pivot.rotation.y = -w.side * (0.14 + boostBlend * 0.26);
      w.pivot.scale.setScalar(0.76 + 0.28 * wingAnim);
    }

    // 2. Arc Energy Core Pulse & Telemetry Bars
    const pulse = 0.5 + 0.5 * Math.sin(t * (7.5 + boostBlend * 12));
    coreArcMesh.rotation.z = t * (1.2 + boostBlend * 4.5);
    coreOrbMesh.scale.setScalar(0.88 + 0.22 * pulse + 0.28 * boostBlend);
    tmpColWork.copy(colIonCyan).lerp(colHotGold, boostBlend * 0.72 + pulse * 0.15);
    matCyanGlow.color.copy(tmpColWork);
    matCoreOrb.color.copy(colHotGold).lerp(colIonCyan, 0.35 * (1 - boostBlend));

    for (let i = 0; i < statusBars.length; i++) {
      const thresh = (i + 1) * 30;
      const lit = fuel >= thresh - 15;
      statusBars[i].material.color.setHex(
        boostBlend > 0.25 ? 0xffdc78 : lit ? 0x48f5ff : 0x1d3f4a
      );
    }

    // 3. Gimbaled Rocket Nozzles, Volumetric GLSL Plasma Plumes, Halos & Thruster Light
    const flameIntensity = active
      ? (airborne ? Math.max(0.28, throttle) : throttle * 0.65)
      : 0;
    const cruiseBlend = clamp((flameIntensity + climbPos * 0.45 - 0.32) / 0.5, 0, 1);
    const boostScale = 1.0 + boostBlend * 1.38 + climbPos * 0.52;
    const flickA = 0.92 + 0.08 * Math.sin(t * 53.7) + 0.05 * Math.cos(t * 89.3);
    const flickB = 0.92 + 0.08 * Math.cos(t * 61.1) + 0.05 * Math.sin(t * 97.7);

    // Nozzle throat glow color shifts from ion-cyan (hover) -> fiery white-amber (boost)
    tmpColA.copy(colIonCyan).lerp(colAmber, cruiseBlend * 0.35);
    tmpColA.lerp(colHotGold, boostBlend * 0.85);
    matNozzleGlow.color.copy(tmpColA);
    matNozzleGlow.opacity = clamp(0.22 + flameIntensity * 0.78, 0.10, 1.0);

    // Dynamic halo tint: clean switch from electric cyan (hover) to saturated fiery orange (climb/boost)
    const fireHaloMix = clamp(boostBlend * 1.2 + cruiseBlend * 0.55, 0, 1);
    tmpColB.copy(colIonCyan).lerp(colFieryOrange, fireHaloMix);

    // Dynamic thruster PointLight illuminating flyer legs & nearby ground without bleaching clothes
    if (group.visible && active && flameIntensity > 0.03) {
      thrusterLight.visible = true;
      tmpColWork.copy(colIonCyan).lerp(colAmber, cruiseBlend * 0.45);
      tmpColWork.lerp(colFieryOrange, boostBlend * 0.85);
      thrusterLight.color.copy(tmpColWork);
      thrusterLight.intensity = (0.28 * flameIntensity + 0.48 * boostBlend * flameIntensity) * flickA;
      thrusterLight.distance = 3.8 + boostBlend * 2.2;
    } else {
      thrusterLight.intensity = 0;
    }

    for (let i = 0; i < nozzles.length; i++) {
      const n = nozzles[i];
      const f = flames[i];
      const flk = i === 0 ? flickA : flickB;

      // Counteract forward torso flight lean so twin rocket flames sweep cleanly downward-rearward (~20-35 deg)
      // visible in full dramatic profile from the 3rd-person chase camera instead of pointing straight at the lens
      n.pivot.rotation.x = 0.24 - pitch * 0.35 - boostBlend * 0.16;
      n.pivot.rotation.z = -n.side * 0.09 + bank * 0.35;

      const showFlame = flameIntensity > 0.03;
      f.plume.visible = showFlame;
      f.nozzleHalo.visible = showFlame;

      if (showFlame) {
        // Plume stretches heroically from ~0.65m hover jet to ~1.95m supersonic afterburner roar
        const lenY = (0.48 + flameIntensity * 0.42) * (1.0 + boostBlend * 0.78 + climbPos * 0.22) * flk;
        const radXZ = (1.10 + flameIntensity * 0.28 + boostBlend * 0.36) * (0.95 + 0.07 * flk);
        f.plume.scale.set(radXZ, lenY, radXZ);

        // Update all 3 volumetric shader layers
        f.coreMat.uniforms.uTime.value = t;
        f.coreMat.uniforms.uThrottle.value = flameIntensity;
        f.coreMat.uniforms.uBoost.value = boostBlend;
        f.coreMat.uniforms.uClimb.value = climbPos;

        f.auraMat.uniforms.uTime.value = t;
        f.auraMat.uniforms.uThrottle.value = flameIntensity;
        f.auraMat.uniforms.uBoost.value = boostBlend;
        f.auraMat.uniforms.uClimb.value = climbPos;

        f.cardsMat.uniforms.uTime.value = t;
        f.cardsMat.uniforms.uThrottle.value = flameIntensity;
        f.cardsMat.uniforms.uBoost.value = boostBlend;
        f.cardsMat.uniforms.uClimb.value = climbPos;

        // Compact pulsing nozzle mouth glow halo (accents nozzle lip without hiding flame)
        const haloSize = (0.11 + 0.06 * flameIntensity + 0.09 * boostBlend) * (0.92 + 0.12 * flk);
        f.nozzleHalo.scale.setScalar(haloSize);
        f.haloMat.color.copy(tmpColB);
        f.haloMat.opacity = clamp(0.24 + flameIntensity * 0.22 + boostBlend * 0.18, 0, 0.62);
      }
    }

    // 4. Emit & Advance 56 Pooled Zero-GC Multi-Type Exhaust Particles
    const shouldEmit = active && trailGroup.visible && (airborne || throttle > 0.12);
    if (shouldEmit && safeDt > 0) {
      // Type 0: Bright Sparks / Embers
      const sparkRate = 18 + flameIntensity * 26 + boostBlend * 44;
      sparkAccum += safeDt * sparkRate;
      let spawned = 0;
      while (sparkAccum >= 1 && spawned < 3) {
        sparkAccum -= 1;
        spawnParticle(PARTICLE_SPARK, worldPose, flameIntensity, boostBlend, climb, cruiseBlend);
        spawned++;
      }
      if (sparkAccum > 2) sparkAccum = 0;

      // Type 1: Glowing Plasma Core Blobs
      const plasmaRate = 14 + flameIntensity * 20 + boostBlend * 28;
      plasmaAccum += safeDt * plasmaRate;
      spawned = 0;
      while (plasmaAccum >= 1 && spawned < 3) {
        plasmaAccum -= 1;
        spawnParticle(PARTICLE_PLASMA, worldPose, flameIntensity, boostBlend, climb, cruiseBlend);
        spawned++;
      }
      if (plasmaAccum > 2) plasmaAccum = 0;

      // Type 2: Translucent Exhaust Smoke / Expanding Heat Rings
      if (flameIntensity > 0.24 || boostBlend > 0.10 || climbPos > 0.14) {
        const ringRate = 4.5 + flameIntensity * 6.5 + boostBlend * 12.5 + climbPos * 8.5;
        ringAccum += safeDt * ringRate;
        spawned = 0;
        while (ringAccum >= 1 && spawned < 2) {
          ringAccum -= 1;
          spawnParticle(PARTICLE_RING, worldPose, flameIntensity, boostBlend, climb, cruiseBlend);
          spawned++;
        }
        if (ringAccum > 2) ringAccum = 0;
      }
    }

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const p = particles[i];
      if (!p.sprite.visible) continue;
      p.age += safeDt;
      if (p.age >= p.life) {
        p.sprite.visible = false;
        continue;
      }
      const u = p.age / p.life;
      const damp = Math.exp(-safeDt * p.drag);
      p.vx *= damp;
      p.vy *= damp;
      p.vz *= damp;
      p.sprite.position.x += p.vx * safeDt;
      p.sprite.position.y += p.vy * safeDt;
      p.sprite.position.z += p.vz * safeDt;

      if (p.kind === PARTICLE_SPARK) {
        // Fast flickering glowing ember shrinking as it burns out
        const sz = p.size0 + (p.size1 - p.size0) * u;
        const flick = 0.62 + 0.38 * Math.sin(p.age * 58.0 + p.seed * TAU);
        p.sprite.scale.set(sz * 0.48, sz * p.aspect * (1.0 - 0.35 * u), 1);

        // Hover: white-cyan sparks -> Cruise/Boost: incandescent white-gold -> fiery red-orange embers
        const heatMix = clamp(p.boosted + p.cruise * 0.45, 0, 1);
        tmpColA.copy(colWhiteHot).lerp(colIonCyan, clamp(u * 1.35, 0, 1));
        tmpColB.copy(colHotGold).lerp(colFieryOrange, clamp(u * 1.25, 0, 1));
        tmpColB.lerp(colRedEmber, clamp((u - 0.45) * 1.8, 0, 1));
        tmpColWork.copy(tmpColA).lerp(tmpColB, heatMix);

        p.mat.color.copy(tmpColWork);
        p.mat.opacity = (1 - u) * (1 - u) * p.baseAlpha * flick;
      } else if (p.kind === PARTICLE_PLASMA) {
        // Soft plasma orb expanding smoothly and cooling into mist
        const easeOut = 1 - (1 - u) * (1 - u);
        const sz = p.size0 + (p.size1 - p.size0) * easeOut;
        p.sprite.scale.setScalar(sz);

        tmpColA.copy(colIonCyan).lerp(colElectricBlue, clamp(u * 0.75, 0, 1));
        tmpColA.lerp(colVaporCool, clamp((u - 0.35) * 1.5, 0, 1));

        tmpColB.copy(colHotGold).lerp(colAmber, clamp(u * 1.15, 0, 1));
        tmpColB.lerp(colFieryOrange, clamp((u - 0.35) * 1.4, 0, 1));

        tmpColWork.copy(tmpColA).lerp(tmpColB, clamp(p.boosted + p.cruise * 0.35, 0, 1));
        p.mat.color.copy(tmpColWork);
        const fadeIn = clamp(u * 6.0, 0, 1);
        p.mat.opacity = fadeIn * (1 - u) * (1 - u) * p.baseAlpha;
      } else {
        // Expanding translucent warm-tinted exhaust vapor / heat ring
        const easeOut = 1 - Math.pow(1 - u, 1.8);
        const sz = p.size0 + (p.size1 - p.size0) * easeOut;
        p.sprite.scale.setScalar(sz);

        tmpColWork.copy(colVaporCool).lerp(colVaporWarm, clamp(p.boosted * 0.85 + p.cruise * 0.45, 0, 1));
        p.mat.color.copy(tmpColWork);
        const fadeIn = clamp(u * 5.0, 0, 1);
        p.mat.opacity = fadeIn * Math.pow(1 - u, 1.6) * p.baseAlpha;
      }
    }
  }

  function clearTrail() {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      particles[i].sprite.visible = false;
      particles[i].age = 99;
    }
    sparkAccum = 0;
    plasmaAccum = 0;
    ringAccum = 0;
    hasPrevPose = false;
  }

  function setVisible(v) {
    const vis = !!v;
    group.visible = vis;
    trailGroup.visible = vis;
    thrusterLight.visible = vis;
    if (!vis) {
      thrusterLight.intensity = 0;
      clearTrail();
    }
  }

  function dispose() {
    clearTrail();
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const tex of textures) tex.dispose();
  }

  return { group, trailGroup, update, clearTrail, setVisible, dispose };
}
