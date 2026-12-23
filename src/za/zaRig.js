// Dafeng Roam — Native @pixiv/three-vrm Showcase Anime Character Rig Controller
// 100% offline CSP-safe GLTFLoader.parse + VRMLoaderPlugin + native MToon cel-shading
// Supports all 4 CC0 1.0 Japanese anime VRM heroes (VRM 1.0 & VRM 0.x) with unified +Z canonical posing,
// SpringBone hair/skirt physics, natural expressions, 3D layered accessories, and hot model swapping.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import {
  DEFAULT_DNA,
  SHOWCASE_HEROES,
  cloneDNA,
  normalizeDNA,
  getShowcaseHeroById,
  getSkinToneById,
} from './zaCatalog.js';
import { ZAAccessoryManager } from './zaAccessories.js';
import { ZA_SHOWCASE_MODELS, decodeGzB64 } from '../zaShowcase.asset.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const DEG2RAD = Math.PI / 180;

// Shared module-level decompressed GLB ArrayBuffer cache per hero modelId
const _heroRawMap = new Map(ZA_SHOWCASE_MODELS.map((m) => [m.id, m]));
const _heroBufferCache = new Map();
let _bufferPrewarmScheduled = false;

function scheduleIdle(fn, delayMs = 0) {
  let timerId = 0;
  let idleId = 0;
  let cancelled = false;
  const runIdle = () => {
    if (cancelled) return;
    if (typeof requestIdleCallback === 'function') {
      idleId = requestIdleCallback(() => {
        if (!cancelled) fn();
      }, { timeout: 1200 });
    } else {
      timerId = setTimeout(() => {
        if (!cancelled) fn();
      }, 16);
    }
  };
  if (delayMs > 0) {
    timerId = setTimeout(runIdle, delayMs);
  } else {
    runIdle();
  }
  return () => {
    cancelled = true;
    if (timerId) clearTimeout(timerId);
    if (idleId && typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId);
  };
}

function getHeroArrayBuffer(modelId) {
  const entry = _heroRawMap.get(modelId) || ZA_SHOWCASE_MODELS[0];
  const key = entry.id;
  if (!_heroBufferCache.has(key)) {
    _heroBufferCache.set(key, decodeGzB64(entry.gzB64));
  }
  return _heroBufferCache.get(key);
}

// Staggered background idle pre-decompression of remaining hero gzip buffers
export function prewarmHeroBuffers(excludeId = null, staggerMs = 350) {
  if (_bufferPrewarmScheduled) return;
  _bufferPrewarmScheduled = true;
  const queue = ZA_SHOWCASE_MODELS
    .map((m) => m.id)
    .filter((id) => id !== excludeId && !_heroBufferCache.has(id));

  let idx = 0;
  const step = () => {
    if (idx >= queue.length) return;
    const nextId = queue[idx++];
    if (!_heroBufferCache.has(nextId)) {
      try {
        getHeroArrayBuffer(nextId);
      } catch {}
    }
    if (idx < queue.length) {
      scheduleIdle(step, staggerMs);
    }
  };
  if (queue.length > 0) scheduleIdle(step, staggerMs);
}

function parseGlbBuffer(loader, arrayBuffer) {
  return new Promise((resolve, reject) => {
    // Pass a sliced copy so cached ArrayBuffer stays intact across studio & world instances
    const buf = arrayBuffer.slice(0);
    loader.parse(buf, '', resolve, reject);
  });
}

// Gentle, natural anime expression presets for VRM 1.0 & VRM 0.x expressionManager
// DEFAULT = neutral (bright, natural, eyes fully open).
// smile uses happy = 0.32 so eyes stay bright/open and mouth never stretches awkwardly.
const VRM_EXPRESSION_PRESETS = {
  neutral: {},
  natural: {},
  smile: { happy: 0.32 },
  laugh: { happy: 0.56, aa: 0.16 },
  wink: { blinkLeft: 1.0, happy: 0.24 },
  soft: { relaxed: 0.40, happy: 0.14 },
  gentle: { relaxed: 0.40, happy: 0.14 },
  cool: { relaxed: 0.18, angry: 0.14 },
  confident: { relaxed: 0.18, angry: 0.14 },
  surprised: { surprised: 0.58 },
  battle: { angry: 0.55 },
};

const MANAGED_EXPR_KEYS = [
  'happy', 'angry', 'sad', 'relaxed', 'surprised', 'aa', 'blink', 'blinkLeft', 'blinkRight',
];

function isFacialDetailMaterial(matName) {
  return /(EyeIris|EyeWhite|EyeHighlight|EyeExtra|FaceEyeline|FaceEyelash|FaceBrow|Face_Blush|Face_Marks|Face_Patch|FaceMouth)/i.test(matName || '');
}

