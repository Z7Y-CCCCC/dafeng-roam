// Dafeng Roam — Z-A Sculpted 3D Headwear, Eyewear, Earrings & Outfit Accent Collars
// 100% Pure Three.js (zero @pixiv/three-vrm dependency)
import * as THREE from 'three';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

function resolveTex(texMap, ...keys) {
  if (!texMap) return null;
  for (const k of keys) if (texMap[k]) return texMap[k];
  return null;
}

function makeFabricMat(colorHex, { normalMap = null, normalScale = 0.55, roughness = 0.78, metalness = 0.04, side = THREE.FrontSide } = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness,
    metalness,
    side,
  });
  if (normalMap) {
    mat.normalMap = normalMap;
    mat.normalScale = new THREE.Vector2(normalScale, normalScale);
  }
  return mat;
}

function makeMetalMat(colorHex, { roughness = 0.24, metalness = 0.88 } = {}) {
  return new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness, metalness });
}

function makeEmissiveMat(colorHex, emissiveIntensity = 1.25, roughness = 0.18) {
  const c = new THREE.Color(colorHex);
  return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity, roughness, metalness: 0.2 });
}

function createStarShape(points = 4, outerR = 0.011, innerR = 0.0042) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function createHexShape(radius = 0.014) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
    if (i === 0) s.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    else s.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  s.closePath();
  return s;
}

function createRoundedRectPath(w, h, r) {
  const s = new THREE.Shape();
  const hw = w * 0.5, hh = h * 0.5, cr = Math.min(r, hw * 0.95, hh * 0.95);
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr); s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr); s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  s.closePath();
  return s;
}

function createGradientTintTexture() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0.0, 'rgba(18, 22, 38, 0.92)');
  g.addColorStop(0.45, 'rgba(28, 36, 62, 0.78)');
  g.addColorStop(1.0, 'rgba(92, 128, 148, 0.34)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildBeret(tex) {
  const group = new THREE.Group();
  const feltMat = makeFabricMat('#C83B4A', { normalMap: resolveTex(tex, 'wool'), normalScale: 0.6, roughness: 0.86 });
  const bandMat = makeFabricMat('#231F26', { normalMap: resolveTex(tex, 'leather'), normalScale: 0.4, roughness: 0.42 });
  const goldMat = makeMetalMat('#E6C77A');

  const profile = [
    new THREE.Vector2(0.094, 0.0), new THREE.Vector2(0.104, 0.012), new THREE.Vector2(0.128, 0.032),
    new THREE.Vector2(0.138, 0.054), new THREE.Vector2(0.132, 0.074), new THREE.Vector2(0.104, 0.086),
    new THREE.Vector2(0.056, 0.091), new THREE.Vector2(0.010, 0.093), new THREE.Vector2(0.0, 0.093),
  ];
  const crownGeo = new THREE.LatheGeometry(profile, 44);
  const pos = crownGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const ang = Math.atan2(z, x), r = Math.hypot(x, z);
    const drape = Math.sin(ang * 3.0 + 0.6) * 0.0045 + Math.cos(ang * 5.0 - 0.4) * 0.0022;
    const w = clamp(y / 0.08, 0, 1) * clamp(r / 0.12, 0, 1);
    const sR = 1.0 + drape * w * 2.2;
    pos.setXYZ(i, x * sR + w * 0.012, y + drape * w * 0.85, z * sR * 1.06);
  }
  crownGeo.computeVertexNormals();
  group.add(new THREE.Mesh(crownGeo, feltMat));

  const bandMesh = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.0075, 12, 44), bandMat);
  bandMesh.rotation.x = Math.PI / 2; bandMesh.scale.set(1, 1.08, 1); bandMesh.position.y = 0.002;
  group.add(bandMesh);

  const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.008, 0.09, 0), new THREE.Vector3(0.011, 0.104, -0.002), new THREE.Vector3(0.018, 0.111, -0.006)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 10, 0.0042, 8, false), feltMat));

  const badge = new THREE.Group();
  badge.position.set(0.07, 0.036, 0.104); badge.rotation.set(-0.24, 0.56, 0.12);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.003, 20), goldMat);
  disc.rotation.x = Math.PI / 2; badge.add(disc);
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(createStarShape(4, 0.0095, 0.0034), { depth: 0.0025, bevelEnabled: false }), makeEmissiveMat('#00E5B0', 0.65));
  star.position.z = 0.0012; badge.add(star);
  group.add(badge);

  group.position.set(0.006, 0.124, -0.014);
  group.rotation.set(-0.22, 0.08, -0.22);
  group.scale.setScalar(0.89);
  group.userData.tintMaterials = [feltMat];
  group.userData.baseY = group.position.y;
  return group;
}

function buildCap(tex) {
  const group = new THREE.Group();
  const capMat = makeFabricMat('#2E3A59', { normalMap: resolveTex(tex, 'denim', 'wool'), normalScale: 0.5, roughness: 0.78 });
  const underMat = makeFabricMat('#1B202C', { roughness: 0.88 });
  const goldMat = makeMetalMat('#E2C57C');
  const glowMat = makeEmissiveMat('#00E5B0', 1.15);

  const domeProfile = [
    new THREE.Vector2(0.098, 0.0), new THREE.Vector2(0.100, 0.022), new THREE.Vector2(0.097, 0.048),
    new THREE.Vector2(0.084, 0.074), new THREE.Vector2(0.056, 0.094), new THREE.Vector2(0.022, 0.104), new THREE.Vector2(0.0, 0.106),
  ];
  const domeGeo = new THREE.LatheGeometry(domeProfile, 40);
  const pos = domeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * 0.99, pos.getY(i), pos.getZ(i) * 1.10);
  domeGeo.computeVertexNormals();
  group.add(new THREE.Mesh(domeGeo, capMat));

  const billShape = new THREE.Shape();
  billShape.moveTo(-0.088, 0); billShape.quadraticCurveTo(-0.092, 0.064, -0.048, 0.094);
  billShape.quadraticCurveTo(0, 0.108, 0.048, 0.094); billShape.quadraticCurveTo(0.092, 0.064, 0.088, 0);
  billShape.quadraticCurveTo(0, 0.026, -0.088, 0);
  const billGeo = new THREE.ExtrudeGeometry(billShape, { depth: 0.0055, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0016, bevelSegments: 2, curveSegments: 20 });
  billGeo.rotateX(Math.PI / 2);
  const bp = billGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) bp.setY(i, bp.getY(i) - bp.getX(i) * bp.getX(i) * 2.1 - bp.getZ(i) * 0.14);
  billGeo.computeVertexNormals();
  const bill = new THREE.Mesh(billGeo, capMat); bill.position.set(0, 0.012, 0.086); group.add(bill);
  const ubill = new THREE.Mesh(billGeo, underMat); ubill.scale.set(0.97, 0.6, 0.97); ubill.position.set(0, 0.0092, 0.086); group.add(ubill);

  const emblem = new THREE.Group();
  emblem.position.set(0, 0.048, 0.106); emblem.rotation.x = -0.22;
  emblem.add(new THREE.Mesh(new THREE.ExtrudeGeometry(createHexShape(0.015), { depth: 0.003, bevelEnabled: false }), goldMat));
  const inner = new THREE.Mesh(new THREE.ExtrudeGeometry(createHexShape(0.010), { depth: 0.0022, bevelEnabled: false }), glowMat);
  inner.position.z = 0.0018; emblem.add(inner);
  group.add(emblem);

  group.position.set(0, 0.114, -0.010);
  group.rotation.set(-0.10, 0, 0);
  group.userData.tintMaterials = [capMat];
  group.userData.baseY = group.position.y;
  return group;
}

function buildBeanie(tex) {
  const group = new THREE.Group();
  const knitMat = makeFabricMat('#D45668', { normalMap: resolveTex(tex, 'knit', 'wool'), normalScale: 0.8, roughness: 0.90 });
  const innerMat = makeFabricMat('#F4D6DC', { roughness: 0.85 });

  const domeProfile = [
    new THREE.Vector2(0.097, 0), new THREE.Vector2(0.103, 0.025), new THREE.Vector2(0.101, 0.056),
    new THREE.Vector2(0.088, 0.085), new THREE.Vector2(0.060, 0.106), new THREE.Vector2(0.024, 0.116), new THREE.Vector2(0, 0.118),
  ];
  const domeGeo = new THREE.LatheGeometry(domeProfile, 44);
  const pos = domeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), ang = Math.atan2(z, x);
    const rib = Math.sin(ang * 28.0) * 0.0016 * clamp(1 - y / 0.12, 0.15, 1);
    pos.setXYZ(i, x * 1.01 + Math.cos(ang) * rib, y, z * 1.08 + Math.sin(ang) * rib);
  }
  domeGeo.computeVertexNormals();
  group.add(new THREE.Mesh(domeGeo, knitMat));

  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.099, 0.0175, 14, 44), knitMat);
  cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.01, 1.08, 1); cuff.position.y = 0.012;
  group.add(cuff);

  const earGeo = new THREE.ConeGeometry(0.021, 0.044, 16);
  const patchGeo = new THREE.ConeGeometry(0.011, 0.026, 12);
  for (const side of [-1, 1]) {
    const eg = new THREE.Group();
    eg.add(new THREE.Mesh(earGeo, knitMat));
    const pm = new THREE.Mesh(patchGeo, innerMat); pm.position.set(0, -0.004, 0.008); eg.add(pm);
    eg.position.set(side * 0.064, 0.102, 0.002);
    eg.rotation.set(0.10, side * 0.24, -side * 0.44);
    group.add(eg);
  }

  group.position.set(0, 0.108, -0.013);
  group.rotation.set(-0.14, 0, 0);
  group.userData.tintMaterials = [knitMat];
  group.userData.baseY = group.position.y;
  return group;
}

function buildHeadphones(tex) {
  const group = new THREE.Group();
  const shellMat = makeFabricMat('#252936', { roughness: 0.28, metalness: 0.25 });
  const cushionMat = makeFabricMat('#1B1D24', { normalMap: resolveTex(tex, 'leather'), roughness: 0.48 });
  const alumMat = makeMetalMat('#D6DBE4');
  const ledMat = makeEmissiveMat('#00E5B0', 1.45);

  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.098, 0.088, -0.024), new THREE.Vector3(-0.106, 0.148, -0.022),
    new THREE.Vector3(-0.072, 0.198, -0.018), new THREE.Vector3(0, 0.214, -0.016),
    new THREE.Vector3(0.072, 0.198, -0.018), new THREE.Vector3(0.106, 0.148, -0.022), new THREE.Vector3(0.098, 0.088, -0.024),
  ]);
  const archGeo = new THREE.TubeGeometry(archCurve, 36, 0.0095, 12, false);
  archGeo.scale(1, 1, 1.55);
  const arch = new THREE.Mesh(archGeo, shellMat); arch.position.z = 0.01; group.add(arch);

  const cupProfile = [
    new THREE.Vector2(0, 0.026), new THREE.Vector2(0.018, 0.025), new THREE.Vector2(0.030, 0.018),
    new THREE.Vector2(0.036, 0.006), new THREE.Vector2(0.037, -0.004), new THREE.Vector2(0.030, -0.006),
  ];
  const cupGeo = new THREE.LatheGeometry(cupProfile, 28);
  const cushGeo = new THREE.TorusGeometry(0.030, 0.0105, 12, 28);
  const ledGeo = new THREE.TorusGeometry(0.022, 0.0022, 10, 28);
  const capGeo = new THREE.CylinderGeometry(0.016, 0.017, 0.004, 20);

  for (const side of [-1, 1]) {
    const ea = new THREE.Group();
    ea.position.set(side * 0.095, 0.042, -0.024); ea.rotation.z = side * 0.06;
    const slider = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0042, 0.044, 10), alumMat);
    slider.position.set(side * 0.004, 0.036, 0); ea.add(slider);
    const cup = new THREE.Mesh(cupGeo, shellMat); cup.rotation.z = -side * Math.PI / 2; cup.scale.set(1.12, 1, 0.94); ea.add(cup);
    const cush = new THREE.Mesh(cushGeo, cushionMat); cush.rotation.y = Math.PI / 2; cush.scale.set(0.94, 1.12, 1); cush.position.x = -side * 0.005; ea.add(cush);
    const cap = new THREE.Mesh(capGeo, alumMat); cap.rotation.z = Math.PI / 2; cap.position.x = side * 0.025; ea.add(cap);
    const led = new THREE.Mesh(ledGeo, ledMat); led.rotation.y = Math.PI / 2; led.scale.set(0.95, 1.08, 1); led.position.x = side * 0.0215; ea.add(led);
    group.add(ea);
  }

  group.userData.tintMaterials = [shellMat];
  group.userData.baseY = 0;
  return group;
}

