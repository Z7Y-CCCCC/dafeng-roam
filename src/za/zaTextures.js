// Dafeng Roam — Offline Z-A Dynamic Canvas2D Texture Compositor + Procedural Silk/Fabric Maps
// Zero network requests, zero per-frame allocations, CSP-safe
import * as THREE from 'three';
import { getSkinToneById } from './zaCatalog.js';
import { ZA_FACE_SDF_PNG_B64, ZA_FACE_LANDMARKS } from '../zaAvatar.asset.js';

const ALL_CHANNELS = ['face', 'body', 'eyes', 'brows', 'lashes', 'tops', 'bottoms', 'shoes'];

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function makeCanvasTexture(canvas, { isColor = true, repeat = false, anisotropy = 4 } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.flipY = false;
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function hexToRgb(hex, fallback = [250, 223, 210]) {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    return [parseInt(clean[0] + clean[0], 16), parseInt(clean[1] + clean[1], 16), parseInt(clean[2] + clean[2], 16)];
  }
  if (clean.length === 6) {
    const n = parseInt(clean, 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return fallback;
}

const rgbaStr = (rgb, a = 1) => `rgba(${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])},${a})`;
const mixRgb = (a, b, t) => {
  const k = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
const scaleRgb = (rgb, f) => [
  Math.max(0, Math.min(255, rgb[0] * f)),
  Math.max(0, Math.min(255, rgb[1] * f)),
  Math.max(0, Math.min(255, rgb[2] * f)),
];
const clampByte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function extractImageSource(texOrImg) {
  if (!texOrImg) return null;
  if (texOrImg.isTexture) return texOrImg.image || null;
  return texOrImg;
}

function extractImageData(source, width, height) {
  if (!source) return null;
  try {
    const tmp = createCanvas(width, height);
    const ctx = tmp.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  } catch {
    return null;
  }
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
    else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
  }
  ctx.closePath();
  ctx.restore();
}

function drawHeartPath(ctx, cx, cy, size) {
  ctx.beginPath();
  const topY = cy - size * 0.25;
  ctx.moveTo(cx, cy + size * 0.65);
  ctx.bezierCurveTo(cx - size * 0.95, cy + size * 0.05, cx - size * 0.85, topY - size * 0.55, cx, topY);
  ctx.bezierCurveTo(cx + size * 0.85, topY - size * 0.55, cx + size * 0.95, cy + size * 0.05, cx, cy + size * 0.65);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Shared Cached Procedural Maps (Zero-KB bundle overhead!)
// ---------------------------------------------------------------------------
let _sharedMaps = null;

export function getSharedZAMaps() {
  if (_sharedMaps) return _sharedMaps;

  // 1. Face SDF from packed base64 PNG
  const faceSdfTex = new THREE.Texture();
  faceSdfTex.colorSpace = THREE.NoColorSpace;
  faceSdfTex.flipY = false;
  faceSdfTex.wrapS = THREE.ClampToEdgeWrapping;
  faceSdfTex.wrapT = THREE.ClampToEdgeWrapping;
  const sdfImg = new Image();
  sdfImg.onload = () => {
    faceSdfTex.image = sdfImg;
    faceSdfTex.needsUpdate = true;
  };
  sdfImg.src = 'data:image/png;base64,' + ZA_FACE_SDF_PNG_B64;

  // 2. Procedural 512x512 Silk Hair Shift/Breakup/AO Map + Micro-Normal Map
  const HW = 512, HH = 512;
  const shiftCanvas = createCanvas(HW, HH);
  const sCtx = shiftCanvas.getContext('2d');
  const sImg = sCtx.createImageData(HW, HH);

  const nmlCanvas = createCanvas(HW, HH);
  const nCtx = nmlCanvas.getContext('2d');
  const nImg = nCtx.createImageData(HW, HH);

  // Precompute periodic multi-octave strand profile along X (seamlessly tileable!)
  const rng = mulberry32(42026);
  const strandFreqs = [];
  for (let k = 0; k < 28; k++) {
    strandFreqs.push({
      freq: 2 + Math.floor(k * 1.9 + rng() * 2.0),
      phase: rng() * Math.PI * 2,
      amp: 1.0 / Math.pow(1 + k * 0.25, 1.08),
    });
  }

  for (let y = 0; y < HH; y++) {
    const v = y / HH;
    const rootAO = 0.52 + 0.48 * Math.min(1, Math.pow(v / 0.34, 0.75));
    for (let x = 0; x < HW; x++) {
      const u = x / HW;
      const tauU = u * Math.PI * 2;
      let shiftVal = 0.0;
      let fineVal = 0.0;
      let slopeX = 0.0;
      for (let k = 0; k < strandFreqs.length; k++) {
        const s = strandFreqs[k];
        const arg = tauU * s.freq + s.phase + Math.sin(v * Math.PI * 2 + s.phase) * 0.14;
        const sv = Math.sin(arg);
        const cv = Math.cos(arg);
        if (k < 10) shiftVal += sv * s.amp;
        fineVal += sv * s.amp;
        slopeX += cv * s.amp * Math.min(8, s.freq * 0.22);
      }
      const rShift = clampByte((0.5 + shiftVal * 0.22) * 255);
      const gBreak = clampByte((0.56 + fineVal * 0.26) * 255);
      const bAO = clampByte(rootAO * (0.86 + 0.14 * (0.5 + fineVal * 0.22)) * 255);

      const idx = (y * HW + x) * 4;
      sImg.data[idx] = rShift;
      sImg.data[idx + 1] = gBreak;
      sImg.data[idx + 2] = bAO;
      sImg.data[idx + 3] = 255;

      // Tangent-space normal for cross-strand silk flutes
      const nx = Math.max(-0.85, Math.min(0.85, slopeX * 0.18));
      const ny = 0.0;
      const nz = Math.sqrt(Math.max(0.1, 1.0 - nx * nx));
      nImg.data[idx] = clampByte((nx * 0.5 + 0.5) * 255);
      nImg.data[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
      nImg.data[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
      nImg.data[idx + 3] = 255;
    }
  }
  sCtx.putImageData(sImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const hairShiftMap = makeCanvasTexture(shiftCanvas, { isColor: false, repeat: true, anisotropy: 8 });
  const hairNormalMap = makeCanvasTexture(nmlCanvas, { isColor: false, repeat: true, anisotropy: 8 });

  // 3. Procedural 256x256 High-Definition Tri-Scale Fabric Normal Maps
  //    (cotton twill / technical sport satin / herringbone wool / French-terry knit / pebbled leather / selvedge denim)
  const makeFabricNormal = (mode) => {
    const S = 256;
    const M = S - 1;
    const c = createCanvas(S, S);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(S, S);
    const r = mulberry32(mode.charCodeAt(0) * 997 + mode.charCodeAt(1) * 31 + 17);
    const h = new Float32Array(S * S);

    // Precompute smooth value noise for organic yarn slub & leather grain
    const gN = 32;
    const gGrid = new Float32Array(gN * gN);
    for (let i = 0; i < gGrid.length; i++) gGrid[i] = r();
    const sampleGrid = (u, v) => {
      const fx = ((u % 1) + 1) % 1 * gN;
      const fy = ((v % 1) + 1) % 1 * gN;
      const x0 = fx | 0, y0 = fy | 0;
      const x1 = (x0 + 1) % gN, y1 = (y0 + 1) % gN;
      const tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = gGrid[y0 * gN + x0] * (1 - sx) + gGrid[y0 * gN + x1] * sx;
      const b = gGrid[y1 * gN + x0] * (1 - sx) + gGrid[y1 * gN + x1] * sx;
      return a * (1 - sy) + b * sy;
    };

    for (let y = 0; y < S; y++) {
      const vn = y / S;
      const v = vn * Math.PI * 2;
      for (let x = 0; x < S; x++) {
        const un = x / S;
        const u = un * Math.PI * 2;
        const slub = (sampleGrid(un, vn) - 0.5) * 0.45 + (r() - 0.5) * 0.12;
        let hv = 0;
        if (mode === 'cotton') {
          // Crisp 2x2 diagonal cotton twill + warp/weft yarn crossing
          const twill = Math.sin((u + v) * 28.0) * 0.48 + Math.sin((u + v) * 56.0) * 0.14;
          const warp = Math.cos(u * 44.0) * 0.24;
          const weft = Math.cos(v * 44.0) * 0.20;
          hv = twill + warp + weft + slub * 0.42;
        } else if (mode === 'denim') {
          // Pronounced 3x1 selvedge diagonal twill ribs + authentic denim yarn slub
          const diag = Math.sin((u * 1.0 + v * 1.0) * 24.0) * 0.62 + Math.sin((u + v) * 48.0) * 0.18;
          const cross = Math.cos((u - v) * 16.0) * 0.14 + Math.cos(u * 36.0) * 0.18;
          const warpSlub = (sampleGrid(un * 3.0, vn * 0.5) - 0.5) * 0.52;
          hv = diag + cross + warpSlub + slub * 0.28;
        } else if (mode === 'knit') {
          // Interlocking French-terry / ribbed jersey V-loop knit structure
          const col = Math.cos(u * 22.0);
          const vLoop = Math.sin(v * 28.0 + Math.abs(Math.sin(u * 11.0)) * 2.15) * 0.58;
          const rib = col * 0.42 + Math.cos(u * 44.0) * 0.12;
          hv = vLoop + rib + slub * 0.35;
        } else if (mode === 'wool') {
          // Tailored Parisian herringbone / bouclé suiting
          const band = Math.sin(u * 6.0) >= 0 ? 1.0 : -1.0;
          const herr = Math.sin((u * band + v) * 26.0) * 0.50;
          const basket = Math.cos(u * 36.0) * Math.cos(v * 36.0) * 0.26;
          hv = herr + basket + slub * 0.65;
        } else if (mode === 'leather') {
          // Supple pebbled sneaker / moto leather cells + micro-pores
          const n1 = sampleGrid(un * 2.0, vn * 2.0);
          const n2 = sampleGrid(un * 5.0 + 0.31, vn * 5.0 + 0.17);
          const cell = Math.sin(u * 14.0 + n1 * 4.5) * Math.cos(v * 14.0 + n2 * 4.5) * 0.42;
          const pore = Math.abs(Math.sin(u * 26.0 + v * 19.0 + n2 * 6.0)) * 0.24;
          hv = cell + pore + slub * 0.36;
        } else {
          // Technical sport satin / micro-ripstop weave
          const ripX = Math.pow(Math.abs(Math.cos(u * 12.0)), 14.0) * 0.34;
          const ripY = Math.pow(Math.abs(Math.cos(v * 12.0)), 14.0) * 0.34;
          const fine = Math.sin((u + v) * 42.0) * 0.20 + Math.cos(u * 52.0) * 0.12;
          hv = ripX + ripY + fine + slub * 0.15;
        }
        h[y * S + x] = hv;
      }
    }

    const strength = mode === 'satin' ? 1.55 : mode === 'leather' ? 1.85 : 2.35;
    for (let y = 0; y < S; y++) {
      const ym = (y + M) & M;
      const yp = (y + 1) & M;
      for (let x = 0; x < S; x++) {
        const xm = (x + M) & M;
        const xp = (x + 1) & M;
        const dx = (h[y * S + xp] - h[y * S + xm]) * strength;
        const dy = (h[yp * S + x] - h[ym * S + x]) * strength;
        const nx = Math.max(-0.88, Math.min(0.88, -dx));
        const ny = Math.max(-0.88, Math.min(0.88, -dy));
        const nz = Math.sqrt(Math.max(0.18, 1.0 - Math.min(0.82, nx * nx + ny * ny)));
        const idx = (y * S + x) * 4;
        img.data[idx] = clampByte((nx * 0.5 + 0.5) * 255);
        img.data[idx + 1] = clampByte((ny * 0.5 + 0.5) * 255);
        img.data[idx + 2] = clampByte((nz * 0.5 + 0.5) * 255);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return makeCanvasTexture(c, { isColor: false, repeat: true, anisotropy: 8 });
  };

  const fabricNormals = {
    cotton: makeFabricNormal('cotton'),
    satin: makeFabricNormal('satin'),
    wool: makeFabricNormal('wool'),
    knit: makeFabricNormal('knit'),
    leather: makeFabricNormal('leather'),
    denim: makeFabricNormal('denim'),
  };

  _sharedMaps = { faceSdfTex, hairShiftMap, hairNormalMap, fabricNormals };
  return _sharedMaps;
}

// ---------------------------------------------------------------------------
// Dynamic Z-A Texture Compositor
// ---------------------------------------------------------------------------
export class ZATextureCompositor {
  constructor({ landmarks = ZA_FACE_LANDMARKS, refTextures = {} } = {}) {
    this.landmarks = this._normalizeLandmarks(landmarks);
    this._faceRefImg = extractImageSource(refTextures.Face_00_SKIN || refTextures.face);
    this._bodyRefImg = extractImageSource(refTextures.Body_00_SKIN || refTextures.body);
    this._eyelineRefImg = extractImageSource(refTextures.FaceEyeline_00_FACE || refTextures.eyeline);
    this._topsRefImg = extractImageSource(refTextures.Tops_01_CLOTH || refTextures.tops);
    this._bottomsRefImg = extractImageSource(refTextures.Bottoms_01_CLOTH || refTextures.bottoms);
    this._shoesRefImg = extractImageSource(refTextures.Shoes_01_CLOTH || refTextures.shoes);

    this.faceAlbedoCanvas = createCanvas(1024, 1024);
    this.faceAlbedoCtx = this.faceAlbedoCanvas.getContext('2d');

    this.faceSpecCanvas = createCanvas(512, 512);
    this.faceSpecCtx = this.faceSpecCanvas.getContext('2d');

    this.bodyAlbedoCanvas = createCanvas(512, 512);
    this.bodyAlbedoCtx = this.bodyAlbedoCanvas.getContext('2d');

    this.eyeIrisCanvas = createCanvas(1024, 512);
    this.eyeIrisCtx = this.eyeIrisCanvas.getContext('2d');

    this.eyeEmissiveCanvas = createCanvas(512, 256);
    this.eyeEmissiveCtx = this.eyeEmissiveCanvas.getContext('2d');

    this.lashCanvas = createCanvas(512, 128);
    this.lashCtx = this.lashCanvas.getContext('2d');

    this.browCanvas = createCanvas(512, 128);
    this.browCtx = this.browCanvas.getContext('2d');

    // High-Res 1024px Tailored Clothing Albedo + 512px Material Detail Maps (R=AO, G=Roughness, B=Metalness)
    this.topsAlbedoCanvas = createCanvas(1024, 1024);
    this.topsAlbedoCtx = this.topsAlbedoCanvas.getContext('2d');
    this.topsDetailCanvas = createCanvas(512, 512);
    this.topsDetailCtx = this.topsDetailCanvas.getContext('2d');

    this.bottomsAlbedoCanvas = createCanvas(1024, 1024);
    this.bottomsAlbedoCtx = this.bottomsAlbedoCanvas.getContext('2d');
    this.bottomsDetailCanvas = createCanvas(512, 512);
    this.bottomsDetailCtx = this.bottomsDetailCanvas.getContext('2d');

    this.shoesAlbedoCanvas = createCanvas(1024, 1024);
    this.shoesAlbedoCtx = this.shoesAlbedoCanvas.getContext('2d');
    this.shoesDetailCanvas = createCanvas(512, 512);
    this.shoesDetailCtx = this.shoesDetailCanvas.getContext('2d');

    this.faceAlbedoTex = makeCanvasTexture(this.faceAlbedoCanvas, { isColor: true, anisotropy: 4 });
    this.faceSpecTex = makeCanvasTexture(this.faceSpecCanvas, { isColor: false, anisotropy: 4 });
    this.bodyAlbedoTex = makeCanvasTexture(this.bodyAlbedoCanvas, { isColor: true, anisotropy: 4 });
    this.eyeIrisTex = makeCanvasTexture(this.eyeIrisCanvas, { isColor: true, anisotropy: 8 });
    this.eyeEmissiveTex = makeCanvasTexture(this.eyeEmissiveCanvas, { isColor: true, anisotropy: 4 });
    this.lashTex = makeCanvasTexture(this.lashCanvas, { isColor: true, anisotropy: 4 });
    this.browTex = makeCanvasTexture(this.browCanvas, { isColor: true, anisotropy: 4 });

    this.topsAlbedoTex = makeCanvasTexture(this.topsAlbedoCanvas, { isColor: true, anisotropy: 8 });
    this.topsDetailTex = makeCanvasTexture(this.topsDetailCanvas, { isColor: false, anisotropy: 4 });
    this.bottomsAlbedoTex = makeCanvasTexture(this.bottomsAlbedoCanvas, { isColor: true, anisotropy: 8 });
    this.bottomsDetailTex = makeCanvasTexture(this.bottomsDetailCanvas, { isColor: false, anisotropy: 4 });
    this.shoesAlbedoTex = makeCanvasTexture(this.shoesAlbedoCanvas, { isColor: true, anisotropy: 8 });
    this.shoesDetailTex = makeCanvasTexture(this.shoesDetailCanvas, { isColor: false, anisotropy: 4 });

    this._bodyRefData = extractImageData(this._bodyRefImg, 512, 512);
    this._bodyWorkData = this.bodyAlbedoCtx.createImageData(512, 512);
    this._eyelineRefData = extractImageData(this._eyelineRefImg, 512, 128);
    this._eyelineWorkData = this.lashCtx.createImageData(512, 128);

    // Pre-extracted normalized baked fold shading from VRoid garments (computed once!)
    this._topsShadingCanvas = this._buildNormalizedCreaseCanvas(this._topsRefImg, 512, 512, 'tops');
    this._bottomsShadingCanvas = this._buildNormalizedCreaseCanvas(this._bottomsRefImg, 512, 512, 'bottoms');
    this._shoesRefData = extractImageData(this._shoesRefImg, 512, 512);
    this._clothPatterns = this._buildClothMicroPatterns();

    this._faceEarShadingCanvas = this._buildEarShadingOverlay(this._faceRefImg);
    this._grainPattern = this._buildSatinMicroGrainPattern(this.faceAlbedoCtx);

    this._dirty = new Set(ALL_CHANNELS);
    this._lastSkinToneId = null;
  }

  _normalizeLandmarks(lm) {
    const out = {};
    for (const key of Object.keys(ZA_FACE_LANDMARKS)) {
      if (key === 'headPos' || key === 'faceBounds') continue;
      const entry = lm && lm[key];
      if (entry && Array.isArray(entry.uv)) out[key] = [entry.uv[0], entry.uv[1]];
      else if (Array.isArray(entry)) out[key] = [entry[0], entry[1]];
      else out[key] = ZA_FACE_LANDMARKS[key].uv.slice();
    }
    return out;
  }

  _buildSatinMicroGrainPattern(ctx) {
    const size = 64;
    const c = createCanvas(size, size);
    const gctx = c.getContext('2d');
    const img = gctx.createImageData(size, size);
    const d = img.data;
    const rng = mulberry32(20251016);
    for (let i = 0; i < d.length; i += 4) {
      const n = rng();
      const bright = n > 0.5 ? 255 : 185;
      d[i] = bright;
      d[i + 1] = bright - 4;
      d[i + 2] = bright - 8;
      d[i + 3] = Math.round(Math.abs(n - 0.5) * 14);
    }
    gctx.putImageData(img, 0, 0);
    return ctx.createPattern(c, 'repeat');
  }

  _buildEarShadingOverlay(faceRefImg) {
    if (!faceRefImg) return null;
    const size = 256;
    const data = extractImageData(faceRefImg, size, size);
    if (!data) return null;
    const outC = createCanvas(size, size);
    const ctx = outC.getContext('2d');
    const out = ctx.createImageData(size, size);
    const src = data.data, dst = out.data;
    const refLum = 234.0;
    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const idx = (y * size + x) * 4;
        if (!(v < 0.20 && (u < 0.27 || u > 0.73))) {
          dst[idx + 3] = 0;
          continue;
        }
        const lum = src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114;
        const darkness = Math.max(0, (refLum - lum) / 48.0);
        dst[idx] = 175; dst[idx + 1] = 88; dst[idx + 2] = 74;
        dst[idx + 3] = clampByte(darkness * 155);
      }
    }
    ctx.putImageData(out, 0, 0);
    return outC;
  }

  markDirty(channel = 'all') {
    if (!channel || channel === 'all') {
      for (const ch of ALL_CHANNELS) this._dirty.add(ch);
      return;
    }
    if (ALL_CHANNELS.includes(channel)) this._dirty.add(channel);
  }

  forceRenderAll(dna) {
    this.markDirty('all');
    return this.flushIfDirty(dna);
  }

  flushIfDirty(dna) {
    if (!dna) return false;
    const skinToneId = dna.base?.skinToneId || 'porcelain_rose';
    if (this._lastSkinToneId !== null && this._lastSkinToneId !== skinToneId) {
      this._dirty.add('face');
      this._dirty.add('body');
      this._dirty.add('lashes');
    }
    if (this._dirty.size === 0) return false;
    const skinTone = getSkinToneById(skinToneId);
    this._lastSkinToneId = skinTone.id;

    if (this._dirty.has('face')) {
      this._renderFace(dna, skinTone);
      this.faceAlbedoTex.needsUpdate = true;
      this.faceSpecTex.needsUpdate = true;
    }
    if (this._dirty.has('body')) {
      this._renderBody(skinTone);
      this.bodyAlbedoTex.needsUpdate = true;
    }
    if (this._dirty.has('eyes')) {
      this._renderEyes(dna);
      this.eyeIrisTex.needsUpdate = true;
      this.eyeEmissiveTex.needsUpdate = true;
    }
    if (this._dirty.has('lashes')) {
      this._renderLashes(dna, skinTone);
      this.lashTex.needsUpdate = true;
    }
    if (this._dirty.has('brows')) {
      this._renderBrows(dna);
      this.browTex.needsUpdate = true;
    }
    if (this._dirty.has('tops')) {
      this._renderTops(dna);
      this.topsAlbedoTex.needsUpdate = true;
      this.topsDetailTex.needsUpdate = true;
    }
    if (this._dirty.has('bottoms')) {
      this._renderBottoms(dna);
      this.bottomsAlbedoTex.needsUpdate = true;
      this.bottomsDetailTex.needsUpdate = true;
    }
    if (this._dirty.has('shoes')) {
      this._renderShoes(dna);
      this.shoesAlbedoTex.needsUpdate = true;
      this.shoesDetailTex.needsUpdate = true;
    }
    this._dirty.clear();
    return true;
  }

  _renderFace(dna, skinTone) {
    const ctx = this.faceAlbedoCtx, sctx = this.faceSpecCtx;
    const W = 1024, H = 1024, SW = 512, SH = 512;
    const S = W / 2048; // coordinate scale relative to 2048px reference
    const lm = this.landmarks;
    const pt = (k) => [lm[k][0] * W, lm[k][1] * H];
    const spt = (k) => [lm[k][0] * SW, lm[k][1] * SH];

    const skinRgb = hexToRgb(skinTone.albedo, [250, 223, 210]);
    const shadowRgb = hexToRgb(skinTone.sssShadow, [220, 154, 141]);
    const termRgb = hexToRgb(skinTone.sssTerminator, [238, 143, 125]);
    const makeup = dna.makeup || {};

    sctx.globalCompositeOperation = 'source-over';
    sctx.fillStyle = '#000000';
    sctx.fillRect(0, 0, SW, SH);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = skinTone.albedo;
    ctx.fillRect(0, 0, W, H);
    if (this._grainPattern) {
      ctx.fillStyle = this._grainPattern;
      ctx.fillRect(0, 0, W, H);
    }

    const perimGrad = ctx.createRadialGradient(W * 0.5, H * 0.54, W * 0.28, W * 0.5, H * 0.54, W * 0.62);
    perimGrad.addColorStop(0, rgbaStr(shadowRgb, 0));
    perimGrad.addColorStop(0.76, rgbaStr(shadowRgb, 0.04));
    perimGrad.addColorStop(1, rgbaStr(shadowRgb, 0.14));
    ctx.fillStyle = perimGrad;
    ctx.fillRect(0, 0, W, H);

    // Ear concha shading
    for (const [cx, flip] of [[W * 0.112, 1], [W * 0.888, -1]]) {
      ctx.save();
      ctx.translate(cx, H * 0.072);
      ctx.scale(flip, 1);
      const eg = ctx.createRadialGradient(0, 0, 5, 0, 0, 75);
      eg.addColorStop(0, rgbaStr(termRgb, 0.34));
      eg.addColorStop(0.55, rgbaStr(shadowRgb, 0.16));
      eg.addColorStop(1, rgbaStr(shadowRgb, 0));
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 75, 48, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (this._faceEarShadingCanvas) {
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.drawImage(this._faceEarShadingCanvas, 0, 0, W, H);
      ctx.restore();
    }

    // Eyeshadow & upper eyelid crease
    const esInt = THREE.MathUtils.clamp(makeup.eyeshadowIntensity ?? 0.2, 0, 1);
    const esRgb = hexToRgb(makeup.eyeshadowColor || '#C48A92', [196, 138, 146]);
    for (const side of [-1, 1]) {
      const ex = W * (0.5 + side * 0.142);
      const ey = H * 0.518;
      if (esInt > 0.01) {
        const esG = ctx.createRadialGradient(ex, ey + 6 * S, 8 * S, ex, ey + 6 * S, 110 * S);
        esG.addColorStop(0, rgbaStr(esRgb, esInt * 0.38));
        esG.addColorStop(0.6, rgbaStr(esRgb, esInt * 0.18));
        esG.addColorStop(1, rgbaStr(esRgb, 0));
        ctx.fillStyle = esG;
        ctx.beginPath();
        ctx.ellipse(ex, ey + 6 * S, 108 * S, 52 * S, side * -0.06, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.strokeStyle = rgbaStr(shadowRgb, 0.24);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - side * 78 * S, ey + 14 * S);
      ctx.quadraticCurveTo(ex, ey - 24 * S, ex + side * 86 * S, ey + 12 * S);
      ctx.stroke();
      ctx.restore();
    }

    // Nose shadow & specular bridge
    const [ntX, ntY] = pt('noseTip');
    const [nbX, nbY] = pt('noseBridge');
    const noseUnder = ctx.createRadialGradient(ntX, ntY + 7, 1, ntX, ntY + 7, 17);
    noseUnder.addColorStop(0, rgbaStr(termRgb, 0.30));
    noseUnder.addColorStop(0.6, rgbaStr(shadowRgb, 0.10));
    noseUnder.addColorStop(1, rgbaStr(shadowRgb, 0));
    ctx.fillStyle = noseUnder;
    ctx.beginPath();
    ctx.ellipse(ntX, ntY + 7, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const noseHi = ctx.createRadialGradient(ntX, ntY - 5, 1, ntX, ntY - 5, 11);
    noseHi.addColorStop(0, 'rgba(255,250,246,0.22)');
    noseHi.addColorStop(1, 'rgba(255,250,246,0)');
    ctx.fillStyle = noseHi;
    ctx.beginPath();
    ctx.ellipse(ntX, ntY - 5, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const [sntX, sntY] = spt('noseTip');
    const [snbX, snbY] = spt('noseBridge');
    sctx.save();
    sctx.globalCompositeOperation = 'lighter';
    const bridgeGrad = sctx.createLinearGradient(snbX, snbY, sntX, sntY);
    bridgeGrad.addColorStop(0, 'rgba(0, 120, 40, 0.45)');
    bridgeGrad.addColorStop(0.75, 'rgba(0, 195, 70, 0.72)');
    bridgeGrad.addColorStop(1, 'rgba(0, 255, 110, 0.92)');
    sctx.strokeStyle = bridgeGrad;
    sctx.lineWidth = 10;
    sctx.lineCap = 'round';
    sctx.beginPath();
    sctx.moveTo(snbX, snbY + 4);
    sctx.lineTo(sntX, sntY - 2);
    sctx.stroke();

    const tipSpec = sctx.createRadialGradient(sntX, sntY - 2, 1, sntX, sntY - 2, 11);
    tipSpec.addColorStop(0, 'rgba(0, 255, 120, 0.95)');
    tipSpec.addColorStop(1, 'rgba(0, 0, 0, 0)');
    sctx.fillStyle = tipSpec;
    sctx.beginPath();
    sctx.arc(sntX, sntY - 2, 11, 0, Math.PI * 2);
    sctx.fill();
    for (const k of ['cheekLeft', 'cheekRight']) {
      const [scx, scy] = spt(k);
      const cg = sctx.createRadialGradient(scx, scy - 4, 2, scx, scy - 4, 28);
      cg.addColorStop(0, 'rgba(0, 95, 35, 0.42)');
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = cg;
      sctx.beginPath();
      sctx.arc(scx, scy - 4, 28, 0, Math.PI * 2);
      sctx.fill();
    }
    sctx.restore();

    // Cheek Blush
    const blushStyle = makeup.blushStyleId || 'soft_apple';
    const blushInt = THREE.MathUtils.clamp(makeup.blushIntensity ?? 0.30, 0, 1);
    if (blushStyle !== 'none' && blushInt > 0.005) {
      const blushRgb = hexToRgb(makeup.blushColor || skinTone.defaultBlush, [243, 148, 154]);
      const [clX, clY] = pt('cheekLeft');
      const [crX, crY] = pt('cheekRight');
      const paintBlush = (cx, cy, rx, ry, rot, alpha) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const bg = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        bg.addColorStop(0, rgbaStr(blushRgb, alpha));
        bg.addColorStop(0.58, rgbaStr(blushRgb, alpha * 0.45));
        bg.addColorStop(1, rgbaStr(blushRgb, 0));
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      if (blushStyle === 'soft_apple') {
        paintBlush(clX, clY, 89, 54, -0.08, blushInt * 0.44);
        paintBlush(crX, crY, 89, 54, 0.08, blushInt * 0.44);
      } else if (blushStyle === 'across_nose') {
        paintBlush(clX - 12, clY - 6, 92, 43, -0.06, blushInt * 0.42);
        paintBlush(crX + 12, crY - 6, 92, 43, 0.06, blushInt * 0.42);
        paintBlush(W * 0.5, (clY + nbY) * 0.5 + 8, 105, 31, 0, blushInt * 0.36);
      } else if (blushStyle === 'high_editorial') {
        paintBlush(clX + 29, clY - 23, 86, 41, -0.44, blushInt * 0.46);
        paintBlush(crX - 29, crY - 23, 86, 41, 0.44, blushInt * 0.46);
      } else {
        paintBlush(clX, clY + 2, 105, 64, 0, blushInt * 0.24);
        paintBlush(crX, crY + 2, 105, 64, 0, blushInt * 0.24);
      }
    }

    // Freckles
    const freckleId = makeup.frecklesId || 'none';
    const freckleOp = THREE.MathUtils.clamp(makeup.frecklesOpacity ?? 0.58, 0, 1);
    if (freckleId !== 'none' && freckleOp > 0.01) {
      const freckleRgb = mixRgb(shadowRgb, [118, 68, 44], 0.62);
      const rng = mulberry32(freckleId === 'dense' ? 9187 : freckleId === 'cheek_scatter' ? 4421 : 1337);
      const count = freckleId === 'dense' ? 110 : freckleId === 'cheek_scatter' ? 58 : 26;
      const spreadX = freckleId === 'light_bridge' ? 0.14 : 0.21;
      const spreadY = freckleId === 'light_bridge' ? 0.026 : 0.044;
      const centerV = (lm.noseTip[1] + lm.cheekLeft[1]) * 0.5 - 0.015;
      for (let i = 0; i < count; i++) {
        const uOff = (rng() + rng() - 1.0) * spreadX;
        const vOff = (rng() + rng() - 1.0) * spreadY + Math.abs(uOff) * 0.06;
        const fx = (0.5 + uOff) * W, fy = (centerV + vOff) * H;
        const rad = 1.1 + rng() * (freckleId === 'dense' ? 2.0 : 1.5);
        const alpha = freckleOp * (0.28 + rng() * 0.42);
        ctx.fillStyle = rgbaStr(freckleRgb, alpha);
        ctx.beginPath();
        ctx.arc(fx, fy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Beauty Marks
    const markId = makeup.beautyMarkId || 'none';
    if (markId !== 'none') {
      const markCoords = {
        tear_l: [lm.undereyeLeft[0] + 0.012, lm.undereyeLeft[1] + 0.010],
        tear_r: [lm.undereyeRight[0] - 0.012, lm.undereyeRight[1] + 0.010],
        cheek_l: [lm.cheekLeft[0] + 0.008, lm.cheekLeft[1] + 0.014],
        lip_l: [lm.mouthLeft[0] + 0.015, lm.mouthLeft[1] - 0.010],
        chin: [lm.chin[0] + 0.016, lm.chin[1] - 0.014],
      };
      const uv = markCoords[markId];
      if (uv) {
        const mx = uv[0] * W, my = uv[1] * H;
        const mg = ctx.createRadialGradient(mx, my, 1.2, mx, my, 4.4);
        mg.addColorStop(0, 'rgba(48, 28, 24, 0.92)');
        mg.addColorStop(1, 'rgba(58, 34, 28, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Face Stickers
    const stickerId = makeup.faceStickerId || 'none';
    if (stickerId !== 'none') this._drawFaceSticker(ctx, sctx, stickerId, W, H, SW, SH, lm);

    // Lips
    this._drawLips(ctx, sctx, makeup, skinRgb, shadowRgb, W, H, SW, SH, lm);
  }

  _drawFaceSticker(ctx, sctx, stickerId, W, H, SW, SH, lm) {
    if (stickerId === 'bandage') {
      const cx = lm.noseBridge[0] * W, cy = (lm.noseBridge[1] * 0.35 + lm.noseTip[1] * 0.65) * H;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.07);
      ctx.fillStyle = '#EFE0CC';
      ctx.strokeStyle = '#D1B89E';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-56, -18, 112, 36, 11);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FAF8F5';
      ctx.beginPath();
      ctx.roundRect(-24, -13, 48, 26, 4);
      ctx.fill();
      ctx.restore();
    } else if (stickerId === 'kalos_star') {
      const cx = (lm.cheekLeft[0] + 0.008) * W, cy = (lm.cheekLeft[1] - 0.018) * H;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18);
      const sg = ctx.createLinearGradient(-22, -22, 22, 22);
      sg.addColorStop(0, '#7CFFE0'); sg.addColorStop(0.5, '#59D6FF'); sg.addColorStop(1, '#FFE88A');
      drawFourPointStar(ctx, 0, 0, 22, 7.5, 0);
      ctx.fillStyle = sg; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.stroke();
      ctx.restore();
    } else if (stickerId === 'prism_gem') {
      const baseU = lm.undereyeLeft[0] + 0.020, baseV = lm.undereyeLeft[1] + 0.008;
      for (const [du, dv, r, c1, c2] of [[0, 0, 11, '#8CF8FF', '#00D8A6'], [0.022, -0.008, 7, '#FFF', '#7CB8FF']]) {
        ctx.save();
        ctx.translate((baseU + du) * W, (baseV + dv) * H);
        ctx.rotate(0.25);
        const grad = ctx.createLinearGradient(-r, -r, r, r);
        grad.addColorStop(0, c1); grad.addColorStop(1, c2);
        ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.85, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.85, 0); ctx.closePath();
        ctx.fillStyle = grad; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.restore();
      }
    } else if (stickerId === 'double_tape') {
      ctx.save();
      ctx.translate((lm.cheekRight[0] - 0.008) * W, (lm.cheekRight[1] + 0.004) * H);
      ctx.rotate(0.28);
      ctx.fillStyle = '#1E2D45'; ctx.beginPath(); ctx.roundRect(-31, -13, 64, 11, 3); ctx.fill();
      ctx.fillStyle = '#00E5B0'; ctx.beginPath(); ctx.roundRect(-26, 3, 57, 9, 3); ctx.fill();
      ctx.restore();
    }
  }

  _drawLips(ctx, sctx, makeup, skinRgb, shadowRgb, W, H, SW, SH, lm) {
    const mcX = lm.mouthCenter[0] * W, mcY = lm.mouthCenter[1] * H;
    const halfW = Math.max(38, (lm.mouthLeft[0] - lm.mouthRight[0]) * W * 0.56);
    const lipOpacity = THREE.MathUtils.clamp(makeup.lipOpacity ?? 0.50, 0, 1);
    const lipGloss = THREE.MathUtils.clamp(makeup.lipGloss ?? 0.48, 0, 1);
    const lipRgb = hexToRgb(makeup.lipColor || '#E57A76', [229, 122, 118]);

    const traceUpper = (c, cx, cy, hw, hh) => {
      c.beginPath();
      c.moveTo(cx - hw, cy);
      c.quadraticCurveTo(cx - hw * 0.48, cy - hh * 1.15, cx - hw * 0.16, cy - hh * 0.92);
      c.quadraticCurveTo(cx, cy - hh * 0.56, cx + hw * 0.16, cy - hh * 0.92);
      c.quadraticCurveTo(cx + hw * 0.48, cy - hh * 1.15, cx + hw, cy);
      c.quadraticCurveTo(cx, cy + hh * 0.18, cx - hw, cy);
      c.closePath();
    };
    const traceLower = (c, cx, cy, hw, hh) => {
      c.beginPath();
      c.moveTo(cx - hw * 0.96, cy + 1);
      c.quadraticCurveTo(cx, cy + hh * 1.55, cx + hw * 0.96, cy + 1);
      c.quadraticCurveTo(cx, cy + hh * 0.10, cx - hw * 0.96, cy + 1);
      c.closePath();
    };

    const effOp = Math.max(0.12, lipOpacity);
    const baseLipCol = lipOpacity > 0.02 ? lipRgb : mixRgb(skinRgb, [216, 146, 140], 0.45);
    for (const [sw, sh, al] of [[1.06, 1.16, effOp * 0.24], [0.96, 1.0, effOp * 0.46], [0.80, 0.82, effOp * 0.56]]) {
      const grad = ctx.createRadialGradient(mcX, mcY + 2, 4, mcX, mcY + 2, halfW * sw);
      grad.addColorStop(0, rgbaStr(baseLipCol, al));
      grad.addColorStop(0.75, rgbaStr(baseLipCol, al * 0.72));
      grad.addColorStop(1, rgbaStr(baseLipCol, 0));
      ctx.fillStyle = grad;
      traceUpper(ctx, mcX, mcY, halfW * sw, 14 * sh); ctx.fill();
      traceLower(ctx, mcX, mcY, halfW * sw, 19 * sh); ctx.fill();
    }
    if (lipGloss > 0.2) {
      const gg = ctx.createRadialGradient(mcX, mcY + 10, 1, mcX, mcY + 10, halfW * 0.48);
      gg.addColorStop(0, `rgba(255,248,246,${(lipGloss - 0.15) * 0.24})`);
      gg.addColorStop(1, 'rgba(255,248,246,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(mcX, mcY + 10, halfW * 0.45, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    const seamCol = mixRgb(scaleRgb(baseLipCol, 0.58), scaleRgb(shadowRgb, 0.62), 0.5);
    ctx.strokeStyle = rgbaStr(seamCol, 0.62);
    ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mcX - halfW * 0.92, mcY - 0.5);
    ctx.quadraticCurveTo(mcX, mcY + 2, mcX + halfW * 0.92, mcY - 0.5);
    ctx.stroke();

    const smcX = lm.mouthCenter[0] * SW, smcY = lm.mouthCenter[1] * SH, sHalfW = (halfW / W) * SW;
    sctx.save();
    sctx.globalCompositeOperation = 'lighter';
    sctx.fillStyle = `rgba(225, 0, ${Math.round(110 + lipGloss * 145)}, 0.85)`;
    traceUpper(sctx, smcX, smcY, sHalfW * 0.94, 7.2); sctx.fill();
    traceLower(sctx, smcX, smcY, sHalfW * 0.94, 9.8); sctx.fill();
    sctx.restore();
  }

  _renderBody(skinTone) {
    const ctx = this.bodyAlbedoCtx;
    const W = 512, H = 512;
    const targetAlbedo = hexToRgb(skinTone.albedo, [250, 223, 210]);
    const targetShadow = hexToRgb(skinTone.sssShadow, [220, 154, 141]);
    if (this._bodyRefData) {
      const src = this._bodyRefData.data, dst = this._bodyWorkData.data;
      const refSkinLum = 233.4;
      for (let i = 0; i < src.length; i += 4) {
        const lum = src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114;
        if (lum < 48) {
          dst[i] = 28; dst[i + 1] = 30; dst[i + 2] = 38; dst[i + 3] = 255; continue;
        }
        const rel = lum / refSkinLum;
        let outR, outG, outB;
        if (rel >= 0.992) {
          const boost = 1.0 + Math.min(0.06, (rel - 1.0) * 0.55);
          outR = targetAlbedo[0] * boost; outG = targetAlbedo[1] * boost; outB = targetAlbedo[2] * boost;
        } else {
          const shadeT = Math.min(1.0, (0.992 - rel) * 3.8);
          outR = targetAlbedo[0] + (targetShadow[0] - targetAlbedo[0]) * shadeT;
          outG = targetAlbedo[1] + (targetShadow[1] - targetAlbedo[1]) * shadeT;
          outB = targetAlbedo[2] + (targetShadow[2] - targetAlbedo[2]) * shadeT;
        }
        dst[i] = clampByte(outR); dst[i + 1] = clampByte(outG); dst[i + 2] = clampByte(outB); dst[i + 3] = 255;
      }
      ctx.putImageData(this._bodyWorkData, 0, 0);
    } else {
      ctx.fillStyle = skinTone.albedo;
      ctx.fillRect(0, 0, W, H);
    }
  }

  _renderEyes(dna) {
    const ctx = this.eyeIrisCtx, ectx = this.eyeEmissiveCtx;
    const W = 1024, H = 512, EW = 512, EH = 256;
    const eyes = dna.eyes || {};
    const hetero = !!eyes.heterochromia;
    const pupilScale = THREE.MathUtils.clamp(eyes.pupilSize ?? 1.0, 0.65, 1.35);

    const leftCfg = {
      primary: eyes.leftPrimaryColor || '#25B6C8',
      secondary: eyes.leftSecondaryColor || '#8CF4FF',
      patternId: eyes.leftPatternId || 'classic',
      pupilScale,
    };
    const rightCfg = hetero
      ? {
          primary: eyes.rightPrimaryColor || leftCfg.primary,
          secondary: eyes.rightSecondaryColor || leftCfg.secondary,
          patternId: eyes.rightPatternId || leftCfg.patternId,
          pupilScale,
        }
      : leftCfg;

    ectx.globalCompositeOperation = 'source-over';
    ectx.fillStyle = '#000000';
    ectx.fillRect(0, 0, EW, EH);

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = rgbaStr(scaleRgb(hexToRgb(leftCfg.primary), 0.24), 1);
    ctx.fillRect(0, 0, W * 0.5, H);
    ctx.fillStyle = rgbaStr(scaleRgb(hexToRgb(rightCfg.primary), 0.24), 1);
    ctx.fillRect(W * 0.5, 0, W * 0.5, H);

    this._drawSingleIris(ctx, ectx, { cx: W * 0.25, cy: H * 0.5, rx: W * 0.21, ry: H * 0.42, ecx: EW * 0.25, ecy: EH * 0.5, erx: EW * 0.21, ery: EH * 0.42, cfg: leftCfg, seed: 101 });
    this._drawSingleIris(ctx, ectx, { cx: W * 0.75, cy: H * 0.5, rx: W * 0.21, ry: H * 0.42, ecx: EW * 0.75, ecy: EH * 0.5, erx: EW * 0.21, ery: EH * 0.42, cfg: rightCfg, seed: 202 });
  }

  _drawSingleIris(ctx, ectx, { cx, cy, rx, ry, ecx, ecy, erx, ery, cfg, seed }) {
    const pRgb = hexToRgb(cfg.primary, [37, 182, 200]);
    const sRgb = hexToRgb(cfg.secondary, [140, 244, 255]);
    const deepRgb = mixRgb(scaleRgb(pRgb, 0.22), [14, 15, 28], 0.45);
    const midDarkRgb = scaleRgb(pRgb, 0.52);
    const R = Math.min(rx, ry), eR = Math.min(erx, ery);
    const pat = cfg.patternId || 'classic';

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    if (pat === 'void') {
      const vg = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, R);
      vg.addColorStop(0, '#07070D'); vg.addColorStop(0.72, '#11121F');
      vg.addColorStop(0.92, rgbaStr(mixRgb(sRgb, [36, 38, 62], 0.55), 1)); vg.addColorStop(1, '#090910');
      ctx.fillStyle = vg; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    } else if (pat === 'pokeball') {
      const topG = ctx.createLinearGradient(cx, cy - ry, cx, cy);
      topG.addColorStop(0, rgbaStr(scaleRgb(pRgb, 0.55), 1)); topG.addColorStop(1, rgbaStr(pRgb, 1));
      ctx.fillStyle = topG; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry);
      const botG = ctx.createLinearGradient(cx, cy, cx, cy + ry);
      botG.addColorStop(0, rgbaStr(sRgb, 1)); botG.addColorStop(1, rgbaStr(mixRgb(sRgb, [215, 224, 238], 0.4), 1));
      ctx.fillStyle = botG; ctx.fillRect(cx - rx, cy, rx * 2, ry);
    } else {
      const bg = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
      bg.addColorStop(0, rgbaStr(deepRgb, 1)); bg.addColorStop(0.28, rgbaStr(midDarkRgb, 1));
      bg.addColorStop(0.58, rgbaStr(pRgb, 1)); bg.addColorStop(0.88, rgbaStr(sRgb, 1));
      bg.addColorStop(1, rgbaStr(mixRgb(sRgb, pRgb, 0.35), 1));
      ctx.fillStyle = bg; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    }

    const rng = mulberry32(seed);
    for (let i = 0; i < 160; i++) {
      const ang = (i / 160) * Math.PI * 2 + (rng() - 0.5) * 0.025;
      const r0 = R * (0.24 + rng() * 0.14), r1 = R * (0.80 + rng() * 0.14);
      const col = i % 3 === 0 ? sRgb : i % 3 === 1 ? deepRgb : pRgb;
      const alpha = pat === 'void' ? 0.12 : i % 3 === 0 ? 0.28 + rng() * 0.20 : 0.18 + rng() * 0.18;
      ctx.strokeStyle = rgbaStr(col, alpha);
      ctx.lineWidth = 1.4 + rng() * 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.stroke();
    }

    ctx.strokeStyle = rgbaStr(sRgb, pat === 'void' ? 0.18 : 0.34);
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.52, 0, Math.PI * 2); ctx.stroke();

    if (pat !== 'void') {
      const cresY = cy + ry * 0.34;
      const cg = ctx.createRadialGradient(cx, cresY, R * 0.06, cx, cresY, R * 0.62);
      cg.addColorStop(0, rgbaStr(mixRgb(sRgb, [255, 255, 255], 0.45), 0.78));
      cg.addColorStop(0.52, rgbaStr(sRgb, 0.46));
      cg.addColorStop(1, rgbaStr(sRgb, 0));
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.ellipse(cx, cresY, rx * 0.68, ry * 0.40, 0, 0, Math.PI * 2); ctx.fill();
    }

    if (pat === 'crystal') {
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * Math.PI * 2, aMid = a0 + Math.PI / 12, a1 = a0 + Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * R * 0.36, cy + Math.sin(a0) * R * 0.36);
        ctx.lineTo(cx + Math.cos(aMid) * R * (0.76 + (i % 2) * 0.08), cy + Math.sin(aMid) * R * (0.76 + (i % 2) * 0.08));
        ctx.lineTo(cx + Math.cos(a1) * R * 0.36, cy + Math.sin(a1) * R * 0.36);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? rgbaStr(mixRgb(sRgb, [255, 255, 255], 0.35), 0.28) : rgbaStr(deepRgb, 0.22);
        ctx.fill();
      }
    } else if (pat === 'starry') {
      for (const st of [{ ox: -0.34, oy: 0.24, r: 0.14 }, { ox: 0.36, oy: 0.16, r: 0.11 }, { ox: 0.04, oy: 0.46, r: 0.15 }]) {
        drawFourPointStar(ctx, cx + st.ox * R, cy + st.oy * R, st.r * R, st.r * R * 0.34, 0.15);
        ctx.fillStyle = rgbaStr(mixRgb(sRgb, [255, 255, 240], 0.55), 0.94); ctx.fill();
        drawFourPointStar(ectx, ecx + st.ox * eR, ecy + st.oy * eR, st.r * eR * 1.1, st.r * eR * 0.38, 0.15);
        ectx.fillStyle = rgbaStr(mixRgb(sRgb, [255, 248, 200], 0.45), 0.95); ectx.fill();
      }
    } else if (pat === 'lovestruck') {
      for (const h of [{ ox: 0, oy: 0.40, sz: 0.24 }, { ox: -0.44, oy: 0.06, sz: 0.12 }, { ox: 0.44, oy: 0.06, sz: 0.12 }]) {
        drawHeartPath(ctx, cx + h.ox * R, cy + h.oy * R, h.sz * R);
        ctx.fillStyle = rgbaStr(mixRgb(sRgb, [255, 232, 244], 0.55), 0.92); ctx.fill();
        drawHeartPath(ectx, ecx + h.ox * eR, ecy + h.oy * eR, h.sz * eR);
        ectx.fillStyle = rgbaStr(mixRgb(sRgb, [255, 190, 224], 0.45), 0.92); ectx.fill();
      }
    } else if (pat === 'firedup') {
      const drawFlame = (c, x, y, rad, fill) => {
        c.beginPath();
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * Math.PI * 2, r = i % 2 === 0 ? rad * 0.76 : rad * 0.48;
          if (i === 0) c.moveTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
          else c.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
        }
        c.closePath(); c.fillStyle = fill; c.fill();
      };
      const fg = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 0.80);
      fg.addColorStop(0, rgbaStr(mixRgb(sRgb, [255, 252, 210], 0.6), 0.95));
      fg.addColorStop(0.55, rgbaStr(sRgb, 0.85)); fg.addColorStop(1, rgbaStr(pRgb, 0));
      drawFlame(ctx, cx, cy, R, fg);
      drawFlame(ectx, ecx, ecy, eR, rgbaStr(sRgb, 0.85));
    } else if (pat === 'cyber') {
      const drawCyber = (c, x, y, rad, ls, al) => {
        c.save(); c.strokeStyle = rgbaStr(mixRgb(pRgb, [0, 245, 200], 0.4), al); c.lineWidth = 7 * ls;
        for (let k = 0; k < 4; k++) {
          const a0 = k * Math.PI * 0.5 + 0.16;
          c.beginPath(); c.arc(x, y, rad * 0.68, a0, a0 + Math.PI * 0.34); c.stroke();
        }
        c.strokeStyle = rgbaStr(mixRgb(sRgb, [155, 110, 255], 0.45), al * 0.92); c.lineWidth = 4.5 * ls;
        c.beginPath(); c.arc(x, y, rad * 0.48, 0, Math.PI * 2); c.stroke();
        c.restore();
      };
      drawCyber(ctx, cx, cy, R, 1.0, 0.92);
      drawCyber(ectx, ecx, ecy, eR, 0.55, 0.95);
    } else if (pat === 'pokeball') {
      ctx.fillStyle = '#181A24'; ctx.fillRect(cx - rx, cy - R * 0.085, rx * 2, R * 0.17);
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, Math.PI * 2); ctx.fillStyle = '#181A24'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, R * 0.26, 0, Math.PI * 2); ctx.fillStyle = '#F7FAFF'; ctx.fill();
      ectx.strokeStyle = 'rgba(220,240,255,0.78)'; ectx.lineWidth = 3.5;
      ectx.beginPath(); ectx.arc(ecx, ecy, eR * 0.25, 0, Math.PI * 2); ectx.stroke();
    }

    const limbalGrad = ctx.createRadialGradient(cx, cy, R * 0.76, cx, cy, R * 1.02);
    limbalGrad.addColorStop(0, rgbaStr(deepRgb, 0));
    limbalGrad.addColorStop(0.55, rgbaStr(deepRgb, 0.72));
    limbalGrad.addColorStop(0.84, rgbaStr(scaleRgb(deepRgb, 0.65), 0.96));
    limbalGrad.addColorStop(1, rgbaStr(scaleRgb(deepRgb, 0.45), 1));
    ctx.fillStyle = limbalGrad; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

    const pRx = R * 0.185 * cfg.pupilScale, pRy = R * 0.255 * cfg.pupilScale;
    ctx.fillStyle = '#0D0C16';
    ctx.beginPath(); ctx.ellipse(cx, cy, pRx, pRy, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _renderLashes(dna, skinTone) {
    const ctx = this.lashCtx;
    const W = 512, H = 128;
    const brows = dna.brows || {};
    const lashHex = brows.lashSyncHair ? (dna.hair?.baseColor || '#2C2B3A') : (brows.lashColor || '#241D24');
    const styleId = brows.lashStyleId || 'natural';
    const lowerInt = THREE.MathUtils.clamp(brows.lowerLashIntensity ?? 0.65, 0, 1);

    let lashRgb = hexToRgb(lashHex, [36, 29, 36]);
    if (styleId === 'soft') lashRgb = mixRgb(lashRgb, [84, 62, 68], 0.24);
    else if (styleId === 'voluminous') lashRgb = scaleRgb(lashRgb, 0.72);
    else if (styleId === 'sharp') lashRgb = scaleRgb(lashRgb, 0.82);

    const skinRgb = hexToRgb(skinTone.albedo, [250, 223, 210]);
    const lidSkinRgb = mixRgb(skinRgb, hexToRgb(skinTone.sssShadow, [220, 154, 141]), 0.14);

    if (this._eyelineRefData) {
      const src = this._eyelineRefData.data, dst = this._eyelineWorkData.data;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const idx = (y * W + x) * 4;
          const lum = src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114;
          const skinMask = Math.max(0, Math.min(1, (lum - 110) / 85));
          const lashTone = 0.72 + Math.min(0.45, (lum / 68) * 0.45);
          let styleMul = 1.0;
          if (styleId === 'sharp' && (x < 115 || x > 397)) styleMul = 0.74;
          else if (styleId === 'lowerAccent' && y > 60) styleMul = 1.0 - lowerInt * 0.30;
          const lr = lashRgb[0] * lashTone * styleMul, lg = lashRgb[1] * lashTone * styleMul, lb = lashRgb[2] * lashTone * styleMul;
          dst[idx] = clampByte(lr + (lidSkinRgb[0] - lr) * skinMask);
          dst[idx + 1] = clampByte(lg + (lidSkinRgb[1] - lg) * skinMask);
          dst[idx + 2] = clampByte(lb + (lidSkinRgb[2] - lb) * skinMask);
          dst[idx + 3] = 255;
        }
      }
      ctx.putImageData(this._eyelineWorkData, 0, 0);
    } else {
      ctx.fillStyle = rgbaStr(lashRgb, 1); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = rgbaStr(lidSkinRgb, 1);
      ctx.beginPath(); ctx.roundRect(155, 14, 57, 17, 7); ctx.roundRect(300, 14, 57, 17, 7); ctx.fill();
    }
  }

  _renderBrows(dna) {
    const ctx = this.browCtx;
    const W = 512, H = 128;
    const brows = dna.brows || {};
    const browHex = brows.browSyncHair ? (dna.hair?.baseColor || '#2C2B3A') : (brows.browColor || '#3A3138');
    const shapeId = brows.browShapeId || 'average';
    const baseRgb = hexToRgb(browHex, [58, 49, 56]);
    const coreRgb = scaleRgb(baseRgb, shapeId === 'thick' ? 0.84 : shapeId === 'thin' ? 1.12 : 0.94);
    const softInnerRgb = mixRgb(baseRgb, [180, 152, 146], 0.22);

    const hGrad = ctx.createLinearGradient(0, 0, W, 0);
    hGrad.addColorStop(0, rgbaStr(scaleRgb(coreRgb, 0.88), 1));
    hGrad.addColorStop(0.28, rgbaStr(coreRgb, 1));
    hGrad.addColorStop(0.5, rgbaStr(softInnerRgb, 1));
    hGrad.addColorStop(0.72, rgbaStr(coreRgb, 1));
    hGrad.addColorStop(1, rgbaStr(scaleRgb(coreRgb, 0.88), 1));
    ctx.fillStyle = hGrad; ctx.fillRect(0, 0, W, H);

    const rng = mulberry32(7731);
    const strandDark = scaleRgb(baseRgb, 0.68), strandLight = mixRgb(baseRgb, [240, 225, 220], 0.24);
    ctx.lineCap = 'round';
    for (let i = 0; i < 200; i++) {
      const x = rng() * W, y = H * (0.25 + rng() * 0.55);
      const dx = (x > W * 0.5 ? 1 : -1) * (6 + rng() * 10), dy = (rng() - 0.52) * 4;
      ctx.strokeStyle = i % 2 === 0 ? rgbaStr(strandDark, 0.28) : rgbaStr(strandLight, 0.20);
      ctx.lineWidth = 1.0 + rng() * 1.2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
    }
  }

  // -------------------------------------------------------------------------
  // Pokémon Legends: Z-A High-Res 1024px Tailored Clothing Compositor
  // -------------------------------------------------------------------------
  _buildNormalizedCreaseCanvas(refImg, w, h, kind) {
    if (!refImg) return null;
    const data = extractImageData(refImg, w, h);
    if (!data) return null;
    const src = data.data;
    const outC = createCanvas(w, h);
    const ctx = outC.getContext('2d');
    const out = ctx.createImageData(w, h);
    const dst = out.data;

    let refMid = 244.0;
    if (kind === 'bottoms') {
      // Sample non-black pixels inside the active shorts UV region (v=0.06..0.31)
      let sum = 0, cnt = 0;
      const y0 = Math.floor(h * 0.06), y1 = Math.floor(h * 0.31);
      const x0 = Math.floor(w * 0.08), x1 = Math.floor(w * 0.92);
      for (let y = y0; y < y1; y += 2) {
        for (let x = x0; x < x1; x += 2) {
          const i = (y * w + x) * 4;
          const lum = src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114;
          if (lum > 10) { sum += lum; cnt++; }
        }
      }
      refMid = cnt > 40 ? Math.max(18.0, sum / cnt) : 28.0;
    }

    for (let y = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const lum = src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114;
        let shade = 1.0;
        if (kind === 'bottoms') {
          if (v > 0.355 || lum < 6.0) {
            shade = 0.96;
          } else {
            const rel = lum / refMid;
            shade = Math.max(0.76, Math.min(1.06, 0.88 + (rel - 1.0) * 0.26));
          }
        } else {
          // Tops: VRoid white shirt (~246) with soft grey drape folds (~215..252)
          const rel = lum / refMid;
          shade = Math.max(0.82, Math.min(1.04, 1.0 + (rel - 1.0) * 1.35));
        }
        const b = clampByte(shade * 255);
        dst[i] = b; dst[i + 1] = b; dst[i + 2] = b; dst[i + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
    return outC;
  }

  _buildClothMicroPatterns() {
    const makePat = (kind) => {
      const S = 32;
      const c = createCanvas(S, S);
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S);
      const d = img.data;
      const rng = mulberry32(kind.charCodeAt(0) * 733 + 91);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          let v = 0;
          if (kind === 'twill') {
            v = Math.sin(((x + y) / S) * Math.PI * 2 * 4.0) * 0.55 + Math.cos((x / S) * Math.PI * 2 * 8.0) * 0.22 + (rng() - 0.5) * 0.32;
          } else if (kind === 'denim') {
            const diag = Math.sin(((x + y) / S) * Math.PI * 2 * 4.0) * 0.65;
            const weft = (y % 4 === 0 ? 0.32 : -0.14);
            const slub = (rng() - 0.5) * 0.48;
            v = diag + weft + slub;
          } else if (kind === 'knit') {
            const col = Math.cos((x / S) * Math.PI * 2 * 4.0) * 0.55;
            const row = Math.sin(((y + (x & 3)) / S) * Math.PI * 2 * 4.0) * 0.45;
            v = col + row + (rng() - 0.5) * 0.25;
          } else {
            // leather
            v = Math.sin(x * 0.9 + Math.sin(y * 0.7)) * Math.cos(y * 0.95) * 0.45 + (rng() - 0.5) * 0.45;
          }
          const bright = v > 0 ? 255 : 22;
          const idx = (y * S + x) * 4;
          d[idx] = bright; d[idx + 1] = bright; d[idx + 2] = bright;
          d[idx + 3] = clampByte(Math.abs(v) * (kind === 'denim' ? 28 : 19));
        }
      }
      ctx.putImageData(img, 0, 0);
      return this.topsAlbedoCtx.createPattern(c, 'repeat');
    };
    return {
      twill: makePat('twill'),
      denim: makePat('denim'),
      knit: makePat('knit'),
      leather: makePat('leather'),
    };
  }

  _harmonizeTopPalette(fashion) {
    const pri = hexToRgb(fashion.primaryColor || '#F2F5FA', [242, 245, 250]);
    const acc = hexToRgb(fashion.accentColor || '#00DCA8', [0, 220, 168]);
    let sec = hexToRgb(fashion.secondaryColor || '#178E88', [23, 142, 136]);

    const luma = (c) => c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114;
    const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

    // Ensure color-blocked secondary panels ALWAYS have crisp fashion contrast even when user swaps primaryColor alone
    if (dist(pri, sec) < 115) {
      if (luma(pri) > 168) {
        sec = mixRgb(acc, [24, 58, 78], 0.54);
      } else {
        sec = [245, 247, 252];
      }
    }
    const priLuma = luma(pri);
    const secLuma = luma(sec);
    const foldShadow = mixRgb(scaleRgb(pri, 0.72), [48, 62, 108], 0.28);
    const secFoldShadow = mixRgb(scaleRgb(sec, 0.70), [36, 50, 96], 0.26);
    const stitchOnPri = priLuma > 155 ? mixRgb(scaleRgb(pri, 0.68), [72, 86, 112], 0.35) : mixRgb(pri, [248, 250, 255], 0.55);
    const stitchOnSec = secLuma > 155 ? mixRgb(scaleRgb(sec, 0.68), [72, 86, 112], 0.35) : mixRgb(sec, [248, 250, 255], 0.55);
    return { pri, sec, acc, priLuma, secLuma, foldShadow, secFoldShadow, stitchOnPri, stitchOnSec };
  }

  _renderTops(dna) {
    const ctx = this.topsAlbedoCtx;
    const dctx = this.topsDetailCtx;
    const W = 1024, H = 1024;
    const DW = 512, DH = 512;
    const f = dna.fashion || {};
    const outfitId = f.outfitId || 'kalos_blouson';
    const pal = this._harmonizeTopPalette(f);

    // Base roughness byte for detailMap (G channel): matte woven cloth vs supple leather
    const baseRoughByte = outfitId === 'moto_leather' ? 124
      : (outfitId === 'atelier_cardigan' || outfitId === 'cyber_hoodie' || outfitId === 'preppy_vest') ? 224
      : outfitId === 'parisian_trench' ? 222
      : 214; // kalos_blouson crisp matte cotton-twill trainer jacket!
    const satinCol = 'rgb(250, 108, 0)';
    const metalCol = 'rgb(255, 58, 218)';
    const aoFoldCol = `rgb(132, ${baseRoughByte}, 0)`;
    const aoSoftCol = `rgb(176, ${baseRoughByte}, 0)`;

    const ux = (u) => u * W;
    const vy = (v) => v * H;
    const dux = (u) => u * DW;
    const dvy = (v) => v * DH;

    // 1. Initialize Albedo & DetailMap
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = rgbaStr(pal.pri, 1);
    ctx.fillRect(0, 0, W, H);

    dctx.globalCompositeOperation = 'source-over';
    dctx.globalAlpha = 1.0;
    dctx.fillStyle = `rgb(245, ${baseRoughByte}, 0)`;
    dctx.fillRect(0, 0, DW, DH);

    // Subtle vertical studio light gradient on front & back torso so cloth has natural sculpted volume
    for (const yOff of [0.0, 0.50]) {
      const vol = ctx.createLinearGradient(0, vy(yOff + 0.09), 0, vy(yOff + 0.41));
      vol.addColorStop(0.0, 'rgba(255,255,255,0.06)');
      vol.addColorStop(0.42, 'rgba(255,255,255,0.01)');
      vol.addColorStop(1.0, rgbaStr(pal.foldShadow, 0.14));
      ctx.fillStyle = vol;
      ctx.fillRect(ux(0.03), vy(yOff + 0.08), ux(0.94), vy(0.34));
    }

    // Helper: draw dashed double-needle topstitching
    const drawStitch = (pts, col, width = 1.6, dash = [5, 4]) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.setLineDash(dash);
      ctx.beginPath();
      pts.forEach(([u, v], i) => (i === 0 ? ctx.moveTo(ux(u), vy(v)) : ctx.lineTo(ux(u), vy(v))));
      ctx.stroke();
      ctx.restore();
    };

    // Helper: draw soft painterly cloth tension crease (dark core + light ridge + cavity AO)
    const drawCrease = (u0, v0, uc, vc, u1, v1, strength = 0.24, width = 5.5, isOnSec = false) => {
      const shCol = isOnSec ? pal.secFoldShadow : pal.foldShadow;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = rgbaStr(shCol, strength);
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(ux(u0), vy(v0));
      ctx.quadraticCurveTo(ux(uc), vy(vc), ux(u1), vy(v1));
      ctx.stroke();
      // Crisp sunlit ridge highlight right above crease
      ctx.strokeStyle = `rgba(255,254,250,${strength * 0.55})`;
      ctx.lineWidth = Math.max(1.5, width * 0.48);
      ctx.beginPath();
      ctx.moveTo(ux(u0), vy(v0) - width * 0.55);
      ctx.quadraticCurveTo(ux(uc), vy(vc) - width * 0.55, ux(u1), vy(v1) - width * 0.55);
      ctx.stroke();
      ctx.restore();

      dctx.save();
      dctx.globalAlpha = Math.min(0.65, strength * 1.9);
      dctx.strokeStyle = aoFoldCol;
      dctx.lineCap = 'round';
      dctx.lineWidth = Math.max(2.0, width * 0.55);
      dctx.beginPath();
      dctx.moveTo(dux(u0), dvy(v0));
      dctx.quadraticCurveTo(dux(uc), dvy(vc), dux(u1), dvy(v1));
      dctx.stroke();
      dctx.restore();
    };

    // Helper: ribbed knit texture lines along horizontal band
    const drawHorizontalRibs = (uMin, uMax, vTop, vBot, baseRgb, stripeRgb, accRgb) => {
      ctx.save();
      ctx.fillStyle = rgbaStr(baseRgb, 1);
      ctx.fillRect(ux(uMin), vy(vTop), ux(uMax - uMin), vy(vBot - vTop));
      // Fine vertical knit ribs
      const stepU = 0.0042;
      for (let u = uMin; u <= uMax; u += stepU) {
        ctx.fillStyle = 'rgba(20,26,44,0.16)';
        ctx.fillRect(ux(u), vy(vTop), 1.4, vy(vBot - vTop));
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(ux(u) + 1.5, vy(vTop), 1.1, vy(vBot - vTop));
      }
      // Double contrast varsity tipping stripes
      const hSpan = vBot - vTop;
      if (stripeRgb) {
        ctx.fillStyle = rgbaStr(stripeRgb, 0.96);
        ctx.fillRect(ux(uMin), vy(vTop + hSpan * 0.24), ux(uMax - uMin), vy(hSpan * 0.14));
      }
      if (accRgb) {
        ctx.fillStyle = rgbaStr(accRgb, 0.98);
        ctx.fillRect(ux(uMin), vy(vTop + hSpan * 0.50), ux(uMax - uMin), vy(hSpan * 0.15));
        dctx.fillStyle = satinCol;
        dctx.fillRect(dux(uMin), dvy(vTop + hSpan * 0.48), dux(uMax - uMin), dvy(hSpan * 0.19));
      }
      // Seam shadow right above hem band
      ctx.strokeStyle = 'rgba(18,24,42,0.34)';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(ux(uMin), vy(vTop)); ctx.lineTo(ux(uMax), vy(vTop)); ctx.stroke();
      ctx.restore();
    };

    // Helper: sleeve diagonal cuff ribbing + racing stripes (aligned to exact sleeve trapezoids!)
    const drawSleeveTrim = (yOff, isRightSide, cuffRgb, stripe1Rgb, stripe2Rgb, addUpperStripe = true) => {
      // Right side of image (u > 0.75) vs Left side of image (u < 0.25)
      const s = isRightSide ? 1 : -1;
      const pTopOut = [0.5 + s * 0.455, yOff + 0.132];
      const pBotOut = [0.5 + s * 0.388, yOff + 0.222];
      const pTopIn  = [0.5 + s * 0.268, yOff + 0.118];
      const pBotIn  = [0.5 + s * 0.264, yOff + 0.218];

      const lerpPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const fillStrip = (t0, t1, colStr, toDetail = null) => {
        const a0 = lerpPt(pTopOut, pTopIn, t0), a1 = lerpPt(pTopOut, pTopIn, t1);
        const b1 = lerpPt(pBotOut, pBotIn, t1), b0 = lerpPt(pBotOut, pBotIn, t0);
        ctx.fillStyle = colStr;
        ctx.beginPath();
        ctx.moveTo(ux(a0[0]), vy(a0[1])); ctx.lineTo(ux(a1[0]), vy(a1[1]));
        ctx.lineTo(ux(b1[0]), vy(b1[1])); ctx.lineTo(ux(b0[0]), vy(b0[1]));
        ctx.closePath(); ctx.fill();
        if (toDetail) {
          dctx.fillStyle = toDetail;
          dctx.beginPath();
          dctx.moveTo(dux(a0[0]), dvy(a0[1])); dctx.lineTo(dux(a1[0]), dvy(a1[1]));
          dctx.lineTo(dux(b1[0]), dvy(b1[1])); dctx.lineTo(dux(b0[0]), dvy(b0[1]));
          dctx.closePath(); dctx.fill();
        }
      };

      // Ribbed cuff edge band (t = -0.08..0.22 covers the outer cuff rim cleanly!)
      fillStrip(-0.08, 0.22, rgbaStr(cuffRgb, 1));
      if (stripe1Rgb) fillStrip(0.05, 0.10, rgbaStr(stripe1Rgb, 0.96), satinCol);
      if (stripe2Rgb) fillStrip(0.125, 0.175, rgbaStr(stripe2Rgb, 0.98), satinCol);

      // Fine knit ribbing ticks across cuff band
      ctx.save();
      for (let k = 0; k <= 18; k++) {
        const f = k / 18;
        const c0 = lerpPt(lerpPt(pTopOut, pTopIn, -0.02), lerpPt(pBotOut, pBotIn, -0.02), f);
        const c1 = lerpPt(lerpPt(pTopOut, pTopIn, 0.22), lerpPt(pBotOut, pBotIn, 0.22), f);
        ctx.strokeStyle = k % 2 === 0 ? 'rgba(20,24,40,0.16)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ux(c0[0]), vy(c0[1])); ctx.lineTo(ux(c1[0]), vy(c1[1])); ctx.stroke();
      }
      ctx.restore();

      // Sporty upper-sleeve double racing band (t = 0.34..0.44)
      if (addUpperStripe && stripe2Rgb) {
        fillStrip(0.34, 0.39, rgbaStr(stripe2Rgb, 0.96), satinCol);
        if (stripe1Rgb) fillStrip(0.405, 0.435, rgbaStr(stripe1Rgb, 0.92), satinCol);
      }

      // Cuff seam stitch
      const s0 = lerpPt(pTopOut, pTopIn, 0.235), s1 = lerpPt(pBotOut, pBotIn, 0.235);
      drawStitch([s0, s1], rgbaStr(pal.stitchOnSec, 0.65), 1.5, [4, 3]);
    };

    // Helper: ribbed neckline collar band on Front & Back
    const drawRibbedCollar = (cuffRgb, pipe1Rgb, pipe2Rgb) => {
      // Front collar arc (U=0.38..0.62, V=0.082..0.145)
      const strokeNeck = (targetCtx, scaleX, scaleY, isFront, offsetV, width, col) => {
        targetCtx.save();
        targetCtx.strokeStyle = col;
        targetCtx.lineWidth = width;
        targetCtx.lineCap = 'round';
        targetCtx.beginPath();
        if (isFront) {
          targetCtx.moveTo(0.382 * scaleX, (0.082 + offsetV) * scaleY);
          targetCtx.quadraticCurveTo(0.500 * scaleX, (0.158 + offsetV) * scaleY, 0.618 * scaleX, (0.082 + offsetV) * scaleY);
        } else {
          targetCtx.moveTo(0.385 * scaleX, (0.584 + offsetV) * scaleY);
          targetCtx.quadraticCurveTo(0.500 * scaleX, (0.616 + offsetV) * scaleY, 0.615 * scaleX, (0.584 + offsetV) * scaleY);
        }
        targetCtx.stroke();
        targetCtx.restore();
      };
      for (const isFront of [true, false]) {
        strokeNeck(ctx, W, H, isFront, 0.012, 26, rgbaStr(cuffRgb, 1));
        if (pipe1Rgb) strokeNeck(ctx, W, H, isFront, 0.008, 4.5, rgbaStr(pipe1Rgb, 0.96));
        if (pipe2Rgb) {
          strokeNeck(ctx, W, H, isFront, 0.016, 4.8, rgbaStr(pipe2Rgb, 0.98));
          strokeNeck(dctx, DW, DH, isFront, 0.016, 3.0, satinCol);
        }
        // Subtle AO shadow immediately below collar rib
        strokeNeck(ctx, W, H, isFront, 0.026, 5.5, rgbaStr(pal.foldShadow, 0.36));
        dctx.save(); dctx.globalAlpha = 0.55;
        strokeNeck(dctx, DW, DH, isFront, 0.026, 3.5, aoFoldCol);
        dctx.restore();
      }
    };

    // Helper: metallic front zipper placket (center front U=0.500, V=0.123..0.398)
    const drawFrontZipper = (vStart = 0.120, vEnd = 0.398, uTop = 0.500, uBot = 0.500, pullV = 0.215) => {
      const lerpU = (v) => uTop + (uBot - uTop) * ((v - vStart) / Math.max(0.01, vEnd - vStart));
      // Recessed placket fabric tape + shadow
      ctx.save();
      ctx.strokeStyle = rgbaStr(mixRgb(pal.sec, [28, 34, 48], 0.58), 0.92);
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(ux(uTop), vy(vStart)); ctx.lineTo(ux(uBot), vy(vEnd)); ctx.stroke();

      // Satin placket edge contrast lines
      ctx.strokeStyle = rgbaStr(pal.acc, 0.72);
      ctx.lineWidth = 2.0;
      for (const du of [-0.0085, 0.0085]) {
        ctx.beginPath(); ctx.moveTo(ux(uTop + du), vy(vStart)); ctx.lineTo(ux(uBot + du), vy(vEnd)); ctx.stroke();
      }

      // Outer double-needle topstitching flanking zipper placket
      for (const du of [-0.0145, 0.0145]) {
        drawStitch([[uTop + du, vStart + 0.006], [uBot + du, vEnd - 0.006]], rgbaStr(pal.stitchOnPri, 0.72), 1.5, [4, 3]);
      }

      // Interlocking brushed metallic silver zipper teeth
      const steps = Math.floor((vEnd - vStart) * 290);
      for (let i = 0; i <= steps; i++) {
        const v = vStart + (i / steps) * (vEnd - vStart);
        const u = lerpU(v);
        const off = (i % 2 === 0 ? -1.8 : 1.8);
        ctx.fillStyle = i % 2 === 0 ? '#E8EEF6' : '#B4C0D0';
        ctx.fillRect(ux(u) + off - 1.7, vy(v) - 0.8, 3.4, 1.8);
      }

      // DetailMap: zipper track is shiny metal (R=255, G=58, B=218) flanked by AO recess!
      dctx.save();
      dctx.globalAlpha = 0.60;
      dctx.strokeStyle = aoFoldCol;
      dctx.lineWidth = 9;
      dctx.beginPath(); dctx.moveTo(dux(uTop), dvy(vStart)); dctx.lineTo(dux(uBot), dvy(vEnd)); dctx.stroke();
      dctx.globalAlpha = 1.0;
      dctx.strokeStyle = metalCol;
      dctx.lineWidth = 4.2;
      dctx.beginPath(); dctx.moveTo(dux(uTop), dvy(vStart)); dctx.lineTo(dux(uBot), dvy(vEnd)); dctx.stroke();
      dctx.restore();

      // Brushed silver pull-tab slider with Kalos diamond cutout
      const pu = lerpU(pullV);
      ctx.fillStyle = 'rgba(12,16,28,0.42)';
      ctx.beginPath(); ctx.roundRect(ux(pu) - 5.5, vy(pullV) + 1.5, 11, 22, 3.5); ctx.fill();
      const pg = ctx.createLinearGradient(ux(pu) - 5, vy(pullV), ux(pu) + 5, vy(pullV) + 20);
      pg.addColorStop(0, '#FFFFFF'); pg.addColorStop(0.5, '#CFD8E6'); pg.addColorStop(1, '#8D9AAF');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.roundRect(ux(pu) - 5.2, vy(pullV) - 1, 10.4, 21, 3); ctx.fill();
      ctx.fillStyle = rgbaStr(pal.acc, 0.95);
      ctx.beginPath(); ctx.arc(ux(pu), vy(pullV) + 13, 2.6, 0, Math.PI * 2); ctx.fill();

      dctx.fillStyle = metalCol;
      dctx.beginPath(); dctx.roundRect(dux(pu) - 3.5, dvy(pullV) - 1, 7, 12, 2); dctx.fill();
      ctx.restore();
    };

    // Helper: Kalos / Lumiose geometric embroidered chest crest (character's left chest U=0.618, V=0.205)
    const drawLumioseCrest = (cu, cv, rPx = 22) => {
      const cx = ux(cu), cy = vy(cv);
      ctx.save();
      ctx.translate(cx, cy);
      // Soft woven patch drop shadow
      ctx.fillStyle = 'rgba(14,20,36,0.28)';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * (rPx + 2), Math.sin(a) * (rPx + 2) + 2);
        else ctx.lineTo(Math.cos(a) * (rPx + 2), Math.sin(a) * (rPx + 2) + 2);
      }
      ctx.closePath(); ctx.fill();
      // Hex shield backing in deep contrast tone
      ctx.fillStyle = rgbaStr(mixRgb(pal.sec, [20, 32, 54], 0.45), 0.96);
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rPx, Math.sin(a) * rPx);
        else ctx.lineTo(Math.cos(a) * rPx, Math.sin(a) * rPx);
      }
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#F7FAFF';
      ctx.stroke();
      // Inner Kalos Z-A luminous diamond star
      drawFourPointStar(ctx, 0, 0, rPx * 0.64, rPx * 0.24, 0);
      ctx.fillStyle = rgbaStr(pal.acc, 1);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Satin/metallic border glint in detailMap
      dctx.fillStyle = metalCol;
      dctx.beginPath(); dctx.arc(dux(cu), dvy(cv), rPx * 0.52, 0, Math.PI * 2); dctx.fill();
    };

    // 2. Style-Specific Tailoring & Color-Blocking on Exact VRoid UV Layout
    if (outfitId === 'kalos_blouson') {
      // FLAGSHIP POKÉMON LEGENDS: Z-A COLOR-BLOCKED LUMIOSE TRAINER BLOUSON!
      // Color-blocked raglan sleeves + upper shoulder yoke + athletic side gussets in rich `pal.sec`
      for (const yOff of [0.0, 0.50]) {
        ctx.save();
        ctx.fillStyle = rgbaStr(pal.sec, 1);
        // Left & right sleeves + raglan shoulder caps
        ctx.beginPath();
        ctx.moveTo(ux(0.02), vy(yOff + 0.08));
        ctx.lineTo(ux(0.415), vy(yOff + 0.08));
        ctx.quadraticCurveTo(ux(0.325), vy(yOff + 0.158), ux(0.242), vy(yOff + 0.232));
        ctx.lineTo(ux(0.02), vy(yOff + 0.24));
        ctx.closePath(); ctx.fill();

        ctx.beginPath();
        ctx.moveTo(ux(0.98), vy(yOff + 0.08));
        ctx.lineTo(ux(0.585), vy(yOff + 0.08));
        ctx.quadraticCurveTo(ux(0.675), vy(yOff + 0.158), ux(0.758), vy(yOff + 0.232));
        ctx.lineTo(ux(0.98), vy(yOff + 0.24));
        ctx.closePath(); ctx.fill();

        // Athletic slimming side panels along torso sides (U=0.22..0.285 & U=0.715..0.78)
        ctx.fillRect(ux(0.22), vy(yOff + 0.22), ux(0.068), vy(0.195));
        ctx.fillRect(ux(0.712), vy(yOff + 0.22), ux(0.068), vy(0.195));

        // Crisp satin contrast piping along raglan shoulder seams!
        for (const [xStart, xCtrl, xEnd] of [[0.415, 0.325, 0.242], [0.585, 0.675, 0.758]]) {
          ctx.strokeStyle = rgbaStr(pal.acc, 0.98);
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.moveTo(ux(xStart), vy(yOff + 0.085));
          ctx.quadraticCurveTo(ux(xCtrl), vy(yOff + 0.158), ux(xEnd), vy(yOff + 0.228));
          ctx.stroke();

          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(ux(xStart), vy(yOff + 0.085));
          ctx.quadraticCurveTo(ux(xCtrl), vy(yOff + 0.158), ux(xEnd), vy(yOff + 0.228));
          ctx.stroke();

          dctx.strokeStyle = satinCol;
          dctx.lineWidth = 3.5;
          dctx.beginPath();
          dctx.moveTo(dux(xStart), dvy(yOff + 0.085));
          dctx.quadraticCurveTo(dux(xCtrl), dvy(yOff + 0.158), dux(xEnd), dvy(yOff + 0.228));
          dctx.stroke();
        }
        // Vertical side-panel piping
        for (const uSide of [0.288, 0.712]) {
          ctx.strokeStyle = rgbaStr(pal.acc, 0.85);
          ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.moveTo(ux(uSide), vy(yOff + 0.228)); ctx.lineTo(ux(uSide), vy(yOff + 0.382)); ctx.stroke();
        }
        ctx.restore();

        // Sleeve cuffs + sporty double racing bands
        drawSleeveTrim(yOff, false, pal.sec, [250, 252, 255], pal.acc, true);
        drawSleeveTrim(yOff, true, pal.sec, [250, 252, 255], pal.acc, true);
      }

      // Iconic Lumiose Back Chevron Yoke Graphic (looks awesome in 3rd-person world gameplay!)
      ctx.save();
      ctx.fillStyle = rgbaStr(pal.sec, 0.96);
      ctx.beginPath();
      ctx.moveTo(ux(0.265), vy(0.625));
      ctx.lineTo(ux(0.735), vy(0.625));
      ctx.lineTo(ux(0.735), vy(0.678));
      ctx.lineTo(ux(0.500), vy(0.712));
      ctx.lineTo(ux(0.265), vy(0.678));
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = rgbaStr(pal.acc, 0.98);
      ctx.lineWidth = 6.0;
      ctx.beginPath();
      ctx.moveTo(ux(0.275), vy(0.684));
      ctx.lineTo(ux(0.500), vy(0.718));
      ctx.lineTo(ux(0.725), vy(0.684));
      ctx.stroke();
      dctx.strokeStyle = satinCol; dctx.lineWidth = 3.5;
      dctx.beginPath(); dctx.moveTo(dux(0.275), dvy(0.684)); dctx.lineTo(dux(0.500), dvy(0.718)); dctx.lineTo(dux(0.725), dvy(0.684)); dctx.stroke();

      // Subtle Lumiose prism emblem centered on upper back
      drawLumioseCrest(0.500, 0.664, 24);
      ctx.restore();

      // Front angled welt pockets with accent trim & topstitching
      for (const s of [-1, 1]) {
        const u0 = 0.5 + s * 0.125, v0 = 0.295;
        const u1 = 0.5 + s * 0.188, v1 = 0.348;
        ctx.save();
        ctx.strokeStyle = rgbaStr(pal.foldShadow, 0.52);
        ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ux(u0), vy(v0)); ctx.lineTo(ux(u1), vy(v1)); ctx.stroke();
        ctx.strokeStyle = rgbaStr(pal.sec, 0.96);
        ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(ux(u0 - s * 0.004), vy(v0 + 0.002)); ctx.lineTo(ux(u1 - s * 0.004), vy(v1 + 0.002)); ctx.stroke();
        ctx.strokeStyle = rgbaStr(pal.acc, 0.92);
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(ux(u0 - s * 0.009), vy(v0 + 0.004)); ctx.lineTo(ux(u1 - s * 0.009), vy(v1 + 0.004)); ctx.stroke();
        ctx.restore();
        drawStitch([[u0 - s * 0.015, v0 + 0.006], [u1 - s * 0.015, v1 + 0.006]], rgbaStr(pal.stitchOnPri, 0.72), 1.4, [4, 3]);
        dctx.save(); dctx.globalAlpha = 0.60; dctx.strokeStyle = aoFoldCol; dctx.lineWidth = 3.5;
        dctx.beginPath(); dctx.moveTo(dux(u0), dvy(v0)); dctx.lineTo(dux(u1), dvy(v1)); dctx.stroke(); dctx.restore();
      }

      // Ribbed collar, ribbed waist hem, metallic front zipper & left-chest crest
      drawRibbedCollar(pal.sec, [252, 254, 255], pal.acc);
      drawHorizontalRibs(0.22, 0.78, 0.376, 0.414, pal.sec, [252, 254, 255], pal.acc);
      drawHorizontalRibs(0.22, 0.78, 0.878, 0.916, pal.sec, [252, 254, 255], pal.acc);
      drawFrontZipper(0.122, 0.398, 0.500, 0.500, 0.212);
      drawLumioseCrest(0.618, 0.205, 19);

    } else if (outfitId === 'parisian_trench') {
      // TAILORED PARISIAN DOUBLE-BREASTED TRENCH
      // Crisp cream inner blouse V-opening at center chest
      ctx.fillStyle = rgbaStr(pal.sec, 1);
      ctx.beginPath();
      ctx.moveTo(ux(0.42), vy(0.095)); ctx.lineTo(ux(0.58), vy(0.095));
      ctx.lineTo(ux(0.50), vy(0.235)); ctx.closePath(); ctx.fill();
      // Accent scarf/collar peek & structured double-breasted lapel edges
      for (const s of [-1, 1]) {
        ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.94), 1);
        ctx.beginPath();
        ctx.moveTo(ux(0.5 + s * 0.085), vy(0.10));
        ctx.lineTo(ux(0.5 + s * 0.135), vy(0.165));
        ctx.lineTo(ux(0.5 + s * 0.025), vy(0.235));
        ctx.closePath(); ctx.fill();
        drawStitch([[0.5 + s * 0.088, 0.105], [0.5 + s * 0.130, 0.165], [0.5 + s * 0.025, 0.232]], rgbaStr(pal.stitchOnPri, 0.7), 1.6);
      }
      // Double-breasted center seam & tortoiseshell/gold buttons
      ctx.strokeStyle = rgbaStr(pal.foldShadow, 0.48); ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(ux(0.525), vy(0.225)); ctx.lineTo(ux(0.525), vy(0.405)); ctx.stroke();
      for (const vBtn of [0.245, 0.295, 0.350]) {
        for (const uBtn of [0.460, 0.540]) {
          ctx.fillStyle = 'rgba(20,16,12,0.36)';
          ctx.beginPath(); ctx.arc(ux(uBtn) + 1.5, vy(vBtn) + 2, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#D9B66C';
          ctx.beginPath(); ctx.arc(ux(uBtn), vy(vBtn), 7.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#7A5628'; ctx.lineWidth = 1.6; ctx.stroke();
          dctx.fillStyle = metalCol; dctx.beginPath(); dctx.arc(dux(uBtn), dvy(vBtn), 4.0, 0, Math.PI * 2); dctx.fill();
        }
      }
      // Tailored waist belt & metallic buckle (front & back!)
      for (const yOff of [0.0, 0.50]) {
        const vb = yOff + 0.312;
        ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.88), 1);
        ctx.fillRect(ux(0.22), vy(vb), ux(0.56), vy(0.032));
        drawStitch([[0.225, vb + 0.005], [0.775, vb + 0.005]], rgbaStr(pal.stitchOnPri, 0.72), 1.5);
        drawStitch([[0.225, vb + 0.027], [0.775, vb + 0.027]], rgbaStr(pal.stitchOnPri, 0.72), 1.5);
        // Back storm shield yoke
        if (yOff > 0.25) {
          ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.94), 1);
          ctx.beginPath();
          ctx.moveTo(ux(0.25), vy(0.615)); ctx.lineTo(ux(0.75), vy(0.615));
          ctx.lineTo(ux(0.72), vy(0.705)); ctx.lineTo(ux(0.50), vy(0.725)); ctx.lineTo(ux(0.28), vy(0.705));
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = rgbaStr(pal.foldShadow, 0.42); ctx.lineWidth = 3; ctx.stroke();
        }
        drawSleeveTrim(yOff, false, scaleRgb(pal.pri, 0.86), pal.acc, null, false);
        drawSleeveTrim(yOff, true, scaleRgb(pal.pri, 0.86), pal.acc, null, false);
      }
      // Gold belt buckle at front center
      ctx.strokeStyle = '#E5C67D'; ctx.lineWidth = 4.5;
      ctx.strokeRect(ux(0.482), vy(0.312), ux(0.036), vy(0.032));
      dctx.fillStyle = metalCol; dctx.fillRect(dux(0.480), dvy(0.310), dux(0.040), dvy(0.036));
      drawRibbedCollar(pal.acc, pal.sec, null);

    } else if (outfitId === 'cyber_hoodie') {
      // TECHWEAR STREETWEAR COLOR-BLOCK HOODIE
      for (const yOff of [0.0, 0.50]) {
        // Bold upper-chest & sleeve techwear color block
        ctx.fillStyle = rgbaStr(pal.sec, 1);
        ctx.beginPath();
        ctx.moveTo(ux(0.02), vy(yOff + 0.08)); ctx.lineTo(ux(0.98), vy(yOff + 0.08));
        ctx.lineTo(ux(0.98), vy(yOff + 0.195));
        ctx.lineTo(ux(0.76), vy(yOff + 0.195));
        ctx.lineTo(ux(0.50), vy(yOff + 0.242));
        ctx.lineTo(ux(0.24), vy(yOff + 0.195));
        ctx.lineTo(ux(0.02), vy(yOff + 0.195));
        ctx.closePath(); ctx.fill();
        // Luminous neon accent chevron piping
        ctx.strokeStyle = rgbaStr(pal.acc, 1); ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(ux(0.24), vy(yOff + 0.198)); ctx.lineTo(ux(0.50), vy(yOff + 0.245)); ctx.lineTo(ux(0.76), vy(yOff + 0.198));
        ctx.stroke();
        dctx.strokeStyle = satinCol; dctx.lineWidth = 4.0;
        dctx.beginPath(); dctx.moveTo(dux(0.24), dvy(yOff + 0.198)); dctx.lineTo(dux(0.50), dvy(yOff + 0.245)); dctx.lineTo(dux(0.76), dvy(yOff + 0.198)); dctx.stroke();

        drawSleeveTrim(yOff, false, pal.pri, pal.acc, [240, 246, 255], true);
        drawSleeveTrim(yOff, true, pal.pri, pal.acc, [240, 246, 255], true);
      }
      // Front kangaroo pouch pocket with diagonal metallic tech zips
      ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.92), 1);
      ctx.beginPath();
      ctx.moveTo(ux(0.35), vy(0.288)); ctx.lineTo(ux(0.65), vy(0.288));
      ctx.lineTo(ux(0.69), vy(0.376)); ctx.lineTo(ux(0.31), vy(0.376));
      ctx.closePath(); ctx.fill();
      drawStitch([[0.352, 0.292], [0.648, 0.292]], rgbaStr(pal.stitchOnPri, 0.72), 1.6);
      for (const s of [-1, 1]) {
        ctx.strokeStyle = rgbaStr(pal.acc, 0.95); ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(ux(0.5 + s * 0.15), vy(0.292)); ctx.lineTo(ux(0.5 + s * 0.185), vy(0.368)); ctx.stroke();
        dctx.strokeStyle = metalCol; dctx.lineWidth = 2.6;
        dctx.beginPath(); dctx.moveTo(dux(0.5 + s * 0.15), dvy(0.292)); dctx.lineTo(dux(0.5 + s * 0.185), dvy(0.368)); dctx.stroke();
      }
      // Back cyber diamond emblem
      drawLumioseCrest(0.500, 0.700, 28);
      drawRibbedCollar(pal.pri, pal.acc, null);
      drawHorizontalRibs(0.22, 0.78, 0.376, 0.414, pal.pri, pal.acc, null);
      drawHorizontalRibs(0.22, 0.78, 0.878, 0.916, pal.pri, pal.acc, null);

    } else if (outfitId === 'preppy_vest') {
      // LUMIOSE ACADEMY LAYERED PREPPY VEST OVER CRISP OXFORD SHIRT!
      // White/cream Oxford shirt sleeves & inner shoulder yoke
      for (const yOff of [0.0, 0.50]) {
        ctx.fillStyle = rgbaStr(pal.sec, 1);
        ctx.fillRect(ux(0.02), vy(yOff + 0.08), ux(0.245), vy(0.18));
        ctx.fillRect(ux(0.735), vy(yOff + 0.08), ux(0.245), vy(0.18));
        // Subtle knit argyle diamond weave on vest torso
        ctx.save();
        ctx.strokeStyle = rgbaStr(mixRgb(pal.pri, pal.sec, 0.24), 0.34);
        ctx.lineWidth = 1.8;
        for (let u = 0.25; u <= 0.75; u += 0.062) {
          for (let v = yOff + 0.13; v <= yOff + 0.36; v += 0.056) {
            ctx.beginPath();
            ctx.moveTo(ux(u), vy(v - 0.026)); ctx.lineTo(ux(u + 0.028), vy(v));
            ctx.lineTo(ux(u), vy(v + 0.026)); ctx.lineTo(ux(u - 0.028), vy(v));
            ctx.closePath(); ctx.stroke();
          }
        }
        ctx.restore();
        // Shirt cuffs with clean white button fold
        drawSleeveTrim(yOff, false, pal.sec, pal.pri, null, false);
        drawSleeveTrim(yOff, true, pal.sec, pal.pri, null, false);
      }
      // Crisp white shirt V-neck collar inset + double-stripe varsity V-trim
      ctx.fillStyle = rgbaStr(pal.sec, 1);
      ctx.beginPath();
      ctx.moveTo(ux(0.405), vy(0.085)); ctx.lineTo(ux(0.595), vy(0.085));
      ctx.lineTo(ux(0.500), vy(0.232)); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(ux(0.405), vy(0.088)); ctx.lineTo(ux(0.500), vy(0.232)); ctx.lineTo(ux(0.595), vy(0.088)); ctx.stroke();
      ctx.strokeStyle = rgbaStr(pal.acc, 0.98); ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(ux(0.405), vy(0.088)); ctx.lineTo(ux(0.500), vy(0.232)); ctx.lineTo(ux(0.595), vy(0.088)); ctx.stroke();

      drawLumioseCrest(0.618, 0.212, 20);
      drawHorizontalRibs(0.22, 0.78, 0.374, 0.414, pal.pri, [255, 255, 255], pal.acc);
      drawHorizontalRibs(0.22, 0.78, 0.876, 0.916, pal.pri, [255, 255, 255], pal.acc);

    } else if (outfitId === 'atelier_cardigan') {
      // COZY PARISIAN RIB-KNIT CARDIGAN OVER LAYERED INNER TEE
      // Fine vertical sweater rib texture across torso & sleeves
      for (const yOff of [0.0, 0.50]) {
        for (let u = 0.04; u <= 0.96; u += 0.0075) {
          ctx.fillStyle = 'rgba(40,28,46,0.06)';
          ctx.fillRect(ux(u), vy(yOff + 0.08), 2.0, vy(0.33));
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(ux(u) + 2.2, vy(yOff + 0.08), 1.6, vy(0.33));
        }
        drawSleeveTrim(yOff, false, mixRgb(pal.pri, pal.sec, 0.35), pal.acc, null, false);
        drawSleeveTrim(yOff, true, mixRgb(pal.pri, pal.sec, 0.35), pal.acc, null, false);
      }
      // Layered cream inner tee V-placket + cardigan shawl border
      ctx.fillStyle = rgbaStr(pal.sec, 1);
      ctx.beginPath();
      ctx.moveTo(ux(0.425), vy(0.085)); ctx.lineTo(ux(0.575), vy(0.085));
      ctx.lineTo(ux(0.518), vy(0.255)); ctx.lineTo(ux(0.482), vy(0.255));
      ctx.closePath(); ctx.fill();
      // Vertical cardigan placket band + pearl/gold buttons
      ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.95), 1);
      ctx.fillRect(ux(0.482), vy(0.245), ux(0.036), vy(0.165));
      ctx.strokeStyle = rgbaStr(pal.acc, 0.75); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ux(0.425), vy(0.088)); ctx.lineTo(ux(0.482), vy(0.250)); ctx.lineTo(ux(0.482), vy(0.405)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ux(0.575), vy(0.088)); ctx.lineTo(ux(0.518), vy(0.250)); ctx.lineTo(ux(0.518), vy(0.405)); ctx.stroke();
      for (const vBtn of [0.268, 0.312, 0.356]) {
        ctx.fillStyle = '#F6DF9C';
        ctx.beginPath(); ctx.arc(ux(0.500), vy(vBtn), 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#B89452'; ctx.lineWidth = 1.4; ctx.stroke();
        dctx.fillStyle = metalCol; dctx.beginPath(); dctx.arc(dux(0.500), dvy(vBtn), 3.5, 0, Math.PI * 2); dctx.fill();
      }
      // Twin cozy patch pockets with contrast trim
      for (const uP of [0.315, 0.610]) {
        ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.96), 1);
        ctx.beginPath(); ctx.roundRect(ux(uP), vy(0.300), ux(0.075), vy(0.064), 8); ctx.fill();
        ctx.strokeStyle = rgbaStr(pal.acc, 0.85); ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(ux(uP), vy(0.304)); ctx.lineTo(ux(uP + 0.075), vy(0.304)); ctx.stroke();
        drawStitch([[uP + 0.004, 0.308], [uP + 0.004, 0.360], [uP + 0.071, 0.360], [uP + 0.071, 0.308]], rgbaStr(pal.stitchOnPri, 0.65), 1.4);
      }
      drawHorizontalRibs(0.22, 0.78, 0.376, 0.414, mixRgb(pal.pri, pal.sec, 0.25), pal.acc, null);
      drawHorizontalRibs(0.22, 0.78, 0.878, 0.916, mixRgb(pal.pri, pal.sec, 0.25), pal.acc, null);

    } else {
      // MOTO_LEATHER: ASYMMETRICAL BIKER JACKET WITH QUILTED SHOULDERS & CHROME ZIPS
      for (const yOff of [0.0, 0.50]) {
        // Quilted diamond shoulder armor panels on sleeves
        ctx.save();
        ctx.fillStyle = rgbaStr(scaleRgb(pal.pri, 0.88), 1);
        ctx.fillRect(ux(0.06), vy(yOff + 0.11), ux(0.20), vy(0.10));
        ctx.fillRect(ux(0.74), vy(yOff + 0.11), ux(0.20), vy(0.10));
        ctx.strokeStyle = rgbaStr(pal.acc, 0.55); ctx.lineWidth = 1.6;
        for (const uBase of [0.06, 0.74]) {
          for (let k = 0; k < 7; k++) {
            const u = uBase + k * 0.032;
            ctx.beginPath(); ctx.moveTo(ux(u), vy(yOff + 0.115)); ctx.lineTo(ux(u + 0.045), vy(yOff + 0.205)); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(ux(u + 0.045), vy(yOff + 0.115)); ctx.lineTo(ux(u), vy(yOff + 0.205)); ctx.stroke();
          }
        }
        ctx.restore();
        drawSleeveTrim(yOff, false, pal.sec, pal.acc, null, true);
        drawSleeveTrim(yOff, true, pal.sec, pal.acc, null, true);
      }
      // Crisp inner contrast tee collar peek
      ctx.fillStyle = rgbaStr(pal.sec, 1);
      ctx.beginPath();
      ctx.moveTo(ux(0.425), vy(0.088)); ctx.lineTo(ux(0.575), vy(0.088)); ctx.lineTo(ux(0.50), vy(0.182)); ctx.closePath(); ctx.fill();
      // Diagonal chrome biker zipper + angled chest zip pocket + chrome snaps
      drawFrontZipper(0.130, 0.398, 0.468, 0.518, 0.205);
      // Angled chest chrome pocket on viewer's right (left chest)
      ctx.strokeStyle = '#DCE4F0'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(ux(0.585), vy(0.215)); ctx.lineTo(ux(0.675), vy(0.195)); ctx.stroke();
      dctx.strokeStyle = metalCol; dctx.lineWidth = 3.0;
      dctx.beginPath(); dctx.moveTo(dux(0.585), dvy(0.215)); dctx.lineTo(dux(0.675), dvy(0.195)); dctx.stroke();
      // Lapel chrome snap studs
      for (const [us, vs] of [[0.428, 0.165], [0.575, 0.165], [0.375, 0.388], [0.625, 0.388]]) {
        ctx.fillStyle = '#E8EEF8'; ctx.beginPath(); ctx.arc(ux(us), vy(vs), 5.0, 0, Math.PI * 2); ctx.fill();
        dctx.fillStyle = metalCol; dctx.beginPath(); dctx.arc(dux(us), dvy(vs), 3.2, 0, Math.PI * 2); dctx.fill();
      }
      // Back racing accent band
      ctx.fillStyle = rgbaStr(pal.acc, 0.94);
      ctx.fillRect(ux(0.26), vy(0.665), ux(0.48), vy(0.022));
      drawHorizontalRibs(0.22, 0.78, 0.378, 0.412, scaleRgb(pal.pri, 0.85), pal.acc, null);
      drawHorizontalRibs(0.22, 0.78, 0.880, 0.914, scaleRgb(pal.pri, 0.85), pal.acc, null);
    }

    // 3. Hand-Painted Stylized Pokémon Z-A Cloth Tension Folds & Drape AO (Front & Back!)
    for (const yOff of [0.0, 0.50]) {
      // Radiating compression creases from armpits sweeping naturally across torso
      drawCrease(0.252, yOff + 0.218, 0.320, yOff + 0.242, 0.395, yOff + 0.258, 0.24, 5.5, false);
      drawCrease(0.256, yOff + 0.225, 0.312, yOff + 0.264, 0.365, yOff + 0.285, 0.19, 4.4, false);
      drawCrease(0.748, yOff + 0.218, 0.680, yOff + 0.242, 0.605, yOff + 0.258, 0.24, 5.5, false);
      drawCrease(0.744, yOff + 0.225, 0.688, yOff + 0.264, 0.635, yOff + 0.285, 0.19, 4.4, false);

      // Soft vertical gravity drape flutes near waist hem
      for (const [uF, tilt] of [[0.335, -0.012], [0.435, -0.005], [0.565, 0.005], [0.665, 0.012]]) {
        drawCrease(uF, yOff + 0.318, uF + tilt * 0.5, yOff + 0.352, uF + tilt, yOff + 0.378, 0.17, 6.2, false);
      }

      // Soft sleeve cap & underarm drape creases
      drawCrease(0.225, yOff + 0.206, 0.185, yOff + 0.182, 0.132, yOff + 0.168, 0.20, 4.2, true);
      drawCrease(0.775, yOff + 0.206, 0.815, yOff + 0.182, 0.868, yOff + 0.168, 0.20, 4.2, true);

      // Subtle underarm & side seam ambient occlusion
      for (const uSide of [0.238, 0.762]) {
        const sg = ctx.createRadialGradient(ux(uSide), vy(yOff + 0.22), 4, ux(uSide), vy(yOff + 0.22), 54);
        sg.addColorStop(0, rgbaStr(pal.foldShadow, 0.28));
        sg.addColorStop(1, rgbaStr(pal.foldShadow, 0));
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(ux(uSide), vy(yOff + 0.22), 54, 0, Math.PI * 2); ctx.fill();

        dctx.save(); dctx.globalAlpha = 0.42; dctx.fillStyle = aoSoftCol;
        dctx.beginPath(); dctx.arc(dux(uSide), dvy(yOff + 0.22), 24, 0, Math.PI * 2); dctx.fill();
        dctx.restore();
      }
    }

    // 4. Overlay Woven Micro-Fabric Grain + Original VRoid Mesh-Baked Creases!
    const grainKey = outfitId === 'moto_leather' ? 'leather'
      : (outfitId === 'atelier_cardigan' || outfitId === 'cyber_hoodie' || outfitId === 'preppy_vest') ? 'knit'
      : 'twill';
    if (this._clothPatterns?.[grainKey]) {
      ctx.save();
      ctx.globalAlpha = outfitId === 'moto_leather' ? 0.55 : 0.72;
      ctx.fillStyle = this._clothPatterns[grainKey];
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (this._topsShadingCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.58;
      ctx.drawImage(this._topsShadingCanvas, 0, 0, W, H);
      ctx.restore();
    }
  }

  _renderBottoms(dna) {
    const ctx = this.bottomsAlbedoCtx;
    const dctx = this.bottomsDetailCtx;
    const W = 1024, H = 1024;
    const DW = 512, DH = 512;
    const f = dna.fashion || {};
    const outfitId = f.outfitId || 'kalos_blouson';
    const isDenim = outfitId === 'kalos_blouson' || outfitId === 'cyber_hoodie' || outfitId === 'moto_leather';

    let baseRgb = hexToRgb(f.bottomsColor || '#3F5A7A', [63, 90, 122]);
    // Gentle floor lift so even very dark charcoal/black bottoms retain rich fabric visibility!
    const lum = baseRgb[0] * 0.299 + baseRgb[1] * 0.587 + baseRgb[2] * 0.114;
    if (lum < 48) {
      baseRgb = mixRgb(baseRgb, [56, 68, 92], 0.36);
    }
    const accRgb = hexToRgb(f.accentColor || '#00DCA8', [0, 220, 168]);
    const fadeRgb = mixRgb(baseRgb, [215, 228, 244], isDenim ? 0.26 : 0.14);
    const darkRgb = mixRgb(scaleRgb(baseRgb, 0.62), [22, 28, 52], 0.32);
    const stitchRgb = isDenim ? [226, 186, 114] : mixRgb(baseRgb, [238, 240, 246], 0.45);

    const ux = (u) => u * W;
    const vy = (v) => v * H;
    const dux = (u) => u * DW;
    const dvy = (v) => v * DH;

    const roughByte = isDenim ? 222 : 218;
    const aoFoldCol = `rgb(128, ${roughByte}, 0)`;
    const metalCol = 'rgb(255, 56, 224)';

    // 1. Base Fill (Albedo + Matte Cloth DetailMap)
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = rgbaStr(baseRgb, 1);
    ctx.fillRect(0, 0, W, H);

    dctx.globalCompositeOperation = 'source-over';
    dctx.globalAlpha = 1.0;
    dctx.fillStyle = `rgb(245, ${roughByte}, 0)`;
    dctx.fillRect(0, 0, DW, DH);

    // Subtle top-to-bottom fabric tone gradient inside active shorts UV (V=0.01..0.34)
    const vGrad = ctx.createLinearGradient(0, vy(0.05), 0, vy(0.34));
    vGrad.addColorStop(0.0, rgbaStr(darkRgb, 0.22));
    vGrad.addColorStop(0.35, 'rgba(255,255,255,0.03)');
    vGrad.addColorStop(0.84, 'rgba(255,255,255,0.00)');
    vGrad.addColorStop(1.0, rgbaStr(darkRgb, 0.28));
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, W, vy(0.36));

    // 2. Authentic Denim / Twill Thigh Wash Fade & Diagonal Hip Whiskers (Front U=0.25..0.46 & 0.54..0.75)
    for (const uC of [0.355, 0.645]) {
      const fg = ctx.createRadialGradient(ux(uC), vy(0.195), 14, ux(uC), vy(0.195), 98);
      fg.addColorStop(0, rgbaStr(fadeRgb, isDenim ? 0.42 : 0.18));
      fg.addColorStop(0.65, rgbaStr(fadeRgb, isDenim ? 0.16 : 0.06));
      fg.addColorStop(1, rgbaStr(fadeRgb, 0));
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.ellipse(ux(uC), vy(0.195), 88, 76, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Crisp diagonal hip-crease whiskers radiating from front fly
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const v0 = 0.148 + k * 0.022;
        ctx.strokeStyle = rgbaStr(fadeRgb, isDenim ? 0.26 : 0.12);
        ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ux(0.5 + s * 0.062), vy(v0));
        ctx.quadraticCurveTo(ux(0.5 + s * 0.115), vy(v0 + 0.012), ux(0.5 + s * 0.175), vy(v0 - 0.006));
        ctx.stroke();

        ctx.strokeStyle = rgbaStr(darkRgb, 0.26);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ux(0.5 + s * 0.062), vy(v0 + 0.005));
        ctx.quadraticCurveTo(ux(0.5 + s * 0.115), vy(v0 + 0.017), ux(0.5 + s * 0.175), vy(v0 - 0.001));
        ctx.stroke();
      }
    }

    // Helper: contrast double topstitching
    const drawBottomStitch = (pts, dash = [5, 3.5], width = 1.9) => {
      ctx.save();
      ctx.strokeStyle = rgbaStr(stitchRgb, 0.84);
      ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.setLineDash(dash);
      ctx.beginPath();
      pts.forEach(([u, v], i) => (i === 0 ? ctx.moveTo(ux(u), vy(v)) : ctx.lineTo(ux(u), vy(v))));
      ctx.stroke();
      ctx.restore();
    };

    // 3. Structured Waistband (V=0.048..0.095), 6 Belt Loops & Metallic Waist Button
    ctx.fillStyle = rgbaStr(scaleRgb(baseRgb, 0.90), 1);
    ctx.fillRect(0, vy(0.046), W, vy(0.049));
    // Waistband seam groove & AO
    ctx.strokeStyle = rgbaStr(darkRgb, 0.72); ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(0, vy(0.095)); ctx.lineTo(W, vy(0.095)); ctx.stroke();
    dctx.save(); dctx.globalAlpha = 0.65; dctx.strokeStyle = aoFoldCol; dctx.lineWidth = 3.0;
    dctx.beginPath(); dctx.moveTo(0, dvy(0.095)); dctx.lineTo(DW, dvy(0.095)); dctx.stroke(); dctx.restore();
    drawBottomStitch([[0.02, 0.056], [0.98, 0.056]]);
    drawBottomStitch([[0.02, 0.089], [0.98, 0.089]]);

    // 6 tailored belt loops aligned to VRoid's exact belt loop positions
    for (const uLoop of [0.160, 0.256, 0.376, 0.624, 0.744, 0.840]) {
      ctx.fillStyle = rgbaStr(darkRgb, 0.50);
      ctx.fillRect(ux(uLoop) - 8, vy(0.050), 19, vy(0.049));
      ctx.fillStyle = rgbaStr(mixRgb(baseRgb, fadeRgb, 0.24), 1);
      ctx.fillRect(ux(uLoop) - 7, vy(0.048), 14, vy(0.048));
      drawBottomStitch([[uLoop - 0.004, 0.052], [uLoop - 0.004, 0.092]], [3, 2], 1.3);
      drawBottomStitch([[uLoop + 0.004, 0.052], [uLoop + 0.004, 0.092]], [3, 2], 1.3);
    }

    // Metallic waist button & front J-stitch fly
    for (const uBtn of [0.435, 0.565]) {
      ctx.fillStyle = '#D9BE84';
      ctx.beginPath(); ctx.arc(ux(uBtn), vy(0.072), 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6E5328'; ctx.lineWidth = 2.0; ctx.stroke();
      dctx.fillStyle = metalCol; dctx.beginPath(); dctx.arc(dux(uBtn), dvy(0.072), 4.8, 0, Math.PI * 2); dctx.fill();
    }
    // Front fly J-stitch
    ctx.save();
    ctx.strokeStyle = rgbaStr(stitchRgb, 0.85); ctx.lineWidth = 2.0; ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(ux(0.578), vy(0.096)); ctx.lineTo(ux(0.578), vy(0.182));
    ctx.quadraticCurveTo(ux(0.578), vy(0.205), ux(0.552), vy(0.210));
    ctx.stroke();
    ctx.restore();

    // 4. Front Curved Pockets (Exact UV match: U=0.256..0.332 & U=0.668..0.744, V=0.095..0.180) + Metallic Rivets!
    for (const [uOut, uIn] of [[0.256, 0.336], [0.744, 0.664]]) {
      const dir = uIn > uOut ? 1 : -1;
      // Dark pocket shadow inside opening
      ctx.strokeStyle = rgbaStr(darkRgb, 0.78); ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(ux(uIn), vy(0.096));
      ctx.quadraticCurveTo(ux(uIn - dir * 0.010), vy(0.165), ux(uOut), vy(0.175));
      ctx.stroke();
      // Double pocket edge topstitching
      ctx.save();
      ctx.strokeStyle = rgbaStr(stitchRgb, 0.88); ctx.lineWidth = 1.9; ctx.setLineDash([4.5, 3]);
      for (const off of [0.005, 0.011]) {
        ctx.beginPath();
        ctx.moveTo(ux(uIn + dir * off), vy(0.098));
        ctx.quadraticCurveTo(ux(uIn - dir * (0.010 - off)), vy(0.168 + off * 0.5), ux(uOut), vy(0.178 + off * 0.9));
        ctx.stroke();
      }
      ctx.restore();
      // Pocket AO in detailMap
      dctx.save(); dctx.globalAlpha = 0.68; dctx.strokeStyle = aoFoldCol; dctx.lineWidth = 3.5;
      dctx.beginPath(); dctx.moveTo(dux(uIn), dvy(0.096)); dctx.quadraticCurveTo(dux(uIn - dir * 0.010), dvy(0.165), dux(uOut), dvy(0.175)); dctx.stroke(); dctx.restore();

      // Brushed copper/silver pocket rivets (high metalness!)
      for (const [ur, vr] of [[uIn + dir * 0.007, 0.104], [uOut + dir * 0.008, 0.172]]) {
        ctx.fillStyle = isDenim ? '#DFAC6C' : '#D4DCE8';
        ctx.beginPath(); ctx.arc(ux(ur), vy(vr), 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(30,22,14,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
        dctx.fillStyle = metalCol; dctx.beginPath(); dctx.arc(dux(ur), dvy(vr), 2.8, 0, Math.PI * 2); dctx.fill();
      }
    }

    // 5. Outseam Vertical Double Stitch + Tailored Back Patch Pockets (U=0.10..0.22 & 0.78..0.90)
    for (const uSeam of [0.256, 0.744]) {
      ctx.strokeStyle = rgbaStr(darkRgb, 0.55); ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(ux(uSeam), vy(0.095)); ctx.lineTo(ux(uSeam), vy(0.335)); ctx.stroke();
      drawBottomStitch([[uSeam - 0.004, 0.098], [uSeam - 0.004, 0.330]], [4, 3], 1.4);
      drawBottomStitch([[uSeam + 0.004, 0.098], [uSeam + 0.004, 0.330]], [4, 3], 1.4);
    }

    // Back V-yoke seam & pentagonal patch pockets with subtle Kalos accent V-stitch
    drawBottomStitch([[0.06, 0.116], [0.252, 0.104]], [5, 3], 1.7);
    drawBottomStitch([[0.748, 0.104], [0.94, 0.116]], [5, 3], 1.7);
    for (const [uL, uR] of [[0.105, 0.215], [0.785, 0.895]]) {
      const uM = (uL + uR) * 0.5;
      ctx.fillStyle = rgbaStr(scaleRgb(baseRgb, 0.94), 1);
      ctx.beginPath();
      ctx.moveTo(ux(uL), vy(0.132)); ctx.lineTo(ux(uR), vy(0.132));
      ctx.lineTo(ux(uR - 0.006), vy(0.212)); ctx.lineTo(ux(uM), vy(0.232)); ctx.lineTo(ux(uL + 0.006), vy(0.212));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgbaStr(darkRgb, 0.55); ctx.lineWidth = 2.4; ctx.stroke();
      drawBottomStitch([[uL + 0.004, 0.137], [uR - 0.004, 0.137], [uR - 0.009, 0.209], [uM, 0.227], [uL + 0.009, 0.209], [uL + 0.004, 0.137]], [4, 3], 1.6);
      // Signature Kalos arc stitch on back pocket
      ctx.strokeStyle = rgbaStr(isDenim ? stitchRgb : accRgb, 0.72); ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ux(uL + 0.010), vy(0.168));
      ctx.quadraticCurveTo(ux(uM), vy(0.194), ux(uR - 0.010), vy(0.168));
      ctx.stroke();
    }

    // 6. Crisp Cuffed Leg Hem Band (V=0.290..0.336) with Fold Highlight & Double Hem Stitch
    ctx.fillStyle = rgbaStr(mixRgb(baseRgb, fadeRgb, 0.22), 1);
    ctx.fillRect(0, vy(0.292), W, vy(0.048));
    // Recessed fold shadow at top of cuff roll
    ctx.strokeStyle = rgbaStr(darkRgb, 0.76); ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.moveTo(0, vy(0.292)); ctx.lineTo(W, vy(0.292)); ctx.stroke();
    // Crisp highlight ridge right below cuff crease
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, vy(0.297)); ctx.lineTo(W, vy(0.297)); ctx.stroke();
    drawBottomStitch([[0.02, 0.304], [0.98, 0.304]], [5, 3.5], 1.8);
    drawBottomStitch([[0.02, 0.324], [0.98, 0.324]], [5, 3.5], 1.6);
    dctx.save(); dctx.globalAlpha = 0.65; dctx.strokeStyle = aoFoldCol; dctx.lineWidth = 3.2;
    dctx.beginPath(); dctx.moveTo(0, dvy(0.292)); dctx.lineTo(DW, dvy(0.292)); dctx.stroke(); dctx.restore();

    // 7. Diagonal Selvedge Denim / Twill Weave Grain + Preserved VRoid Mesh-Baked Folds!
    const grain = this._clothPatterns?.[isDenim ? 'denim' : 'twill'];
    if (grain) {
      ctx.save();
      ctx.globalAlpha = isDenim ? 0.92 : 0.68;
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, W, vy(0.36));
      ctx.restore();
    }
    if (this._bottomsShadingCanvas) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.76;
      ctx.drawImage(this._bottomsShadingCanvas, 0, 0, W, H);
      ctx.restore();
    }
  }

  _renderShoes(dna) {
    const ctx = this.shoesAlbedoCtx;
    const dctx = this.shoesDetailCtx;
    const W = 1024, H = 1024;
    const DW = 512, DH = 512;
    const f = dna.fashion || {};

    const upperRgb = hexToRgb(f.shoesColor || '#EEF2F7', [238, 242, 247]);
    const upperLuma = upperRgb[0] * 0.299 + upperRgb[1] * 0.587 + upperRgb[2] * 0.114;
    const accRgb = hexToRgb(f.accentColor || '#00DCA8', [0, 220, 168]);
    const secRgb = hexToRgb(f.secondaryColor || '#178E88', [23, 142, 136]);

    // Clean two-tone sneaker palette: crisp white midsole ALWAYS pops off the floor!
    const midsoleRgb = [245, 247, 251];
    const treadRgb = [196, 202, 214];
    const overlayRgb = upperLuma > 170
      ? mixRgb(upperRgb, secRgb, 0.26)
      : mixRgb(upperRgb, [242, 246, 252], 0.18);
    const stripeRgb = accRgb;
    const laceRgb = upperLuma > 185 ? [252, 253, 255] : [246, 248, 252];
    const tongueRgb = upperLuma > 185 ? mixRgb(upperRgb, [255, 255, 255], 0.5) : [238, 242, 248];
    const stitchRgb = upperLuma > 160 ? mixRgb(scaleRgb(upperRgb, 0.72), [86, 98, 120], 0.4) : [236, 242, 250];

    const ux = (u) => u * W;
    const vy = (v) => v * H;
    const dux = (u) => u * DW;
    const dvy = (v) => v * DH;

    // 1. Pixel-Accurate Segmentation from VRoid's Shoes_01_CLOTH_base.png (512x512)
    //    Separates: upper leather, side racing stripe, white sculpted rubber midsole, tongue, footbed, outsole hex tread!
    if (this._shoesRefData) {
      const S = 512;
      const tmpC = createCanvas(S, S);
      const tCtx = tmpC.getContext('2d');
      const outImg = tCtx.createImageData(S, S);
      const detImg = dctx.createImageData(DW, DH);
      const src = this._shoesRefData.data;
      const dst = outImg.data;
      const det = detImg.data;

      for (let y = 0; y < S; y++) {
        const v = y / S;
        for (let x = 0; x < S; x++) {
          const u = x / S;
          const idx = (y * S + x) * 4;
          const r = src[idx], g = src[idx + 1], b = src[idx + 2];
          const lum = r * 0.299 + g * 0.587 + b * 0.114;

          let outCol = upperRgb;
          let aoB = 244, roughB = 148, metalB = 0;

          if (b - r > 22 && lum > 110 && lum < 210) {
            // Outside UV background padding -> fill with midsole off-white for clean mip bleeding
            outCol = midsoleRgb;
            roughB = 162;
          } else if (v < 0.092) {
            // Top ankle heel collar & pull-tab bar
            const isCenterTab = Math.abs(u - 0.5) < 0.025;
            outCol = isCenterTab ? stripeRgb : scaleRgb(upperRgb, 0.92);
            roughB = isCenterTab ? 112 : 168;
          } else if (v < 0.345 && u > 0.24 && u < 0.93) {
            // Hexagonal outsole tread -> preserve crisp hex texture relief
            const tScale = 0.72 + (lum / 255) * 0.34;
            outCol = scaleRgb(treadRgb, tScale);
            roughB = 196;
          } else if (v > 0.345 && v < 0.505 && u > 0.29 && u < 0.71) {
            // Inside shoe footbed / padded collar lining
            outCol = [242, 245, 250];
            roughB = 212;
          } else if (u > 0.425 && u < 0.575 && v > 0.500 && v < 0.805) {
            // Cushioned tongue & lace-box area
            const isLace = lum < 120 && v > 0.568;
            outCol = isLace ? laceRgb : tongueRgb;
            aoB = isLace ? 250 : 215;
            roughB = isLace ? 216 : 204;
          } else if (lum > 145) {
            // Distinguish Side Racing Stripe (V=0.585..0.700, inside V-upper) vs Sculpted Outer Rubber Midsole!
            const vDist = Math.abs(u - 0.5);
            const outerEdge = 0.455 - Math.max(0, v - 0.42) * 0.68;
            const isSideStripe = v > 0.585 && v < 0.700 && vDist > 0.068 && vDist < outerEdge - 0.055;
            const shade = 0.88 + (lum / 255) * 0.14;
            if (isSideStripe) {
              outCol = scaleRgb(stripeRgb, shade);
              roughB = 112; // Sleek satin/synthetic racing stripe
            } else {
              // Sculpted bright off-white rubber midsole!
              outCol = scaleRgb(midsoleRgb, shade);
              roughB = 160; // Clean matte-satin rubber
            }
          } else {
            // Main Sneaker Leather / Suede Upper (originally black in VRoid!)
            const relShade = Math.max(0.84, Math.min(1.06, 0.88 + (lum / 48.0) * 0.16));
            // Subtle two-tone toe-cap & heel quarter panel separation
            const isToeCap = v > 0.815 && Math.abs(u - 0.5) < 0.15;
            const isHeelPanel = v < 0.54 && Math.abs(u - 0.5) > 0.20;
            const panelCol = (isToeCap || isHeelPanel) ? overlayRgb : upperRgb;
            outCol = scaleRgb(panelCol, relShade);
            roughB = (isToeCap || isHeelPanel) ? 186 : 144; // Suede toe/heel overlay vs supple leather upper!
          }

          dst[idx] = clampByte(outCol[0]);
          dst[idx + 1] = clampByte(outCol[1]);
          dst[idx + 2] = clampByte(outCol[2]);
          dst[idx + 3] = 255;

          det[idx] = aoB;
          det[idx + 1] = roughB;
          det[idx + 2] = metalB;
          det[idx + 3] = 255;
        }
      }
      tCtx.putImageData(outImg, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1.0;
      ctx.drawImage(tmpC, 0, 0, W, H);
      dctx.putImageData(detImg, 0, 0);
    } else {
      ctx.fillStyle = rgbaStr(upperRgb, 1);
      ctx.fillRect(0, 0, W, H);
      dctx.fillStyle = 'rgb(245, 148, 0)';
      dctx.fillRect(0, 0, DW, DH);
    }

    // 2. Crisp Vector Sneaker Details at 1024px: Mudguard Stitch, Woven Laces, Metallic Eyelets & Foxing Seam!
    // Supple leather micro-grain across upper
    if (this._clothPatterns?.leather) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = this._clothPatterns.leather;
      ctx.fillRect(ux(0.10), vy(0.32), ux(0.80), vy(0.62));
      ctx.restore();
    }

    // Dark recessed sole-foxing shadow groove + crisp white midsole highlight along outer V boundary
    ctx.save();
    ctx.strokeStyle = 'rgba(22,28,44,0.42)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(ux(0.115), vy(0.382));
    ctx.lineTo(ux(0.365), vy(0.875));
    ctx.quadraticCurveTo(ux(0.500), vy(0.958), ux(0.635), vy(0.875));
    ctx.lineTo(ux(0.885), vy(0.382));
    ctx.stroke();

    // Accent stabilizer clip on outer midsole sides
    ctx.strokeStyle = rgbaStr(stripeRgb, 0.94);
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ux(0.128), vy(0.455)); ctx.lineTo(ux(0.188), vy(0.568)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ux(0.872), vy(0.455)); ctx.lineTo(ux(0.812), vy(0.568)); ctx.stroke();

    // Curved toe-cap mudguard double topstitching
    ctx.strokeStyle = rgbaStr(stitchRgb, 0.78);
    ctx.lineWidth = 2.0; ctx.setLineDash([5, 3.5]);
    ctx.beginPath();
    ctx.moveTo(ux(0.370), vy(0.855));
    ctx.quadraticCurveTo(ux(0.500), vy(0.790), ux(0.630), vy(0.855));
    ctx.stroke();
    // Side racing stripe crisp border topstitch
    for (const vLine of [0.600, 0.684]) {
      ctx.beginPath(); ctx.moveTo(ux(0.22), vy(vLine)); ctx.lineTo(ux(0.43), vy(vLine)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ux(0.57), vy(vLine)); ctx.lineTo(ux(0.78), vy(vLine)); ctx.stroke();
    }
    ctx.restore();

    // Clean crisscrossed flat woven sneaker laces + cast shadows + 10 gleaming metallic silver eyelets!
    const eyeletVs = [0.588, 0.626, 0.664, 0.702, 0.740, 0.774];
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < eyeletVs.length - 1; i++) {
      const v0 = eyeletVs[i], v1 = eyeletVs[i + 1];
      for (const [uA, uB] of [[0.448, 0.552], [0.552, 0.448]]) {
        // Soft cast shadow on mesh tongue
        ctx.strokeStyle = 'rgba(18,24,42,0.34)';
        ctx.lineWidth = 10.5;
        ctx.beginPath(); ctx.moveTo(ux(uA), vy(v0) + 3); ctx.lineTo(ux(uB), vy(v1) + 3); ctx.stroke();
        // Crisp woven flat lace
        ctx.strokeStyle = rgbaStr(laceRgb, 1);
        ctx.lineWidth = 7.6;
        ctx.beginPath(); ctx.moveTo(ux(uA), vy(v0)); ctx.lineTo(ux(uB), vy(v1)); ctx.stroke();
        // Subtle lace weave center seam
        ctx.strokeStyle = 'rgba(180,192,212,0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(ux(uA), vy(v0)); ctx.lineTo(ux(uB), vy(v1)); ctx.stroke();
      }
    }
    // Metallic silver eyelets (high metalness in detailMap!)
    const metalCol = 'rgb(255, 50, 228)';
    for (const ev of eyeletVs) {
      for (const eu of [0.444, 0.556]) {
        ctx.fillStyle = '#4B5568';
        ctx.beginPath(); ctx.arc(ux(eu), vy(ev), 7.4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#EEF3FA';
        ctx.lineWidth = 3.0;
        ctx.stroke();
        dctx.fillStyle = metalCol;
        dctx.beginPath(); dctx.arc(dux(eu), dvy(ev), 4.2, 0, Math.PI * 2); dctx.fill();
      }
    }
    // Woven tongue brand tag at top of tongue (U=0.50, V=0.552)
    ctx.fillStyle = rgbaStr(stripeRgb, 0.96);
    ctx.beginPath(); ctx.roundRect(ux(0.468), vy(0.540), ux(0.064), vy(0.024), 4); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.restore();
  }

  dispose() {
    this.faceAlbedoTex?.dispose();
    this.faceSpecTex?.dispose();
    this.bodyAlbedoTex?.dispose();
    this.eyeIrisTex?.dispose();
    this.eyeEmissiveTex?.dispose();
    this.lashTex?.dispose();
    this.browTex?.dispose();
    this.topsAlbedoTex?.dispose();
    this.topsDetailTex?.dispose();
    this.bottomsAlbedoTex?.dispose();
    this.bottomsDetailTex?.dispose();
    this.shoesAlbedoTex?.dispose();
    this.shoesDetailTex?.dispose();
    this._dirty.clear();
  }
}
