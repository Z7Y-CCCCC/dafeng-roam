// Dafeng Roam — Pokémon Legends: Z-A Hybrid Anime-PBR Shader Suite (AAA Hair Polish)
// 100% Pure Three.js ES Module (zero @pixiv/three-vrm dependency)
import * as THREE from 'three';

const DEFAULT_HEAD_POS = new THREE.Vector3(0.0, 1.3948, 0.00358);
const DEFAULT_KEY_LIGHT_DIR = new THREE.Vector3(0.47, 0.44, 0.76).normalize();

const CATCHLIGHT_INDEX = { classic: 0, twin: 1, diamond: 2, ring: 3, minimal: 4 };
const DYE_MODE_INDEX = { solid: 0, blocking: 1, balayage: 2, highlights: 3 };
const BLOCK_ZONE_INDEX = { bangs: 0, inner: 1, sideLocks: 2, splitHalf: 3, tips: 4 };

const FABRIC_PRESETS = {
  cotton:  { roughness: 0.84, metalness: 0.0,  sheen: 0.58, repeat: 11.0, normalScale: 0.78, wrapLift: 0.26, microScale: 128.0, weaveContrast: 0.34 },
  satin:   { roughness: 0.46, metalness: 0.05, sheen: 0.44, repeat: 10.0, normalScale: 0.56, wrapLift: 0.22, microScale: 148.0, weaveContrast: 0.26 },
  wool:    { roughness: 0.88, metalness: 0.0,  sheen: 0.56, repeat: 11.0, normalScale: 0.84, wrapLift: 0.28, microScale: 118.0, weaveContrast: 0.40 },
  knit:    { roughness: 0.88, metalness: 0.0,  sheen: 0.62, repeat: 12.0, normalScale: 0.88, wrapLift: 0.28, microScale: 108.0, weaveContrast: 0.42 },
  leather: { roughness: 0.48, metalness: 0.03, sheen: 0.24, repeat: 9.0,  normalScale: 0.68, wrapLift: 0.20, microScale: 96.0,  weaveContrast: 0.24 },
  denim:   { roughness: 0.88, metalness: 0.0,  sheen: 0.42, repeat: 13.0, normalScale: 0.86, wrapLift: 0.26, microScale: 136.0, weaveContrast: 0.44 },
  metal:   { roughness: 0.22, metalness: 0.90, sheen: 0.0,  repeat: 6.0,  normalScale: 0.22, wrapLift: 0.08, microScale: 80.0,  weaveContrast: 0.08 },
};

let _fallbackBlackTex = null;
let _fallbackSdfTex = null;
let _fallbackShiftTex = null;
let _fallbackDetailTex = null;