function buildTemples(frameMat, tipMat, startX, startY, startZ, radius = 0.0014) {
  const temples = new THREE.Group();
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * startX, startY, startZ),
      new THREE.Vector3(side * (startX + 0.015), startY + 0.001, startZ - 0.016),
      new THREE.Vector3(side * 0.081, 0.053, 0.025),
      new THREE.Vector3(side * 0.082, 0.052, -0.015),
      new THREE.Vector3(side * 0.084, 0.028, -0.044),
    ]);
    temples.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, radius, 8, false), frameMat));
  }
  return temples;
}

function createOpticalLensMat() {
  return new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.16, roughness: 0.06, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
}

function buildRoundWire() {
  const group = new THREE.Group();
  const frameMat = makeMetalMat('#D4B474');
  const lensMat = createOpticalLensMat();
  const rimGeo = new THREE.TorusGeometry(0.0225, 0.00135, 10, 36);
  const lensGeo = new THREE.CircleGeometry(0.0218, 28);
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(rimGeo, frameMat); rim.position.set(side * 0.036, 0.050, 0.074); group.add(rim);
    const lens = new THREE.Mesh(lensGeo, lensMat); lens.position.set(side * 0.036, 0.050, 0.0742); group.add(lens);
  }
  const bridge = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.0135, 0.0525, 0.074), new THREE.Vector3(0, 0.0585, 0.076), new THREE.Vector3(0.0135, 0.0525, 0.074)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 12, 0.00125, 8, false), frameMat));
  group.add(buildTemples(frameMat, frameMat, 0.0585, 0.052, 0.074, 0.0012));
  group.userData.tintMaterials = [frameMat];
  return group;
}

function buildSquareGlasses() {
  const group = new THREE.Group();
  const frameMat = makeFabricMat('#2A262E', { roughness: 0.24, metalness: 0.12 });
  const lensMat = createOpticalLensMat();
  const outer = new THREE.Shape(createRoundedRectPath(0.048, 0.036, 0.008).getPoints(20));
  outer.holes.push(createRoundedRectPath(0.041, 0.029, 0.0055));
  const rimGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.0032, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0007, bevelSegments: 2 });
  rimGeo.center();
  const lensGeo = new THREE.ShapeGeometry(new THREE.Shape(createRoundedRectPath(0.042, 0.030, 0.0055).getPoints(18)));
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(rimGeo, frameMat); rim.position.set(side * 0.036, 0.050, 0.074); group.add(rim);
    const lens = new THREE.Mesh(lensGeo, lensMat); lens.position.set(side * 0.036, 0.050, 0.0742); group.add(lens);
  }
  const bridge = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.013, 0.055, 0.074), new THREE.Vector3(0, 0.0575, 0.0755), new THREE.Vector3(0.013, 0.055, 0.074)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 10, 0.0024, 8, false), frameMat));
  group.add(buildTemples(frameMat, frameMat, 0.060, 0.057, 0.073, 0.0019));
  group.userData.tintMaterials = [frameMat];
  return group;
}

function buildHalfRim() {
  const group = new THREE.Group();
  const browMat = makeFabricMat('#2C2833', { roughness: 0.26, metalness: 0.12 });
  const wireMat = makeMetalMat('#D8BC7A');
  const lensMat = createOpticalLensMat();
  const lensGeo = new THREE.ShapeGeometry(new THREE.Shape(createRoundedRectPath(0.043, 0.031, 0.0085).getPoints(18)));
  for (const side of [-1, 1]) {
    const brow = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.013, 0.054, 0.074), new THREE.Vector3(side * 0.022, 0.0655, 0.0748),
      new THREE.Vector3(side * 0.044, 0.0665, 0.0745), new THREE.Vector3(side * 0.059, 0.060, 0.0735),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(brow, 16, 0.0026, 8, false), browMat));
    const lower = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.014, 0.053, 0.074), new THREE.Vector3(side * 0.018, 0.036, 0.074),
      new THREE.Vector3(side * 0.036, 0.0335, 0.074), new THREE.Vector3(side * 0.054, 0.037, 0.074), new THREE.Vector3(side * 0.058, 0.058, 0.0735),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(lower, 18, 0.00095, 6, false), wireMat));
    const lens = new THREE.Mesh(lensGeo, lensMat); lens.position.set(side * 0.036, 0.050, 0.0742); group.add(lens);
  }
  const bridge = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.013, 0.055, 0.074), new THREE.Vector3(0, 0.058, 0.076), new THREE.Vector3(0.013, 0.055, 0.074)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 10, 0.0014, 8, false), wireMat));
  group.add(buildTemples(wireMat, browMat, 0.059, 0.059, 0.0735, 0.0013));
  group.userData.tintMaterials = [browMat];
  return group;
}

function buildShades() {
  const group = new THREE.Group();
  const frameMat = makeFabricMat('#1F222C', { roughness: 0.22, metalness: 0.32 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: createGradientTintTexture(), transparent: true, opacity: 0.86, roughness: 0.08, metalness: 0.24, side: THREE.DoubleSide });
  const shield = new THREE.Shape();
  shield.moveTo(-0.063, 0.014); shield.quadraticCurveTo(-0.032, 0.020, 0, 0.016); shield.quadraticCurveTo(0.032, 0.020, 0.063, 0.014);
  shield.quadraticCurveTo(0.068, -0.002, 0.056, -0.016); shield.quadraticCurveTo(0.032, -0.024, 0.012, -0.012);
  shield.quadraticCurveTo(0, -0.004, -0.012, -0.012); shield.quadraticCurveTo(-0.032, -0.024, -0.056, -0.016); shield.quadraticCurveTo(-0.068, -0.002, -0.063, 0.014);
  const vGeo = new THREE.ShapeGeometry(shield, 20);
  const vp = vGeo.attributes.position, vu = vGeo.attributes.uv;
  for (let i = 0; i < vp.count; i++) {
    const x = vp.getX(i), y = vp.getY(i);
    vp.setZ(i, -x * x * 2.1);
    vu.setXY(i, (x + 0.068) / 0.136, (y + 0.024) / 0.044);
  }
  vGeo.computeVertexNormals();
  const vm = new THREE.Mesh(vGeo, visorMat); vm.position.set(0, 0.051, 0.077); group.add(vm);
  const topBar = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.063, 0.064, 0.069), new THREE.Vector3(0, 0.0665, 0.0775), new THREE.Vector3(0.063, 0.064, 0.069),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(topBar, 24, 0.0022, 8, false), frameMat));
  group.add(buildTemples(frameMat, frameMat, 0.063, 0.062, 0.069, 0.0020));
  group.userData.tintMaterials = [frameMat];
  return group;
}

function buildPrismStud() {
  const pair = { left: new THREE.Group(), right: new THREE.Group(), tintMaterials: [] };
  const metalMat = makeMetalMat('#E8C56E');
  const gemMat = makeEmissiveMat('#00E5B0', 1.25);
  const gemGeo = new THREE.OctahedronGeometry(0.0046, 0);
  const bezelGeo = new THREE.TorusGeometry(0.0052, 0.001, 6, 8);
  for (const [k, s] of [['left', 1], ['right', -1]]) {
    const g = pair[k];
    const gem = new THREE.Mesh(gemGeo, gemMat); gem.position.x = s * 0.003; g.add(gem);
    const b = new THREE.Mesh(bezelGeo, metalMat); b.rotation.y = Math.PI / 2; b.position.x = s * 0.002; g.add(b);
  }
  pair.tintMaterials.push(metalMat);
  return pair;
}

function buildGoldHoop() {
  const pair = { left: new THREE.Group(), right: new THREE.Group(), tintMaterials: [] };
  const metalMat = makeMetalMat('#E8C56E');
  const hoopGeo = new THREE.TorusGeometry(0.012, 0.0016, 10, 28);
  for (const [k, s] of [['left', 1], ['right', -1]]) {
    const h = new THREE.Mesh(hoopGeo, metalMat); h.position.set(s * 0.002, -0.012, 0); h.rotation.y = s * 0.25; pair[k].add(h);
  }
  pair.tintMaterials.push(metalMat);
  return pair;
}

function buildKeystoneDrop() {
  const pair = { left: new THREE.Group(), right: new THREE.Group(), tintMaterials: [] };
  const metalMat = makeMetalMat('#E2C87F');
  const orbMat = makeEmissiveMat('#64F0E0', 1.1);
  const linkGeo = new THREE.CylinderGeometry(0.00075, 0.00075, 0.011, 6);
  const cradleGeo = new THREE.TorusGeometry(0.0074, 0.0012, 8, 22);
  const orbGeo = new THREE.SphereGeometry(0.0062, 14, 12);
  for (const [k, s] of [['left', 1], ['right', -1]]) {
    const g = pair[k];
    const l = new THREE.Mesh(linkGeo, metalMat); l.position.set(s * 0.0015, -0.006, 0); g.add(l);
    const c = new THREE.Mesh(cradleGeo, metalMat); c.position.set(s * 0.0015, -0.0175, 0); g.add(c);
    const o = new THREE.Mesh(orbGeo, orbMat); o.position.set(s * 0.0015, -0.0175, 0); g.add(o);
  }
  pair.tintMaterials.push(metalMat);
  return pair;
}

function buildStarDangle() {
  const pair = { left: new THREE.Group(), right: new THREE.Group(), tintMaterials: [] };
  const metalMat = makeMetalMat('#E8C56E');
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(4, 0.0095, 0.0032), { depth: 0.0018, bevelEnabled: false });
  starGeo.center();
  const barGeo = new THREE.CylinderGeometry(0.0007, 0.0007, 0.012, 6);
  for (const [k, s] of [['left', 1], ['right', -1]]) {
    const g = pair[k];
    const b = new THREE.Mesh(barGeo, metalMat); b.position.set(s * 0.0018, -0.0065, 0); g.add(b);
    const st = new THREE.Mesh(starGeo, metalMat); st.position.set(s * 0.002, -0.020, 0); st.rotation.y = s * 0.35; g.add(st);
  }
  pair.tintMaterials.push(metalMat);
  return pair;
}

function buildKalosBlousonAccent(tex) {
  const group = new THREE.Group();
  const primaryMat = makeFabricMat('#1E3C5C', { normalMap: resolveTex(tex, 'knit'), roughness: 0.68 });
  const secondaryMat = makeFabricMat('#F2F4F8', { roughness: 0.62 });
  const accentMat = makeEmissiveMat('#00E5B0', 0.8);
  const metalMat = makeMetalMat('#D8DDE6');

  const collarPts = [
    new THREE.Vector2(0.055, 0), new THREE.Vector2(0.051, 0.016), new THREE.Vector2(0.049, 0.034),
    new THREE.Vector2(0.052, 0.040), new THREE.Vector2(0.046, 0.040), new THREE.Vector2(0.045, 0.014), new THREE.Vector2(0.049, 0),
  ];
  const collar = new THREE.Mesh(new THREE.LatheGeometry(collarPts, 32, 0.34, Math.PI * 2 - 0.68), primaryMat);
  collar.position.set(0, 0.126, -0.022); collar.rotation.x = 0.14; group.add(collar);

  for (const [yOff, mat] of [[0.028, secondaryMat], [0.018, accentMat]]) {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const a = 0.36 + (i / 20) * (Math.PI * 2 - 0.72);
      pts.push(new THREE.Vector3(Math.sin(a) * 0.0518, 0.126 + yOff, -0.022 + Math.cos(a) * 0.0518));
    }
    const sm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.0020, 6, false), mat);
    sm.rotation.x = 0.14; group.add(sm);
  }
  const zip = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.124, 0.048), new THREE.Vector3(0, 0.088, 0.082), new THREE.Vector3(0, 0.042, 0.114), new THREE.Vector3(0, -0.020, 0.130)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(zip, 16, 0.0025, 6, false), metalMat));

  const crest = new THREE.Group();
  crest.position.set(0.062, 0.064, 0.098); crest.rotation.set(-0.34, 0.34, 0);
  crest.add(new THREE.Mesh(new THREE.ExtrudeGeometry(createHexShape(0.013), { depth: 0.0025, bevelEnabled: false }), metalMat));
  const ih = new THREE.Mesh(new THREE.ExtrudeGeometry(createHexShape(0.0085), { depth: 0.002, bevelEnabled: false }), accentMat);
  ih.position.z = 0.0014; crest.add(ih); group.add(crest);

  group.userData = { primaryMaterials: [primaryMat], secondaryMaterials: [secondaryMat], accentMaterials: [accentMat] };
  return group;
}