// Classify each VRM material into tintable channels while preserving authentic MToon cel-shading
function classifyMaterialRole(matName, modelId) {
  const n = matName || '';
  if (/EyeIris/i.test(n)) return 'eyes';
  if (/Shoes_01_CLOTH/i.test(n)) return 'shoes';
  if (
    !isFacialDetailMaterial(n) &&
    /(Face_00_SKIN|Body_00_SKIN|_SKIN(?:\b|\s|\()|Skin)/i.test(n) &&
    !/(HAIR|CLOTH|EYE|BROW|LASH|MOUTH|BLUSH)/i.test(n)
  ) {
    return 'skin';
  }

  if (modelId === 'pink_street') {
    if (/HairBack|_HAIR_01|_HAIR_02/i.test(n)) return 'hair';
    if (/^(Puffer_Shell|Puffer_Lining|Cardigan_Knit)$/i.test(n)) return 'outfit';
    return 'other';
  }
  if (modelId === 'shino_campus') {
    // Exclude HAIR_02 (signature blue hair clip) so hair tinting never discolors the clip
    if (/HairBack|_HAIR_01/i.test(n)) return 'hair';
    if (/Tops_01_CLOTH/i.test(n)) return 'outfit';
    return 'other';
  }
  if (modelId === 'victoria_idol') {
    // Exclude HAIR_03 (emerald ribbon) so hair tinting preserves her iconic ribbon
    if (/HairBack|_HAIR_01|_HAIR_02/i.test(n)) return 'hair';
    if (/Tops_01_CLOTH/i.test(n)) return 'outfit';
    return 'other';
  }
  // fumiriya_boy & generic VRoid fallback
  if (/HairBack|_HAIR_01|_HAIR_02/i.test(n)) return 'hair';
  if (/Tops_01_CLOTH/i.test(n)) return 'outfit';
  return 'other';
}

// Per-hero canonical accessory fit tweaks (keeps 3D accessories clear of thicker outfits/proportions)
const HERO_ACCESSORY_FIT = {
  pink_street:   { headScale: 1.00, chestScale: [1.07, 1.0, 1.12], chestOffsetY: 0.004, jetpackZ: -0.175 },
  shino_campus:  { headScale: 1.00, chestScale: [1.00, 1.0, 1.00], chestOffsetY: 0.0,   jetpackZ: -0.148 },
  fumiriya_boy:  { headScale: 1.06, chestScale: [1.10, 1.04, 1.08], chestOffsetY: 0.012, jetpackZ: -0.168 },
  victoria_idol: { headScale: 1.02, chestScale: [1.00, 1.0, 1.00], chestOffsetY: 0.0,   jetpackZ: -0.148 },
};

export function createZACharacter(initialDNA = DEFAULT_DNA, opts = {}) {
  const onModelState = typeof opts.onModelState === 'function' ? opts.onModelState : null;
  const group = new THREE.Group();
  group.name = opts.name || 'ZACharacterRoot';

  const vrmContainer = new THREE.Group();
  vrmContainer.name = 'ZAVrmContainer';
  group.add(vrmContainer);

  let disposed = false;
  let initialized = false;
  let currentDNA = normalizeDNA(initialDNA);
  let loadedModelId = null;
  let modelLoadToken = 0;

  // Official @pixiv/three-vrm loader (includes MToonMaterialLoaderPlugin + VRMMaterialsV0CompatPlugin)
  const vrmLoader = new GLTFLoader();
  vrmLoader.register((parser) => new VRMLoaderPlugin(parser));

  // Per-rig parsed VRM cache so switching heroes is instant (<1ms, zero re-parsing, zero GC freeze)
  const _vrmCache = new Map();
  const _inFlightLoads = new Map();
  let cancelPrewarm = null;

  // Active VRM instance & canonical anchors
  let vrm = null;
  let vrmScene = null;
  let isVrm0 = false;
  let headBone = null;
  let headCanonicalAnchor = null;
  let chestCanonicalAnchor = null;
  let jetpackAnchor = null;
  let pendingJetpackObj = null;
  let jetpackEquipped = false;
  let accessoryManager = null;

  // Material snapshots & shoe meshes for the active VRM
  let tintGroups = { skin: [], hair: [], outfit: [], eyes: [] };
  let shoesMeshes = [];

  // Height & grounding metrics
  let rawModelHeight = 1.65;
  let baseScale = 1.0;
  let baseGroundY = 0;
  let headY = 1.48;
  let totalHeight = 1.66;

  // Expression & blink state (DEFAULT = neutral)
  let activeExpr = currentDNA.expression || 'neutral';
  let activeExprAmt = 1.0;
  const exprWeights = {};
  for (const k of MANAGED_EXPR_KEYS) exprWeights[k] = 0;

  let blinkWeight = 0;
  let blinkTimer = 2.4 + Math.random() * 2.2;
  let blinkPhase = 0;
  let blinkProgress = 0;
  let pendingDoubleBlink = false;

  // Gaze & animation state
  let curHeadYaw = 0;
  let curHeadPitch = 0;
  let curEyeYaw = 0;
  let curEyePitch = 0;
  let saccadeTimer = 1.6;
  const saccadeTarget = new THREE.Vector2();
  const saccadeCurrent = new THREE.Vector2();

  // Athletic 4-phase jump + 0.22s landing cushion state
  let wasAir = false;
  let jumpBlend = 0;
  let landSquash = 0;
  let animElapsed = 0;
  let lastPoseName = 'neutral';

  // Reusable math temporaries (zero per-frame allocations)
  const _tmpVec = new THREE.Vector3();
  const _tmpBox = new THREE.Box3();
  const _tintCol = new THREE.Color();
  const _shadeTarget = new THREE.Color();

  // -------------------------------------------------------------------------
  // Official @pixiv/three-vrm Normalized Bone Helpers
  // Unified canonical input space: facing +Z, +X = character LEFT, -X = RIGHT, +Y = UP.
  // For VRM 0.x (native -Z facing, rotated PI via VRMUtils.rotateVRM0), conjugate
  // local Euler rotations by R_y(PI): (rx, ry, rz) -> (-rx, +ry, -rz) for any Euler order!
  // -------------------------------------------------------------------------
  function normBone(name) {
    return vrm?.humanoid?.getNormalizedBoneNode(name) || null;
  }

  function rawBone(name) {
    return vrm?.humanoid?.getRawBoneNode(name) || null;
  }

  function setBoneRot(name, rx, ry, rz, order = 'XYZ') {
    const node = normBone(name);
    if (!node) return;
    if (node.rotation.order !== order) node.rotation.order = order;
    if (isVrm0) {
      node.rotation.set(-rx, ry, -rz);
    } else {
      node.rotation.set(rx, ry, rz);
    }
  }

  function resetNormalizedPose() {
    if (!vrm?.humanoid) return;
    vrm.humanoid.resetNormalizedPose();
    const lUA = normBone('leftUpperArm');
    const rUA = normBone('rightUpperArm');
    if (lUA) lUA.rotation.order = 'XYZ';
    if (rUA) rUA.rotation.order = 'XYZ';
  }

  function curlFingers(side, sign, amount = 1.0) {
    const names = ['Index', 'Middle', 'Ring', 'Little'];
    for (let i = 0; i < names.length; i++) {
      const f = names[i];
      const extra = i * 0.05;
      setBoneRot(`${side}${f}Proximal`, 0, 0, sign * (0.20 + extra) * amount);
      setBoneRot(`${side}${f}Intermediate`, 0, 0, sign * (0.26 + extra) * amount);
      setBoneRot(`${side}${f}Distal`, 0, 0, sign * (0.16 + extra * 0.5) * amount);
    }
    setBoneRot(`${side}ThumbProximal`, 0.12 * amount, sign * 0.18 * amount, sign * 0.12 * amount);
    setBoneRot(`${side}ThumbDistal`, 0, 0, sign * 0.18 * amount);
  }

  function setPeaceFingers(side, sign) {
    setBoneRot(`${side}IndexProximal`, 0, sign * -0.10, sign * 0.04);
    setBoneRot(`${side}IndexIntermediate`, 0, 0, 0);
    setBoneRot(`${side}IndexDistal`, 0, 0, 0);
    setBoneRot(`${side}MiddleProximal`, 0, sign * 0.12, sign * 0.04);
    setBoneRot(`${side}MiddleIntermediate`, 0, 0, 0);
    setBoneRot(`${side}MiddleDistal`, 0, 0, 0);
    for (const f of ['Ring', 'Little']) {
      setBoneRot(`${side}${f}Proximal`, 0, 0, sign * 1.15);
      setBoneRot(`${side}${f}Intermediate`, 0, 0, sign * 1.25);
      setBoneRot(`${side}${f}Distal`, 0, 0, sign * 0.85);
    }
    setBoneRot(`${side}ThumbProximal`, 0.35, sign * 0.55, sign * 0.45);
    setBoneRot(`${side}ThumbDistal`, 0, 0, sign * 0.65);
  }

  // -------------------------------------------------------------------------
  // Native MToon Material Snapshot & Non-Destructive Subtle Color Tinting
  // -------------------------------------------------------------------------
  function indexVrmMaterials(root, modelId) {
    const groups = { skin: [], hair: [], outfit: [], eyes: [] };
    const shoes = [];
    const seen = new Set();

    root.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.frustumCulled = false;

      const matList = Array.isArray(obj.material) ? obj.material : [obj.material];
      let hasShoesMat = false;
      let isFaceDetail = false;

      for (const mat of matList) {
        if (!mat) continue;
        const name = mat.name || '';
        const role = classifyMaterialRole(name, modelId);
        if (role === 'shoes') hasShoesMat = true;
        if (isFacialDetailMaterial(name)) isFaceDetail = true;

        if (!seen.has(mat)) {
          seen.add(mat);
          if (role === 'skin' || role === 'hair' || role === 'outfit' || role === 'eyes') {
            groups[role].push({
              mat,
              origColor: mat.color ? mat.color.clone() : new THREE.Color(1, 1, 1),
              origShade: mat.shadeColorFactor ? mat.shadeColorFactor.clone() : null,
            });
          }
        }
      }

      if (hasShoesMat) shoes.push(obj);
      obj.castShadow = !isFaceDetail;
      obj.receiveShadow = !isFaceDetail;
    });

    return { tintGroups: groups, shoesMeshes: shoes };
  }

  function applyTintChannel(entries, hex, isOriginal) {
    if (!entries || entries.length === 0) return;
    const untinted = isOriginal || !hex || hex.toUpperCase() === '#FFFFFF';
    if (!untinted) _tintCol.set(hex);

    for (let i = 0; i < entries.length; i++) {
      const { mat, origColor, origShade } = entries[i];
      if (!mat.color) continue;
      if (untinted) {
        mat.color.copy(origColor);
        if (origShade && mat.shadeColorFactor) mat.shadeColorFactor.copy(origShade);
        continue;
      }

      const origLum = origColor.r * 0.299 + origColor.g * 0.587 + origColor.b * 0.114;
      if (origLum > 0.52) {
        // Texture-driven MToon material: preserve texture gradients & cel depth with soft multiply
        mat.color.copy(origColor).multiply(_tintCol).lerp(origColor, 0.10);
        if (origShade && mat.shadeColorFactor) {
          mat.shadeColorFactor.copy(origShade).multiply(_tintCol).lerp(origShade, 0.14);
        }
      } else {
        // Material-factor-driven dark MToon material (e.g. black/dark hair): smooth hue shift
        mat.color.copy(origColor).lerp(_tintCol, 0.78);
        if (origShade && mat.shadeColorFactor) {
          _shadeTarget.copy(_tintCol).multiplyScalar(0.68);
          mat.shadeColorFactor.copy(origShade).lerp(_shadeTarget, 0.75);
        }
      }
    }
  }

  // Gentle, natural non-destructive skin tone tinting ('original' stays 100% #ffffff untinted)
  function applySkinTone(skinToneId) {
    const entries = tintGroups.skin;
    if (!entries || entries.length === 0) return;
    const tone = getSkinToneById(skinToneId);
    const untinted = !tone || tone.isOriginal || tone.id === 'original';

    if (!untinted) {
      _tintCol.set(tone.tint || '#FFFFFF');
      _shadeTarget.set(tone.shadeTint || tone.tint || '#FFFFFF');
    }

    for (let i = 0; i < entries.length; i++) {
      const { mat, origColor, origShade } = entries[i];
      if (!mat.color) continue;
      if (untinted) {
        mat.color.copy(origColor);
        if (origShade && mat.shadeColorFactor) mat.shadeColorFactor.copy(origShade);
        continue;
      }
      // Subtle skin multiply keeps natural cheek blush & anime cel transitions clean
      mat.color.copy(origColor).multiply(_tintCol);
      if (origShade && mat.shadeColorFactor) {
        mat.shadeColorFactor.copy(origShade).multiply(_shadeTarget);
      }
    }
  }

  function applyAllMaterialTints(dna) {
    const b = dna.base || {};
    const h = dna.hair || {};
    const f = dna.fashion || {};
    const e = dna.eyes || {};
    applySkinTone(b.skinToneId);
    applyTintChannel(tintGroups.hair, h.baseColor, h.tintId === 'original');
    applyTintChannel(tintGroups.outfit, f.primaryColor, f.tintId === 'original');
    applyTintChannel(tintGroups.eyes, e.leftPrimaryColor, e.tintId === 'original');
  }

  // -------------------------------------------------------------------------
  // Canonical Anchors for Accessories & Jetpack (Immune to VRM 0.x & group yaw)
  // -------------------------------------------------------------------------
  function createCanonicalAnchors(targetVrm, targetScene, targetIsVrm0, modelId) {
    const fit = HERO_ACCESSORY_FIT[modelId] || HERO_ACCESSORY_FIT.pink_street;
    const getNorm = (n) => targetVrm?.humanoid?.getNormalizedBoneNode(n) || null;
    const getRaw = (n) => targetVrm?.humanoid?.getRawBoneNode(n) || null;

    const entryHeadBone = getNorm('head') || getRaw('head') || targetScene;
    const upperChestNode =
      getNorm('upperChest') ||
      getNorm('chest') ||
      getRaw('upperChest') ||
      getRaw('chest') ||
      targetScene;

    const entryHeadAnchor = new THREE.Group();
    entryHeadAnchor.name = 'ZAHeadCanonicalAnchor';
    entryHeadAnchor.rotation.set(0, targetIsVrm0 ? Math.PI : 0, 0);
    entryHeadAnchor.scale.setScalar(fit.headScale);
    entryHeadBone.add(entryHeadAnchor);

    const entryChestAnchor = new THREE.Group();
    entryChestAnchor.name = 'ZAChestCanonicalAnchor';
    entryChestAnchor.rotation.set(0, targetIsVrm0 ? Math.PI : 0, 0);
    entryChestAnchor.position.set(0, fit.chestOffsetY, 0);
    entryChestAnchor.scale.set(fit.chestScale[0], fit.chestScale[1], fit.chestScale[2]);
    upperChestNode.add(entryChestAnchor);

    const entryJetpackAnchor = new THREE.Group();
    entryJetpackAnchor.name = 'ZAJetpackAnchor';
    entryJetpackAnchor.position.set(0, 0.032, fit.jetpackZ);
    // Align jetpackModel (+Z = rear pods/nozzles, -Z = front harness) with +Z-facing canonical VRM chest
    entryJetpackAnchor.rotation.set(0, Math.PI, 0);
    entryChestAnchor.add(entryJetpackAnchor);

    const entryAccessoryManager = new ZAAccessoryManager();
    entryAccessoryManager.attach(entryHeadAnchor, entryChestAnchor, null);

    return {
      headBone: entryHeadBone,
      headCanonicalAnchor: entryHeadAnchor,
      chestCanonicalAnchor: entryChestAnchor,
      jetpackAnchor: entryJetpackAnchor,
      accessoryManager: entryAccessoryManager,
    };
  }

  function applyAccessories(dna) {
    if (!accessoryManager) return;
    // Always disable legacy dummy collar stubs (outfitId: 'none') so authentic 3D outfits stay clean
    const safeDna = {
      base: {
        frameBuild: dna.base?.frameBuild || 0,
        sculpt: { headWidth: 0 },
      },
      fashion: {
        ...(dna.fashion || {}),
        outfitId: 'none',
      },
    };
    accessoryManager.applyFashion(safeDna, null);
  }

  // -------------------------------------------------------------------------
  // Height Normalization, Subtle Body Frame Build & Strict y = 0 Grounding
  // -------------------------------------------------------------------------
  function applyScaleAndGrounding(dna) {
    if (!vrmScene) return;
    const hero = getShowcaseHeroById(loadedModelId || dna.modelId);
    const heightScale = clamp(Number(dna.base?.heightScale ?? 1.0), 0.92, 1.08);
    const frameBuild = clamp(Number(dna.base?.frameBuild ?? 0.0), -0.25, 0.25);

    const desiredH = (hero?.targetHeight || 1.66) * heightScale;
    baseScale = clamp(desiredH / Math.max(1.25, rawModelHeight), 0.78, 1.22);

    // Apply height scale uniformly on Y, and subtle natural frame width on X/Z
    const sx = baseScale * (1 + frameBuild * 0.22);
    const sy = baseScale;
    const sz = baseScale * (1 + frameBuild * 0.14);
    vrmContainer.scale.set(sx, sy, sz);
    vrmContainer.position.set(0, 0, 0);
    vrmScene.position.set(0, 0, 0);
    group.updateMatrixWorld(true);

    // Sample skinned shoe vertices (fallback full vrmScene) to ground soles strictly at y = 0
    _tmpBox.makeEmpty();
    const targets = shoesMeshes.length > 0 ? shoesMeshes : [vrmScene];
    for (const mesh of targets) {
      if (mesh.isSkinnedMesh && mesh.geometry?.attributes?.position && typeof mesh.getVertexPosition === 'function') {
        const count = mesh.geometry.attributes.position.count;
        const step = Math.max(1, Math.floor(count / 320));
        for (let i = 0; i < count; i += step) {
          mesh.getVertexPosition(i, _tmpVec);
          _tmpVec.applyMatrix4(mesh.matrixWorld);
          _tmpBox.expandByPoint(_tmpVec);
        }
      } else {
        _tmpBox.expandByObject(mesh);
      }
    }

    const groupWorldY = group.getWorldPosition(_tmpVec).y;
    if (!_tmpBox.isEmpty() && Number.isFinite(_tmpBox.min.y)) {
      baseGroundY = -(_tmpBox.min.y - groupWorldY);
      vrmContainer.position.y = baseGroundY;
    }
    group.updateMatrixWorld(true);

    if (headBone) {
      headBone.getWorldPosition(_tmpVec);
      headY = (_tmpVec.y - groupWorldY) + 0.065 * baseScale;
    }
    totalHeight = rawModelHeight * baseScale;
  }

  // Measure detached VRM height safely without touching vrmContainer or disturbing the visible hero
  function measureDetachedModelHeight(sceneObj) {
    if (!sceneObj) return 1.65;
    sceneObj.position.set(0, 0, 0);
    sceneObj.scale.setScalar(1);
    sceneObj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(sceneObj);
    if (!box.isEmpty() && Number.isFinite(box.max.y - box.min.y)) {
      return clamp(box.max.y - box.min.y, 1.30, 2.20);
    }
    return 1.65;
  }

  // -------------------------------------------------------------------------
  // Native VRM Expression Manager + Periodic Natural Blinking
  // -------------------------------------------------------------------------
  function setVrmExprSafe(em, key, val) {
    if (em.getExpression(key)) {
      em.setValue(key, val);
    } else if (key === 'surprised' && em.getExpression('Surprised')) {
      em.setValue('Surprised', val);
    }
  }

  function syncVrmExpressionManager(blendAlpha = 1.0) {
    const em = vrm?.expressionManager;
    if (!em) return;
    const preset = VRM_EXPRESSION_PRESETS[activeExpr] || VRM_EXPRESSION_PRESETS.neutral;
    const gazeLid = curEyePitch > 0.03 ? clamp((curEyePitch - 0.03) * 0.85, 0, 0.16) : 0;

    for (let i = 0; i < MANAGED_EXPR_KEYS.length; i++) {
      const k = MANAGED_EXPR_KEYS[i];
      let target = (preset[k] || 0) * activeExprAmt;
      const isBlinkKey = k === 'blink' || k === 'blinkLeft' || k === 'blinkRight';

      if (k === 'blink' && activeExpr !== 'wink') {
        target = Math.max(target, blinkWeight, gazeLid);
      } else if (k === 'blinkRight' && activeExpr === 'wink') {
        target = Math.max(target, blinkWeight, gazeLid);
      }

      const alpha = isBlinkKey ? 1.0 : blendAlpha;
      exprWeights[k] = lerp(exprWeights[k], clamp(target, 0, 1), alpha);
      setVrmExprSafe(em, k, exprWeights[k]);
    }
  }

  function stepBlink(dt) {
    if (blinkPhase === 0) {
      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        blinkPhase = 1;
        blinkProgress = 0;
        pendingDoubleBlink = Math.random() < 0.16;
      }
      blinkWeight = 0;
    } else if (blinkPhase === 1) {
      blinkProgress += dt / 0.065;
      if (blinkProgress >= 1) {
        blinkProgress = 0;
        blinkPhase = 2;
        blinkWeight = 1;
      } else {
        blinkWeight = Math.sin(blinkProgress * Math.PI * 0.5);
      }
    } else if (blinkPhase === 2) {
      blinkProgress += dt / 0.025;
      blinkWeight = 1;
      if (blinkProgress >= 1) {
        blinkProgress = 0;
        blinkPhase = 3;
      }
    } else if (blinkPhase === 3) {
      blinkProgress += dt / 0.12;
      if (blinkProgress >= 1) {
        blinkPhase = 0;
        blinkWeight = 0;
        if (pendingDoubleBlink) {
          pendingDoubleBlink = false;
          blinkTimer = 0.14;
        } else {
          blinkTimer = 2.8 + Math.random() * 2.6;
        }
      } else {
        const u = 1 - blinkProgress;
        blinkWeight = u * u;
      }
    }
  }

  function applyGazeAndNeck(dt, targetYaw, targetPitch, headRoll = 0, immediate = false) {
    saccadeTimer -= dt;
    if (saccadeTimer <= 0) {
      saccadeTimer = 1.5 + Math.random() * 2.2;
      const amp = 0.36 * DEG2RAD;
      saccadeTarget.set((Math.random() * 2 - 1) * amp, (Math.random() * 2 - 1) * amp * 0.7);
    }
    const sacA = immediate ? 1 : 1 - Math.exp(-dt * 16);
    saccadeCurrent.lerp(saccadeTarget, sacA);

    const hA = immediate ? 1 : 1 - Math.exp(-dt * 7.5);
    const eA = immediate ? 1 : 1 - Math.exp(-dt * 14);
    curHeadYaw = lerp(curHeadYaw, clamp(targetYaw, -0.56, 0.56), hA);
    curHeadPitch = lerp(curHeadPitch, clamp(targetPitch, -0.34, 0.34), hA);
    curEyeYaw = lerp(curEyeYaw, clamp(targetYaw * 0.42 + saccadeCurrent.x, -0.20, 0.20), eA);
    curEyePitch = lerp(curEyePitch, clamp(targetPitch * 0.38 + saccadeCurrent.y, -0.14, 0.14), eA);

    setBoneRot('neck', curHeadPitch * 0.35, curHeadYaw * 0.35, headRoll * 0.3);
    setBoneRot('head', curHeadPitch * 0.65, curHeadYaw * 0.65, headRoll * 0.7);
    setBoneRot('leftEye', curEyePitch, curEyeYaw, 0);
    setBoneRot('rightEye', curEyePitch, curEyeYaw, 0);
  }

  // Finalize every frame through official @pixiv/three-vrm pipeline:
  // expressionManager + humanoid normalized->raw transfer + nodeConstraintManager + springBoneManager
  function commitVRMFrame(dt, t) {
    if (!vrm) return;
    const clampedDt = clamp(dt || 0.016, 0.0001, 0.05);
    syncVrmExpressionManager(1 - Math.exp(-clampedDt * 12));
    vrm.update(clampedDt);
    accessoryManager?.update(t);
    group.updateMatrixWorld(true);
  }

  // -------------------------------------------------------------------------
  // Studio & Photo Mode Poses (6 anatomically clean poses + hover/fly)
  // -------------------------------------------------------------------------
  function applyStudioPoseInternal(poseName = 'neutral', t = 0, lookYaw = 0, lookPitch = 0, dt = 0.016) {
    lastPoseName = poseName || 'neutral';
    if (!initialized || !vrm) return;
    const safeDt = clamp(dt || 0.016, 0.0001, 0.05);

    if (poseName === 'hover' || poseName === 'fly' || poseName === 'jetFly') {
      const isFast = poseName === 'fly' || poseName === 'jetFly';
      setJetpackEquipped(true);
      applyJetpackPoseInternal(t, isFast ? 0.85 : 0.0, isFast ? 0.12 : 0.0, 0, isFast ? 0.5 : 0, lookYaw, lookPitch, safeDt);
      return;
    }

    setJetpackEquipped(false);
    resetNormalizedPose();
    vrmContainer.position.y = baseGroundY;

    const breath = Math.sin(t * 1.85);
    const sway = Math.sin(t * 0.82);

    let hipsRx = 0.014;
    let hipsRy = 0.052 + sway * 0.012;
    let hipsRz = -0.016 + sway * 0.007;
    let spineRx = 0.01 + breath * 0.008;
    let spineRy = -0.022;
    let spineRz = 0.010;
    let chestRx = -0.014 + breath * 0.012;
    let chestRy = -0.018;
    let chestRz = 0.008;
    let headRoll = 0;

    // Natural relaxed standing arm drop (~72 deg around Z, clean elbow bend)
    let lSh = [0, 0, -0.05 + breath * 0.012];
    let rSh = [0, 0, 0.05 - breath * 0.012];
    let lUA = [0.06, -0.05, -1.24 - breath * 0.014];
    let rUA = [0.05, 0.06, 1.24 + breath * 0.014];
    let lUAOrder = 'XYZ';
    let rUAOrder = 'XYZ';
    let lLA = [0.02, -0.24, -0.04];
    let rLA = [0.02, 0.24, 0.04];
    let lHand = [0.02, 0.04, -0.06];
    let rHand = [0.02, -0.04, 0.06];
    let lUL = [-0.02, 0.04, -0.030];
    let rUL = [0.024, -0.05, 0.034];
    let lLL = [0.03, 0, 0];
    let rLL = [0.03, 0, 0];
    let peaceR = false;

    if (poseName === 'wave') {
      const w = Math.sin(t * 5.2);
      hipsRy = -0.07;
      hipsRz = -0.024;
      spineRy = -0.03;
      chestRy = -0.05;
      chestRz = 0.03;
      headRoll = -0.06;
      rSh = [0, 0, -0.10];
      rUA = [-1.12, 0.36, 0.25 + w * 0.08];
      rLA = [0.0, 1.56 + w * 0.22, 0.0];
      rHand = [0.06, -0.10, -0.08 + w * 0.16];
      lUA = [0.08, -0.06, -1.22];
      lLA = [0.02, -0.28, -0.04];
    } else if (poseName === 'peace') {
      hipsRy = 0.10;
      hipsRz = 0.035;
      spineRy = 0.05;
      chestRy = 0.06;
      chestRz = -0.035;
      headRoll = 0.085;
      rSh = [0, 0, -0.08];
      rUA = [-1.12, 0.42, 0.56];
      rLA = [0.0, 1.88, 0.0];
      rHand = [0.08, -0.22, 0.0];
      peaceR = true;
      lSh = [0, 0, -0.04];
      lUAOrder = 'ZYX';
      lUA = [1.12, 0.15, -0.86];
      lLA = [0.0, -1.48, 0.0];
      lHand = [0.0, 0.0, 0.32];
      lUL = [-0.04, 0.06, -0.04];
      lLL = [0.08, 0, 0];
    } else if (poseName === 'hip' || poseName === 'hips') {
      hipsRy = -0.12;
      hipsRz = -0.052;
      spineRy = -0.06;
      chestRy = -0.05;
      chestRz = 0.045;
      headRoll = -0.05;
      rSh = [0, 0, 0.04];
      rUAOrder = 'ZYX';
      rUA = [1.12, -0.15, 0.86];
      rLA = [0.0, 1.48, 0.0];
      rHand = [0.0, 0.0, -0.32];
      lUA = [0.07, -0.05, -1.24];
      lLA = [0.02, -0.25, -0.04];
      rUL = [-0.04, -0.06, 0.052];
      rLL = [0.08, 0, 0];
    } else if (poseName === 'armsCrossed' || poseName === 'cool') {
      hipsRy = 0.08;
      hipsRz = 0.02;
      spineRx = -0.02;
      chestRx = -0.025;
      chestRy = 0.05;
      headRoll = -0.03;
      lSh = [0, -0.08, -0.04];
      rSh = [0, 0.08, 0.04];
      lUAOrder = 'ZYX';
      rUAOrder = 'ZYX';
      lUA = [0.76, -0.50, -1.06];
      lLA = [0.0, -2.04, 0.0];
      lHand = [0.0, -0.10, -0.08];
      rUA = [0.68, 0.62, 1.00];
      rLA = [0.0, 2.04, 0.0];
      rHand = [0.0, 0.10, 0.08];
    } else if (poseName === 'cheer') {
      const bounce = Math.sin(t * 4.2);
      hipsRx = -0.02;
      chestRx = -0.04 + bounce * 0.02;
      headRoll = Math.sin(t * 2.1) * 0.05;
      lSh = [0, 0, 0.20];
      rSh = [0, 0, -0.20];
      lUA = [0.28, -0.28, 0.86 + bounce * 0.06];
      rUA = [0.28, 0.28, -0.86 - bounce * 0.06];
      lLA = [0.0, -0.32, 0.0];
      rLA = [0.0, 0.32, 0.0];
      lHand = [0.0, 0.0, 0.10];
      rHand = [0.0, 0.0, -0.10];
      vrmContainer.position.y = baseGroundY + Math.max(0, bounce) * 0.018;
    }

    setBoneRot('hips', hipsRx, hipsRy, hipsRz);
    setBoneRot('spine', spineRx, spineRy, spineRz);
    setBoneRot('chest', chestRx, chestRy, chestRz);
    setBoneRot('upperChest', -0.01 + breath * 0.012, -0.01, 0);

    setBoneRot('leftShoulder', lSh[0], lSh[1], lSh[2]);
    setBoneRot('rightShoulder', rSh[0], rSh[1], rSh[2]);
    setBoneRot('leftUpperArm', lUA[0], lUA[1], lUA[2], lUAOrder);
    setBoneRot('rightUpperArm', rUA[0], rUA[1], rUA[2], rUAOrder);
    setBoneRot('leftLowerArm', lLA[0], lLA[1], lLA[2]);
    setBoneRot('rightLowerArm', rLA[0], rLA[1], rLA[2]);
    setBoneRot('leftHand', lHand[0], lHand[1], lHand[2]);
    setBoneRot('rightHand', rHand[0], rHand[1], rHand[2]);

    curlFingers('left', -1, poseName === 'cheer' ? 0.35 : 0.9);
    if (peaceR) setPeaceFingers('right', 1);
    else curlFingers('right', 1, poseName === 'wave' || poseName === 'cheer' ? 0.35 : 0.9);

    setBoneRot('leftUpperLeg', lUL[0], lUL[1], lUL[2]);
    setBoneRot('rightUpperLeg', rUL[0], rUL[1], rUL[2]);
    setBoneRot('leftLowerLeg', Math.max(0.02, lLL[0]), lLL[1], lLL[2]);
    setBoneRot('rightLowerLeg', Math.max(0.02, rLL[0]), rLL[1], rLL[2]);

    applyGazeAndNeck(safeDt, lookYaw, lookPitch, headRoll);
    stepBlink(safeDt);
    commitVRMFrame(safeDt, t);
  }

  // -------------------------------------------------------------------------
  // Jetpack Hover / High-Speed Aerial Flight Pose (mode === 5)
  // -------------------------------------------------------------------------
  function applyJetpackPoseInternal(t, speedRatio = 0, climbRate = 0, bank = 0, boost = 0, lookYaw = 0, lookPitch = 0, dt = 0.016) {
    resetNormalizedPose();
    const safeDt = clamp(dt || 0.016, 0.0001, 0.05);
    const spd = clamp(speedRatio, 0, 1);
    const bst = clamp(boost, 0, 1);
    const flyMix = clamp(spd * 0.85 + bst * 0.5, 0, 1);
    const climb = clamp(climbRate, -1, 1);
    const bk = clamp(bank, -0.85, 0.85);
    const hoverBob = Math.sin(t * 2.8) * 0.032 * (1 - flyMix * 0.65);
    const flutter = Math.sin(t * 5.6) * 0.03 * (0.35 + flyMix * 0.65);

    const lean = 0.08 + flyMix * 0.72 + bst * 0.22 - climb * 0.18;
    vrmContainer.position.y = baseGroundY + 0.06 + hoverBob;

    setBoneRot('hips', lean * 0.52, 0, -bk * 0.30);
    setBoneRot('spine', lean * 0.22, 0, -bk * 0.10);
    setBoneRot('chest', lean * 0.16, 0, -bk * 0.10);
    setBoneRot('upperChest', lean * 0.10, 0, 0);

    setBoneRot('leftUpperLeg', lerp(0.08, 0.36 + bst * 0.10, flyMix) + flutter, 0.02, -0.05);
    setBoneRot('leftLowerLeg', lerp(0.18, 0.22, flyMix), 0, 0);
    setBoneRot('leftFoot', 0.32 + flyMix * 0.35, 0, 0);

    setBoneRot('rightUpperLeg', lerp(-0.56, 0.24 + bst * 0.08, flyMix) - flutter, -0.02, 0.05);
    setBoneRot('rightLowerLeg', lerp(0.95, 0.30, flyMix), 0, 0);
    setBoneRot('rightFoot', 0.36 + flyMix * 0.32, 0, 0);

    const armOut = lerp(0.88, 1.06, flyMix);
    const armBack = lerp(0.18, 0.52 + bst * 0.18, flyMix);
    setBoneRot('leftShoulder', 0, 0, -0.08);
    setBoneRot('rightShoulder', 0, 0, 0.08);
    setBoneRot('leftUpperArm', armBack + flutter * 0.4, -0.18 * flyMix, -armOut);
    setBoneRot('rightUpperArm', armBack - flutter * 0.4, 0.18 * flyMix, armOut);
    setBoneRot('leftLowerArm', 0.04, -lerp(0.36, 0.18, flyMix), 0);
    setBoneRot('rightLowerArm', 0.04, lerp(0.36, 0.18, flyMix), 0);
    curlFingers('left', -1, 0.65);
    curlFingers('right', 1, 0.65);

    applyGazeAndNeck(safeDt, lookYaw - bk * 0.2, lookPitch - lean * 0.62 + climb * 0.12, bk * 0.12);
    stepBlink(safeDt);
    commitVRMFrame(safeDt, t);
  }

  // -------------------------------------------------------------------------
  // In-World Locomotion + Athletic 4-Phase Jump + Climbing + Fishing + Riding
  // -------------------------------------------------------------------------
  function setAnimState(state = {}, dtInput = 0.016) {
    if (!initialized || !vrm) return;
    const dt = clamp(dtInput || 0.016, 0.001, 0.05);
    animElapsed = typeof state.time === 'number' ? state.time : (animElapsed + dt);
    const t = animElapsed;

    if (state.mode === 5) {
      setJetpackEquipped(true);
      wasAir = false;
      jumpBlend = 0;
      landSquash = 0;
      applyJetpackPoseInternal(
        t,
        state.speedRatio || 0,
        state.climbRate || 0,
        state.bank || 0,
        state.boost || 0,
        state.lookYaw || 0,
        state.lookPitch || 0,
        dt
      );
      return;
    }

    setJetpackEquipped(false);
    resetNormalizedPose();
    vrmContainer.position.y = baseGroundY;

    if (state.climbing) {
      wasAir = false;
      jumpBlend = 0;
      landSquash = 0;
      const c = state.climbing;
      const grip = clamp(c.catchHand ?? 1, 0, 1);
      const lift = clamp(c.lift ?? 0, 0, 1);
      const tuck = clamp(c.tuck ?? 0, 0, 1);
      const over = clamp(c.over ?? 0, 0, 1);
      const lean = 0.14 + lift * 0.22 + tuck * 0.30;

      vrmContainer.position.y = baseGroundY - (c.crouch || 0) * 0.12 + lift * 0.06;
      setBoneRot('hips', lean * 0.45, 0, 0);
      setBoneRot('spine', lean * 0.35, 0, 0);
      setBoneRot('chest', lean * 0.22, 0, 0);

      const armPitch = lerp(-0.62, -1.42 + lift * 0.48 + over * 0.52, grip);
      const elbowBend = 0.45 + grip * 0.40 + lift * 0.32;
      setBoneRot('leftShoulder', 0, -0.08 * grip, 0.16 * grip);
      setBoneRot('rightShoulder', 0, 0.08 * grip, -0.16 * grip);
      setBoneRot('leftUpperArm', armPitch, -0.26 * grip, -0.58 + grip * 0.16);
      setBoneRot('rightUpperArm', armPitch, 0.26 * grip, 0.58 - grip * 0.16);
      setBoneRot('leftLowerArm', 0.0, -elbowBend, 0.0);
      setBoneRot('rightLowerArm', 0.0, elbowBend, 0.0);
      curlFingers('left', -1, 0.95);
      curlFingers('right', 1, 0.95);

      const kneeL = 0.35 + lift * 0.65 + over * 0.55;
      const kneeR = 0.25 + tuck * 0.55 + over * 0.30;
      setBoneRot('leftUpperLeg', -kneeL * 0.85, 0.08, -0.06);
      setBoneRot('leftLowerLeg', Math.max(0.02, kneeL * 1.15), 0, 0);
      setBoneRot('rightUpperLeg', -kneeR * 0.72, -0.08, 0.06);
      setBoneRot('rightLowerLeg', Math.max(0.02, kneeR * 1.05), 0, 0);

      applyGazeAndNeck(dt, 0, -lean * 0.55 - 0.15, 0);
      stepBlink(dt);
      commitVRMFrame(dt, t);
      return;
    }

    if (state.fishing) {
      wasAir = false;
      jumpBlend = 0;
      landSquash = 0;
      const sway = Math.sin(t * 1.65) * 0.03;
      const tug = Math.sin(t * 3.8) * (state.fishingBite ? 0.12 : 0.02);
      setBoneRot('hips', 0.04, -0.14, 0.02);
      setBoneRot('spine', 0.05, 0.07, 0);
      setBoneRot('chest', 0.05, 0.07, 0);
      setBoneRot('leftUpperLeg', -0.06, 0.08, -0.05);
      setBoneRot('leftLowerLeg', 0.12, 0, 0);
      setBoneRot('rightUpperLeg', 0.08, -0.08, 0.05);
      setBoneRot('rightLowerLeg', 0.10, 0, 0);
      setBoneRot('rightUpperArm', -0.56 - tug, 0.56, 1.02);
      setBoneRot('rightLowerArm', 0.0, 1.18, 0.0);
      setBoneRot('rightHand', -0.14 - tug, 0, -0.08);
      setBoneRot('leftUpperArm', -0.52 - tug * 0.7, -0.58, -1.04);
      setBoneRot('leftLowerArm', 0.0, -1.24, 0.0);
      setBoneRot('leftHand', -0.10, 0, 0.08);
      curlFingers('left', -1, 1.0);
      curlFingers('right', 1, 1.0);

      applyGazeAndNeck(dt, 0.06 + sway, 0.12, 0);
      stepBlink(dt);
      commitVRMFrame(dt, t);
      return;
    }

    if (state.mode === 1 || state.mode === 4) {
      wasAir = false;
      jumpBlend = 0;
      landSquash = 0;
      const moto = state.mode === 4;
      const crank = state.crank || 0;
      const bar = clamp(state.bar || 0, -0.6, 0.6);
      const plant = clamp(state.plant || 0, 0, 1);

      vrmContainer.position.y = baseGroundY + (moto ? 0.06 : 0.12) - plant * 0.04;
      const lean = moto ? 0.40 : 0.34;
      setBoneRot('hips', lean * 0.40, 0, 0);
      setBoneRot('spine', lean * 0.32, -bar * 0.12, 0);
      setBoneRot('chest', lean * 0.22, -bar * 0.16, 0);

      setBoneRot('leftShoulder', 0, 0, -0.04);
      setBoneRot('rightShoulder', 0, 0, 0.04);
      setBoneRot('leftUpperArm', -0.88 + bar * 0.18, -0.12, -1.10);
      setBoneRot('rightUpperArm', -0.88 - bar * 0.18, 0.12, 1.10);
      setBoneRot('leftLowerArm', 0.0, -0.45, 0.0);
      setBoneRot('rightLowerArm', 0.0, 0.45, 0.0);
      curlFingers('left', -1, 1.0);
      curlFingers('right', 1, 1.0);

      if (moto) {
        setBoneRot('leftUpperLeg', -0.78, 0.14, -0.14);
        setBoneRot('leftLowerLeg', 1.12, 0, 0);
        setBoneRot('rightUpperLeg', -0.78, -0.14, 0.14);
        setBoneRot('rightLowerLeg', 1.12, 0, 0);
      } else {
        const pedL = Math.sin(crank);
        const pedR = Math.sin(crank + Math.PI);
        const lHip = lerp(-0.68 - pedL * 0.34, -0.25, plant);
        const lKnee = lerp(0.95 + pedL * 0.45, 0.32, plant);
        const rHip = -0.68 - pedR * 0.34;
        const rKnee = 0.95 + pedR * 0.45;
        setBoneRot('leftUpperLeg', lHip, 0.05, -0.06);
        setBoneRot('leftLowerLeg', Math.max(0.04, lKnee), 0, 0);
        setBoneRot('rightUpperLeg', rHip, -0.05, 0.06);
        setBoneRot('rightLowerLeg', Math.max(0.04, rKnee), 0, 0);
      }

      applyGazeAndNeck(dt, -bar * 0.42, -lean * 0.72, 0);
      stepBlink(dt);
      commitVRMFrame(dt, t);
      return;
    }

    // Ground Locomotion (Idle / Walk / Sprint) + Athletic 4-Phase Jump
    const air = !!state.air;
    const vy = Number(state.vy || 0);
    const phase = Number(state.phase || 0);
    const stride = clamp(Number(state.stride || 0), 0, 1);
    const run = clamp(Number(state.run || 0), 0, 1);
    const side = clamp(Number(state.side || 0), -1, 1);
    const reverse = !!state.reverse;

    if (wasAir && !air) landSquash = 1.0;
    wasAir = air;
    if (landSquash > 0) landSquash = Math.max(0, landSquash - dt / 0.22);

    const jbRate = air ? 18.0 : 14.0;
    jumpBlend += ((air ? 1 : 0) - jumpBlend) * (1 - Math.exp(-dt * jbRate));
    if (jumpBlend < 0.002 && !air) jumpBlend = 0;

    const dirSign = reverse ? -1 : 1;
    const p = phase * dirSign;
    const sSin = Math.sin(p);
    const sCos = Math.cos(p);
    const breath = Math.sin(t * 2.1);
    const idleW = 1 - stride;

    const legAmp = (0.44 + run * 0.34) * stride;
    const kneeLiftL = Math.max(0, -sCos) * (0.58 + run * 0.44) * stride;
    const kneeLiftR = Math.max(0, sCos) * (0.58 + run * 0.44) * stride;
    const armAmp = (0.38 + run * 0.44) * stride;

    let hipYOff = Math.abs(Math.sin(p)) * (0.022 + run * 0.028) * stride;
    let hipsRx = 0.015 + (0.04 + run * 0.08) * stride;
    let hipsRy = sSin * 0.09 * stride - side * 0.35 * stride + 0.045 * idleW;
    let hipsRz = -sSin * 0.032 * stride - 0.016 * idleW;
    let spineRx = (0.04 + run * 0.10) * stride + breath * 0.01 * idleW;
    let spineRy = -sSin * 0.08 * stride + side * 0.18 * stride - 0.02 * idleW;
    let chestRx = (0.02 + run * 0.06) * stride + breath * 0.012 * idleW;
    let chestRy = -sSin * 0.07 * stride + side * 0.16 * stride - 0.015 * idleW;

    let lUL_x = sSin * legAmp - 0.02 * idleW;
    let rUL_x = -sSin * legAmp + 0.02 * idleW;
    let lUL_z = -0.032;
    let rUL_z = 0.032;
    let lLL_x = 0.04 + kneeLiftL + Math.max(0, sSin) * 0.16 * stride;
    let rLL_x = 0.04 + kneeLiftR + Math.max(0, -sSin) * 0.16 * stride;
    let lFoot_x = -sSin * 0.18 * stride;
    let rFoot_x = sSin * 0.18 * stride;

    let lSh_z = -0.05 + breath * 0.012 * idleW;
    let rSh_z = 0.05 - breath * 0.012 * idleW;
    let lUA_x = -sSin * armAmp + 0.06 * idleW;
    let rUA_x = sSin * armAmp + 0.05 * idleW;
    let lUA_y = -0.05 - run * 0.10 * stride;
    let rUA_y = 0.05 + run * 0.10 * stride;
    let lUA_z = -1.24 + run * 0.12 * stride - breath * 0.015 * idleW;
    let rUA_z = 1.24 - run * 0.12 * stride + breath * 0.015 * idleW;
    let lLA_y = -(0.25 + (0.28 + run * 0.62) * stride + Math.max(0, sSin) * 0.22 * stride);
    let rLA_y = 0.25 + (0.28 + run * 0.62) * stride + Math.max(0, -sSin) * 0.22 * stride;

    if (landSquash > 0.001) {
      const sq = Math.sin(landSquash * Math.PI * 0.85) * landSquash;
      hipYOff -= sq * 0.115;
      hipsRx += sq * 0.12;
      spineRx += sq * 0.14;
      chestRx += sq * 0.08;
      lUL_x -= sq * 0.36;
      rUL_x -= sq * 0.30;
      lLL_x += sq * 0.68;
      rLL_x += sq * 0.58;
      lFoot_x -= sq * 0.24;
      rFoot_x -= sq * 0.20;
      lUA_z = lerp(lUA_z, -0.82, sq * 0.8);
      rUA_z = lerp(rUA_z, 0.82, sq * 0.8);
      lUA_x = lerp(lUA_x, -0.26, sq * 0.75);
      rUA_x = lerp(rUA_x, -0.22, sq * 0.75);
      lLA_y = lerp(lLA_y, -0.82, sq * 0.75);
      rLA_y = lerp(rLA_y, 0.82, sq * 0.75);
    }

    if (jumpBlend > 0.001) {
      const ascW = clamp((vy - 0.15) / 2.2, 0, 1);
      const descW = clamp((-vy - 0.15) / 2.4, 0, 1);
      const apexW = clamp(1.0 - ascW - descW, 0, 1);

      const jHipsRx = ascW * 0.12 + apexW * 0.06 + descW * 0.08;
      const jSpineRx = ascW * 0.12 + apexW * 0.06 + descW * 0.06;
      const jChestRx = ascW * 0.08 + apexW * 0.03 + descW * 0.04;
      const jHipY = ascW * 0.060 + apexW * 0.075 + descW * 0.025;

      const jLUL_x = ascW * -0.96 + apexW * -0.76 + descW * -0.40;
      const jLLL_x = ascW * 1.44 + apexW * 1.22 + descW * 0.56;
      const jLFoot_x = ascW * 0.34 + apexW * 0.26 + descW * -0.08;

      const jRUL_x = ascW * 0.38 + apexW * 0.16 + descW * -0.08;
      const jRLL_x = ascW * 0.82 + apexW * 0.90 + descW * 0.36;
      const jRFoot_x = ascW * 0.42 + apexW * 0.34 + descW * -0.06;

      const jLSh_z = ascW * -0.04 + apexW * 0.04 + descW * 0.06;
      const jRSh_z = ascW * -0.10 + apexW * -0.08 + descW * -0.05;
      const jLUA_z = -(ascW * 0.94 + apexW * 0.82 + descW * 0.78);
      const jRUA_z = (ascW * 0.82 + apexW * 0.76 + descW * 0.72);
      const jLUA_x = ascW * 0.52 + apexW * 0.30 + descW * 0.14;
      const jRUA_x = ascW * -0.92 + apexW * -0.78 + descW * -0.48;
      const jLUA_y = ascW * -0.14 + apexW * -0.16 + descW * -0.12;
      const jRUA_y = ascW * 0.26 + apexW * 0.20 + descW * 0.14;
      const jLLA_y = -(ascW * 0.96 + apexW * 0.92 + descW * 0.86);
      const jRLA_y = (ascW * 1.10 + apexW * 1.02 + descW * 0.92);

      const jb = jumpBlend;
      hipYOff = lerp(hipYOff, jHipY, jb);
      hipsRx = lerp(hipsRx, jHipsRx, jb);
      hipsRy = lerp(hipsRy, ascW * -0.10 + apexW * -0.07 + descW * -0.03, jb);
      hipsRz = lerp(hipsRz, 0, jb);
      spineRx = lerp(spineRx, jSpineRx, jb);
      spineRy = lerp(spineRy, ascW * 0.08 + apexW * 0.05 + descW * 0.02, jb);
      chestRx = lerp(chestRx, jChestRx, jb);
      chestRy = lerp(chestRy, ascW * 0.08 + apexW * 0.05 + descW * 0.02, jb);

      lUL_x = lerp(lUL_x, jLUL_x, jb);
      lUL_z = lerp(lUL_z, 0.05, jb);
      lLL_x = lerp(lLL_x, jLLL_x, jb);
      lFoot_x = lerp(lFoot_x, jLFoot_x, jb);

      rUL_x = lerp(rUL_x, jRUL_x, jb);
      rUL_z = lerp(rUL_z, -0.05, jb);
      rLL_x = lerp(rLL_x, jRLL_x, jb);
      rFoot_x = lerp(rFoot_x, jRFoot_x, jb);

      lSh_z = lerp(lSh_z, jLSh_z, jb);
      rSh_z = lerp(rSh_z, jRSh_z, jb);
      lUA_x = lerp(lUA_x, jLUA_x, jb);
      rUA_x = lerp(rUA_x, jRUA_x, jb);
      lUA_y = lerp(lUA_y, jLUA_y, jb);
      rUA_y = lerp(rUA_y, jRUA_y, jb);
      lUA_z = lerp(lUA_z, jLUA_z, jb);
      rUA_z = lerp(rUA_z, jRUA_z, jb);
      lLA_y = lerp(lLA_y, jLLA_y, jb);
      rLA_y = lerp(rLA_y, jRLA_y, jb);
    }

    vrmContainer.position.y = baseGroundY + hipYOff;
    setBoneRot('hips', hipsRx, hipsRy, hipsRz);
    setBoneRot('spine', spineRx, spineRy, 0);
    setBoneRot('chest', chestRx, chestRy, 0);
    setBoneRot('upperChest', -0.01 + breath * 0.01 * idleW, 0, 0);

    setBoneRot('leftUpperLeg', lUL_x, 0.03 * idleW, lUL_z);
    setBoneRot('rightUpperLeg', rUL_x, -0.03 * idleW, rUL_z);
    setBoneRot('leftLowerLeg', Math.max(0.02, lLL_x), 0, 0);
    setBoneRot('rightLowerLeg', Math.max(0.02, rLL_x), 0, 0);
    setBoneRot('leftFoot', lFoot_x, 0, 0);
    setBoneRot('rightFoot', rFoot_x, 0, 0);

    setBoneRot('leftShoulder', 0, 0, lSh_z);
    setBoneRot('rightShoulder', 0, 0, rSh_z);
    setBoneRot('leftUpperArm', lUA_x, lUA_y, lUA_z);
    setBoneRot('rightUpperArm', rUA_x, rUA_y, rUA_z);
    setBoneRot('leftLowerArm', 0.02, lLA_y, -0.04 * idleW);
    setBoneRot('rightLowerArm', 0.02, rLA_y, 0.04 * idleW);
    setBoneRot('leftHand', 0.02, 0.04, -0.06);
    setBoneRot('rightHand', 0.02, -0.04, 0.06);

    const fCurl = clamp(0.75 + run * 0.35 - jumpBlend * 0.25, 0.4, 1.1);
    curlFingers('left', -1, fCurl);
    curlFingers('right', 1, fCurl);

    const headYawTarget = state.lookYaw ?? (Math.sin(t * 0.65) * 0.05 * idleW);
    const headPitchTarget = state.lookPitch ?? (Math.cos(t * 0.82) * 0.02 * idleW - jumpBlend * clamp(vy * 0.02, -0.10, 0.10));
    applyGazeAndNeck(dt, headYawTarget, headPitchTarget, 0);

    stepBlink(dt);
    commitVRMFrame(dt, t);
  }

  // -------------------------------------------------------------------------
  // Per-Rig Cached VRM Loading, Zero-Stutter Instant Swapping & Idle Pre-Warm
  // -------------------------------------------------------------------------
  function parseAndCacheHero(modelId) {
    const hero = getShowcaseHeroById(modelId);
    const targetId = hero.id;
    if (_vrmCache.has(targetId)) {
      return Promise.resolve(_vrmCache.get(targetId));
    }
    if (_inFlightLoads.has(targetId)) {
      return _inFlightLoads.get(targetId);
    }

    const promise = (async () => {
      // Yield one paint tick before gunzip when uncached so UI loading pills paint cleanly
      if (!_heroBufferCache.has(targetId)) {
        await new Promise((r) => setTimeout(r, 0));
        if (disposed) return null;
      }
      const buf = await getHeroArrayBuffer(targetId);
      if (disposed) return null;
      const gltf = await parseGlbBuffer(vrmLoader, buf);
      const nextVrm = gltf.userData.vrm;
      if (!nextVrm) {
        throw new Error(`[zaRig] Showcase model "${targetId}" did not produce a valid VRM instance`);
      }

      if (disposed) {
        VRMUtils.deepDispose(nextVrm.scene);
        return null;
      }

      // Rotate ONLY VRM 0.x models (shino_campus, fumiriya_boy, victoria_idol) so all 4 face +Z identically!
      const nextIsVrm0 = nextVrm.meta?.metaVersion === '0';
      if (nextIsVrm0) {
        VRMUtils.rotateVRM0(nextVrm);
      }

      const nextScene = nextVrm.scene;
      nextScene.name = `ZAShowcaseVRM_${targetId}`;
      nextScene.visible = false;

      const { tintGroups: entryTints, shoesMeshes: entryShoes } = indexVrmMaterials(nextScene, targetId);
      const anchors = createCanonicalAnchors(nextVrm, nextScene, nextIsVrm0, targetId);
      const entryRawHeight = measureDetachedModelHeight(nextScene);

      vrmContainer.add(nextScene);

      const entry = {
        modelId: targetId,
        vrm: nextVrm,
        vrmScene: nextScene,
        isVrm0: nextIsVrm0,
        headBone: anchors.headBone,
        headCanonicalAnchor: anchors.headCanonicalAnchor,
        chestCanonicalAnchor: anchors.chestCanonicalAnchor,
        jetpackAnchor: anchors.jetpackAnchor,
        accessoryManager: anchors.accessoryManager,
        tintGroups: entryTints,
        shoesMeshes: entryShoes,
        rawModelHeight: entryRawHeight,
      };

      _vrmCache.set(targetId, entry);
      return entry;
    })().finally(() => {
      _inFlightLoads.delete(targetId);
    });

    _inFlightLoads.set(targetId, promise);
    return promise;
  }

  function activateHeroEntry(entry, wasCached) {
    if (!entry || disposed) return;

    // Transfer any mounted jetpack children cleanly from previous hero's anchor to the next hero's anchor
    if (jetpackAnchor && jetpackAnchor !== entry.jetpackAnchor && jetpackAnchor.children.length > 0) {
      while (jetpackAnchor.children.length > 0) {
        const ch = jetpackAnchor.children[0];
        jetpackAnchor.remove(ch);
        entry.jetpackAnchor.add(ch);
      }
    }
    if (pendingJetpackObj) {
      entry.jetpackAnchor.add(pendingJetpackObj);
      pendingJetpackObj = null;
    }

    // Hide previously active hero without disposing (keeps GPU buffers & parsed skeleton hot!)
    if (vrmScene && vrmScene !== entry.vrmScene) {
      vrmScene.visible = false;
    }

    vrm = entry.vrm;
    isVrm0 = entry.isVrm0;
    vrmScene = entry.vrmScene;
    loadedModelId = entry.modelId;
    headBone = entry.headBone;
    headCanonicalAnchor = entry.headCanonicalAnchor;
    chestCanonicalAnchor = entry.chestCanonicalAnchor;
    jetpackAnchor = entry.jetpackAnchor;
    accessoryManager = entry.accessoryManager;
    tintGroups = entry.tintGroups;
    shoesMeshes = entry.shoesMeshes;
    rawModelHeight = entry.rawModelHeight;

    vrmScene.visible = true;
    accessoryManager.setJetpackEquipped(jetpackEquipped);
    initialized = true;

    for (const k of MANAGED_EXPR_KEYS) exprWeights[k] = 0;
    applyAllMaterialTints(currentDNA);
    applyAccessories(currentDNA);

    // Pose BEFORE sole grounding so feet rest flush at y = 0 immediately on swap
    applyStudioPoseInternal(lastPoseName || 'neutral', animElapsed, 0, 0, 0.016);
    vrm.springBoneManager?.reset();
    applyScaleAndGrounding(currentDNA);
    applyStudioPoseInternal(lastPoseName || 'neutral', animElapsed, 0, 0, 0.016);
    vrm.springBoneManager?.reset();

    onModelState?.({ loading: false, modelId: entry.modelId, cached: !!wasCached });
  }

  async function loadHeroModel(modelId) {
    const hero = getShowcaseHeroById(modelId);
    const targetId = hero.id;
    const token = ++modelLoadToken;

    // Instant <1ms zero-stutter path when hero is already parsed & cached!
    if (_vrmCache.has(targetId)) {
      activateHeroEntry(_vrmCache.get(targetId), true);
      return controller;
    }

    // Uncached hero: keep current visible hero on stage while parsing asynchronously
    onModelState?.({ loading: true, modelId: targetId, initial: !initialized });

    const entry = await parseAndCacheHero(targetId);
    if (disposed || !entry || token !== modelLoadToken) return controller;

    activateHeroEntry(entry, false);
    // Gently pre-decompress remaining gzip buffers in the background after initial hero is ready
    prewarmHeroBuffers(targetId, 350);
    return controller;
  }

  // Silently parse & cache a hero in the background without disturbing the currently active hero
  async function preloadHero(modelId) {
    if (disposed) return false;
    const hero = getShowcaseHeroById(modelId);
    if (_vrmCache.has(hero.id)) return true;
    const entry = await parseAndCacheHero(hero.id);
    return !!entry;
  }

  // Stagger-preload all remaining uncached heroes one-by-one during idle frames
  function prewarmAllHeroes(staggerMs = 400) {
    if (disposed) return;
    if (cancelPrewarm) cancelPrewarm();

    const queue = SHOWCASE_HEROES
      .map((h) => h.id)
      .filter((id) => !_vrmCache.has(id));
    if (queue.length === 0) return;

    let idx = 0;
    let stopCur = null;
    let stopped = false;

    const nextStep = () => {
      if (stopped || disposed || idx >= queue.length) {
        cancelPrewarm = null;
        return;
      }
      const nextId = queue[idx++];
      if (_vrmCache.has(nextId)) {
        stopCur = scheduleIdle(nextStep, 60);
        return;
      }
      parseAndCacheHero(nextId)
        .catch(() => {})
        .finally(() => {
          if (!stopped && !disposed && idx < queue.length) {
            stopCur = scheduleIdle(nextStep, staggerMs);
          } else {
            cancelPrewarm = null;
          }
        });
    };

    stopCur = scheduleIdle(nextStep, staggerMs);
    cancelPrewarm = () => {
      stopped = true;
      stopCur?.();
      cancelPrewarm = null;
    };
  }

  function applyDNA(nextDNA) {
    const normalized = normalizeDNA(nextDNA);
    const prevModelId = loadedModelId;
    const prevHeight = currentDNA.base?.heightScale;
    const prevBuild = currentDNA.base?.frameBuild;
    currentDNA = cloneDNA(normalized);

    if (currentDNA.expression && VRM_EXPRESSION_PRESETS[currentDNA.expression]) {
      activeExpr = currentDNA.expression;
    }

    if (disposed) return;

    if (initialized && prevModelId !== currentDNA.modelId) {
      loadHeroModel(currentDNA.modelId).catch((err) => {
        console.warn('[zaRig] model swap failed:', currentDNA.modelId, err);
        onModelState?.({ loading: false, modelId: loadedModelId, error: err });
      });
      return;
    }

    if (!initialized) return;

    applyAllMaterialTints(currentDNA);
    applyAccessories(currentDNA);
    if (prevHeight !== currentDNA.base?.heightScale || prevBuild !== currentDNA.base?.frameBuild) {
      applyScaleAndGrounding(currentDNA);
    }
    syncVrmExpressionManager(1.0);
  }

  function setExpression(expr = 'neutral', amt = 1.0) {
    activeExpr = VRM_EXPRESSION_PRESETS[expr] ? expr : 'neutral';
    activeExprAmt = clamp(Number(amt ?? 1.0), 0, 1);
    if (initialized && vrm) {
      syncVrmExpressionManager(0.45);
    }
  }

  // Native MToon reads Three.js scene lights directly; keep setLighting as a clean no-op hook
  function setLighting() {}

  function setJetpackMount(obj) {
    if (!obj) return jetpackAnchor;
    if (jetpackAnchor) {
      if (obj.parent !== jetpackAnchor) jetpackAnchor.add(obj);
    } else {
      pendingJetpackObj = obj;
    }
    return jetpackAnchor;
  }

  function setJetpackEquipped(on) {
    jetpackEquipped = !!on;
    accessoryManager?.setJetpackEquipped(jetpackEquipped);
  }

  function dispose() {
    disposed = true;
    initialized = false;
    cancelPrewarm?.();
    for (const entry of _vrmCache.values()) {
      if (entry.vrmScene) {
        vrmContainer.remove(entry.vrmScene);
        VRMUtils.deepDispose(entry.vrmScene);
      }
    }
    _vrmCache.clear();
    _inFlightLoads.clear();
    vrmScene = null;
    vrm = null;
    accessoryManager = null;
    tintGroups = { skin: [], hair: [], outfit: [], eyes: [] };
    shoesMeshes = [];
  }

  const controller = {
    group,
    ready: null,
    isReady: () => initialized && !disposed,
    isHeroCached: (id) => _vrmCache.has(id),
    preloadHero,
    prewarmAllHeroes,
    applyDNA,
    setExpression,
    setPose: (poseName, t = 0, lookYaw = 0, lookPitch = 0, dt = 0.016) =>
      applyStudioPoseInternal(poseName, t, lookYaw, lookPitch, dt),
    setAnimState,
    setLighting,
    setJetpackMount,
    setJetpackEquipped,
    getJetpackAnchor: () => jetpackAnchor,
    getHeadHeight: () => headY,
    getTotalHeight: () => totalHeight,
    getModelId: () => loadedModelId || currentDNA.modelId,
    getDNA: () => cloneDNA(currentDNA),
    dispose,
  };

  controller.ready = loadHeroModel(currentDNA.modelId);
  return controller;
}