function getFallbackDetailTex() {
  if (!_fallbackDetailTex) {
    // R=cavityAO(1.0), G=roughness(0.84), B=metalness(0.0), A=sheenMask(1.0)
    _fallbackDetailTex = new THREE.DataTexture(new Uint8Array([255, 214, 0, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackDetailTex.colorSpace = THREE.NoColorSpace;
    _fallbackDetailTex.flipY = false;
    _fallbackDetailTex.needsUpdate = true;
  }
  return _fallbackDetailTex;
}

function getFallbackBlackTex() {
  if (!_fallbackBlackTex) {
    _fallbackBlackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackBlackTex.colorSpace = THREE.NoColorSpace;
    _fallbackBlackTex.flipY = false;
    _fallbackBlackTex.needsUpdate = true;
  }
  return _fallbackBlackTex;
}

function getFallbackSdfTex() {
  if (!_fallbackSdfTex) {
    _fallbackSdfTex = new THREE.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackSdfTex.colorSpace = THREE.NoColorSpace;
    _fallbackSdfTex.flipY = false;
    _fallbackSdfTex.needsUpdate = true;
  }
  return _fallbackSdfTex;
}

function getFallbackShiftTex() {
  if (!_fallbackShiftTex) {
    _fallbackShiftTex = new THREE.DataTexture(new Uint8Array([128, 200, 230, 255]), 1, 1, THREE.RGBAFormat);
    _fallbackShiftTex.colorSpace = THREE.NoColorSpace;
    _fallbackShiftTex.wrapS = THREE.RepeatWrapping;
    _fallbackShiftTex.wrapT = THREE.RepeatWrapping;
    _fallbackShiftTex.flipY = false;
    _fallbackShiftTex.needsUpdate = true;
  }
  return _fallbackShiftTex;
}

function configureColorMap(tex) {
  if (!tex) return null;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function configureDataMap(tex, { repeat = false, clamp = false, flipY = false, anisotropy = 4 } = {}) {
  if (!tex) return null;
  tex.colorSpace = THREE.NoColorSpace;
  tex.flipY = flipY;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  } else if (clamp) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  if (anisotropy > 1) tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function setDirectionUniform(targetVec3, inputDir) {
  if (!inputDir) return;
  if (inputDir.isVector3) targetVec3.copy(inputDir);
  else if (Array.isArray(inputDir) && inputDir.length >= 3) targetVec3.set(inputDir[0], inputDir[1], inputDir[2]);
  else if (typeof inputDir.x === 'number') targetVec3.set(inputDir.x, inputDir.y, inputDir.z);
  if (targetVec3.lengthSq() > 1e-8) targetVec3.normalize();
}

// ---------------------------------------------------------------------------
// 1. Z-A Porcelain Anime Skin Material (Face & Body)
// ---------------------------------------------------------------------------
export function createSkinMaterial({ baseMap = null, specMap = null, faceSdfMap = null, isFace = true } = {}) {
  configureColorMap(baseMap);
  const safeSpec = specMap ? configureDataMap(specMap, { clamp: true, flipY: false, anisotropy: 4 }) : getFallbackBlackTex();
  const safeSdf = faceSdfMap ? configureDataMap(faceSdfMap, { clamp: true, flipY: false, anisotropy: 4 }) : getFallbackSdfTex();

  const defaultHeadMat = new THREE.Matrix4().makeTranslation(DEFAULT_HEAD_POS.x, DEFAULT_HEAD_POS.y, DEFAULT_HEAD_POS.z);
  const defaultHeadInvMat = defaultHeadMat.clone().invert();

  const uniforms = {
    uSpecMap: { value: safeSpec },
    uFaceSdfMap: { value: safeSdf },
    uIsFace: { value: isFace ? 1.0 : 0.0 },
    uHeadWorldInvMatrix: { value: defaultHeadInvMat },
    uHeadWorldMatrix: { value: defaultHeadMat },
    uKeyLightDir: { value: DEFAULT_KEY_LIGHT_DIR.clone() },
    uLightTint: { value: new THREE.Color(1, 1, 1) },
    uSssShadow: { value: new THREE.Color('#DC9A8D') },
    uSssTerminator: { value: new THREE.Color('#EE8F7D') },
    uFaceHalfWidth: { value: 0.082 },
    uFaceMinY: { value: -0.044 },
    uFaceHeight: { value: 0.220 },
    uLipGloss: { value: 0.48 },
    uHasBangs: { value: 1.0 },
    uSubtleContour: { value: 0.0 },
  };

  const mat = new THREE.MeshStandardMaterial({
    map: baseMap,
    color: 0xffffff,
    roughness: isFace ? 0.68 : 0.72,
    metalness: 0.0,
    vertexColors: true,
    envMapIntensity: 0.30,
  });

  mat.receiveShadow = !isFace;
  mat.castShadow = true;
  mat.userData.zaUniforms = uniforms;
  mat.userData.isFace = !!isFace;
  mat.customProgramCacheKey = () => (isFace ? 'df_za_skin_face_v2' : 'df_za_skin_body_v2');

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        uniform mat4 uHeadWorldInvMatrix;
        varying vec4 vZaSkinAttr;
        varying vec3 vZaWorldNormal;
        varying vec3 vZaWorldPos;
        varying vec3 vZaHeadLocalPos;
        varying vec2 vZaUv;
      `)
      .replace('#include <uv_vertex>', /* glsl */ `
        #include <uv_vertex>
        vZaUv = uv;
      `)
      .replace('#include <color_vertex>', /* glsl */ `
        #include <color_vertex>
        #if defined( USE_COLOR_ALPHA )
          vZaSkinAttr = color;
        #elif defined( USE_COLOR )
          vZaSkinAttr = vec4( color, 1.0 );
        #else
          vZaSkinAttr = vec4( 0.0, 0.0, 1.0, 1.0 );
        #endif
      `)
      .replace('#include <skinnormal_vertex>', /* glsl */ `
        #include <skinnormal_vertex>
        vZaWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );
      `)
      .replace('#include <project_vertex>', /* glsl */ `
        #include <project_vertex>
        vec4 zaWorldPos4 = modelMatrix * vec4( transformed, 1.0 );
        vZaWorldPos = zaWorldPos4.xyz;
        vZaHeadLocalPos = ( uHeadWorldInvMatrix * zaWorldPos4 ).xyz;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        uniform sampler2D uSpecMap;
        uniform sampler2D uFaceSdfMap;
        uniform float uIsFace;
        uniform mat4 uHeadWorldInvMatrix;
        uniform mat4 uHeadWorldMatrix;
        uniform vec3 uKeyLightDir;
        uniform vec3 uLightTint;
        uniform vec3 uSssShadow;
        uniform vec3 uSssTerminator;
        uniform float uFaceHalfWidth;
        uniform float uFaceMinY;
        uniform float uFaceHeight;
        uniform float uLipGloss;
        uniform float uHasBangs;
        uniform float uSubtleContour;

        varying vec4 vZaSkinAttr;
        varying vec3 vZaWorldNormal;
        varying vec3 vZaWorldPos;
        varying vec3 vZaHeadLocalPos;
        varying vec2 vZaUv;
      `)
      .replace('#include <color_fragment>', '/* COLOR_0 holds Z-A skin shading weights */')
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          vec3 baseAlbedo = diffuseColor.rgb;
          vec3 N_world = length( vZaWorldNormal ) > 1e-4 ? normalize( vZaWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
          vec3 vDiff = cameraPosition - vZaWorldPos;
          vec3 V_world = length( vDiff ) > 1e-4 ? normalize( vDiff ) : vec3( 0.0, 0.0, 1.0 );
          vec3 L_world = length( uKeyLightDir ) > 1e-4 ? normalize( uKeyLightDir ) : vec3( 0.45, 0.5, 0.74 );

          vec3 nEllipLocal = normalize( ( vZaHeadLocalPos - vec3( 0.0, 0.055, -0.005 ) ) * vec3( 1.0, 0.86, 1.04 ) );
          vec3 nEllipWorld = normalize( mat3( uHeadWorldMatrix ) * nEllipLocal );
          float smoothW = clamp( vZaSkinAttr.g, 0.0, 1.0 ) * uIsFace;
          vec3 N_lit = normalize( mix( N_world, nEllipWorld, smoothW ) );

          float ndlEllip = dot( N_lit, L_world );
          float litEllip = smoothstep( -0.22, 0.45, ndlEllip );
          float litFactor = litEllip;

          if ( uIsFace > 0.5 ) {
            vec3 Lh = normalize( mat3( uHeadWorldInvMatrix ) * L_world );
            vec2 Lxz = normalize( Lh.xz + vec2( 1e-5, 0.0 ) );
            float sx = clamp( abs( vZaHeadLocalPos.x ) / max( 0.01, uFaceHalfWidth ), 0.0, 1.0 );
            float sy = clamp( ( vZaHeadLocalPos.y - uFaceMinY ) / max( 0.01, uFaceHeight ), 0.0, 1.0 );
            float sdf = texture2D( uFaceSdfMap, vec2( sx, sy ) ).r;

            float lightAngle = acos( clamp( Lxz.y, -1.0, 1.0 ) ) / 3.14159265;
            float sideMix = smoothstep( -0.004, 0.004, vZaHeadLocalPos.x * Lxz.x );
            float signedSdf = mix( sdf, 2.0 - sdf, sideMix );
            float thr = 2.0 * lightAngle;
            float sdfLit = smoothstep( -0.06, 0.06, signedSdf - thr );

            float elevFade = 1.0 - smoothstep( 0.45, 0.85, abs( Lh.y ) );
            float frontFade = smoothstep( -0.01, 0.03, vZaHeadLocalPos.z );
            float sdfWeight = 0.35 * elevFade * frontFade * smoothW;
            litFactor = mix( litEllip, sdfLit, sdfWeight );

            if ( uHasBangs > 0.5 ) {
              float bangY = smoothstep( 0.068, 0.092, vZaHeadLocalPos.y ) * ( 1.0 - smoothstep( 0.118, 0.155, vZaHeadLocalPos.y ) );
              float bangX = 1.0 - smoothstep( 0.036, 0.072, abs( vZaHeadLocalPos.x ) );
              float bangZ = smoothstep( 0.025, 0.055, vZaHeadLocalPos.z );
              litFactor = clamp( litFactor - bangY * bangX * bangZ * 0.16, 0.0, 1.0 );
            }
          }

          float cavity = clamp( vZaSkinAttr.r, 0.0, 1.0 );
          vec3 cavityBase = mix( baseAlbedo, mix( baseAlbedo, uSssShadow, 0.55 ), cavity * 0.44 );
          vec3 shadowCol = mix( uSssShadow, uSssTerminator, 0.22 );
          float termBand = exp( -pow( ( litFactor - 0.38 ) / 0.24, 2.0 ) );

          vec3 skinDiff = mix( shadowCol, cavityBase, litFactor );
          skinDiff += uSssTerminator * termBand * ( 0.14 + 0.08 * cavity ) * ( 1.0 - 0.35 * litFactor );
          skinDiff *= uLightTint;

          float NdotV = clamp( dot( N_lit, V_world ), 0.0, 1.0 );
          if ( uSubtleContour > 0.5 ) {
            float contourMask = clamp( vZaSkinAttr.b, 0.0, 1.0 );
            float contourShade = pow( max( 1e-4, 1.0 - NdotV ), 1.85 ) * contourMask * 0.12;
            skinDiff = mix( skinDiff, uSssShadow * 0.92 * uLightTint, contourShade );
          }

          vec4 specTex = texture2D( uSpecMap, vZaUv );
          vec3 H_world = normalize( L_world + V_world );
          float NdotH_raw = max( dot( N_world, H_world ), 1e-4 );
          float NdotH_lit = max( dot( N_lit, H_world ), 1e-4 );

          float satinNoseSpec = pow( NdotH_raw, 28.0 ) * specTex.g * 0.17 * uIsFace;
          float lipExp = mix( 16.0, 96.0, clamp( uLipGloss, 0.0, 1.0 ) );
          float lipSpec = pow( NdotH_raw, lipExp ) * specTex.r * ( 0.05 + uLipGloss * 0.52 ) * uIsFace;
          float broadSkinSheen = pow( NdotH_lit, 14.0 ) * 0.026;

          float rim = pow( max( 1e-4, 1.0 - NdotV ), 3.4 ) * 0.22 * ( 0.45 + 0.55 * litFactor );
          vec3 rimCol = vec3( 0.94, 0.97, 1.0 ) * rim * uLightTint;

          vec3 skinRadiance = skinDiff + rimCol;
          skinRadiance = skinRadiance / ( vec3( 1.0 ) + max( vec3( 0.0 ), skinRadiance - vec3( 0.82 ) ) * 0.75 );
          skinRadiance = min( skinRadiance, vec3( 0.94 ) );

          vec3 specTotal = vec3( 1.0, 0.96, 0.94 ) * ( satinNoseSpec + lipSpec + broadSkinSheen ) * uLightTint;
          outgoingLight = min( skinRadiance + specTotal, vec3( 1.08 ) );
        }
        #include <opaque_fragment>
      `);
  };

  return mat;
}

export function updateSkinMaterial(
  mat,
  { skinTone, headWorldInvMatrix, keyLightDir, lightTint, faceBounds, lipGloss, hasBangs, subtleContour } = {}
) {
  const u = mat?.userData?.zaUniforms;
  if (!u) return;
  if (skinTone) {
    if (skinTone.sssShadow) u.uSssShadow.value.set(skinTone.sssShadow);
    if (skinTone.sssTerminator) u.uSssTerminator.value.set(skinTone.sssTerminator);
  }
  if (headWorldInvMatrix?.isMatrix4) {
    u.uHeadWorldInvMatrix.value.copy(headWorldInvMatrix);
    u.uHeadWorldMatrix.value.copy(headWorldInvMatrix).invert();
  }
  if (keyLightDir) setDirectionUniform(u.uKeyLightDir.value, keyLightDir);
  if (lightTint) {
    if (lightTint.isColor) u.uLightTint.value.copy(lightTint);
    else if (Array.isArray(lightTint)) u.uLightTint.value.setRGB(lightTint[0], lightTint[1], lightTint[2]);
    else u.uLightTint.value.set(lightTint);
  }
  if (faceBounds) {
    if (typeof faceBounds.halfWidth === 'number') u.uFaceHalfWidth.value = faceBounds.halfWidth;
    if (typeof faceBounds.minFaceY === 'number') u.uFaceMinY.value = faceBounds.minFaceY;
    if (typeof faceBounds.faceHeight === 'number') u.uFaceHeight.value = faceBounds.faceHeight;
  }
  if (typeof lipGloss === 'number') u.uLipGloss.value = THREE.MathUtils.clamp(lipGloss, 0.0, 1.0);
  if (hasBangs !== undefined) u.uHasBangs.value = hasBangs ? 1.0 : 0.0;
  if (subtleContour !== undefined) u.uSubtleContour.value = subtleContour ? 1.0 : 0.0;
}

// ---------------------------------------------------------------------------
// 2. Z-A Luminous Anime Eye Iris Material
// ---------------------------------------------------------------------------
export function createEyeIrisMaterial({ irisMap = null, emissiveMap = null } = {}) {
  configureColorMap(irisMap);
  configureColorMap(emissiveMap);

  const uniforms = {
    uIrisEmissiveMap: { value: emissiveMap || getFallbackBlackTex() },
    uCatchlightStyle: { value: 0.0 },
    uCatchlightIntensity: { value: 1.0 },
    uBlinkWeight: { value: 0.0 },
    uKeyLightDir: { value: DEFAULT_KEY_LIGHT_DIR.clone() },
    uLightTint: { value: new THREE.Color(1, 1, 1) },
    uHasEmissive: { value: 0.0 },
  };

  const mat = new THREE.MeshStandardMaterial({
    map: irisMap,
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0.0,
    vertexColors: true,
    envMapIntensity: 0.45,
  });

  mat.receiveShadow = false;
  mat.castShadow = false;
  mat.userData.zaUniforms = uniforms;
  mat.customProgramCacheKey = () => 'df_za_eye_iris_v2';

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec2 vZaUv;
        varying vec3 vZaWorldPos;
        varying vec3 vZaWorldNormal;
      `)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvZaUv = uv;')
      .replace('#include <skinnormal_vertex>', /* glsl */ `
        #include <skinnormal_vertex>
        vZaWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );
      `)
      .replace('#include <project_vertex>', /* glsl */ `
        #include <project_vertex>
        vZaWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        uniform sampler2D uIrisEmissiveMap;
        uniform float uCatchlightStyle;
        uniform float uCatchlightIntensity;
        uniform float uBlinkWeight;
        uniform vec3 uKeyLightDir;
        uniform vec3 uLightTint;
        uniform float uHasEmissive;

        varying vec2 vZaUv;
        varying vec3 vZaWorldPos;
        varying vec3 vZaWorldNormal;

        float zaOvalMask( vec2 p, vec2 c, vec2 r, float angleRad, float feather ) {
          vec2 d = p - c;
          float cs = cos( angleRad ), sn = sin( angleRad );
          vec2 rot = vec2( d.x * cs - d.y * sn, d.x * sn + d.y * cs );
          float dist = length( rot / max( r, vec2( 1e-4 ) ) );
          return 1.0 - smoothstep( 1.0 - feather, 1.0 + feather, dist );
        }
        float zaDiamondMask( vec2 p, vec2 c, vec2 r, float feather ) {
          vec2 d = abs( p - c ) / max( r, vec2( 1e-4 ) );
          float star = pow( max( d.x, 1e-4 ), 0.72 ) + pow( max( d.y, 1e-4 ), 0.72 );
          return 1.0 - smoothstep( 1.0 - feather, 1.0 + feather, star );
        }
      `)
      .replace('#include <map_fragment>', /* glsl */ `
        vec2 zaRefractedUv = vZaUv;
        {
          vec3 N_eye = length( vZaWorldNormal ) > 1e-4 ? normalize( vZaWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
          vec3 V_eye = normalize( cameraPosition - vZaWorldPos + vec3( 0.0, 0.0, 1e-5 ) );
          vec3 T_right = normalize( cross( vec3( 0.0, 1.0, 0.0 ), N_eye ) + vec3( 1e-4, 0.0, 0.0 ) );
          vec3 T_up = normalize( cross( N_eye, T_right ) );
          float isRightEye = step( 0.5, vZaUv.x );
          float uSign = ( isRightEye < 0.5 ) ? 1.0 : -1.0;
          vec2 parallax = vec2( dot( V_eye, T_right ) * uSign, -dot( V_eye, T_up ) ) * 0.018;
          float uMinBound = ( isRightEye < 0.5 ) ? 0.042 : 0.542;
          float uMaxBound = ( isRightEye < 0.5 ) ? 0.458 : 0.958;
          zaRefractedUv = vec2( clamp( vZaUv.x + parallax.x, uMinBound, uMaxBound ), clamp( vZaUv.y + parallax.y, 0.082, 0.918 ) );
        }
        #ifdef USE_MAP
          diffuseColor *= texture2D( map, zaRefractedUv );
        #endif
      `)
      .replace('#include <color_fragment>', '/* COLOR_0 stores eye side */')
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          vec3 N_world = length( vZaWorldNormal ) > 1e-4 ? normalize( vZaWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
          vec3 L_world = length( uKeyLightDir ) > 1e-4 ? normalize( uKeyLightDir ) : vec3( 0.45, 0.5, 0.74 );
          float isRight = step( 0.5, vZaUv.x );
          float rawLocalU = ( isRight < 0.5 ) ? clamp( ( vZaUv.x - 0.04 ) / 0.42, 0.0, 1.0 ) : clamp( ( vZaUv.x - 0.54 ) / 0.42, 0.0, 1.0 );
          float localU = ( isRight < 0.5 ) ? rawLocalU : ( 1.0 - rawLocalU );
          float localV = clamp( ( vZaUv.y - 0.08 ) / 0.84, 0.0, 1.0 );

          float lidThreshold = 0.27 + clamp( uBlinkWeight, 0.0, 1.0 ) * 0.44;
          float lidShadow = 1.0 - smoothstep( lidThreshold - 0.14, lidThreshold + 0.16, localV );
          vec3 lidTint = mix( vec3( 1.0 ), vec3( 0.44, 0.41, 0.60 ), lidShadow * 0.72 );

          vec2 dCenter = vec2( localU - 0.5, localV - 0.5 );
          float rCenter = length( dCenter );
          float lowerArc = smoothstep( 0.48, 0.76, localV ) * smoothstep( 0.46, 0.24, rCenter ) * smoothstep( 0.09, 0.22, rCenter );
          float openEye = 1.0 - smoothstep( 0.55, 0.94, uBlinkWeight );
          vec3 causticGlow = diffuseColor.rgb * lowerArc * 0.46 * openEye;

          vec2 lShift = clamp( vec2( -L_world.x, -L_world.y ) * 0.032, vec2( -0.035 ), vec2( 0.035 ) );
          vec2 p1 = vec2( 0.31, 0.28 ) + lShift;
          vec2 p2 = vec2( 0.71, 0.69 ) - lShift * 0.45;
          float cl = 0.0;
          if ( uCatchlightStyle < 0.5 ) {
            cl = max( zaOvalMask( vec2( localU, localV ), p1, vec2( 0.105, 0.082 ), -0.38, 0.14 ),
                 max( zaOvalMask( vec2( localU, localV ), p2, vec2( 0.044, 0.044 ), 0.0, 0.18 ) * 0.88,
                      zaOvalMask( vec2( localU, localV ), p1 + vec2( -0.075, 0.145 ), vec2( 0.026, 0.024 ), 0.0, 0.22 ) * 0.65 ) );
          } else if ( uCatchlightStyle < 1.5 ) {
            cl = max( max( zaOvalMask( vec2( localU, localV ), p1 + vec2( -0.015, 0.01 ), vec2( 0.088, 0.070 ), -0.32, 0.15 ),
                           zaOvalMask( vec2( localU, localV ), p1 + vec2( 0.115, -0.045 ), vec2( 0.052, 0.042 ), -0.25, 0.16 ) * 0.90 ),
                      zaDiamondMask( vec2( localU, localV ), p2, vec2( 0.068, 0.068 ), 0.18 ) * 0.95 );
          } else if ( uCatchlightStyle < 2.5 ) {
            cl = max( zaDiamondMask( vec2( localU, localV ), p1, vec2( 0.125, 0.125 ), 0.14 ),
                      zaDiamondMask( vec2( localU, localV ), p2, vec2( 0.064, 0.064 ), 0.18 ) * 0.88 );
          } else if ( uCatchlightStyle < 3.5 ) {
            float ringMask = ( 1.0 - smoothstep( 0.012, 0.032, abs( rCenter - 0.27 ) ) ) * ( 0.42 + 0.58 * smoothstep( 0.65, 0.15, localV ) );
            cl = max( ringMask * 0.78, zaOvalMask( vec2( localU, localV ), p1, vec2( 0.072, 0.062 ), -0.30, 0.16 ) );
          } else {
            cl = zaOvalMask( vec2( localU, localV ), p1, vec2( 0.062, 0.050 ), -0.25, 0.18 ) * 0.88;
          }

          vec3 catchlightCol = vec3( 1.0, 0.996, 0.99 ) * cl * uCatchlightIntensity * 1.45 * openEye;
          vec3 specialEmissive = texture2D( uIrisEmissiveMap, zaRefractedUv ).rgb * uHasEmissive * 1.45 * openEye;
          float lightLift = mix( 0.90, 1.10, clamp( dot( N_world, L_world ) * 0.5 + 0.5, 0.0, 1.0 ) );
          vec3 irisBase = diffuseColor.rgb * lidTint * lightLift * mix( vec3( 1.0 ), uLightTint, 0.70 );
          outgoingLight = irisBase + causticGlow + specialEmissive + catchlightCol;
        }
        #include <opaque_fragment>
      `);
  };

  return mat;
}