function buildParisianTrenchAccent(tex) {
  const group = new THREE.Group();
  const primaryMat = makeFabricMat('#C8B496', { normalMap: resolveTex(tex, 'wool'), roughness: 0.74, side: THREE.DoubleSide });
  const secondaryMat = makeFabricMat('#F4EFE6', { roughness: 0.65 });
  const scarfMat = makeFabricMat('#C84458', { roughness: 0.44 });
  const goldMat = makeMetalMat('#DEC27D');

  const standPts = [new THREE.Vector2(0.056, 0), new THREE.Vector2(0.052, 0.022), new THREE.Vector2(0.058, 0.036), new THREE.Vector2(0.048, 0.034), new THREE.Vector2(0.047, 0)];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(standPts, 28, 0.65, Math.PI * 2 - 1.3), primaryMat);
  stand.position.set(0, 0.125, -0.024); stand.rotation.x = 0.14; group.add(stand);

  const scarfPts = [];
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    scarfPts.push(new THREE.Vector3(Math.sin(a) * 0.048, 0.138 - Math.cos(a) * 0.008, -0.020 + Math.cos(a) * 0.052));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(scarfPts, true), 28, 0.010, 10, true), scarfMat));
  const tail = new THREE.CatmullRomCurve3([new THREE.Vector3(0.016, 0.126, 0.044), new THREE.Vector3(0.028, 0.094, 0.076), new THREE.Vector3(0.034, 0.054, 0.106)]);
  const tGeo = new THREE.TubeGeometry(tail, 14, 0.0085, 8, false); tGeo.scale(1.3, 1, 0.55);
  group.add(new THREE.Mesh(tGeo, scarfMat));

  for (const s of [-1, 1]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.003, 14), goldMat);
    btn.rotation.x = Math.PI / 2 - 0.35; btn.position.set(s * 0.042, 0.034, 0.118); group.add(btn);
  }
  group.userData = { primaryMaterials: [primaryMat], secondaryMaterials: [secondaryMat], accentMaterials: [scarfMat] };
  return group;
}

function buildCyberHoodieAccent(tex) {
  const group = new THREE.Group();
  const primaryMat = makeFabricMat('#202636', { normalMap: resolveTex(tex, 'knit'), roughness: 0.72 });
  const secondaryMat = makeFabricMat('#E8ECF4', { roughness: 0.65 });
  const glowMat = makeEmissiveMat('#00E5B0', 1.25);

  const hoodPts = [
    new THREE.Vector3(-0.042, 0.118, 0.050), new THREE.Vector3(-0.078, 0.132, 0.014),
    new THREE.Vector3(-0.094, 0.136, -0.056), new THREE.Vector3(0, 0.130, -0.118),
    new THREE.Vector3(0.094, 0.136, -0.056), new THREE.Vector3(0.078, 0.132, 0.014), new THREE.Vector3(0.042, 0.118, 0.050),
  ];
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hoodPts), 32, 0.022, 12, false), primaryMat));
  const trimPts = hoodPts.map(p => new THREE.Vector3(p.x * 1.03, p.y + 0.015, p.z * 1.02));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPts), 32, 0.0026, 6, false), glowMat));
  for (const s of [-1, 1]) {
    const cord = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.028, 0.118, 0.057), new THREE.Vector3(s * 0.030, 0.082, 0.092), new THREE.Vector3(s * 0.028, 0.015, 0.124)]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(cord, 14, 0.0021, 6, false), secondaryMat));
  }
  group.userData = { primaryMaterials: [primaryMat], secondaryMaterials: [secondaryMat], accentMaterials: [glowMat] };
  return group;
}

function buildPreppyVestAccent() {
  const group = new THREE.Group();
  const primaryMat = makeFabricMat('#2B354C', { roughness: 0.78 });
  const shirtMat = makeFabricMat('#F6F7FA', { roughness: 0.62, side: THREE.DoubleSide });
  const tieMat = makeFabricMat('#C9384B', { roughness: 0.44 });
  const bandPts = [new THREE.Vector2(0.050, 0), new THREE.Vector2(0.047, 0.026), new THREE.Vector2(0.044, 0.026), new THREE.Vector2(0.045, 0)];
  const band = new THREE.Mesh(new THREE.LatheGeometry(bandPts, 28, 0.18, Math.PI * 2 - 0.36), shirtMat);
  band.position.set(0, 0.130, -0.022); band.rotation.x = 0.12; group.add(band);
  const tieShape = new THREE.Shape();
  tieShape.moveTo(-0.007, 0); tieShape.lineTo(0.007, 0); tieShape.lineTo(0.016, -0.108); tieShape.lineTo(0, -0.128); tieShape.lineTo(-0.016, -0.108); tieShape.closePath();
  const tieGeo = new THREE.ExtrudeGeometry(tieShape, { depth: 0.003, bevelEnabled: false });
  const tp = tieGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setZ(i, tp.getZ(i) + Math.sin(clamp(-tp.getY(i) / 0.128, 0, 1) * Math.PI * 0.62) * 0.086);
  tieGeo.computeVertexNormals();
  const tie = new THREE.Mesh(tieGeo, tieMat); tie.position.set(0, 0.120, 0.046); group.add(tie);
  group.userData = { primaryMaterials: [primaryMat], secondaryMaterials: [shirtMat], accentMaterials: [tieMat] };
  return group;
}

function buildAtelierCardiganAccent(tex) {
  const group = new THREE.Group();
  const primaryMat = makeFabricMat('#D9C6B8', { normalMap: resolveTex(tex, 'knit'), roughness: 0.86 });
  const secondaryMat = makeFabricMat('#F4EFEA', { roughness: 0.72 });
  const goldMat = makeMetalMat('#E4C782');
  const shawlPts = [
    new THREE.Vector3(-0.012, -0.022, 0.128), new THREE.Vector3(-0.030, 0.044, 0.112), new THREE.Vector3(-0.056, 0.136, 0.006),
    new THREE.Vector3(0, 0.150, -0.070), new THREE.Vector3(0.056, 0.136, 0.006), new THREE.Vector3(0.030, 0.044, 0.112), new THREE.Vector3(0.012, -0.022, 0.128),
  ];
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shawlPts), 36, 0.013, 10, false), primaryMat));
  const pGeo = new THREE.SphereGeometry(0.0055, 10, 8);
  for (const [by, bz] of [[0.028, 0.124], [-0.018, 0.132], [-0.062, 0.129]]) {
    const b = new THREE.Mesh(pGeo, goldMat); b.position.set(0, by, bz); group.add(b);
  }
  group.userData = { primaryMaterials: [primaryMat], secondaryMaterials: [secondaryMat], accentMaterials: [goldMat] };
  return group;
}

function buildMotoLeatherAccent(tex) {
  const group = new THREE.Group();
  const leatherMat = makeFabricMat('#1F2028', { normalMap: resolveTex(tex, 'leather'), roughness: 0.34, metalness: 0.08, side: THREE.DoubleSide });
  const secondaryMat = makeFabricMat('#E8ECF2', { roughness: 0.55 });
  const chromeMat = makeMetalMat('#E2E6EE');
  const collarPts = [new THREE.Vector2(0.056, 0), new THREE.Vector2(0.053, 0.028), new THREE.Vector2(0.047, 0.028), new THREE.Vector2(0.048, 0)];
  const collar = new THREE.Mesh(new THREE.LatheGeometry(collarPts, 28, 0.52, Math.PI * 2 - 1.04), leatherMat);
  collar.position.set(0, 0.126, -0.022); collar.rotation.x = 0.15; group.add(collar);
  const diagZip = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.022, 0.114, 0.058), new THREE.Vector3(-0.006, 0.072, 0.096), new THREE.Vector3(0.024, -0.032, 0.132)]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(diagZip, 16, 0.0028, 6, false), chromeMat));
  group.userData = { primaryMaterials: [leatherMat], secondaryMaterials: [secondaryMat], accentMaterials: [chromeMat] };
  return group;
}

// ---------------------------------------------------------------------------
// Layered Z-A 3D Fashion Silhouette Accessories
// Mounted cleanly to canonical VRM upperChest (+Z front, -Z back, +X left, +Y up) & head bones
// ---------------------------------------------------------------------------

// 1. 立体学院围巾 (Wrapped knitted collar ring + sculpted front & back draped tails with fringe)
function buildKnittedScarf(tex) {
  const group = new THREE.Group();
  group.name = 'ZALayeredScarf';
  const knitMat = makeFabricMat('#C83B4A', { normalMap: resolveTex(tex, 'knit', 'wool'), normalScale: 0.78, roughness: 0.88 });
  const stripeMat = makeFabricMat('#F5EFE4', { normalMap: resolveTex(tex, 'knit', 'wool'), normalScale: 0.45, roughness: 0.82 });
  const fringeMat = makeFabricMat('#EFE7DA', { roughness: 0.90 });

  // Double-wrapped plush knit collar ring seated cleanly above jacket neckline
  const wrap1Pts = [];
  const wrap2Pts = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const rib = Math.sin(a * 14) * 0.0014;
    wrap1Pts.push(new THREE.Vector3(
      Math.sin(a) * (0.068 + rib),
      0.134 - Math.cos(a) * 0.011,
      -0.018 + Math.cos(a) * (0.074 + rib)
    ));
    wrap2Pts.push(new THREE.Vector3(
      Math.sin(a) * (0.063 + rib),
      0.156 - Math.cos(a) * 0.009,
      -0.020 + Math.cos(a) * (0.068 + rib)
    ));
  }
  const ring1 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wrap1Pts, true), 36, 0.0175, 12, true), knitMat);
  const ring2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wrap2Pts, true), 36, 0.0155, 12, true), knitMat);
  group.add(ring1, ring2);

  // Subtle cream academy stripe tucked along lower edge of wrap
  const stripePts = wrap1Pts.map((p) => new THREE.Vector3(p.x * 1.045, p.y - 0.007, p.z * 1.035));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stripePts, true), 32, 0.0034, 8, true), stripeMat));

  // Cozy sculpted front knot
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), knitMat);
  knot.scale.set(1.25, 0.96, 0.88);
  knot.position.set(0.032, 0.124, 0.064);
  group.add(knot);

  // Sculpted front draped tail curving cleanly over the chest (+Z) with zero clipping
  const frontTailGroup = new THREE.Group();
  const frontCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.032, 0.122, 0.070),
    new THREE.Vector3(0.046, 0.076, 0.114),
    new THREE.Vector3(0.056, 0.016, 0.144),
    new THREE.Vector3(0.060, -0.052, 0.152),
    new THREE.Vector3(0.062, -0.116, 0.150),
  ]);
  const frontGeo = new THREE.TubeGeometry(frontCurve, 22, 0.014, 10, false);
  const fp = frontGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), y = fp.getY(i), z = fp.getZ(i);
    const t = clamp((0.122 - y) / 0.238, 0, 1);
    const center = frontCurve.getPoint(t);
    fp.setXYZ(i, center.x + (x - center.x) * (1.85 + t * 0.45), y, center.z + (z - center.z) * 0.44);
  }
  frontGeo.computeVertexNormals();
  frontTailGroup.add(new THREE.Mesh(frontGeo, knitMat));

  // Academy twin varsity stripes near front tail hem
  for (const sy of [-0.088, -0.102]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.0075, 0.015), stripeMat);
    band.position.set(0.061, sy, 0.151);
    frontTailGroup.add(band);
  }
  // Knitted fringe tassels at front hem
  const tasselGeo = new THREE.CylinderGeometry(0.0020, 0.0014, 0.028, 6);
  for (let i = -3; i <= 3; i++) {
    const tas = new THREE.Mesh(tasselGeo, fringeMat);
    tas.position.set(0.062 + i * 0.0085, -0.130, 0.150);
    tas.rotation.z = i * 0.025;
    frontTailGroup.add(tas);
  }
  group.add(frontTailGroup);

  // Sculpted back draped tail floating cleanly behind the shoulder (-Z)
  const backTailGroup = new THREE.Group();
  const backCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.042, 0.126, -0.072),
    new THREE.Vector3(-0.056, 0.078, -0.116),
    new THREE.Vector3(-0.064, 0.014, -0.134),
    new THREE.Vector3(-0.068, -0.058, -0.138),
  ]);
  const backGeo = new THREE.TubeGeometry(backCurve, 18, 0.013, 10, false);
  const bp = backGeo.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i);
    const t = clamp((0.126 - y) / 0.184, 0, 1);
    const center = backCurve.getPoint(t);
    bp.setXYZ(i, center.x + (x - center.x) * (1.75 + t * 0.35), y, center.z + (z - center.z) * 0.42);
  }
  backGeo.computeVertexNormals();
  backTailGroup.add(new THREE.Mesh(backGeo, knitMat));

  const backBand = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.0075, 0.014), stripeMat);
  backBand.position.set(-0.067, -0.042, -0.138);
  backTailGroup.add(backBand);
  for (let i = -2; i <= 2; i++) {
    const tas = new THREE.Mesh(tasselGeo, fringeMat);
    tas.position.set(-0.068 + i * 0.010, -0.072, -0.138);
    backTailGroup.add(tas);
  }
  group.add(backTailGroup);

  group.userData = {
    tintMaterials: [knitMat],
    frontTailGroup,
    backTailGroup,
  };
  return group;
}