export function updateEyeIrisMaterial(mat, { catchlightStyle, catchlightIntensity, blinkWeight, keyLightDir, lightTint, hasEmissive } = {}) {
  const u = mat?.userData?.zaUniforms;
  if (!u) return;
  if (typeof catchlightStyle === 'string') u.uCatchlightStyle.value = CATCHLIGHT_INDEX[catchlightStyle] ?? 0;
  else if (typeof catchlightStyle === 'number') u.uCatchlightStyle.value = catchlightStyle;
  if (typeof catchlightIntensity === 'number') u.uCatchlightIntensity.value = THREE.MathUtils.clamp(catchlightIntensity, 0.0, 2.0);
  if (typeof blinkWeight === 'number') u.uBlinkWeight.value = THREE.MathUtils.clamp(blinkWeight, 0.0, 1.0);
  if (keyLightDir) setDirectionUniform(u.uKeyLightDir.value, keyLightDir);
  if (lightTint) {
    if (lightTint.isColor) u.uLightTint.value.copy(lightTint);
    else if (Array.isArray(lightTint)) u.uLightTint.value.setRGB(lightTint[0], lightTint[1], lightTint[2]);
    else u.uLightTint.value.set(lightTint);
  }
  if (hasEmissive !== undefined) u.uHasEmissive.value = hasEmissive ? 1.0 : 0.0;
}