// 2. 复古挂脖胶片相机 (Sleek silver-and-black retro rangefinder hanging on a neck strap)
function buildVintageCamera(tex) {
  const group = new THREE.Group();
  group.name = 'ZAVintageCamera';

  const silverMat = makeMetalMat('#E2E6EE', { roughness: 0.22, metalness: 0.88 });
  const leatherMat = makeFabricMat('#20222A', { normalMap: resolveTex(tex, 'leather'), normalScale: 0.65, roughness: 0.46, metalness: 0.08 });
  const darkMetalMat = makeMetalMat('#2D313B', { roughness: 0.32, metalness: 0.78 });
  const strapMat = makeFabricMat('#5C3E2E', { normalMap: resolveTex(tex, 'leather'), normalScale: 0.5, roughness: 0.58 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#1B3A5C', roughness: 0.06, metalness: 0.35 });
  const redDotMat = makeEmissiveMat('#D93848', 0.45, 0.22);

  // Camera body pivot hanging naturally over the chest
  const camBody = new THREE.Group();
  camBody.position.set(0, -0.014, 0.156);
  camBody.rotation.x = -0.08;
  group.add(camBody);

  // Leatherette main chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.118, 0.068, 0.036), leatherMat);
  camBody.add(chassis);

  // Brushed silver top & bottom rangefinder plates
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.120, 0.018, 0.038), silverMat);
  topPlate.position.y = 0.028;
  camBody.add(topPlate);

  const botPlate = new THREE.Mesh(new THREE.BoxGeometry(0.120, 0.009, 0.038), silverMat);
  botPlate.position.y = -0.032;
  camBody.add(botPlate);

  // Optical rangefinder viewfinder window & hotshoe
  const vf = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.006), glassMat);
  vf.position.set(-0.034, 0.028, 0.0185);
  camBody.add(vf);

  const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.005, 0.022), silverMat);
  shoe.position.set(0, 0.039, 0);
  camBody.add(shoe);

  // Shutter dial & release button
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.007, 14), silverMat);
  dial.position.set(0.034, 0.040, 0.002);
  camBody.add(dial);

  const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.008, 12), redDotMat);
  shutterBtn.position.set(0.048, 0.040, 0.004);
  camBody.add(shutterBtn);

  // Sculpted 35mm prime lens barrel + metallic focus ring + multi-coated front glass
  const lensGroup = new THREE.Group();
  lensGroup.position.set(0.006, -0.002, 0.018);
  camBody.add(lensGroup);

  const mountRing = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.027, 0.010, 24), silverMat);
  mountRing.rotation.x = Math.PI / 2;
  mountRing.position.z = 0.005;
  lensGroup.add(mountRing);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0235, 0.0245, 0.026, 24), darkMetalMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.z = 0.020;
  lensGroup.add(barrel);

  const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.0242, 0.0024, 8, 24), silverMat);
  focusRing.position.z = 0.025;
  lensGroup.add(focusRing);

  const frontGlass = new THREE.Mesh(new THREE.CircleGeometry(0.019, 20), glassMat);
  frontGlass.position.z = 0.0335;
  lensGroup.add(frontGlass);

  // Iconic tiny red rangefinder badge dot
  const redDot = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 10, 8), redDotMat);
  redDot.position.set(-0.042, 0.008, 0.019);
  camBody.add(redDot);

  // Clean contoured leather neck strap looping around collar to both camera lugs
  const strapPts = [
    new THREE.Vector3(-0.058, 0.016, 0.156),
    new THREE.Vector3(-0.068, 0.072, 0.112),
    new THREE.Vector3(-0.064, 0.132, 0.044),
    new THREE.Vector3(-0.052, 0.154, -0.032),
    new THREE.Vector3(0, 0.158, -0.078),
    new THREE.Vector3(0.052, 0.154, -0.032),
    new THREE.Vector3(0.064, 0.132, 0.044),
    new THREE.Vector3(0.068, 0.072, 0.112),
    new THREE.Vector3(0.058, 0.016, 0.156),
  ];
  const strapGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 36, 0.0046, 8, false);
  group.add(new THREE.Mesh(strapGeo, strapMat));

  // Brass strap lugs
  for (const s of [-1, 1]) {
    const lug = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0016, 6, 14), silverMat);
    lug.position.set(s * 0.060, 0.016, 0.156);
    lug.rotation.y = Math.PI / 2;
    group.add(lug);
  }

  group.userData = {
    tintMaterials: [leatherMat],
    camBody,
  };
  return group;
}

// 3A. 斜挎潮包 (Sculpted diagonal leather strap across chest + compact hip-side messenger pouch)
function buildCrossbodyBag(tex) {
  const group = new THREE.Group();
  group.name = 'ZACrossbodyBag';

  const bagMat = makeFabricMat('#2E3A59', { normalMap: resolveTex(tex, 'leather', 'denim'), normalScale: 0.6, roughness: 0.56 });
  const strapMat = makeFabricMat('#1F232E', { normalMap: resolveTex(tex, 'leather'), roughness: 0.52 });
  const trimMat = makeFabricMat('#F2F4F8', { roughness: 0.62 });
  const metalMat = makeMetalMat('#E0C47C', { roughness: 0.24, metalness: 0.88 });

  // Diagonal front & back crossbody strap over right shoulder (-X) down to left hip (+X)
  const strapPts = [
    new THREE.Vector3(0.146, -0.182, 0.052),
    new THREE.Vector3(0.114, -0.066, 0.144),
    new THREE.Vector3(0.022, 0.046, 0.140),
    new THREE.Vector3(-0.074, 0.136, 0.054),
    new THREE.Vector3(-0.098, 0.144, -0.036),
    new THREE.Vector3(-0.066, 0.064, -0.132),
    new THREE.Vector3(0.048, -0.066, -0.140),
    new THREE.Vector3(0.142, -0.172, -0.048),
  ];
  const strapGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts, true), 44, 0.0115, 8, true);
  strapGeo.scale(1.0, 1.0, 1.0);
  group.add(new THREE.Mesh(strapGeo, strapMat));

  // Brass strap adjuster buckle on chest
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.014, 0.016), metalMat);
  buckle.position.set(-0.018, 0.088, 0.128);
  buckle.rotation.set(-0.34, 0.14, 0.72);
  group.add(buckle);

  // Compact Z-A fashion crossbody pouch nestled cleanly at left hip (+X)
  const pouch = new THREE.Group();
  pouch.position.set(0.158, -0.236, -0.008);
  pouch.rotation.set(0.04, 0.12, 0.10);
  group.add(pouch);

  const bodyShape = createRoundedRectPath(0.064, 0.132, 0.014);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.168,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  bodyGeo.center();
  pouch.add(new THREE.Mesh(bodyGeo, bagMat));

  // Sculpted overhanging front flap
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.082, 0.176), bagMat);
  flap.position.set(0.030, 0.026, 0);
  pouch.add(flap);

  const flapPiping = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.174), trimMat);
  flapPiping.position.set(0.042, -0.014, 0);
  pouch.add(flapPiping);

  // Gold turn-lock clasp
  const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.008, 16), metalMat);
  clasp.rotation.z = Math.PI / 2;
  clasp.position.set(0.044, -0.004, 0);
  pouch.add(clasp);

  group.userData = {
    tintMaterials: [bagMat],
    pouch,
  };
  return group;
}

// 3B. 学院双肩包 (Compact sculpted campus backpack on upper back - auto-hides in jetpack mode 5!)
function buildCampusBackpack(tex) {
  const group = new THREE.Group();
  group.name = 'ZACampusBackpack';

  const packMat = makeFabricMat('#2B4C82', { normalMap: resolveTex(tex, 'denim', 'wool'), normalScale: 0.6, roughness: 0.72 });
  const accentMat = makeFabricMat('#F4EFE6', { roughness: 0.65 });
  const leatherMat = makeFabricMat('#5A3E30', { normalMap: resolveTex(tex, 'leather'), roughness: 0.48 });
  const metalMat = makeMetalMat('#E0C47C', { roughness: 0.24, metalness: 0.88 });

  const pack = new THREE.Group();
  pack.position.set(0, -0.018, -0.176);
  group.add(pack);

  // Main rounded-rect campus backpack volume
  const mainShape = createRoundedRectPath(0.228, 0.285, 0.046);
  const mainGeo = new THREE.ExtrudeGeometry(mainShape, {
    depth: 0.096,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  mainGeo.center();
  pack.add(new THREE.Mesh(mainGeo, packMat));

  // Front lower zip pocket
  const pocketShape = createRoundedRectPath(0.176, 0.106, 0.022);
  const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  pocketGeo.center();
  const pocket = new THREE.Mesh(pocketGeo, packMat);
  pocket.position.set(0, -0.068, -0.062);
  pack.add(pocket);

  // Leather flap straps + brass buckles
  for (const s of [-1, 1]) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.124, 0.010), leatherMat);
    belt.position.set(s * 0.056, 0.034, -0.064);
    pack.add(belt);

    const bkl = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.013), metalMat);
    bkl.position.set(s * 0.056, -0.014, -0.066);
    pack.add(bkl);
  }

  // Campus patch badge + cream piping stripe
  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.028, 0.008), accentMat);
  patch.position.set(0, 0.072, -0.064);
  pack.add(patch);

  // Top carry handle loop
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0065, 8, 18, Math.PI), leatherMat);
  handle.position.set(0, 0.156, 0.004);
  pack.add(handle);

  // Twin shoulder straps hugging cleanly over shoulders into the chest
  for (const s of [-1, 1]) {
    const shPts = [
      new THREE.Vector3(s * 0.074, 0.104, -0.128),
      new THREE.Vector3(s * 0.098, 0.146, -0.020),
      new THREE.Vector3(s * 0.104, 0.074, 0.096),
      new THREE.Vector3(s * 0.108, -0.046, 0.118),
      new THREE.Vector3(s * 0.102, -0.112, -0.122),
    ];
    const shGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shPts), 28, 0.012, 8, false);
    group.add(new THREE.Mesh(shGeo, leatherMat));
  }

  group.userData = {
    tintMaterials: [packMat],
  };
  return group;
}

// 4. 丝带蝴蝶结发饰 (Crisp sculpted ribbon bow tucked gracefully on the side of the head)
function buildRibbonHairbow(tex) {
  const group = new THREE.Group();
  group.name = 'ZARibbonHairbow';

  const ribbonMat = makeFabricMat('#D94A6B', { normalMap: resolveTex(tex, 'satin', 'silk'), normalScale: 0.35, roughness: 0.36, metalness: 0.06, side: THREE.DoubleSide });
  const pearlMat = makeMetalMat('#F7F4EC', { roughness: 0.16, metalness: 0.25 });

  // Center silk knot + tiny pearl pin
  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.018), ribbonMat);
  group.add(knot);

  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 12, 10), pearlMat);
  pearl.position.set(0, 0, 0.011);
  group.add(pearl);

  // Two crisp sculpted satin ribbon loops
  const loopShape = new THREE.Shape();
  loopShape.moveTo(0, 0.008);
  loopShape.bezierCurveTo(0.024, 0.036, 0.068, 0.042, 0.076, 0.012);
  loopShape.bezierCurveTo(0.080, -0.016, 0.056, -0.036, 0.024, -0.024);
  loopShape.quadraticCurveTo(0.008, -0.014, 0, -0.008);
  loopShape.closePath();

  const loopGeo = new THREE.ExtrudeGeometry(loopShape, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.0025,
    bevelSegments: 2,
    curveSegments: 16,
  });
  const lp = loopGeo.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i);
    // Curve the ribbon loops gently backward so they hug the head silhouette
    lp.setZ(i, z - x * x * 1.9);
  }
  loopGeo.computeVertexNormals();

  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat);
  leftLoop.position.set(0.005, 0, -0.005);
  group.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat);
  rightLoop.scale.x = -1;
  rightLoop.position.set(-0.005, 0, -0.005);
  group.add(rightLoop);

  // Flowing twin notched ribbon tails fluttering below the bow
  const tailsGroup = new THREE.Group();
  const tailShape = new THREE.Shape();
  tailShape.moveTo(-0.012, 0);
  tailShape.lineTo(0.012, 0);
  tailShape.lineTo(0.018, -0.088);
  tailShape.lineTo(0, -0.072);
  tailShape.lineTo(-0.018, -0.088);
  tailShape.closePath();

  const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.0035, bevelEnabled: false });
  const tp = tailGeo.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    tp.setZ(i, tp.getZ(i) + Math.sin(clamp(-y / 0.088, 0, 1) * Math.PI) * 0.012);
  }
  tailGeo.computeVertexNormals();

  const tailL = new THREE.Mesh(tailGeo, ribbonMat);
  tailL.position.set(0.010, -0.008, -0.004);
  tailL.rotation.set(0.10, 0.14, 0.24);
  tailsGroup.add(tailL);

  const tailR = new THREE.Mesh(tailGeo, ribbonMat);
  tailR.position.set(-0.010, -0.008, -0.004);
  tailR.rotation.set(0.14, -0.14, -0.22);
  tailsGroup.add(tailR);

  group.add(tailsGroup);

  // Tucked gracefully on the upper-left side of the head (clear of eyes & face!)
  group.position.set(0.088, 0.136, 0.012);
  group.rotation.set(-0.12, 0.72, -0.34);
  group.userData = {
    tintMaterials: [ribbonMat],
    tailsGroup,
    baseY: group.position.y,
  };
  return group;
}

// 5. 毛绒猫耳发箍 (Sleek satin headband + twin sculpted plush cat ears with soft pink inner ears)
function buildCatEarsHeadband(tex) {
  const group = new THREE.Group();
  group.name = 'ZACatEarsHeadband';

  const bandMat = makeFabricMat('#262834', { normalMap: resolveTex(tex, 'satin', 'wool'), roughness: 0.48, metalness: 0.06 });
  const plushMat = makeFabricMat('#2B2D3A', { normalMap: resolveTex(tex, 'wool'), normalScale: 0.75, roughness: 0.88 });
  const innerPinkMat = makeFabricMat('#F8B8CA', { roughness: 0.82 });
  const goldMat = makeMetalMat('#F0CE74', { roughness: 0.22, metalness: 0.88 });

  // Curved satin headband hugging the crown cleanly above ears
  const archPts = [
    new THREE.Vector3(-0.094, 0.072, -0.012),
    new THREE.Vector3(-0.098, 0.136, -0.004),
    new THREE.Vector3(-0.064, 0.186, 0.006),
    new THREE.Vector3(0, 0.200, 0.010),
    new THREE.Vector3(0.064, 0.186, 0.006),
    new THREE.Vector3(0.098, 0.136, -0.004),
    new THREE.Vector3(0.094, 0.072, -0.012),
  ];
  const bandGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 32, 0.0068, 10, false);
  bandGeo.scale(1, 1, 1.35);
  group.add(new THREE.Mesh(bandGeo, bandMat));

  // Sculpted rounded-triangle plush cat ear geometry
  const earShape = new THREE.Shape();
  earShape.moveTo(-0.032, 0);
  earShape.quadraticCurveTo(-0.028, 0.044, 0, 0.066);
  earShape.quadraticCurveTo(0.028, 0.044, 0.032, 0);
  earShape.quadraticCurveTo(0, -0.006, -0.032, 0);
  const outerGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.005,
    bevelSegments: 3,
    curveSegments: 16,
  });
  outerGeo.center();
  const op = outerGeo.attributes.position;
  for (let i = 0; i < op.count; i++) {
    const y = op.getY(i), z = op.getZ(i);
    const t = clamp((y + 0.036) / 0.072, 0, 1);
    op.setZ(i, z * (1.0 - t * 0.45) - t * t * 0.008);
  }
  outerGeo.computeVertexNormals();

  const innerShape = new THREE.Shape();
  innerShape.moveTo(-0.019, 0);
  innerShape.quadraticCurveTo(-0.016, 0.028, 0, 0.043);
  innerShape.quadraticCurveTo(0.016, 0.028, 0.019, 0);
  innerShape.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.005,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.0015,
    bevelSegments: 2,
  });
  innerGeo.center();

  const earGroups = [];
  for (const side of [-1, 1]) {
    const eg = new THREE.Group();
    const outer = new THREE.Mesh(outerGeo, plushMat);
    outer.position.y = 0.030;
    eg.add(outer);

    const inner = new THREE.Mesh(innerGeo, innerPinkMat);
    inner.position.set(0, 0.025, 0.0085);
    eg.add(inner);

    // Tiny gold bell charm tucked on the left ear base
    if (side === 1) {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 12, 10), goldMat);
      bell.position.set(0.018, 0.004, 0.015);
      eg.add(bell);
    }

    eg.position.set(side * 0.064, 0.180, 0.008);
    eg.rotation.set(0.14, side * 0.24, -side * 0.34);
    group.add(eg);
    earGroups.push(eg);
  }

  group.userData = {
    tintMaterials: [plushMat, bandMat],
    earGroups,
    baseY: 0,
  };
  return group;
}

// 6. 大丰小麋鹿鹿角发箍 (Iconic Dafeng souvenir: golden-brown branched Milu antlers + emerald leaf accent)
function buildMiluAntlersHeadband(tex) {
  const group = new THREE.Group();
  group.name = 'ZAMiluAntlersHeadband';

  const bandMat = makeFabricMat('#6B4630', { normalMap: resolveTex(tex, 'wool'), roughness: 0.82 });
  const antlerMat = makeFabricMat('#A67144', { roughness: 0.62, metalness: 0.06 });
  const tipMat = makeFabricMat('#DFC39A', { roughness: 0.56 });
  const leafMat = makeFabricMat('#2E9E72', { roughness: 0.52, side: THREE.DoubleSide });
  const ribbonMat = makeFabricMat('#C83B4A', { roughness: 0.44 });
  const berryMat = makeEmissiveMat('#F0B84C', 0.45, 0.28);

  // Soft velvet headband
  const archPts = [
    new THREE.Vector3(-0.094, 0.074, -0.012),
    new THREE.Vector3(-0.098, 0.138, -0.004),
    new THREE.Vector3(-0.064, 0.186, 0.006),
    new THREE.Vector3(0, 0.200, 0.010),
    new THREE.Vector3(0.064, 0.186, 0.006),
    new THREE.Vector3(0.098, 0.138, -0.004),
    new THREE.Vector3(0.094, 0.074, -0.012),
  ];
  const bandGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 32, 0.0072, 10, false);
  group.add(new THREE.Mesh(bandGeo, bandMat));

  const addBranch = (parent, pts, rStart, rEnd) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(curve, 16, rStart, 9, false);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const idx = Math.floor(i / 10);
      const t = clamp(idx / 16, 0, 1);
      const center = curve.getPoint(t);
      const s = lerp(1.0, rEnd / Math.max(0.001, rStart), t);
      p.setXYZ(
        i,
        center.x + (p.getX(i) - center.x) * s,
        center.y + (p.getY(i) - center.y) * s,
        center.z + (p.getZ(i) - center.z) * s
      );
    }
    geo.computeVertexNormals();
    parent.add(new THREE.Mesh(geo, antlerMat));
    const endPt = pts[pts.length - 1];
    const cap = new THREE.Mesh(new THREE.SphereGeometry(rEnd * 1.08, 10, 8), tipMat);
    cap.position.copy(endPt);
    parent.add(cap);
  };

  for (const side of [-1, 1]) {
    const ag = new THREE.Group();
    ag.position.set(side * 0.056, 0.186, 0.006);

    // Main graceful Milu antler beam sweeping up and outward
    addBranch(ag, [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.018, 0.044, -0.006),
      new THREE.Vector3(side * 0.048, 0.094, -0.018),
      new THREE.Vector3(side * 0.068, 0.138, -0.012),
    ], 0.0095, 0.0046);

    // Forward brow tine
    addBranch(ag, [
      new THREE.Vector3(side * 0.018, 0.044, -0.006),
      new THREE.Vector3(side * 0.014, 0.074, 0.022),
      new THREE.Vector3(side * 0.018, 0.098, 0.036),
    ], 0.0066, 0.0038);

    // Upper inner crown tine
    addBranch(ag, [
      new THREE.Vector3(side * 0.042, 0.084, -0.016),
      new THREE.Vector3(side * 0.026, 0.114, -0.004),
      new THREE.Vector3(side * 0.020, 0.136, 0.008),
    ], 0.0060, 0.0036);

    // Plush collar cuff at antler base
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.0045, 8, 16), tipMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = 0.002;
    ag.add(cuff);

    group.add(ag);
  }

  // Iconic Dafeng wetland emerald twin leaves + tiny golden berry + ribbon accent at left antler base
  const sprig = new THREE.Group();
  sprig.position.set(0.052, 0.194, 0.020);
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.012, 0.012, 0, 0.030);
  leafShape.quadraticCurveTo(-0.012, 0.012, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.002, bevelEnabled: false });
  const leaf1 = new THREE.Mesh(leafGeo, leafMat);
  leaf1.rotation.set(0.18, 0.25, -0.58);
  const leaf2 = new THREE.Mesh(leafGeo, leafMat);
  leaf2.scale.setScalar(0.82);
  leaf2.rotation.set(0.24, -0.20, 0.42);
  sprig.add(leaf1, leaf2);

  for (const [bx, by, bz] of [[0.004, 0.006, 0.006], [-0.005, 0.004, 0.007], [0.001, -0.002, 0.008]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), berryMat);
    b.position.set(bx, by, bz);
    sprig.add(b);
  }
  const tinyRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.007), ribbonMat);
  tinyRibbon.position.set(-0.002, -0.005, 0.002);
  sprig.add(tinyRibbon);
  group.add(sprig);

  group.userData = {
    tintMaterials: [ribbonMat, bandMat],
    baseY: 0,
  };
  return group;
}

// 7. 晴空渔夫帽 (Japanese street-fashion flat-top bucket hat with soft wavy brim & Dafeng pin)
function buildBucketHat(tex) {
  const group = new THREE.Group();
  group.name = 'ZABucketHat';

  const hatMat = makeFabricMat('#ECEFF5', { normalMap: resolveTex(tex, 'denim', 'wool'), normalScale: 0.5, roughness: 0.80, side: THREE.DoubleSide });
  const bandMat = makeFabricMat('#2E3A59', { roughness: 0.72 });
  const goldMat = makeMetalMat('#E6C77A');
  const seaPinMat = makeEmissiveMat('#32A8C8', 0.45, 0.22);

  // Tapered bucket crown + gently flared downward brim in one clean Lathe profile
  const profile = [
    new THREE.Vector2(0.0, 0.094),
    new THREE.Vector2(0.056, 0.093),
    new THREE.Vector2(0.084, 0.086),
    new THREE.Vector2(0.094, 0.056),
    new THREE.Vector2(0.100, 0.016),
    new THREE.Vector2(0.118, 0.002),
    new THREE.Vector2(0.146, -0.018),
    new THREE.Vector2(0.160, -0.032),
  ];
  const hatGeo = new THREE.LatheGeometry(profile, 48);
  const pos = hatGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const ang = Math.atan2(z, x);
    // Soft organic brim ripple along outer rim
    const brimW = clamp((r - 0.102) / 0.058, 0, 1);
    const wave = (Math.sin(ang * 3.0 + 0.5) * 0.005 + Math.cos(ang * 5.0 - 0.3) * 0.0025) * brimW;
    pos.setXYZ(i, x * 1.01, y + wave, z * 1.07);
  }
  hatGeo.computeVertexNormals();
  group.add(new THREE.Mesh(hatGeo, hatMat));

  // Crisp stitched contrast ribbon band around crown base
  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.099, 0.102, 0.016, 40, 1, true), bandMat);
  ribbon.scale.set(1.01, 1, 1.07);
  ribbon.position.y = 0.024;
  group.add(ribbon);

  // Tiny enamel Dafeng sky-blue circular pin on front-left of crown
  const pin = new THREE.Group();
  pin.position.set(0.058, 0.044, 0.090);
  pin.rotation.set(-0.10, 0.56, 0);
  const pinRing = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.003, 18), goldMat);
  pinRing.rotation.x = Math.PI / 2;
  const pinCore = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.0035, 18), seaPinMat);
  pinCore.rotation.x = Math.PI / 2;
  pinCore.position.z = 0.0008;
  pin.add(pinRing, pinCore);
  group.add(pin);

  group.position.set(0, 0.118, -0.010);
  group.rotation.set(-0.10, 0, 0);
  group.userData = {
    tintMaterials: [hatMat],
    baseY: group.position.y,
  };
  return group;
}