// ---------------------------------------------------------------------------
// 3. Z-A Porcelain Sclera Material
// ---------------------------------------------------------------------------
export function createEyeWhiteMaterial({ baseMap = null } = {}) {
  configureColorMap(baseMap);
  const uniforms = {
    uBlinkWeight: { value: 0.0 },
    uLightTint: { value: new THREE.Color(1, 1, 1) },
  };
  const mat = new THREE.MeshStandardMaterial({
    map: baseMap,
    color: new THREE.Color('#FAF8FD'),
    roughness: 0.32,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  mat.receiveShadow = false;
  mat.castShadow = false;
  mat.userData.zaUniforms = uniforms;
  mat.customProgramCacheKey = () => 'df_za_eye_white_v2';

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vZaUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvZaUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uBlinkWeight;\nuniform vec3 uLightTint;\nvarying vec2 vZaUv;')
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          vec3 scleraBase = vec3( 0.955, 0.942, 0.985 );
          #ifdef USE_MAP
            scleraBase = mix( scleraBase, diffuseColor.rgb, 0.30 );
          #endif
          float lidEdge = 0.43 + clamp( uBlinkWeight, 0.0, 1.0 ) * 0.34;
          float lidShadow = 1.0 - smoothstep( lidEdge - 0.14, lidEdge + 0.13, vZaUv.y );
          vec3 shadowTint = mix( vec3( 1.0 ), vec3( 0.76, 0.75, 0.87 ), lidShadow * 0.68 );
          float cornerShade = smoothstep( 0.32, 0.50, abs( vZaUv.x - 0.5 ) ) * 0.08;
          outgoingLight = min( scleraBase * shadowTint * ( 1.0 - cornerShade ) * mix( vec3( 1.0 ), uLightTint, 0.75 ), vec3( 0.93 ) );
        }
        #include <opaque_fragment>
      `);
  };
  return mat;
}

export function updateEyeWhiteMaterial(mat, { blinkWeight, lightTint } = {}) {
  const u = mat?.userData?.zaUniforms;
  if (!u) return;
  if (typeof blinkWeight === 'number') u.uBlinkWeight.value = THREE.MathUtils.clamp(blinkWeight, 0.0, 1.0);
  if (lightTint) {
    if (lightTint.isColor) u.uLightTint.value.copy(lightTint);
    else if (Array.isArray(lightTint)) u.uLightTint.value.setRGB(lightTint[0], lightTint[1], lightTint[2]);
    else u.uLightTint.value.set(lightTint);
  }
}

// ---------------------------------------------------------------------------
// 4. AAA Z-A Anisotropic Silk Hair Material (Micro-Normal + Dual Angel-Ring + Deep AO)
// ---------------------------------------------------------------------------
export function createHairMaterial({ hairNormalMap = null, hairShiftMap = null } = {}) {
  const safeNormal = hairNormalMap ? configureDataMap(hairNormalMap, { repeat: true, flipY: false, anisotropy: 8 }) : null;
  const safeShift = hairShiftMap ? configureDataMap(hairShiftMap, { repeat: true, flipY: false, anisotropy: 8 }) : getFallbackShiftTex();

  const uniforms = {
    uHairShiftMap: { value: safeShift },
    uBaseColor: { value: new THREE.Color('#2C2B3A') },
    uSecondaryColor: { value: new THREE.Color('#00E5B0') },
    uDyeMode: { value: 0.0 },
    uBlockZone: { value: 1.0 },
    uBalayageMidpoint: { value: 0.52 },
    uBalayageSoftness: { value: 0.30 },
    uHighlightDensity: { value: 0.55 },
    uSheenIntensity: { value: 0.94 },
    uKeyLightDir: { value: DEFAULT_KEY_LIGHT_DIR.clone() },
    uLightTint: { value: new THREE.Color(1, 1, 1) },
  };

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    normalMap: safeNormal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughness: 0.46,
    metalness: 0.02,
    side: THREE.DoubleSide,
    vertexColors: true,
    envMapIntensity: 0.36,
  });

  mat.castShadow = true;
  mat.receiveShadow = true;
  mat.userData.zaUniforms = uniforms;
  mat.customProgramCacheKey = () => 'df_za_hair_kajiya_v2_aaa';

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec4 vZaHairAttr;
        varying vec2 vZaUv;
        varying vec3 vZaLocalPos;
        varying vec3 vZaWorldPos;
        varying vec3 vZaWorldNormal;
        varying vec3 vZaWorldTangent;
      `)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvZaUv = uv;')
      .replace('#include <color_vertex>', /* glsl */ `
        #include <color_vertex>
        #if defined( USE_COLOR_ALPHA )
          vZaHairAttr = color;
        #elif defined( USE_COLOR )
          vZaHairAttr = vec4( color, 0.85 );
        #else
          vZaHairAttr = vec4( uv.y, 0.15, 0.5, 0.85 );
        #endif
      `)
      .replace('#include <skinnormal_vertex>', /* glsl */ `
        #include <skinnormal_vertex>
        vZaWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );
        #ifdef USE_TANGENT
          vec3 zaTanObj = objectTangent;
        #else
          vec3 zaDownVec = vec3( 0.0, -1.0, 0.0 );
          vec3 zaTanObj = zaDownVec - dot( zaDownVec, objectNormal ) * objectNormal;
          if ( length( zaTanObj ) < 0.05 ) zaTanObj = vec3( 1.0, 0.0, 0.0 );
        #endif
        vZaWorldTangent = normalize( mat3( modelMatrix ) * zaTanObj );
      `)
      .replace('#include <project_vertex>', /* glsl */ `
        #include <project_vertex>
        vZaLocalPos = transformed;
        vZaWorldPos = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        uniform sampler2D uHairShiftMap;
        uniform vec3 uBaseColor;
        uniform vec3 uSecondaryColor;
        uniform float uDyeMode;
        uniform float uBlockZone;
        uniform float uBalayageMidpoint;
        uniform float uBalayageSoftness;
        uniform float uHighlightDensity;
        uniform float uSheenIntensity;
        uniform vec3 uKeyLightDir;
        uniform vec3 uLightTint;

        varying vec4 vZaHairAttr;
        varying vec2 vZaUv;
        varying vec3 vZaLocalPos;
        varying vec3 vZaWorldPos;
        varying vec3 vZaWorldNormal;
        varying vec3 vZaWorldTangent;

        float zaQuintic( float x ) {
          float t = clamp( x, 0.0, 1.0 );
          return t * t * t * ( t * ( t * 6.0 - 15.0 ) + 10.0 );
        }
      `)
      .replace('#include <color_fragment>', '/* COLOR_0 holds Z-A hair flow attributes */')
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          float rootToTip = clamp( vZaHairAttr.r, 0.0, 1.0 );
          float zoneVal = vZaHairAttr.g;
          float clumpSeed = vZaHairAttr.b;
          float vertRootAO = clamp( vZaHairAttr.a, 0.18, 1.0 );

          float uCoord = vZaUv.x + clumpSeed * 0.37;
          float vWave = sin( rootToTip * 11.5 + clumpSeed * 14.0 ) * 0.018;
          vec3 shiftSample = texture2D( uHairShiftMap, vec2( vZaUv.x * 2.35 + vWave, vZaUv.y * 1.15 ) ).rgb;

          float phaseFine = ( uCoord + vWave ) * 168.0 + clumpSeed * 43.0;
          float phaseMid  = ( uCoord + vWave * 0.6 ) * 58.0 + clumpSeed * 21.0;
          float phaseLock = uCoord * 20.0 + clumpSeed * 9.5;

          float fineFiber = sin( phaseFine ) * 0.5 + 0.5;
          float midRibbon = sin( phaseMid ) * 0.5 + 0.5;
          float lockFlute = sin( phaseLock ) * 0.5 + 0.5;

          float strandShift = clamp( mix( shiftSample.r, 0.55 * midRibbon + 0.45 * lockFlute, 0.46 ), 0.0, 1.0 );
          float fineBreakup = 0.46 * fineFiber + 0.34 * midRibbon + 0.20 * lockFlute;
          float breakupMask = clamp( mix( shiftSample.g, fineBreakup, 0.52 ), 0.08, 1.0 );
          float texRootAO   = shiftSample.b;

          float dFine = cos( phaseFine ) * 0.42;
          float dMid  = cos( phaseMid ) * 0.38;
          float dLock = cos( phaseLock ) * 0.24;
          float strandSlope = ( dFine + dMid + dLock ) * ( 0.82 + 0.32 * smoothstep( 0.05, 0.35, rootToTip ) );

          float creviceAO = mix( 0.78, 1.04, smoothstep( 0.06, 0.86, 0.55 * lockFlute + 0.45 * midRibbon ) );

          float dyeMix = 0.0;
          if ( uDyeMode > 0.5 && uDyeMode < 1.5 ) {
            if ( uBlockZone < 0.5 ) {
              dyeMix = smoothstep( 0.58, 0.68, zoneVal ) * ( 1.0 - smoothstep( 0.80, 0.88, zoneVal ) );
            } else if ( uBlockZone < 1.5 ) {
              dyeMix = smoothstep( 0.82, 0.90, zoneVal );
            } else if ( uBlockZone < 2.5 ) {
              dyeMix = smoothstep( 0.30, 0.40, zoneVal ) * ( 1.0 - smoothstep( 0.55, 0.65, zoneVal ) );
            } else if ( uBlockZone < 3.5 ) {
              dyeMix = smoothstep( -0.008, 0.008, vZaLocalPos.x );
            } else {
              float tipCoord = rootToTip + ( strandShift - 0.5 ) * 0.16 + ( midRibbon - 0.5 ) * 0.07;
              dyeMix = zaQuintic( ( tipCoord - 0.54 ) / 0.28 );
            }
          } else if ( uDyeMode >= 1.5 && uDyeMode < 2.5 ) {
            float lockFeather = ( strandShift - 0.5 ) * 0.18 + ( lockFlute - 0.5 ) * 0.10 + ( fineFiber - 0.5 ) * 0.04;
            float gradT = rootToTip + lockFeather;
            float softSpan = max( 0.10, uBalayageSoftness );
            dyeMix = zaQuintic( ( gradT - ( uBalayageMidpoint - softSpan * 0.5 ) ) / softSpan );
          } else if ( uDyeMode >= 2.5 ) {
            float s1 = sin( vZaUv.x * 38.0 + clumpSeed * 21.0 ) * 0.5 + 0.5;
            float s2 = sin( vZaUv.x * 92.0 + strandShift * 4.8 ) * 0.5 + 0.5;
            float streak = s1 * 0.64 + s2 * 0.36;
            float thr = 1.0 - clamp( uHighlightDensity * 0.78, 0.08, 0.86 );
            dyeMix = smoothstep( thr - 0.08, thr + 0.08, streak ) * smoothstep( 0.05, 0.24, rootToTip );
          }

          vec3 hairAlbedo = mix( uBaseColor, uSecondaryColor, clamp( dyeMix, 0.0, 1.0 ) );
          float strandVar = mix( 0.87, 1.09, breakupMask );
          float tipLift = smoothstep( 0.64, 1.0, rootToTip );
          hairAlbedo = hairAlbedo * strandVar * creviceAO;
          hairAlbedo = mix( hairAlbedo, hairAlbedo * 1.08 + vec3( 0.015, 0.012, 0.014 ), tipLift * 0.24 );

          float frontFace = gl_FrontFacing ? 1.0 : 0.0;
          vec3 N_geo = length( vZaWorldNormal ) > 1e-4 ? normalize( vZaWorldNormal ) : vec3( 0.0, 0.0, 1.0 );
          if ( !gl_FrontFacing ) N_geo = -N_geo;

          vec3 rawT = length( vZaWorldTangent ) > 1e-4 ? normalize( vZaWorldTangent ) : vec3( 0.0, -1.0, 0.0 );
          vec3 orthoT = rawT - dot( rawT, N_geo ) * N_geo;
          vec3 fallbackT = abs( N_geo.y ) < 0.92
            ? normalize( vec3( 0.0, -1.0, 0.0 ) - ( -N_geo.y ) * N_geo )
            : normalize( cross( N_geo, vec3( 1.0, 0.0, 0.0 ) ) );
          vec3 T = length( orthoT ) > 1e-4 ? normalize( orthoT ) : fallbackT;
          vec3 B_raw = cross( N_geo, T );
          vec3 B = length( B_raw ) > 1e-4 ? normalize( B_raw ) : vec3( 1.0, 0.0, 0.0 );

          vec3 N = normalize( N_geo + B * ( strandSlope * 0.23 ) + T * ( ( fineFiber - 0.5 ) * 0.06 ) );

          vec3 vDiff = cameraPosition - vZaWorldPos;
          vec3 V = length( vDiff ) > 1e-4 ? normalize( vDiff ) : vec3( 0.0, 0.0, 1.0 );
          vec3 L = length( uKeyLightDir ) > 1e-4 ? normalize( uKeyLightDir ) : vec3( 0.45, 0.5, 0.74 );
          vec3 hvSum = L + V;
          vec3 H = length( hvSum ) > 1e-4 ? normalize( hvSum ) : N;

          float rootCrownGrad = mix( 0.64, 1.0, smoothstep( 0.0, 0.34, rootToTip ) );
          float innerLayerAO  = mix( 0.68, 1.0, frontFace );
          float rootAO = clamp( vertRootAO * mix( 0.72, 1.0, texRootAO ) * rootCrownGrad * innerLayerAO, 0.24, 1.0 );

          float luma = dot( hairAlbedo, vec3( 0.299, 0.587, 0.114 ) );
          vec3 deepSatShadow = hairAlbedo * hairAlbedo * 0.48 + hairAlbedo * vec3( 0.42, 0.36, 0.49 ) * 0.52;
          deepSatShadow = mix( deepSatShadow, hairAlbedo * vec3( 0.56, 0.52, 0.64 ), smoothstep( 0.45, 0.92, luma ) * 0.55 );
          deepSatShadow = max( deepSatShadow, hairAlbedo * 0.28 + vec3( 0.008, 0.007, 0.014 ) );

          float ndl = dot( N, L );
          float ndlGeo = dot( N_geo, L );
          float hairLit = smoothstep( -0.34, 0.52, mix( ndlGeo, ndl, 0.58 ) );
          vec3 hairDiff = mix( deepSatShadow, hairAlbedo * 1.06, hairLit ) * mix( 0.54, 1.0, rootAO );

          float shiftJitter = ( strandShift - 0.5 ) * 0.34 + ( fineFiber - 0.5 ) * 0.10;
          vec3 t1Raw = T + N * ( shiftJitter + 0.09 );
          vec3 t2Raw = T + N * ( shiftJitter * 0.78 - 0.16 );
          vec3 T1 = length( t1Raw ) > 1e-4 ? normalize( t1Raw ) : T;
          vec3 T2 = length( t2Raw ) > 1e-4 ? normalize( t2Raw ) : T;

          float dotTH1 = clamp( dot( T1, H ), -1.0, 1.0 );
          float dotTH2 = clamp( dot( T2, H ), -1.0, 1.0 );
          float sinTH1 = sqrt( max( 0.0, 1.0 - dotTH1 * dotTH1 ) );
          float sinTH2 = sqrt( max( 0.0, 1.0 - dotTH2 * dotTH2 ) );

          float crownBand   = smoothstep( 0.06, 0.22, rootToTip ) * ( 1.0 - smoothstep( 0.74, 0.95, rootToTip ) );
          float lightFacing = smoothstep( -0.22, 0.38, ndlGeo ) * mix( 0.22, 1.0, frontFace );

          float ribbonCut = smoothstep( 0.24, 0.76, breakupMask );
          float specPrimary   = pow( max( 0.0001, sinTH1 ), 64.0 ) * ( 0.35 + 0.85 * ribbonCut ) * crownBand * lightFacing;
          float specGlint     = pow( max( 0.0001, sinTH1 ), 165.0 ) * fineFiber * crownBand * lightFacing;
          float specSecondary = pow( max( 0.0001, sinTH2 ), 18.0 ) * ( 0.30 + 0.32 * midRibbon ) * crownBand * lightFacing;

          vec3 primarySpecCol   = mix( hairAlbedo + vec3( 0.42 ), vec3( 1.0, 0.985, 0.955 ), 0.62 );
          vec3 secondarySpecCol = hairAlbedo * 1.32 + vec3( 0.07, 0.055, 0.08 );
          vec3 kajiyaSpec = (
            primarySpecCol * ( specPrimary * 0.76 + specGlint * 0.46 ) +
            secondarySpecCol * specSecondary * 0.68
          ) * uSheenIntensity * mix( 0.78, 1.0, rootAO );

          float ndv = clamp( dot( N, V ), 0.0, 1.0 );
          float rim = pow( max( 0.0001, 1.0 - ndv ), 2.9 ) * ( 0.24 + 0.16 * tipLift ) * ( 0.35 + 0.65 * hairLit );
          float backScatter = pow( clamp( dot( -L, V ), 0.0, 1.0 ), 3.0 ) * tipLift * ( 1.0 - ndv ) * 0.28;
          vec3 rimCol = mix( hairAlbedo * 1.28 + vec3( 0.10 ), vec3( 0.96, 0.98, 1.0 ), 0.50 ) * ( rim + backScatter );

          vec3 finalHair = ( hairDiff + kajiyaSpec + rimCol ) * uLightTint;
          finalHair = finalHair / ( vec3( 1.0 ) + max( vec3( 0.0 ), finalHair - vec3( 0.92 ) ) * 0.58 );
          outgoingLight = clamp( finalHair, vec3( 0.0 ), vec3( 1.15 ) );
        }
        #include <opaque_fragment>
      `);
  };

  return mat;
}

export function updateHairMaterial(
  mat,
  { baseColor, secondaryColor, dyeMode, blockZone, balayageMidpoint, balayageSoftness, highlightDensity, sheenIntensity, keyLightDir, lightTint } = {}
) {
  const u = mat?.userData?.zaUniforms;
  if (!u) return;
  if (baseColor) u.uBaseColor.value.set(baseColor);
  if (secondaryColor) u.uSecondaryColor.value.set(secondaryColor);
  if (typeof dyeMode === 'string') u.uDyeMode.value = DYE_MODE_INDEX[dyeMode] ?? 0;
  else if (typeof dyeMode === 'number') u.uDyeMode.value = dyeMode;
  if (typeof blockZone === 'string') u.uBlockZone.value = BLOCK_ZONE_INDEX[blockZone] ?? 1;
  else if (typeof blockZone === 'number') u.uBlockZone.value = blockZone;
  if (typeof balayageMidpoint === 'number') u.uBalayageMidpoint.value = THREE.MathUtils.clamp(balayageMidpoint, 0.15, 0.90);
  if (typeof balayageSoftness === 'number') u.uBalayageSoftness.value = THREE.MathUtils.clamp(balayageSoftness, 0.08, 0.70);
  if (typeof highlightDensity === 'number') u.uHighlightDensity.value = THREE.MathUtils.clamp(highlightDensity, 0.05, 1.0);
  if (typeof sheenIntensity === 'number') u.uSheenIntensity.value = THREE.MathUtils.clamp(sheenIntensity, 0.0, 1.8);
  if (keyLightDir) setDirectionUniform(u.uKeyLightDir.value, keyLightDir);
  if (lightTint) {
    if (lightTint.isColor) u.uLightTint.value.copy(lightTint);
    else if (Array.isArray(lightTint)) u.uLightTint.value.setRGB(lightTint[0], lightTint[1], lightTint[2]);
    else u.uLightTint.value.set(lightTint);
  }
}

// ---------------------------------------------------------------------------
// 5. Nintendo Switch 2 / Pokémon Legends: Z-A Stylized Cloth PBR+Toon Hybrid
//    - Velvet / Cotton Charlie Grazing Sheen (kills rubber/plastic look!)
//    - Chromatic Indigo/Periwinkle Shadow Lift & Cool-Warm Wrap Lighting
//    - Tri-Scale Micro-Weave Normal & Fold Cavity Contrast
//    - Per-Pixel Detail Map Separation (Matte Cloth vs Satin Trim vs Metal Hardware)
// ---------------------------------------------------------------------------
function prepareTiledNormalMap(normalMap, repeatScale) {
  if (!normalMap) return null;
  const cloned = normalMap.clone();
  cloned.colorSpace = THREE.NoColorSpace;
  cloned.flipY = false;
  cloned.wrapS = THREE.RepeatWrapping;
  cloned.wrapT = THREE.RepeatWrapping;
  cloned.repeat.set(repeatScale, repeatScale);
  cloned.anisotropy = 8;
  cloned.needsUpdate = true;
  return cloned;
}

export function createFabricMaterial({
  baseMap = null,
  normalMap = null,
  detailMap = null,
  fabricClass = 'cotton',
  primaryColor = '#FFFFFF',
  repeatScale,
} = {}) {
  configureColorMap(baseMap);
  const preset = FABRIC_PRESETS[fabricClass] || FABRIC_PRESETS.cotton;
  const rep = typeof repeatScale === 'number' ? repeatScale : preset.repeat;
  const tiledNormal = prepareTiledNormalMap(normalMap, rep);
  const safeDetail = detailMap
    ? configureDataMap(detailMap, { clamp: true, flipY: false, anisotropy: 4 })
    : getFallbackDetailTex();

  const uniforms = {
    uDetailMap: { value: safeDetail },
    uUseDetailMap: { value: detailMap ? 1.0 : 0.0 },
    uSheenIntensity: { value: preset.sheen },
    uWrapLift: { value: preset.wrapLift },
    uMicroScale: { value: preset.microScale },
    uWeaveContrast: { value: preset.weaveContrast },
    uKeyLightDir: { value: DEFAULT_KEY_LIGHT_DIR.clone() },
    uLightTint: { value: new THREE.Color(1, 1, 1) },
  };

  const mat = new THREE.MeshStandardMaterial({
    map: baseMap,
    normalMap: tiledNormal,
    normalScale: new THREE.Vector2(preset.normalScale, preset.normalScale),
    color: new THREE.Color(primaryColor),
    roughness: preset.roughness,
    metalness: preset.metalness,
    envMapIntensity: 0.34,
  });

  mat.castShadow = true;
  mat.receiveShadow = true;
  mat.userData.zaUniforms = uniforms;
  mat.userData.fabricClass = fabricClass;
  mat.userData.sourceNormalMap = normalMap || null;
  mat.customProgramCacheKey = () => 'df_za_fabric_switch2_v3';

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        varying vec2 vZaFabricUv;
      `)
      .replace('#include <uv_vertex>', /* glsl */ `
        #include <uv_vertex>
        vZaFabricUv = uv;
      `);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', /* glsl */ `
        #include <common>
        uniform sampler2D uDetailMap;
        uniform float uUseDetailMap;
        uniform float uSheenIntensity;
        uniform float uWrapLift;
        uniform float uMicroScale;
        uniform float uWeaveContrast;
        uniform vec3 uKeyLightDir;
        uniform vec3 uLightTint;
        varying vec2 vZaFabricUv;
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */ `
        #include <roughnessmap_fragment>
        vec4 zaFabricDetail = texture2D( uDetailMap, vZaFabricUv );
        if ( uUseDetailMap > 0.5 ) {
          roughnessFactor = clamp( zaFabricDetail.g, 0.16, 0.96 );
        }
      `)
      .replace('#include <metalnessmap_fragment>', /* glsl */ `
        #include <metalnessmap_fragment>
        if ( uUseDetailMap > 0.5 ) {
          metalnessFactor = clamp( zaFabricDetail.b, 0.0, 0.96 );
        }
      `)
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          vec3 baseCol = diffuseColor.rgb;
          float cavityAO  = uUseDetailMap > 0.5 ? clamp( zaFabricDetail.r, 0.28, 1.0 ) : 1.0;
          float pixRough  = clamp( roughnessFactor, 0.16, 0.96 );
          float pixMetal  = clamp( metalnessFactor, 0.0, 0.96 );
          float sheenMask = smoothstep( 0.28, 0.82, pixRough ) * ( 1.0 - pixMetal );

          // Tri-scale micro-weave fiber texture (diagonal twill + fine cross-thread micro-anisotropy)
          float weaveA = sin( ( vZaFabricUv.x + vZaFabricUv.y ) * uMicroScale * 6.2831853 );
          float weaveB = sin( ( vZaFabricUv.x * 1.15 - vZaFabricUv.y * 0.95 ) * uMicroScale * 4.7123889 );
          float weaveMicro = ( weaveA * 0.58 + weaveB * 0.42 ) * uWeaveContrast * ( 1.0 - pixMetal * 0.9 );
          float fiberGrain = 1.0 + weaveMicro * 0.055;

          vec3 N = normalize( normal );
          vec3 V = normalize( geometryViewDir );
          vec3 L = normalize( ( viewMatrix * vec4( uKeyLightDir, 0.0 ) ).xyz );
          vec3 upView = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
          vec3 H = normalize( L + V );

          // Soft wrap lighting (wrap = 0.26) + subtle Z-A anime-PBR step-blend for crisp cloth folds
          float ndl = dot( N, L );
          float wrapLit = clamp( ( ndl + 0.26 ) / 1.26, 0.0, 1.0 );
          float litBand = mix( wrapLit, smoothstep( 0.06, 0.72, wrapLit ), 0.34 );

          // Chromatic Shadow Lift: cool indigo/periwinkle shadow tint + subtle warm floor bounce
          // NEVER crush dark fabrics to muddy grey/black!
          float luma = dot( baseCol, vec3( 0.299, 0.587, 0.114 ) );
          vec3 coolShadowTint = mix( vec3( 0.52, 0.58, 0.78 ), vec3( 0.64, 0.69, 0.85 ), smoothstep( 0.06, 0.70, luma ) );
          vec3 chromaShadow = baseCol * coolShadowTint + vec3( 0.022, 0.028, 0.052 ) * ( 1.0 - pixMetal * 0.75 ) * ( 0.45 + 0.55 * uWrapLift * 3.0 );
          vec3 warmLitCol = baseCol * vec3( 1.045, 1.028, 1.005 ) * fiberGrain;

          float upMix = clamp( dot( N, upView ) * 0.5 + 0.5, 0.0, 1.0 );
          vec3 hemiBounce = mix( vec3( 0.042, 0.036, 0.034 ), vec3( 0.024, 0.038, 0.058 ), upMix ) * ( baseCol + vec3( 0.04 ) ) * ( 1.0 - pixMetal * 0.6 );

          // Chromatic fold/seam cavity ambient darkening (keeps creases crisp & rich)
          vec3 foldCavity = mix( coolShadowTint * 0.72, vec3( 1.02 ), cavityAO );
          vec3 clothDiff = ( mix( chromaShadow, warmLitCol, litBand ) + hemiBounce ) * foldCavity * ( 1.0 - pixMetal * 0.72 );

          // Velvet / Cotton Grazing Sheen (Charlie inverted-Fresnel fiber fuzz along silhouettes)
          float ndv = clamp( dot( N, V ), 0.0, 1.0 );
          float sinTheta = sqrt( max( 0.0, 1.0 - ndv * ndv ) );
          float sheenExp = mix( 2.05, 4.2, clamp( 1.0 - pixRough, 0.0, 1.0 ) );
          float charlie = pow( max( sinTheta, 1e-4 ), sheenExp ) * uSheenIntensity * sheenMask * ( 1.0 - pixMetal );
          vec3 sheenColor = mix( baseCol * 1.42 + vec3( 0.12, 0.135, 0.17 ), vec3( 0.96, 0.98, 1.0 ), 0.45 );
          vec3 grazingSheen = sheenColor * charlie * ( 0.42 + 0.58 * wrapLit ) * mix( 0.68, 1.0, cavityAO );

          // Material-Separated Specular:
          // - Matte cloth (roughness ~0.84+): virtually zero plastic specular, only soft micro-fiber glint
          // - Satin collar/piping trim (roughness ~0.42): sleek directional satin gleam
          // - Metallic zipper/snaps/eyelets (metalness ~0.80, roughness ~0.24): crisp silver/gold glint!
          float ndh = max( dot( N, H ), 1e-4 );
          float satinZone = smoothstep( 0.72, 0.36, pixRough ) * ( 1.0 - pixMetal );
          float satinSpec = pow( ndh, mix( 16.0, 42.0, satinZone ) ) * satinZone * ( 0.22 + 0.08 * max( 0.0, weaveA ) ) * ( 0.45 + 0.55 * wrapLit );
          float microSparkle = pow( ndh, 12.0 ) * max( 0.0, weaveA * weaveB ) * 0.032 * ( 1.0 - pixMetal ) * ( 1.0 - satinZone ) * wrapLit;

          vec3 metalF0 = mix( vec3( 0.84, 0.87, 0.92 ), baseCol * 1.35 + vec3( 0.14 ), 0.55 );
          float metalTight = pow( ndh, mix( 44.0, 92.0, clamp( 1.0 - pixRough, 0.0, 1.0 ) ) );
          float metalBroad = pow( ndh, 14.0 ) * 0.32;
          float metalSky = smoothstep( -0.25, 0.65, dot( reflect( -V, N ), upView ) );
          vec3 metalReflect = mix( vec3( 0.22, 0.25, 0.34 ), vec3( 0.94, 0.97, 1.0 ), metalSky ) * 0.44;
          vec3 metalSpec = metalF0 * ( ( metalTight * 1.25 + metalBroad ) * ( 0.35 + 0.65 * wrapLit ) + metalReflect ) * pixMetal;

          // Subtle cool-luminous silhouette rim so dark hems/shorts never vanish into dark backdrops
          float rim = pow( max( 1e-4, 1.0 - ndv ), 3.5 ) * ( 0.15 + 0.10 * ( 1.0 - luma ) ) * ( 0.38 + 0.62 * wrapLit );
          vec3 rimCol = mix( baseCol * 1.3 + vec3( 0.08, 0.10, 0.14 ), vec3( 0.92, 0.96, 1.0 ), 0.55 ) * rim;

          vec3 zaStylized = ( clothDiff + grazingSheen + vec3( 0.98, 0.985, 1.0 ) * ( satinSpec + microSparkle ) + metalSpec + rimCol ) * uLightTint;
          // Blend gracefully with Three.js PBR scene lights while preserving our crisp Z-A fabric look
          vec3 combined = mix( zaStylized, max( outgoingLight * mix( 0.80, 1.02, cavityAO ), zaStylized * 0.92 ), 0.26 );
          // Soft highlight shoulder roll-off so crisp white tops keep every fold & seam legible
          combined = combined / ( vec3( 1.0 ) + max( vec3( 0.0 ), combined - vec3( 0.90 ) ) * 0.52 );
          outgoingLight = clamp( combined, vec3( 0.0 ), vec3( 1.35 ) );
        }
        #include <opaque_fragment>
      `);
  };
  return mat;
}

export function updateFabricMaterial(
  mat,
  { fabricClass, color, normalMap, detailMap, repeatScale, roughness, metalness, sheen, keyLightDir, lightTint } = {}
) {
  if (!mat) return;
  const u = mat.userData?.zaUniforms;
  const activeClass = fabricClass || mat.userData?.fabricClass || 'cotton';
  const preset = FABRIC_PRESETS[activeClass] || FABRIC_PRESETS.cotton;

  if (fabricClass) {
    mat.userData.fabricClass = fabricClass;
    mat.roughness = typeof roughness === 'number' ? roughness : preset.roughness;
    mat.metalness = typeof metalness === 'number' ? metalness : preset.metalness;
    mat.normalScale.set(preset.normalScale, preset.normalScale);
    if (u) {
      u.uSheenIntensity.value = typeof sheen === 'number' ? sheen : preset.sheen;
      u.uWrapLift.value = preset.wrapLift;
      u.uMicroScale.value = preset.microScale;
      u.uWeaveContrast.value = preset.weaveContrast;
    }
  } else {
    if (typeof roughness === 'number') mat.roughness = roughness;
    if (typeof metalness === 'number') mat.metalness = metalness;
    if (typeof sheen === 'number' && u) u.uSheenIntensity.value = sheen;
  }
  if (color) mat.color.set(color);

  if (detailMap !== undefined && u) {
    if (detailMap) {
      u.uDetailMap.value = configureDataMap(detailMap, { clamp: true, flipY: false, anisotropy: 4 });
      u.uUseDetailMap.value = 1.0;
    } else {
      u.uDetailMap.value = getFallbackDetailTex();
      u.uUseDetailMap.value = 0.0;
    }
  }

  if (normalMap !== undefined) {
    const hadNormal = !!mat.normalMap;
    const rep = typeof repeatScale === 'number' ? repeatScale : preset.repeat;
    if (normalMap) {
      if (mat.userData.sourceNormalMap === normalMap && mat.normalMap) {
        mat.normalMap.repeat.set(rep, rep);
        mat.normalMap.needsUpdate = true;
      } else {
        if (mat.normalMap && mat.normalMap !== normalMap) mat.normalMap.dispose();
        mat.normalMap = prepareTiledNormalMap(normalMap, rep);
        mat.userData.sourceNormalMap = normalMap;
      }
    } else {
      if (mat.normalMap) mat.normalMap.dispose();
      mat.normalMap = null;
      mat.userData.sourceNormalMap = null;
    }
    if (hadNormal !== !!mat.normalMap) mat.needsUpdate = true;
  } else if (typeof repeatScale === 'number' && mat.normalMap) {
    mat.normalMap.repeat.set(repeatScale, repeatScale);
    mat.normalMap.needsUpdate = true;
  }
  if (keyLightDir && u) setDirectionUniform(u.uKeyLightDir.value, keyLightDir);
  if (lightTint && u) {
    if (lightTint.isColor) u.uLightTint.value.copy(lightTint);
    else if (Array.isArray(lightTint)) u.uLightTint.value.setRGB(lightTint[0], lightTint[1], lightTint[2]);
    else u.uLightTint.value.set(lightTint);
  }
}