// 8. 大丰校徽挂绳工牌 (Woven lanyard + crisp frosted acrylic ID card with teal Dafeng crest badge)
function buildSchoolLanyard(tex) {
  const group = new THREE.Group();
  group.name = 'ZASchoolLanyard';

  const lanyardMat = makeFabricMat('#178E88', { normalMap: resolveTex(tex, 'satin'), roughness: 0.54 });
  const cardMat = new THREE.MeshStandardMaterial({ color: '#F9FBFD', roughness: 0.20, metalness: 0.05 });
  const headerMat = makeFabricMat('#12827C', { roughness: 0.36 });
  const inkLineMat = makeFabricMat('#8C99A8', { roughness: 0.55 });
  const photoMat = makeFabricMat('#DCEAF2', { roughness: 0.42 });
  const silverMat = makeMetalMat('#DCE2EC', { roughness: 0.20, metalness: 0.90 });
  const crestMat = makeEmissiveMat('#42D6B8', 0.55, 0.25);

  // Woven lanyard neck loop curving cleanly down to chest clasp
  const strapPts = [
    new THREE.Vector3(0, 0.018, 0.146),
    new THREE.Vector3(-0.042, 0.074, 0.118),
    new THREE.Vector3(-0.062, 0.130, 0.050),
    new THREE.Vector3(-0.052, 0.154, -0.032),
    new THREE.Vector3(0, 0.158, -0.076),
    new THREE.Vector3(0.052, 0.154, -0.032),
    new THREE.Vector3(0.062, 0.130, 0.050),
    new THREE.Vector3(0.042, 0.074, 0.118),
    new THREE.Vector3(0, 0.018, 0.146),
  ];
  const strapGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 36, 0.0052, 8, false);
  group.add(new THREE.Mesh(strapGeo, lanyardMat));

  // Swinging acrylic badge card pivot
  const badgeGroup = new THREE.Group();
  badgeGroup.position.set(0, 0.016, 0.148);
  badgeGroup.rotation.x = -0.06;
  group.add(badgeGroup);

  // Silver swivel clip & slot ring
  const clip = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0055, 0.018, 10), silverMat);
  clip.position.set(0, -0.008, 0);
  badgeGroup.add(clip);

  // Acrylic ID card frame
  const cardShape = createRoundedRectPath(0.064, 0.092, 0.008);
  const cardGeo = new THREE.ExtrudeGeometry(cardShape, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 2 });
  cardGeo.center();
  const card = new THREE.Mesh(cardGeo, cardMat);
  card.position.set(0, -0.062, 0);
  badgeGroup.add(card);

  // Teal Dafeng campus header stripe
  const headerBar = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.018, 0.0055), headerMat);
  headerBar.position.set(0, -0.026, 0.0008);
  badgeGroup.add(headerBar);

  // Tiny glowing crest emblem on header
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.002, 6), crestMat);
  crest.rotation.x = Math.PI / 2;
  crest.position.set(-0.020, -0.026, 0.0038);
  badgeGroup.add(crest);

  // Clean portrait square & ID text lines on front face
  const portrait = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.032, 0.002), photoMat);
  portrait.position.set(0, -0.056, 0.0028);
  badgeGroup.add(portrait);

  const line1 = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.0045, 0.0015), inkLineMat);
  line1.position.set(0, -0.082, 0.0028);
  const line2 = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.0038, 0.0015), inkLineMat);
  line2.position.set(0, -0.091, 0.0028);
  badgeGroup.add(line1, line2);

  group.userData = {
    tintMaterials: [lanyardMat, headerMat],
    badgeGroup,
  };
  return group;
}

// 9. 星月锁骨链 (Delicate gold collar chain + tiny glowing star & crescent pendant)
function buildStarNecklace() {
  const group = new THREE.Group();
  group.name = 'ZAStarNecklace';

  const goldMat = makeMetalMat('#F0CE76', { roughness: 0.18, metalness: 0.92 });
  const starGlowMat = makeEmissiveMat('#FFF2BE', 1.15, 0.16);
  const gemMat = makeEmissiveMat('#8EE8FF', 0.95, 0.14);

  // Delicate curved gold chain sitting cleanly outside collar/neckline
  const chainPts = [
    new THREE.Vector3(0, 0.072, 0.118),
    new THREE.Vector3(-0.040, 0.096, 0.098),
    new THREE.Vector3(-0.062, 0.132, 0.038),
    new THREE.Vector3(-0.050, 0.152, -0.032),
    new THREE.Vector3(0, 0.156, -0.068),
    new THREE.Vector3(0.050, 0.152, -0.032),
    new THREE.Vector3(0.062, 0.132, 0.038),
    new THREE.Vector3(0.040, 0.096, 0.098),
    new THREE.Vector3(0, 0.072, 0.118),
  ];
  const chainCurve = new THREE.CatmullRomCurve3(chainPts);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 44, 0.0021, 8, false), goldMat));

  // Tiny decorative gold pearl beads along the front arc
  const beadGeo = new THREE.SphereGeometry(0.0034, 8, 8);
  for (const u of [0.06, 0.12, 0.88, 0.94]) {
    const pt = chainCurve.getPoint(u);
    const bead = new THREE.Mesh(beadGeo, goldMat);
    bead.position.copy(pt);
    group.add(bead);
  }

  // Pendant group hanging at center chest
  const pendantGroup = new THREE.Group();
  pendantGroup.position.set(0, 0.068, 0.120);
  group.add(pendantGroup);

  // Delicate gold crescent ring cradling the star
  const crescent = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0026, 10, 24, Math.PI * 1.38), goldMat);
  crescent.rotation.z = Math.PI * 0.72;
  crescent.position.y = -0.015;
  pendantGroup.add(crescent);

  // Glowing 4-point faceted star inside the crescent
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(4, 0.0115, 0.0040), {
    depth: 0.003,
    bevelEnabled: true,
    bevelThickness: 0.001,
    bevelSize: 0.0008,
    bevelSegments: 2,
  });
  starGeo.center();
  const star = new THREE.Mesh(starGeo, starGlowMat);
  star.position.set(0.002, -0.014, 0.002);
  pendantGroup.add(star);

  // Tiny aqua crystal droplet below crescent
  const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.0042, 0), gemMat);
  drop.position.set(0, -0.032, 0.001);
  pendantGroup.add(drop);

  group.userData = {
    tintMaterials: [goldMat],
    pendantGroup,
  };
  return group;
}

// 10. 毛绒小熊背包 (Adorable round teddy-bear plush backpack with ears, snout & bow tie)
function buildBearBackpack(tex) {
  const group = new THREE.Group();
  group.name = 'ZABearBackpack';

  const plushMat = makeFabricMat('#C48A5A', { normalMap: resolveTex(tex, 'wool'), normalScale: 0.85, roughness: 0.92 });
  const creamMat = makeFabricMat('#F8E8D4', { roughness: 0.86 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1E1A18', roughness: 0.18, metalness: 0.05 });
  const bowMat = makeFabricMat('#D4485E', { roughness: 0.45 });
  const strapMat = makeFabricMat('#7B5338', { normalMap: resolveTex(tex, 'leather'), roughness: 0.56 });

  const bear = new THREE.Group();
  bear.position.set(0, -0.016, -0.186);
  group.add(bear);

  // Plump round plush belly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 20), plushMat);
  belly.scale.set(1.0, 1.08, 0.72);
  belly.position.set(0, -0.052, 0);
  bear.add(belly);

  // Cream belly patch
  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), creamMat);
  bellyPatch.scale.set(1.0, 1.05, 0.45);
  bellyPatch.position.set(0, -0.056, -0.060);
  bear.add(bellyPatch);

  // Cute plump bear head perched above belly
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.094, 24, 20), plushMat);
  head.scale.set(1.06, 0.96, 0.88);
  head.position.set(0, 0.092, -0.008);
  bear.add(head);

  // Twin round bear ears + cream inner ear pads
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), plushMat);
    ear.scale.set(1.0, 1.0, 0.56);
    ear.position.set(s * 0.074, 0.166, -0.012);
    bear.add(ear);

    const earIn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), creamMat);
    earIn.scale.set(1.0, 1.0, 0.42);
    earIn.position.set(s * 0.074, 0.166, -0.026);
    bear.add(earIn);

    // Glossy button eyes facing backward (-Z) so viewers behind the player see the cute bear face!
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 12, 10), darkMat);
    eye.position.set(s * 0.036, 0.104, -0.085);
    bear.add(eye);

    // Cute stubby bear paws hugging the sides
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.030, 14, 12), plushMat);
    paw.scale.set(0.95, 0.85, 1.15);
    paw.position.set(s * 0.102, -0.022, -0.026);
    bear.add(paw);

    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), plushMat);
    foot.scale.set(0.92, 0.82, 1.12);
    foot.position.set(s * 0.068, -0.146, -0.024);
    bear.add(foot);
  }

  // Soft cream snout + tiny espresso button nose
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), creamMat);
  snout.scale.set(1.18, 0.88, 0.72);
  snout.position.set(0, 0.074, -0.086);
  bear.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 12, 10), darkMat);
  nose.scale.set(1.25, 0.85, 0.80);
  nose.position.set(0, 0.084, -0.108);
  bear.add(nose);

  // Cute satin bow tie under chin
  for (const s of [-1, 1]) {
    const bw = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.026, 8), bowMat);
    bw.rotation.z = s * Math.PI / 2;
    bw.position.set(s * 0.015, 0.014, -0.082);
    bear.add(bw);
  }
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), bowMat);
  bowKnot.position.set(0, 0.014, -0.084);
  bear.add(bowKnot);

  // Twin shoulder straps hugging cleanly over shoulders
  for (const s of [-1, 1]) {
    const shPts = [
      new THREE.Vector3(s * 0.068, 0.098, -0.132),
      new THREE.Vector3(s * 0.096, 0.144, -0.020),
      new THREE.Vector3(s * 0.102, 0.072, 0.096),
      new THREE.Vector3(s * 0.104, -0.048, 0.116),
      new THREE.Vector3(s * 0.094, -0.108, -0.128),
    ];
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shPts), 28, 0.011, 8, false), strapMat));
  }

  group.userData = {
    tintMaterials: [plushMat],
  };
  return group;
}

// 11. 轻盈天使小翼 (Graceful sculpted pearl-white stylized mini wings with gentle idle flutter)
function buildAngelWings() {
  const group = new THREE.Group();
  group.name = 'ZAAngelWings';

  const wingMat = new THREE.MeshStandardMaterial({
    color: '#F8FBFF',
    emissive: '#DCEEFF',
    emissiveIntensity: 0.22,
    roughness: 0.34,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const innerFeatherMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#EEF6FF',
    emissiveIntensity: 0.30,
    roughness: 0.26,
    metalness: 0.10,
    side: THREE.DoubleSide,
  });

  const makeFeatherGeo = (len, wid) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(len * 0.34, wid * 0.62, len * 0.78, wid * 0.56, len, 0);
    s.bezierCurveTo(len * 0.78, -wid * 0.42, len * 0.32, -wid * 0.40, 0, 0);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.0055,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0022,
      bevelSegments: 2,
      curveSegments: 14,
    });
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const t = clamp(x / Math.max(0.01, len), 0, 1);
      // Graceful backward camber
      p.setZ(i, z - t * t * 0.026);
    }
    geo.computeVertexNormals();
    return geo;
  };

  // Fanned primary & secondary stylized feathers per wing
  const featherSpecs = [
    { len: 0.255, wid: 0.056, rz: 0.42, ry: -0.14, y: 0.032, z: 0.0, mat: wingMat },
    { len: 0.228, wid: 0.050, rz: 0.16, ry: -0.10, y: 0.016, z: -0.004, mat: wingMat },
    { len: 0.190, wid: 0.044, rz: -0.12, ry: -0.08, y: -0.004, z: -0.007, mat: wingMat },
    { len: 0.145, wid: 0.038, rz: -0.40, ry: -0.06, y: -0.022, z: -0.008, mat: wingMat },
    // Soft upper covert plume layer
    { len: 0.145, wid: 0.042, rz: 0.32, ry: -0.16, y: 0.030, z: 0.010, mat: innerFeatherMat },
    { len: 0.118, wid: 0.036, rz: 0.04, ry: -0.14, y: 0.012, z: 0.008, mat: innerFeatherMat },
  ];
  const featherGeos = featherSpecs.map((sp) => makeFeatherGeo(sp.len, sp.wid));

  const wings = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.044, 0.056, -0.136);
    pivot.rotation.set(0.06, side * 0.48, 0);

    const wingHolder = new THREE.Group();
    if (side < 0) wingHolder.scale.x = -1;
    for (let i = 0; i < featherSpecs.length; i++) {
      const sp = featherSpecs[i];
      const f = new THREE.Mesh(featherGeos[i], sp.mat);
      f.position.set(0, sp.y, sp.z);
      f.rotation.set(0, sp.ry, sp.rz);
      wingHolder.add(f);
    }
    pivot.add(wingHolder);
    group.add(pivot);
    wings.push({ pivot, side });
  }

  group.userData = {
    tintMaterials: [wingMat],
    wings,
  };
  return group;
}

// ---------------------------------------------------------------------------
// Shoulder Pals — Super Distinctive Cute Companions Perched on Right Shoulder (-X)
// ---------------------------------------------------------------------------

// 12. 肩头迷你胖大橘 (Plump sitting orange tabby cat perched adorably on the right shoulder!)
function buildShoulderMiniCat() {
  const group = new THREE.Group();
  group.name = 'ZAShoulderMiniCat';

  const orangeMat = makeFabricMat('#EE9A48', { roughness: 0.78 });
  const stripeMat = makeFabricMat('#C66924', { roughness: 0.80 });
  const creamMat = makeFabricMat('#FFF4E4', { roughness: 0.80 });
  const pinkMat = makeFabricMat('#F5A2B4', { roughness: 0.65 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1B1A1E', roughness: 0.12, metalness: 0.08 });
  const shineMat = makeEmissiveMat('#FFFFFF', 0.8, 0.1);

  const cat = new THREE.Group();
  group.add(cat);

  // Plump pear-shaped sitting body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 16), orangeMat);
  body.scale.set(0.96, 1.08, 1.02);
  body.position.set(0, 0.044, 0);
  cat.add(body);

  // Cream chest bib
  const bib = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), creamMat);
  bib.scale.set(0.86, 0.95, 0.56);
  bib.position.set(0, 0.042, 0.027);
  cat.add(bib);

  // Cute round tabby head tilted playfully toward the viewer
  const head = new THREE.Group();
  head.position.set(0, 0.100, 0.010);
  head.rotation.set(-0.04, 0.14, 0.06);
  cat.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.038, 18, 16), orangeMat);
  skull.scale.set(1.08, 0.94, 0.96);
  head.add(skull);

  // Cream muzzle cheeks
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), creamMat);
    cheek.position.set(s * 0.010, -0.008, 0.031);
    head.add(cheek);

    // Glossy anime cat eyes with bright catchlight dot
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 10, 8), eyeMat);
    eye.position.set(s * 0.015, 0.004, 0.033);
    head.add(eye);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), shineMat);
    dot.position.set(s * 0.015 + 0.002, 0.006, 0.0385);
    head.add(dot);

    // Pointed cat ears with pink inner triangles
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.025, 10), orangeMat);
    ear.position.set(s * 0.024, 0.034, -0.002);
    ear.rotation.set(0.10, 0, -s * 0.34);
    head.add(ear);

    const earIn = new THREE.Mesh(new THREE.ConeGeometry(0.0072, 0.015, 8), pinkMat);
    earIn.position.set(s * 0.024, 0.032, 0.004);
    earIn.rotation.set(0.10, 0, -s * 0.34);
    head.add(earIn);
  }

  // Tiny pink nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 8, 8), pinkMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.002, 0.037);
  head.add(nose);

  // Classic orange tabby forehead stripes
  for (const sx of [-0.010, 0, 0.010]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.0042, 0.014, 0.004), stripeMat);
    st.position.set(sx, 0.024, 0.027);
    st.rotation.x = -0.35;
    head.add(st);
  }

  // Tiny cream tucked front paws
  for (const s of [-1, 1]) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), creamMat);
    paw.scale.set(0.92, 0.72, 1.15);
    paw.position.set(s * 0.016, 0.010, 0.038);
    cat.add(paw);
  }

  // Curling tabby tail gently wagging behind
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.024, -0.036);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.016, 0.012, -0.026),
    new THREE.Vector3(-0.026, 0.044, -0.034),
    new THREE.Vector3(-0.014, 0.072, -0.022),
  ]);
  tailPivot.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.0082, 8, false), orangeMat));
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), creamMat);
  tailTip.position.set(-0.014, 0.072, -0.022);
  tailPivot.add(tailTip);
  cat.add(tailPivot);

  // Seated cleanly atop the character's right shoulder (-X)
  group.position.set(-0.156, 0.146, 0.008);
  group.rotation.set(0, 0.18, 0.05);
  group.userData = {
    bodyNode: cat,
    headNode: head,
    tailPivot,
    baseY: group.position.y,
  };
  return group;
}

// 13. 肩头迷你小麋鹿 (Tiny sitting fawn Milu deer with cute antlers perched on right shoulder!)
function buildShoulderMiniMilu() {
  const group = new THREE.Group();
  group.name = 'ZAShoulderMiniMilu';

  const fawnMat = makeFabricMat('#C9905C', { roughness: 0.78 });
  const creamMat = makeFabricMat('#F8EAD4', { roughness: 0.80 });
  const antlerMat = makeFabricMat('#8E5A36', { roughness: 0.62 });
  const hoofMat = makeFabricMat('#4E3322', { roughness: 0.50 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1B1818', roughness: 0.12 });
  const shineMat = makeEmissiveMat('#FFFFFF', 0.8, 0.1);

  const fawn = new THREE.Group();
  group.add(fawn);

  // Compact sitting fawn body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.040, 18, 14), fawnMat);
  body.scale.set(0.88, 0.96, 1.18);
  body.position.set(0, 0.040, -0.006);
  fawn.add(body);

  // Soft cream chest & dappled fawn spots on back
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), creamMat);
  chest.scale.set(0.82, 0.94, 0.56);
  chest.position.set(0, 0.044, 0.028);
  fawn.add(chest);

  const spotGeo = new THREE.SphereGeometry(0.0052, 8, 6);
  for (const [sx, sy, sz] of [[-0.022, 0.062, -0.020], [0.020, 0.064, -0.024], [-0.014, 0.056, -0.038], [0.015, 0.054, -0.036]]) {
    const sp = new THREE.Mesh(spotGeo, creamMat);
    sp.position.set(sx, sy, sz);
    fawn.add(sp);
  }

  // Slender neck + adorable deer head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.020, 0.034, 12), fawnMat);
  neck.position.set(0, 0.078, 0.018);
  neck.rotation.x = 0.16;
  fawn.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.106, 0.026);
  head.rotation.set(0.02, 0.16, 0.04);
  fawn.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 14), fawnMat);
  skull.scale.set(0.95, 0.94, 1.14);
  head.add(skull);

  // Cute cream snout & dark nose tip
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), creamMat);
  snout.scale.set(0.96, 0.80, 1.15);
  snout.position.set(0, -0.006, 0.032);
  head.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), hoofMat);
  nose.position.set(0, -0.001, 0.046);
  head.add(nose);

  for (const s of [-1, 1]) {
    // Big bright deer eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0060, 10, 8), eyeMat);
    eye.position.set(s * 0.019, 0.005, 0.024);
    head.add(eye);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 8, 6), shineMat);
    dot.position.set(s * 0.020, 0.007, 0.029);
    head.add(dot);

    // Big soft leaf-shaped deer ears
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), fawnMat);
    ear.scale.set(0.60, 1.25, 0.36);
    ear.position.set(s * 0.029, 0.022, -0.004);
    ear.rotation.set(0.08, s * 0.25, -s * 0.85);
    head.add(ear);

    // Tiny adorable forked Milu antlers!
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0040, 0.032, 8), antlerMat);
    stem.position.set(s * 0.014, 0.036, 0.002);
    stem.rotation.set(-0.18, 0, -s * 0.28);
    head.add(stem);

    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0030, 0.018, 8), antlerMat);
    tine.position.set(s * 0.018, 0.044, 0.010);
    tine.rotation.set(0.45, 0, -s * 0.15);
    head.add(tine);

    // Tucked tiny front legs & hooves
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0065, 0.026, 8), fawnMat);
    leg.position.set(s * 0.015, 0.014, 0.030);
    leg.rotation.x = 0.55;
    fawn.add(leg);
    const hoof = new THREE.Mesh(new THREE.SphereGeometry(0.0070, 8, 8), hoofMat);
    hoof.position.set(s * 0.015, 0.006, 0.040);
    fawn.add(hoof);
  }

  // Cute white-tipped tail bobbing behind
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.036, -0.046);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), creamMat);
  tail.scale.set(0.85, 1.25, 0.90);
  tailPivot.add(tail);
  fawn.add(tailPivot);

  group.position.set(-0.156, 0.146, 0.008);
  group.rotation.set(0, 0.16, 0.05);
  group.userData = {
    bodyNode: fawn,
    headNode: head,
    tailPivot,
    baseY: group.position.y,
  };
  return group;
}

// 14. 飘浮星光小精灵 (Glowing golden-white 3D crystal star spirit gently orbiting above shoulder!)
function buildShoulderFloatingStar() {
  const group = new THREE.Group();
  group.name = 'ZAShoulderFloatingStar';

  const starCoreMat = new THREE.MeshStandardMaterial({
    color: '#FFF6D0',
    emissive: '#FFD666',
    emissiveIntensity: 1.05,
    roughness: 0.14,
    metalness: 0.25,
  });
  const haloMat = makeEmissiveMat('#8EE8FF', 0.95, 0.18);
  const moteMat = makeEmissiveMat('#FFF4C4', 1.25, 0.12);

  const spirit = new THREE.Group();
  group.add(spirit);

  // Sculpted 3D faceted 5-point star core
  const starGeo = new THREE.ExtrudeGeometry(createStarShape(5, 0.036, 0.016), {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, starCoreMat);
  spirit.add(starMesh);

  // Subtle cute face dots on star front so it reads as a charming little spirit
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#3A2E1E', roughness: 0.2 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0034, 8, 8), eyeMat);
    eye.position.set(s * 0.0085, 0.002, 0.013);
    starMesh.add(eye);
  }

  // Delicate tilted glowing halo ring
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.050, 0.0026, 8, 32), haloMat);
  halo.rotation.set(1.18, 0.32, 0);
  spirit.add(halo);

  // Twin tiny orbiting sparkle motes
  const orbitGroup = new THREE.Group();
  const mote1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.0075, 0), moteMat);
  mote1.position.set(0.056, 0.016, 0);
  const mote2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.0055, 0), haloMat);
  mote2.position.set(-0.052, -0.018, 0.014);
  orbitGroup.add(mote1, mote2);
  spirit.add(orbitGroup);

  // Hovering gracefully just above and slightly outside the right shoulder (-X)
  group.position.set(-0.194, 0.268, 0.014);
  group.userData = {
    spirit,
    starMesh,
    halo,
    orbitGroup,
    baseY: group.position.y,
  };
  return group;
}

const BACK_MOUNTED_BAG_IDS = new Set(['campus_backpack', 'bear_backpack', 'angel_wings']);

export class ZAAccessoryManager {
  constructor() {
    this._headwearMount = new THREE.Group();
    this._hairAccMount = new THREE.Group();
    this._eyewearMount = new THREE.Group();
    this._leftEarringPivot = new THREE.Group();
    this._leftEarringPivot.position.set(0.084, 0.020, -0.020);
    this._rightEarringPivot = new THREE.Group();
    this._rightEarringPivot.position.set(-0.084, 0.020, -0.020);
    this._outfitMount = new THREE.Group();
    this._neckMount = new THREE.Group();
    this._bagMount = new THREE.Group();
    this._shoulderPalMount = new THREE.Group();

    this._headwearMap = {};
    this._hairAccMap = {};
    this._eyewearMap = {};
    this._earringMap = {};
    this._outfitMap = {};
    this._neckMap = {};
    this._bagMap = {};
    this._shoulderPalMap = {};
    this._activeEarringsId = 'none';
    this._activeNeckId = 'none';
    this._activeBagId = 'none';
    this._activeHairAccId = 'none';
    this._activeShoulderPalId = 'none';
    this._jetpackEquipped = false;
  }

  attach(headAnchor, upperChestAnchor, fabricTextures = null) {
    const tex = fabricTextures;
    for (const [id, fn] of Object.entries({
      beret: () => buildBeret(tex),
      bucket_hat: () => buildBucketHat(tex),
      cap: () => buildCap(tex),
      beanie: () => buildBeanie(tex),
      headphones: () => buildHeadphones(tex),
    })) {
      const obj = fn(); obj.visible = false; this._headwearMap[id] = obj; this._headwearMount.add(obj);
    }
    for (const [id, fn] of Object.entries({
      ribbon_bow: () => buildRibbonHairbow(tex),
      cat_ears: () => buildCatEarsHeadband(tex),
      milu_antlers: () => buildMiluAntlersHeadband(tex),
    })) {
      const obj = fn(); obj.visible = false; this._hairAccMap[id] = obj; this._hairAccMount.add(obj);
    }
    for (const [id, fn] of Object.entries({ round_wire: buildRoundWire, square: buildSquareGlasses, half_rim: buildHalfRim, shades: buildShades })) {
      const obj = fn(); obj.visible = false; this._eyewearMap[id] = obj; this._eyewearMount.add(obj);
    }
    for (const [id, fn] of Object.entries({ prism_stud: buildPrismStud, gold_hoop: buildGoldHoop, keystone_drop: buildKeystoneDrop, star_dangle: buildStarDangle })) {
      const pair = fn(); pair.left.visible = false; pair.right.visible = false; this._earringMap[id] = pair;
      this._leftEarringPivot.add(pair.left); this._rightEarringPivot.add(pair.right);
    }
    for (const [id, fn] of Object.entries({
      kalos_blouson: () => buildKalosBlousonAccent(tex),
      parisian_trench: () => buildParisianTrenchAccent(tex),
      cyber_hoodie: () => buildCyberHoodieAccent(tex),
      preppy_vest: buildPreppyVestAccent,
      atelier_cardigan: () => buildAtelierCardiganAccent(tex),
      moto_leather: () => buildMotoLeatherAccent(tex),
    })) {
      const obj = fn(); obj.visible = false; this._outfitMap[id] = obj; this._outfitMount.add(obj);
    }
    for (const [id, fn] of Object.entries({
      knit_scarf: () => buildKnittedScarf(tex),
      vintage_camera: () => buildVintageCamera(tex),
      school_lanyard: () => buildSchoolLanyard(tex),
      star_necklace: () => buildStarNecklace(),
    })) {
      const obj = fn(); obj.visible = false; this._neckMap[id] = obj; this._neckMount.add(obj);
    }
    for (const [id, fn] of Object.entries({
      crossbody_bag: () => buildCrossbodyBag(tex),
      campus_backpack: () => buildCampusBackpack(tex),
      bear_backpack: () => buildBearBackpack(tex),
      angel_wings: () => buildAngelWings(),
    })) {
      const obj = fn(); obj.visible = false; this._bagMap[id] = obj; this._bagMount.add(obj);
    }
    for (const [id, fn] of Object.entries({
      mini_cat: () => buildShoulderMiniCat(),
      mini_milu: () => buildShoulderMiniMilu(),
      floating_star: () => buildShoulderFloatingStar(),
    })) {
      const obj = fn(); obj.visible = false; this._shoulderPalMap[id] = obj; this._shoulderPalMount.add(obj);
    }

    if (headAnchor) {
      headAnchor.add(this._headwearMount, this._hairAccMount, this._eyewearMount, this._leftEarringPivot, this._rightEarringPivot);
    }
    if (upperChestAnchor) {
      upperChestAnchor.add(this._outfitMount, this._neckMount, this._bagMount, this._shoulderPalMount);
    }
  }

  setJetpackEquipped(equipped) {
    const next = !!equipped;
    if (this._jetpackEquipped === next) return;
    this._jetpackEquipped = next;
    this._syncBagVisibility();
  }

  _syncBagVisibility() {
    for (const [id, obj] of Object.entries(this._bagMap)) {
      const selected = id === this._activeBagId;
      // Auto-hide back-mounted packs & wings when jetpack (mode === 5) is equipped so they never clip!
      obj.visible = selected && !(BACK_MOUNTED_BAG_IDS.has(id) && this._jetpackEquipped);
    }
  }

  applyFashion(dna, hairBBox = null) {
    if (!dna?.fashion) return;
    const f = dna.fashion;
    const headScaleX = 1.0 + (dna.base?.sculpt?.headWidth || 0) * 0.045;
    this._headwearMount.scale.set(headScaleX, 1, 1);
    this._hairAccMount.scale.set(headScaleX, 1, 1);
    this._eyewearMount.scale.set(headScaleX, 1, 1);
    this._leftEarringPivot.position.x = 0.084 * headScaleX;
    this._rightEarringPivot.position.x = -0.084 * headScaleX;

    const fb = dna.base?.frameBuild || 0;
    const torsoSX = 1.0 + fb * 0.055;
    const torsoSZ = 1.0 + fb * 0.03;
    this._outfitMount.scale.set(torsoSX, 1, torsoSZ);
    this._neckMount.scale.set(torsoSX, 1, torsoSZ);
    this._bagMount.scale.set(torsoSX, 1, torsoSZ);
    this._shoulderPalMount.scale.set(torsoSX, 1, torsoSZ);

    const hwId = f.showHatPreview === false ? 'none' : (f.headwearId || 'none');
    const crownLift = hairBBox && Number.isFinite(hairBBox.max?.y) ? clamp((hairBBox.max.y - 0.195) * 0.25, 0, 0.012) : 0.006;
    for (const [id, obj] of Object.entries(this._headwearMap)) {
      obj.visible = id === hwId;
      if (obj.visible) {
        obj.position.y = (obj.userData.baseY ?? 0) + crownLift * (id === 'headphones' ? 0.45 : 1.0);
        if (f.headwearColor && obj.userData.tintMaterials) {
          for (const m of obj.userData.tintMaterials) m.color.set(f.headwearColor);
        }
      }
    }

    const hairAccId = f.hairAccId || 'none';
    this._activeHairAccId = hairAccId;
    for (const [id, obj] of Object.entries(this._hairAccMap)) {
      obj.visible = id === hairAccId;
      if (obj.visible) {
        obj.position.y = (obj.userData.baseY ?? 0) + crownLift * (id === 'ribbon_bow' ? 0.65 : 0.45);
        const tint = f.hairAccColor || f.accentColor;
        if (tint && obj.userData.tintMaterials) {
          for (const m of obj.userData.tintMaterials) m.color.set(tint);
        }
      }
    }

    const ewId = f.eyewearId || 'none';
    for (const [id, obj] of Object.entries(this._eyewearMap)) {
      obj.visible = id === ewId;
      if (obj.visible && f.eyewearColor && obj.userData.tintMaterials) {
        for (const m of obj.userData.tintMaterials) m.color.set(f.eyewearColor);
      }
    }

    const erId = f.earringsId || 'none';
    this._activeEarringsId = erId;
    for (const [id, pair] of Object.entries(this._earringMap)) {
      pair.left.visible = pair.right.visible = id === erId;
      if (id === erId && f.earringsColor && pair.tintMaterials) {
        for (const m of pair.tintMaterials) m.color.set(f.earringsColor);
      }
    }

    const outfitId = f.outfitId || 'kalos_blouson';
    for (const [id, obj] of Object.entries(this._outfitMap)) {
      obj.visible = id === outfitId;
      if (obj.visible) {
        if (f.primaryColor && obj.userData.primaryMaterials) for (const m of obj.userData.primaryMaterials) m.color.set(f.primaryColor);
        if (f.secondaryColor && obj.userData.secondaryMaterials) for (const m of obj.userData.secondaryMaterials) m.color.set(f.secondaryColor);
        if (f.accentColor && obj.userData.accentMaterials) {
          for (const m of obj.userData.accentMaterials) {
            m.color.set(f.accentColor);
            if (m.emissive && m.emissiveIntensity > 0) m.emissive.set(f.accentColor);
          }
        }
      }
    }

    const neckId = f.neckwearId || 'none';
    this._activeNeckId = neckId;
    for (const [id, obj] of Object.entries(this._neckMap)) {
      obj.visible = id === neckId;
      if (obj.visible && obj.userData.tintMaterials) {
        if (id === 'knit_scarf' || id === 'school_lanyard') {
          const neckTint = f.neckwearColor || f.accentColor || '#C83B4A';
          for (const m of obj.userData.tintMaterials) m.color.set(neckTint);
        }
      }
    }

    const bagId = f.bagId || 'none';
    this._activeBagId = bagId;
    this._syncBagVisibility();
    const activeBag = this._bagMap[bagId];
    if (activeBag && activeBag.userData.tintMaterials && bagId !== 'angel_wings') {
      const bagTint = f.bagColor || f.primaryColor || '#2E3A59';
      for (const m of activeBag.userData.tintMaterials) m.color.set(bagTint);
    }

    const palId = f.shoulderPalId || 'none';
    this._activeShoulderPalId = palId;
    for (const [id, obj] of Object.entries(this._shoulderPalMap)) {
      obj.visible = id === palId;
    }
  }

  update(elapsed = 0) {
    if (this._activeEarringsId === 'keystone_drop' || this._activeEarringsId === 'star_dangle' || this._activeEarringsId === 'gold_hoop') {
      const sw = Math.sin(elapsed * 2.1) * 0.05;
      this._leftEarringPivot.rotation.set(Math.cos(elapsed * 1.5) * 0.03, 0, Math.max(-0.06, sw));
      this._rightEarringPivot.rotation.set(Math.cos(elapsed * 1.5) * 0.03, 0, Math.min(0.06, sw));
    }
    if (this._activeNeckId === 'knit_scarf') {
      const scarf = this._neckMap.knit_scarf;
      if (scarf?.userData?.frontTailGroup) {
        scarf.userData.frontTailGroup.rotation.z = Math.sin(elapsed * 1.9) * 0.025;
        scarf.userData.backTailGroup.rotation.x = Math.sin(elapsed * 2.2 + 0.8) * 0.032;
      }
    } else if (this._activeNeckId === 'vintage_camera') {
      const cam = this._neckMap.vintage_camera;
      if (cam?.userData?.camBody) {
        cam.userData.camBody.rotation.z = Math.sin(elapsed * 1.7) * 0.022;
      }
    } else if (this._activeNeckId === 'school_lanyard') {
      const lan = this._neckMap.school_lanyard;
      if (lan?.userData?.badgeGroup) {
        lan.userData.badgeGroup.rotation.z = Math.sin(elapsed * 1.85) * 0.032;
      }
    } else if (this._activeNeckId === 'star_necklace') {
      const nec = this._neckMap.star_necklace;
      if (nec?.userData?.pendantGroup) {
        nec.userData.pendantGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.036;
      }
    }
    if (this._activeHairAccId === 'ribbon_bow') {
      const bow = this._hairAccMap.ribbon_bow;
      if (bow?.userData?.tailsGroup) {
        bow.userData.tailsGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.045;
      }
    } else if (this._activeHairAccId === 'cat_ears') {
      const ce = this._hairAccMap.cat_ears;
      if (ce?.userData?.earGroups) {
        const twitch = Math.pow(Math.max(0, Math.sin(elapsed * 1.3)), 10) * 0.08;
        ce.userData.earGroups[0].rotation.z = 0.34 + twitch;
        ce.userData.earGroups[1].rotation.z = -0.34 - twitch * 0.5;
      }
    }
    if (this._activeBagId === 'angel_wings' && !this._jetpackEquipped) {
      const aw = this._bagMap.angel_wings;
      if (aw?.userData?.wings) {
        const flap = Math.sin(elapsed * 2.4) * 0.14;
        for (const w of aw.userData.wings) {
          w.pivot.rotation.y = w.side * (0.48 + flap);
        }
      }
    }
    if (this._activeShoulderPalId === 'mini_cat' || this._activeShoulderPalId === 'mini_milu') {
      const pal = this._shoulderPalMap[this._activeShoulderPalId];
      if (pal?.userData) {
        const { headNode, tailPivot, baseY } = pal.userData;
        pal.position.y = baseY + Math.sin(elapsed * 2.4) * 0.0028;
        if (headNode) {
          headNode.rotation.z = 0.05 + Math.sin(elapsed * 1.55) * 0.05;
        }
        if (tailPivot) {
          tailPivot.rotation.z = Math.sin(elapsed * 3.8) * 0.18;
        }
      }
    } else if (this._activeShoulderPalId === 'floating_star') {
      const pal = this._shoulderPalMap.floating_star;
      if (pal?.userData) {
        const { starMesh, halo, orbitGroup, baseY } = pal.userData;
        pal.position.y = baseY + Math.sin(elapsed * 2.6) * 0.014;
        if (starMesh) starMesh.rotation.y = Math.sin(elapsed * 1.3) * 0.36;
        if (halo) halo.rotation.z = elapsed * 0.75;
        if (orbitGroup) orbitGroup.rotation.y = elapsed * 1.45;
      }
    }
  }
}
