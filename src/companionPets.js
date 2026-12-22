// Dafeng Roam — 3D Animated Follow-Me Companion Pets (萌宠伴行)
// Stylized pure Three.js companion rigs: 小麋鹿 · 鹿茸茸, 胖大橘 · 丰中校猫, 阿黄 · 河畔小柴
// Features spring-damped terrain following, idle sitting & head tilts, fishing curling,
// jetpack mini-thruster co-flying (drive.mode === 5), Photo Mode人宠合照 posing,
// localStorage['df.pet.v1'] persistence, and an Apple Light selector sheet.
import * as T from 'three';
import { scene as defaultScene, cam as defaultCam } from './gfx.js';
import { terrainY } from './terrain.js';
import { groundHeight, clamp, PI, TAU } from './layout.js';

const PET_STORE_KEY = 'df.pet.v1';

const PET_CATALOG = [
  {
    id: 'milu',
    name: '小麋鹿 · 鹿茸茸',
    role: '大丰湿地吉祥萌伴',
    desc: '暖棕绒毛与金色小鹿角，奔跑轻盈，拍照时会自动乖巧坐到你身旁合影。',
    traits: ['小跑跟随', '合影坐姿', '喷射同飞'],
    swatch: '#C88B5A',
    accent: '#E0B86A',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 8.5V4.5M8.5 6.2L6.2 4.2M8.5 6.8L10.3 5.2"/><path d="M15.5 8.5V4.5M15.5 6.2L17.8 4.2M15.5 6.8L13.7 5.2"/><path d="M7.5 11.2c0-2.1 2-3.7 4.5-3.7s4.5 1.6 4.5 3.7c0 2.5-1.5 5.4-4.5 6.8-3-1.4-4.5-4.3-4.5-6.8Z"/><path d="M6.8 10.6 4.2 9.4c-.3 1.4.4 2.7 1.8 3.1"/><path d="M17.2 10.6 19.8 9.4c.3 1.4-.4 2.7-1.8 3.1"/><circle cx="10.1" cy="11.6" r=".7" fill="currentColor" stroke="none"/><circle cx="13.9" cy="11.6" r=".7" fill="currentColor" stroke="none"/><path d="M11.2 15.2h1.6"/></svg>',
  },
  {
    id: 'orange_cat',
    name: '胖大橘 · 丰中校猫',
    role: '校园人气橘座',
    desc: '圆润暖橘虎斑配奶油小手套，闲停时歪头摆尾，垂钓时安静蜷卧在脚边。',
    traits: ['圆滚慢跑', '垂钓蜷卧', '喷射同飞'],
    swatch: '#E58D42',
    accent: '#FAF0DF',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 10.5 6.4 5.2l3.8 2.6a6.4 6.4 0 0 1 3.6 0l3.8-2.6.9 5.3c.7 1.1 1 2.2 1 3.4 0 3.2-3.3 5.6-7.5 5.6S4.5 17.1 4.5 13.9c0-1.2.3-2.3 1-3.4Z"/><circle cx="9.6" cy="13" r=".7" fill="currentColor" stroke="none"/><circle cx="14.4" cy="13" r=".7" fill="currentColor" stroke="none"/><path d="M10.8 15.4c.4.4.8.6 1.2.6s.8-.2 1.2-.6"/><path d="M4.2 13.8h2.2M4.4 15.6h2M17.6 13.8h2.2M17.6 15.6h2"/></svg>',
  },
  {
    id: 'shiba',
    name: '阿黄 · 河畔小柴',
    role: '二卯酉河活力柴犬',
    desc: '标志性豆眉、蓬松卷尾与蓝色小领巾，精力充沛，陪你骑行冲刺一路摇尾。',
    traits: ['活力并跑', '领巾卷尾', '喷射同飞'],
    swatch: '#D99446',
    accent: '#2668CF',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 10.2 5.4 5.3l4.2 2.4a6.8 6.8 0 0 1 4.8 0l4.2-2.4-.8 4.9c.8 1 1.2 2.2 1.2 3.5 0 3.1-3.1 5.5-7 5.5s-7-2.4-7-5.5c0-1.3.4-2.5 1.2-3.5Z"/><path d="M9.1 10.7h1.1M13.8 10.7h1.1"/><circle cx="9.6" cy="12.9" r=".7" fill="currentColor" stroke="none"/><circle cx="14.4" cy="12.9" r=".7" fill="currentColor" stroke="none"/><path d="M11.3 14.8h1.4l-.7.8-.7-.8Z"/><path d="M8.5 18.6 12 20.6l3.5-2"/></svg>',
  },
  {
    id: 'none',
    name: '暂不携带',
    role: '独自漫步模式',
    desc: '让萌宠先回大丰驿站休息，随时可在手机中重新呼唤伴行。',
    traits: ['随时召回', '纯净漫游'],
    swatch: '#D2D2D7',
    accent: '#86868B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M6.6 6.6 17.4 17.4"/></svg>',
  },
];

const PET_IDS = new Set(PET_CATALOG.map((p) => p.id));

const CLOSE_ICON_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>';

const PET_PICKER_CSS = `
#petPickerPanel.petPickerPanel{width:min(560px,94vw);max-height:90dvh;color:#1d1d1f;border:0;padding:0;background:transparent;overflow:visible;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#petPickerPanel.petPickerPanel::backdrop{background:rgba(29,29,31,.24);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#petPickerPanel button{font-family:inherit}
#petPickerPanel button:focus-visible{outline:2px solid #0066cc;outline-offset:2px}
#petPickerPanel .petSheet{display:flex;flex-direction:column;max-height:90dvh;border:1px solid #e0e0e0;border-radius:18px;overflow:hidden;background:#ffffff;box-shadow:3px 5px 30px rgba(0,0,0,.18)}
#petPickerPanel .petHead{padding:18px 22px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #e0e0e0;background:#ffffff}
#petPickerPanel .petHead h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-0.015em;color:#1d1d1f;line-height:1.25}
#petPickerPanel .petHead small{display:block;margin-top:2px;font-size:12.5px;color:#6e6e73;line-height:1.35}
#petPickerPanel .petClose{width:34px;height:34px;border-radius:50%;border:1px solid rgba(0,0,0,.06);background:#f5f5f7;color:#6e6e73;display:grid;place-items:center;padding:0;cursor:pointer;flex:none;transition:background .15s ease,color .15s ease}
#petPickerPanel .petClose:hover{background:#e8e8ed;color:#1d1d1f}
#petPickerPanel .petBody{padding:16px 18px;background:#f5f5f7;overflow-y:auto;display:grid;grid-template-columns:1fr;gap:10px}
#petPickerPanel .petCard{border:1px solid #d2d2d7;border-radius:16px;background:#ffffff;padding:14px 16px;text-align:left;cursor:pointer;display:flex;align-items:flex-start;gap:14px;color:#1d1d1f;transition:border-color .15s ease,background .15s ease,box-shadow .15s ease}
#petPickerPanel .petCard:hover{border-color:#86868b;background:#fafafc}
#petPickerPanel .petCard[aria-pressed="true"]{border-color:#0066cc;background:#ffffff;box-shadow:inset 0 0 0 1px #0066cc}
#petPickerPanel .petIconBox{width:46px;height:46px;border-radius:13px;background:#f5f5f7;border:1px solid #e0e0e0;display:grid;place-items:center;flex:none;color:#1d1d1f;position:relative;transition:background .15s ease,border-color .15s ease,color .15s ease}
#petPickerPanel .petCard[aria-pressed="true"] .petIconBox{background:rgba(0,102,204,.08);border-color:rgba(0,102,204,.35);color:#0066cc}
#petPickerPanel .petIconBox svg{width:24px;height:24px}
#petPickerPanel .petSwatchDot{position:absolute;right:-3px;bottom:-3px;width:13px;height:13px;border-radius:50%;border:2px solid #ffffff;background:var(--pet-swatch)}
#petPickerPanel .petInfo{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
#petPickerPanel .petTitleRow{display:flex;align-items:center;justify-content:space-between;gap:8px}
#petPickerPanel .petTitleRow strong{font-size:15px;font-weight:600;letter-spacing:-0.01em;color:#1d1d1f}
#petPickerPanel .petBadge{font-size:11px;font-weight:600;padding:2px 9px;border-radius:9999px;background:#f5f5f7;border:1px solid #e0e0e0;color:#6e6e73;flex:none}
#petPickerPanel .petCard[aria-pressed="true"] .petBadge{background:#0066cc;border-color:#0066cc;color:#ffffff}
#petPickerPanel .petRole{font-size:12px;font-weight:500;color:#6e6e73}
#petPickerPanel .petDesc{font-size:12.5px;line-height:1.45;color:#6e6e73;margin:2px 0 4px}
#petPickerPanel .petTraits{display:flex;flex-wrap:wrap;gap:6px}
#petPickerPanel .petTraits span{font-size:11px;padding:2px 8px;border-radius:9999px;background:#f5f5f7;border:1px solid #e5e5ea;color:#48484a}
#petPickerPanel .petFoot{padding:14px 20px;background:#ffffff;border-top:1px solid #e0e0e0;display:flex;align-items:center;justify-content:space-between;gap:12px}
#petPickerPanel .petFootNote{font-size:12px;color:#6e6e73}
#petPickerPanel .petDoneBtn{height:38px;padding:0 22px;border-radius:9999px;border:1px solid #0066cc;background:#0066cc;color:#ffffff;font-size:13.5px;font-weight:600;cursor:pointer;transition:background .15s ease,border-color .15s ease}
#petPickerPanel .petDoneBtn:hover{background:#0055b3;border-color:#0055b3}
@media(max-width:520px){
 #petPickerPanel .petHead{padding:14px 16px}
 #petPickerPanel .petBody{padding:12px}
 #petPickerPanel .petFoot{padding:12px 16px}
}
`;

// ---------------------------------------------------------------------------
// Math & Material Helpers
// ---------------------------------------------------------------------------
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapAngle(a) {
  return ((a + PI) % TAU + TAU) % TAU - PI;
}

function makePlushMat(hex, roughness = 0.80, metalness = 0.02) {
  return new T.MeshStandardMaterial({
    color: new T.Color(hex),
    roughness,
    metalness,
  });
}

function makeGlossMat(hex, roughness = 0.14, metalness = 0.08) {
  return new T.MeshStandardMaterial({
    color: new T.Color(hex),
    roughness,
    metalness,
  });
}

function makeMetalMat(hex, roughness = 0.24, metalness = 0.84) {
  return new T.MeshStandardMaterial({
    color: new T.Color(hex),
    roughness,
    metalness,
  });
}

let sharedShadowTex = null;
function getSoftShadowTexture() {
  if (sharedShadowTex) return sharedShadowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  g.addColorStop(0, 'rgba(20, 24, 30, 0.34)');
  g.addColorStop(0.52, 'rgba(20, 24, 30, 0.14)');
  g.addColorStop(1, 'rgba(20, 24, 30, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  sharedShadowTex = new T.CanvasTexture(c);
  sharedShadowTex.colorSpace = T.SRGBColorSpace;
  return sharedShadowTex;
}

function addShadowDisc(parent, radiusX = 0.28, radiusZ = 0.36) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new T.MeshBasicMaterial({
      map: getSoftShadowTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -PI / 2;
  mesh.position.y = 0.016;
  mesh.renderOrder = 1;
  parent.add(mesh);
  return mesh;
}

function buildExpressiveEye(radius = 0.019, side = 1, rimHex = null) {
  const g = new T.Group();
  const eyeBall = new T.Mesh(
    new T.SphereGeometry(radius, 16, 14),
    makeGlossMat('#15151b', 0.07, 0.06)
  );
  eyeBall.scale.set(0.95, 1.08, 0.78);
  g.add(eyeBall);

  if (rimHex) {
    const rim = new T.Mesh(
      new T.SphereGeometry(radius * 0.86, 14, 12),
      makeGlossMat(rimHex, 0.16, 0.04)
    );
    rim.scale.set(0.92, 0.96, 0.56);
    rim.position.set(0, -radius * 0.16, radius * 0.30);
    g.add(rim);

    const pupil = new T.Mesh(
      new T.SphereGeometry(radius * 0.58, 12, 10),
      makeGlossMat('#101015', 0.05, 0.05)
    );
    pupil.scale.set(0.92, 1.02, 0.55);
    pupil.position.set(0, -radius * 0.04, radius * 0.44);
    g.add(pupil);
  }

  const catchMat = new T.MeshBasicMaterial({ color: '#ffffff' });
  const hiMain = new T.Mesh(new T.SphereGeometry(radius * 0.34, 10, 8), catchMat);
  hiMain.position.set(side * radius * 0.26, radius * 0.30, radius * 0.68);
  g.add(hiMain);

  const hiSub = new T.Mesh(new T.SphereGeometry(radius * 0.16, 8, 6), catchMat);
  hiSub.position.set(-side * radius * 0.22, -radius * 0.24, radius * 0.70);
  g.add(hiSub);

  return g;
}

function buildMiniJetpack(backY, backZ, packScale = 1.0) {
  const thrusterGroup = new T.Group();
  thrusterGroup.position.set(0, backY, backZ);
  thrusterGroup.scale.setScalar(packScale);
  thrusterGroup.visible = false;

  const shellMat = makeGlossMat('#F4F6FA', 0.26, 0.18);
  const accentMat = makeGlossMat('#0066CC', 0.28, 0.22);
  const strapMat = makePlushMat('#2B3342', 0.65, 0.08);
  const nozzleMat = makeMetalMat('#C4CCD8', 0.26, 0.84);
  const coreGlowMat = new T.MeshBasicMaterial({
    color: '#D8FFFF',
    transparent: true,
    opacity: 0.92,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const outerGlowMat = new T.MeshBasicMaterial({
    color: '#34B8FF',
    transparent: true,
    opacity: 0.68,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });

  // Compact aerodynamic dorsal pod
  const pod = new T.Mesh(new T.BoxGeometry(0.145, 0.055, 0.13), shellMat);
  pod.position.set(0, 0.025, 0);
  thrusterGroup.add(pod);

  const stripe = new T.Mesh(new T.BoxGeometry(0.148, 0.014, 0.085), accentMat);
  stripe.position.set(0, 0.052, 0.005);
  thrusterGroup.add(stripe);

  // Sleek belly harness ring
  const strap = new T.Mesh(new T.TorusGeometry(0.095, 0.009, 8, 22), strapMat);
  strap.position.set(0, -0.055, 0.01);
  strap.scale.set(1.02, 1.08, 1.0);
  thrusterGroup.add(strap);

  const flames = [];
  for (const s of [-1, 1]) {
    const unit = new T.Group();
    unit.position.set(s * 0.072, 0.018, -0.022);
    unit.rotation.x = 0.52;
    unit.rotation.z = s * 0.10;

    const cyl = new T.Mesh(new T.CylinderGeometry(0.022, 0.026, 0.095, 14), shellMat);
    unit.add(cyl);

    const ring = new T.Mesh(new T.TorusGeometry(0.024, 0.0045, 8, 16), accentMat);
    ring.rotation.x = PI / 2;
    ring.position.y = 0.018;
    unit.add(ring);

    const nozzle = new T.Mesh(new T.CylinderGeometry(0.016, 0.024, 0.032, 14), nozzleMat);
    nozzle.position.y = -0.058;
    unit.add(nozzle);

    const flamePivot = new T.Group();
    flamePivot.position.y = -0.074;

    const outerCone = new T.Mesh(new T.ConeGeometry(0.023, 0.145, 12), outerGlowMat);
    outerCone.rotation.x = PI;
    outerCone.position.y = -0.072;
    flamePivot.add(outerCone);

    const innerCone = new T.Mesh(new T.ConeGeometry(0.012, 0.095, 10), coreGlowMat);
    innerCone.rotation.x = PI;
    innerCone.position.y = -0.048;
    flamePivot.add(innerCone);

    unit.add(flamePivot);
    thrusterGroup.add(unit);
    flames.push(flamePivot);
  }

  return { thrusterGroup, flames };
}

function buildQuadLeg(len, topR, botR, coatMat, footMat, footH = 0.045) {
  const pivot = new T.Group();
  const upperLen = Math.max(0.05, len - footH);

  const shaft = new T.Mesh(new T.CylinderGeometry(topR, botR, upperLen, 12), coatMat);
  shaft.position.y = -upperLen * 0.5;
  pivot.add(shaft);

  const capTop = new T.Mesh(new T.SphereGeometry(topR * 1.02, 10, 8), coatMat);
  pivot.add(capTop);

  const foot = new T.Mesh(new T.SphereGeometry(botR * 1.18, 12, 10), footMat);
  foot.scale.set(1.0, footH / Math.max(0.018, botR * 2), 1.24);
  foot.position.set(0, -upperLen - footH * 0.35, botR * 0.22);
  pivot.add(foot);

  return pivot;
}

function finalizePetRig(root) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = obj.renderOrder !== 1;
      obj.receiveShadow = obj.renderOrder !== 1;
      obj.frustumCulled = false;
    }
  });
}

// ---------------------------------------------------------------------------
// Pet 1: 小麋鹿 · 鹿茸茸 (Dafeng Signature Fawn Mascot)
// ---------------------------------------------------------------------------
function buildMiluRig() {
  const root = new T.Group();
  root.name = 'CompanionPet_Milu';

  const shadowDisc = addShadowDisc(root, 0.26, 0.34);

  const bodyGroup = new T.Group();
  const baseBodyY = 0.34;
  bodyGroup.position.y = baseBodyY;
  root.add(bodyGroup);

  const fawnMat = makePlushMat('#C88B5A', 0.80);
  const fawnDeepMat = makePlushMat('#B27345', 0.82);
  const creamMat = makePlushMat('#F7EBD8', 0.84);
  const antlerMat = makePlushMat('#E0B86A', 0.56, 0.14);
  const hoofMat = makeGlossMat('#3D3028', 0.36, 0.08);
  const noseMat = makeGlossMat('#2B211C', 0.18, 0.06);
  const blushMat = makePlushMat('#EEA09C', 0.88);
  const collarMat = makePlushMat('#C83B4A', 0.62);
  const goldMat = makeMetalMat('#E8C56E', 0.22, 0.88);

  // Sculpted fawn torso
  const torso = new T.Mesh(new T.SphereGeometry(0.14, 20, 16), fawnMat);
  torso.scale.set(0.86, 0.88, 1.48);
  bodyGroup.add(torso);

  // Cream belly & chest puff
  const belly = new T.Mesh(new T.SphereGeometry(0.115, 16, 14), creamMat);
  belly.scale.set(0.82, 0.72, 1.32);
  belly.position.set(0, -0.048, 0.02);
  bodyGroup.add(belly);

  const chestFluff = new T.Mesh(new T.SphereGeometry(0.082, 14, 12), creamMat);
  chestFluff.scale.set(0.95, 1.05, 0.86);
  chestFluff.position.set(0, -0.005, 0.165);
  bodyGroup.add(chestFluff);

  // Adorable dappled cream fawn spots on back
  const spotGeo = new T.SphereGeometry(0.017, 10, 8);
  const spotCoords = [
    [0.056, 0.086, -0.02], [-0.054, 0.088, -0.01],
    [0.072, 0.072, -0.09], [-0.070, 0.074, -0.085],
    [0.036, 0.098, -0.105], [-0.038, 0.096, -0.115],
  ];
  for (const [sx, sy, sz] of spotCoords) {
    const sp = new T.Mesh(spotGeo, creamMat);
    sp.scale.set(1.0, 0.45, 1.15);
    sp.position.set(sx, sy, sz);
    bodyGroup.add(sp);
  }

  // Graceful neck & head pivot
  const neckPivot = new T.Group();
  neckPivot.position.set(0, 0.055, 0.148);
  bodyGroup.add(neckPivot);

  const neck = new T.Mesh(new T.CylinderGeometry(0.048, 0.066, 0.175, 14), fawnMat);
  neck.position.set(0, 0.078, 0.026);
  neck.rotation.x = 0.24;
  neckPivot.add(neck);

  // Red Dafeng collar & little gold bell
  const collar = new T.Mesh(new T.TorusGeometry(0.058, 0.011, 10, 22), collarMat);
  collar.rotation.x = PI / 2 + 0.28;
  collar.position.set(0, 0.044, 0.018);
  neckPivot.add(collar);

  const bell = new T.Mesh(new T.SphereGeometry(0.018, 12, 10), goldMat);
  bell.position.set(0, 0.016, 0.082);
  neckPivot.add(bell);

  const headPivot = new T.Group();
  headPivot.position.set(0, 0.165, 0.052);
  neckPivot.add(headPivot);

  const cranium = new T.Mesh(new T.SphereGeometry(0.102, 20, 16), fawnMat);
  cranium.scale.set(0.96, 0.96, 1.06);
  headPivot.add(cranium);

  // Soft cream snout & muzzle
  const snout = new T.Mesh(new T.SphereGeometry(0.056, 16, 14), creamMat);
  snout.scale.set(0.92, 0.78, 1.24);
  snout.position.set(0, -0.028, 0.086);
  headPivot.add(snout);

  const nose = new T.Mesh(new T.SphereGeometry(0.021, 12, 10), noseMat);
  nose.scale.set(1.12, 0.84, 0.85);
  nose.position.set(0, -0.014, 0.148);
  headPivot.add(nose);

  // Expressive eyes + rosy cheeks
  for (const s of [-1, 1]) {
    const eye = buildExpressiveEye(0.022, s);
    eye.position.set(s * 0.062, 0.012, 0.078);
    eye.rotation.y = s * 0.36;
    headPivot.add(eye);

    const cheek = new T.Mesh(new T.SphereGeometry(0.018, 10, 8), blushMat);
    cheek.scale.set(1.1, 0.65, 0.42);
    cheek.position.set(s * 0.072, -0.022, 0.064);
    cheek.rotation.y = s * 0.45;
    headPivot.add(cheek);
  }

  // Leaf-shaped ears with cream inner patch
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new T.Group();
    earPivot.position.set(s * 0.074, 0.066, -0.008);
    earPivot.rotation.set(-0.10, s * 0.25, -s * 0.72);

    const outer = new T.Mesh(new T.SphereGeometry(0.044, 14, 12), fawnMat);
    outer.scale.set(0.42, 1.48, 0.65);
    outer.position.y = 0.048;
    earPivot.add(outer);

    const inner = new T.Mesh(new T.SphereGeometry(0.030, 12, 10), creamMat);
    inner.scale.set(0.28, 1.25, 0.45);
    inner.position.set(0, 0.046, 0.014);
    earPivot.add(inner);

    headPivot.add(earPivot);
    ears.push({ pivot: earPivot, side: s, baseZ: -s * 0.72 });
  }

  // Tiny sculpted golden velvet antlers (iconic Dafeng Milu deer silhouette!)
  for (const s of [-1, 1]) {
    const beamCurve = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.036, 0.088, 0.006),
      new T.Vector3(s * 0.062, 0.148, -0.008),
      new T.Vector3(s * 0.084, 0.212, -0.014),
    ]);
    headPivot.add(new T.Mesh(new T.TubeGeometry(beamCurve, 12, 0.0095, 8, false), antlerMat));

    const tine1Curve = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.056, 0.136, -0.004),
      new T.Vector3(s * 0.052, 0.168, 0.036),
    ]);
    headPivot.add(new T.Mesh(new T.TubeGeometry(tine1Curve, 8, 0.0072, 7, false), antlerMat));

    const tine2Curve = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.072, 0.178, -0.010),
      new T.Vector3(s * 0.112, 0.198, -0.026),
    ]);
    headPivot.add(new T.Mesh(new T.TubeGeometry(tine2Curve, 8, 0.0068, 7, false), antlerMat));

    // Rounded velvet tips
    for (const tip of [
      [s * 0.084, 0.212, -0.014, 0.010],
      [s * 0.052, 0.168, 0.036, 0.0078],
      [s * 0.112, 0.198, -0.026, 0.0074],
    ]) {
      const bud = new T.Mesh(new T.SphereGeometry(tip[3], 8, 8), antlerMat);
      bud.position.set(tip[0], tip[1], tip[2]);
      headPivot.add(bud);
    }
  }

  // Fluffy upturned white-tipped fawn tail
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.052, -0.185);
  bodyGroup.add(tailPivot);

  const tailBase = new T.Mesh(new T.SphereGeometry(0.038, 12, 10), fawnDeepMat);
  tailBase.scale.set(0.85, 1.15, 1.35);
  tailBase.position.set(0, 0.028, -0.028);
  tailBase.rotation.x = 0.55;
  tailPivot.add(tailBase);

  const tailFluff = new T.Mesh(new T.SphereGeometry(0.036, 12, 10), creamMat);
  tailFluff.scale.set(0.95, 1.12, 1.18);
  tailFluff.position.set(0, 0.054, -0.048);
  tailPivot.add(tailFluff);

  // Four slender fawn legs with neat dark hooves
  const legLen = 0.295;
  const legs = {
    fl: buildQuadLeg(legLen, 0.026, 0.019, fawnMat, hoofMat, 0.044),
    fr: buildQuadLeg(legLen, 0.026, 0.019, fawnMat, hoofMat, 0.044),
    bl: buildQuadLeg(legLen, 0.030, 0.019, fawnMat, hoofMat, 0.044),
    br: buildQuadLeg(legLen, 0.030, 0.019, fawnMat, hoofMat, 0.044),
  };
  legs.fl.position.set(0.068, -0.045, 0.115);
  legs.fr.position.set(-0.068, -0.045, 0.115);
  legs.bl.position.set(0.072, -0.045, -0.112);
  legs.br.position.set(-0.072, -0.045, -0.112);
  bodyGroup.add(legs.fl, legs.fr, legs.bl, legs.br);

  const { thrusterGroup, flames } = buildMiniJetpack(0.095, -0.015, 0.96);
  bodyGroup.add(thrusterGroup);

  finalizePetRig(root);
  return {
    id: 'milu',
    root,
    bodyGroup,
    headPivot,
    neckPivot,
    tailPivot,
    ears,
    legs,
    thrusterGroup,
    flames,
    shadowDisc,
    baseBodyY,
    sitDropY: 0.088,
    tailMode: 'wag',
  };
}

// ---------------------------------------------------------------------------
// Pet 2: 胖大橘 · 丰中校猫 (Plump Warm Ginger Campus Tabby)
// ---------------------------------------------------------------------------
function buildOrangeCatRig() {
  const root = new T.Group();
  root.name = 'CompanionPet_OrangeCat';

  const shadowDisc = addShadowDisc(root, 0.25, 0.30);

  const bodyGroup = new T.Group();
  const baseBodyY = 0.22;
  bodyGroup.position.y = baseBodyY;
  root.add(bodyGroup);

  const gingerMat = makePlushMat('#E58D42', 0.84);
  const stripeMat = makePlushMat('#C26422', 0.86);
  const creamMat = makePlushMat('#FAF0DF', 0.86);
  const pinkMat = makePlushMat('#EE99A0', 0.72);
  const whiskerMat = makePlushMat('#3C322C', 0.7);
  const ribbonMat = makePlushMat('#29456E', 0.56);
  const brassMat = makeMetalMat('#E5C374', 0.22, 0.85);

  // Plump round ginger tabby loaf torso
  const torso = new T.Mesh(new T.SphereGeometry(0.148, 22, 16), gingerMat);
  torso.scale.set(1.02, 0.88, 1.32);
  bodyGroup.add(torso);

  // Cream tummy & fluffy bib
  const belly = new T.Mesh(new T.SphereGeometry(0.125, 16, 14), creamMat);
  belly.scale.set(0.92, 0.70, 1.16);
  belly.position.set(0, -0.048, 0.022);
  bodyGroup.add(belly);

  const bib = new T.Mesh(new T.SphereGeometry(0.088, 14, 12), creamMat);
  bib.scale.set(1.06, 0.96, 0.78);
  bib.position.set(0, -0.01, 0.148);
  bodyGroup.add(bib);

  // Tabby saddle stripes across the plump back
  for (const sz of [-0.07, 0.0, 0.068]) {
    const arc = new T.Mesh(new T.TorusGeometry(0.132, 0.015, 8, 18, PI * 0.78), stripeMat);
    arc.rotation.z = PI * 0.11;
    arc.position.set(0, 0.008, sz);
    arc.scale.set(1.08, 0.94, 0.85);
    bodyGroup.add(arc);
  }

  // Campus navy collar + brass charm
  const collar = new T.Mesh(new T.TorusGeometry(0.082, 0.012, 10, 22), ribbonMat);
  collar.rotation.x = PI / 2 + 0.36;
  collar.position.set(0, 0.058, 0.122);
  bodyGroup.add(collar);

  const tag = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.005, 14), brassMat);
  tag.rotation.x = PI / 2;
  tag.position.set(0, 0.018, 0.205);
  bodyGroup.add(tag);

  // Big round adorable cat head
  const neckPivot = new T.Group();
  neckPivot.position.set(0, 0.085, 0.148);
  bodyGroup.add(neckPivot);

  const headPivot = new T.Group();
  headPivot.position.set(0, 0.048, 0.036);
  neckPivot.add(headPivot);

  const head = new T.Mesh(new T.SphereGeometry(0.118, 22, 18), gingerMat);
  head.scale.set(1.10, 0.96, 0.98);
  headPivot.add(head);

  // Plump cream cheeks & ":3" cat muzzle cushions
  for (const s of [-1, 1]) {
    const puff = new T.Mesh(new T.SphereGeometry(0.034, 14, 12), creamMat);
    puff.scale.set(1.05, 0.88, 0.92);
    puff.position.set(s * 0.028, -0.036, 0.098);
    headPivot.add(puff);
  }
  const chin = new T.Mesh(new T.SphereGeometry(0.032, 12, 10), creamMat);
  chin.scale.set(1.25, 0.72, 0.82);
  chin.position.set(0, -0.062, 0.086);
  headPivot.add(chin);

  // Forehead tabby "M" stripes
  for (const [fx, rz] of [[-0.024, 0.14], [0, 0], [0.024, -0.14]]) {
    const mk = new T.Mesh(new T.BoxGeometry(0.011, 0.034, 0.012), stripeMat);
    mk.position.set(fx, 0.068, 0.098);
    mk.rotation.set(-0.42, 0, rz);
    headPivot.add(mk);
  }

  // Cute pink nose
  const nose = new T.Mesh(new T.ConeGeometry(0.016, 0.016, 3), pinkMat);
  nose.rotation.x = PI / 2;
  nose.rotation.z = PI;
  nose.position.set(0, -0.018, 0.122);
  headPivot.add(nose);

  // Sparkling amber-rimmed cat eyes + cute whiskers
  for (const s of [-1, 1]) {
    const eye = buildExpressiveEye(0.025, s, '#C88028');
    eye.position.set(s * 0.056, 0.006, 0.095);
    eye.rotation.y = s * 0.28;
    headPivot.add(eye);

    for (let w = -1; w <= 1; w++) {
      const wh = new T.Mesh(new T.CylinderGeometry(0.0018, 0.0012, 0.068, 5), whiskerMat);
      wh.rotation.z = PI / 2 + s * w * 0.16;
      wh.rotation.y = -s * 0.24;
      wh.position.set(s * 0.094, -0.028 + w * 0.012, 0.086);
      headPivot.add(wh);
    }
  }

  // Upright triangular cat ears with pink inner ear
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new T.Group();
    earPivot.position.set(s * 0.072, 0.084, 0.004);
    earPivot.rotation.set(0.10, s * 0.16, -s * 0.26);

    const outer = new T.Mesh(new T.ConeGeometry(0.042, 0.082, 4), gingerMat);
    outer.scale.set(1.0, 1.0, 0.62);
    outer.rotation.y = PI / 4;
    outer.position.y = 0.036;
    earPivot.add(outer);

    const inner = new T.Mesh(new T.ConeGeometry(0.026, 0.056, 4), pinkMat);
    inner.scale.set(1.0, 1.0, 0.42);
    inner.rotation.y = PI / 4;
    inner.position.set(0, 0.030, 0.012);
    earPivot.add(inner);

    headPivot.add(earPivot);
    ears.push({ pivot: earPivot, side: s, baseZ: -s * 0.26 });
  }

  // Swishing curved S-shaped tabby tail
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.036, -0.175);
  bodyGroup.add(tailPivot);

  const tailCurve = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0, 0.06, -0.09),
    new T.Vector3(0, 0.17, -0.13),
    new T.Vector3(0, 0.25, -0.08),
  ]);
  const tailMesh = new T.Mesh(new T.TubeGeometry(tailCurve, 18, 0.024, 10, false), gingerMat);
  tailPivot.add(tailMesh);

  const tailTip = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), creamMat);
  tailTip.position.set(0, 0.25, -0.08);
  tailPivot.add(tailTip);

  for (const tFrac of [0.35, 0.65]) {
    const pt = tailCurve.getPoint(tFrac);
    const band = new T.Mesh(new T.SphereGeometry(0.0255, 10, 8), stripeMat);
    band.scale.set(1, 0.65, 1);
    band.position.copy(pt);
    tailPivot.add(band);
  }

  // Four chunky tabby legs with cream mitten paws
  const legLen = 0.165;
  const legs = {
    fl: buildQuadLeg(legLen, 0.034, 0.028, gingerMat, creamMat, 0.044),
    fr: buildQuadLeg(legLen, 0.034, 0.028, gingerMat, creamMat, 0.044),
    bl: buildQuadLeg(legLen, 0.038, 0.028, gingerMat, creamMat, 0.044),
    br: buildQuadLeg(legLen, 0.038, 0.028, gingerMat, creamMat, 0.044),
  };
  legs.fl.position.set(0.072, -0.055, 0.095);
  legs.fr.position.set(-0.072, -0.055, 0.095);
  legs.bl.position.set(0.078, -0.055, -0.095);
  legs.br.position.set(-0.078, -0.055, -0.095);
  bodyGroup.add(legs.fl, legs.fr, legs.bl, legs.br);

  const { thrusterGroup, flames } = buildMiniJetpack(0.115, -0.015, 0.94);
  bodyGroup.add(thrusterGroup);

  finalizePetRig(root);
  return {
    id: 'orange_cat',
    root,
    bodyGroup,
    headPivot,
    neckPivot,
    tailPivot,
    ears,
    legs,
    thrusterGroup,
    flames,
    shadowDisc,
    baseBodyY,
    sitDropY: 0.056,
    tailMode: 'swish',
  };
}

// ---------------------------------------------------------------------------
// Pet 3: 阿黄 · 河畔小柴 (Golden Shiba Inu with Cream Cheeks & Blue Bandana)
// ---------------------------------------------------------------------------
function buildShibaRig() {
  const root = new T.Group();
  root.name = 'CompanionPet_Shiba';

  const shadowDisc = addShadowDisc(root, 0.26, 0.33);

  const bodyGroup = new T.Group();
  const baseBodyY = 0.26;
  bodyGroup.position.y = baseBodyY;
  root.add(bodyGroup);

  const shibaMat = makePlushMat('#D99446', 0.80);
  const creamMat = makePlushMat('#FAF1E2', 0.84);
  const noseMat = makeGlossMat('#1D1B1F', 0.16, 0.06);
  const tongueMat = makeGlossMat('#F08898', 0.35, 0.02);
  const bandanaMat = makePlushMat('#2668CF', 0.62);
  const trimMat = makePlushMat('#F5F7FA', 0.72);

  // Compact sturdy Shiba torso
  const torso = new T.Mesh(new T.SphereGeometry(0.135, 20, 16), shibaMat);
  torso.scale.set(0.92, 0.88, 1.42);
  bodyGroup.add(torso);

  // Cream belly & proud Shiba chest puff
  const belly = new T.Mesh(new T.SphereGeometry(0.114, 16, 14), creamMat);
  belly.scale.set(0.86, 0.72, 1.24);
  belly.position.set(0, -0.046, 0.025);
  bodyGroup.add(belly);

  const chest = new T.Mesh(new T.SphereGeometry(0.095, 16, 14), creamMat);
  chest.scale.set(0.98, 1.02, 0.85);
  chest.position.set(0, 0.002, 0.146);
  bodyGroup.add(chest);

  // Tiny blue bandana knotted around the neck with triangular chest bib!
  const bandanaNeck = new T.Mesh(new T.TorusGeometry(0.078, 0.016, 10, 24), bandanaMat);
  bandanaNeck.rotation.x = PI / 2 + 0.38;
  bandanaNeck.position.set(0, 0.064, 0.128);
  bodyGroup.add(bandanaNeck);

  const bibShape = new T.Shape();
  bibShape.moveTo(-0.058, 0.01);
  bibShape.lineTo(0.058, 0.01);
  bibShape.lineTo(0, -0.088);
  bibShape.closePath();
  const bibGeo = new T.ExtrudeGeometry(bibShape, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 });
  bibGeo.center();
  const bandanaBib = new T.Mesh(bibGeo, bandanaMat);
  bandanaBib.position.set(0, 0.015, 0.214);
  bandanaBib.rotation.x = -0.24;
  bodyGroup.add(bandanaBib);

  const bibTrim = new T.Mesh(new T.BoxGeometry(0.075, 0.009, 0.012), trimMat);
  bibTrim.position.set(0, 0.036, 0.215);
  bibTrim.rotation.x = -0.24;
  bodyGroup.add(bibTrim);

  // Expressive Shiba neck & head
  const neckPivot = new T.Group();
  neckPivot.position.set(0, 0.092, 0.145);
  bodyGroup.add(neckPivot);

  const headPivot = new T.Group();
  headPivot.position.set(0, 0.078, 0.042);
  neckPivot.add(headPivot);

  const cranium = new T.Mesh(new T.SphereGeometry(0.112, 22, 18), shibaMat);
  cranium.scale.set(1.06, 0.96, 1.02);
  headPivot.add(cranium);

  // Iconic Shiba urajiro cream cheeks & tapered muzzle
  for (const s of [-1, 1]) {
    const cheek = new T.Mesh(new T.SphereGeometry(0.056, 14, 12), creamMat);
    cheek.scale.set(1.14, 0.84, 0.92);
    cheek.position.set(s * 0.056, -0.026, 0.058);
    headPivot.add(cheek);
  }

  const muzzle = new T.Mesh(new T.SphereGeometry(0.054, 16, 14), creamMat);
  muzzle.scale.set(0.95, 0.80, 1.28);
  muzzle.position.set(0, -0.028, 0.094);
  headPivot.add(muzzle);

  const nose = new T.Mesh(new T.SphereGeometry(0.020, 12, 10), noseMat);
  nose.scale.set(1.15, 0.85, 0.88);
  nose.position.set(0, -0.012, 0.155);
  headPivot.add(nose);

  // Cheerful little pink Shiba tongue peek
  const tongue = new T.Mesh(new T.SphereGeometry(0.016, 10, 8), tongueMat);
  tongue.scale.set(0.95, 1.25, 0.48);
  tongue.position.set(0, -0.052, 0.132);
  tongue.rotation.x = 0.25;
  headPivot.add(tongue);

  // Sparkling eyes + signature Shiba cream eyebrow dots (豆眉)
  for (const s of [-1, 1]) {
    const eye = buildExpressiveEye(0.022, s);
    eye.position.set(s * 0.054, 0.014, 0.092);
    eye.rotation.y = s * 0.30;
    headPivot.add(eye);

    const browDot = new T.Mesh(new T.SphereGeometry(0.014, 10, 8), creamMat);
    browDot.scale.set(1.15, 0.82, 0.55);
    browDot.position.set(s * 0.044, 0.050, 0.094);
    headPivot.add(browDot);
  }

  // Perky forward-angled Shiba ears
  const ears = [];
  for (const s of [-1, 1]) {
    const earPivot = new T.Group();
    earPivot.position.set(s * 0.072, 0.078, 0.008);
    earPivot.rotation.set(0.24, s * 0.20, -s * 0.24);

    const outer = new T.Mesh(new T.ConeGeometry(0.040, 0.084, 4), shibaMat);
    outer.scale.set(1.0, 1.0, 0.60);
    outer.rotation.y = PI / 4;
    outer.position.y = 0.038;
    earPivot.add(outer);

    const inner = new T.Mesh(new T.ConeGeometry(0.024, 0.054, 4), creamMat);
    inner.scale.set(1.0, 1.0, 0.40);
    inner.rotation.y = PI / 4;
    inner.position.set(0, 0.032, 0.012);
    earPivot.add(inner);

    headPivot.add(earPivot);
    ears.push({ pivot: earPivot, side: s, baseZ: -s * 0.24 });
  }

  // Iconic curled fluffy Shiba donut tail!
  const tailPivot = new T.Group();
  tailPivot.position.set(0, 0.068, -0.155);
  bodyGroup.add(tailPivot);

  const curl = new T.Mesh(new T.TorusGeometry(0.056, 0.028, 12, 22, TAU * 0.82), shibaMat);
  curl.rotation.y = PI / 2;
  curl.rotation.x = 0.22;
  curl.position.set(0, 0.058, -0.018);
  tailPivot.add(curl);

  const curlTip = new T.Mesh(new T.SphereGeometry(0.032, 12, 10), creamMat);
  curlTip.position.set(0, 0.082, 0.022);
  tailPivot.add(curlTip);

  // Four sturdy Shiba legs with cream socks
  const legLen = 0.215;
  const legs = {
    fl: buildQuadLeg(legLen, 0.030, 0.023, shibaMat, creamMat, 0.050),
    fr: buildQuadLeg(legLen, 0.030, 0.023, shibaMat, creamMat, 0.050),
    bl: buildQuadLeg(legLen, 0.034, 0.023, shibaMat, creamMat, 0.050),
    br: buildQuadLeg(legLen, 0.034, 0.023, shibaMat, creamMat, 0.050),
  };
  legs.fl.position.set(0.066, -0.048, 0.105);
  legs.fr.position.set(-0.066, -0.048, 0.105);
  legs.bl.position.set(0.070, -0.048, -0.105);
  legs.br.position.set(-0.070, -0.048, -0.105);
  bodyGroup.add(legs.fl, legs.fr, legs.bl, legs.br);

  const { thrusterGroup, flames } = buildMiniJetpack(0.105, -0.010, 0.96);
  bodyGroup.add(thrusterGroup);

  finalizePetRig(root);
  return {
    id: 'shiba',
    root,
    bodyGroup,
    headPivot,
    neckPivot,
    tailPivot,
    ears,
    legs,
    thrusterGroup,
    flames,
    shadowDisc,
    baseBodyY,
    sitDropY: 0.072,
    tailMode: 'curl',
  };
}

// ---------------------------------------------------------------------------
// Module Runtime State
// ---------------------------------------------------------------------------
let deps = {};
let hostScene = null;
let container = null;
let pickerDialog = null;

const rigCache = new Map();
let activeId = 'milu';
let activeRig = null;

const motion = {
  spawned: false,
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vz: 0,
  yaw: 0,
  gait: 0,
  speed: 0,
  idleTime: 0,
  sitBlend: 0,
  curlBlend: 0,
  flyBlend: 0,
  thrusterScale: 0,
  hopTimer: 0,
  wasPlayerAir: false,
  elapsed: 0,
  modeLabel: 'idle',
};

function loadStoredPetId() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(PET_STORE_KEY);
      if (saved && PET_IDS.has(saved)) return saved;
    }
  } catch {}
  return 'milu';
}

function saveStoredPetId(id) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(PET_STORE_KEY, id);
    }
  } catch {}
}

function getOrCreateRig(id) {
  if (!id || id === 'none') return null;
  if (rigCache.has(id)) return rigCache.get(id);
  let rig = null;
  if (id === 'milu') rig = buildMiluRig();
  else if (id === 'orange_cat') rig = buildOrangeCatRig();
  else if (id === 'shiba') rig = buildShibaRig();
  if (rig) {
    rig.root.visible = false;
    rigCache.set(id, rig);
    container?.add(rig.root);
  }
  return rig;
}

function ensureContainer() {
  if (container) return;
  hostScene = deps.scene || defaultScene;
  container = new T.Group();
  container.name = 'CompanionPetsContainer';
  hostScene?.add(container);
}

function sampleGroundY(x, z, refH = 0) {
  const ty = terrainY(x, z);
  const gh = groundHeight(x, z, refH);
  return ty + (Number.isFinite(gh) ? gh : 0);
}

// ---------------------------------------------------------------------------
// Procedural Locomotion, Sitting, Fishing Curling, Photo Mode & Jetpack Anim
// ---------------------------------------------------------------------------
function animateCompanionRig(rig, dt, state) {
  const t = motion.elapsed;
  const {
    speed,
    sitBlend,
    curlBlend,
    flyBlend,
    isPhoto,
    bank,
    hopY,
  } = state;

  const moveBlend = clamp(speed / 1.4, 0, 1) * (1 - flyBlend) * (1 - sitBlend);
  const gallop = clamp((speed - 3.2) / 4.2, 0, 1);

  // Thruster visibility & pulsing plasma flames ONLY when drive.mode === 5
  const wantThruster = flyBlend > 0.02;
  rig.thrusterGroup.visible = wantThruster;
  if (wantThruster) {
    const sc = clamp(flyBlend, 0.001, 1);
    rig.thrusterGroup.scale.setScalar(sc * (rig.id === 'orange_cat' ? 0.94 : 0.96));
    for (let i = 0; i < rig.flames.length; i++) {
      const f = rig.flames[i];
      const pulse = 0.84 + Math.sin(t * 28 + i * 1.9) * 0.22 + clamp(speed / 14, 0, 0.45);
      f.scale.set(0.92 + Math.sin(t * 21 + i) * 0.10, pulse, 0.92);
    }
  }

  // Body bounce, sit drop, fishing curl, and aerial hover
  const strideBounce = Math.abs(Math.sin(motion.gait)) * (0.026 + gallop * 0.032) * moveBlend;
  const breath = Math.sin(t * (curlBlend > 0.5 ? 1.8 : 2.6)) * 0.006;
  const hoverBob = Math.sin(t * 3.8) * 0.028 * flyBlend;
  const sitY = -rig.sitDropY * sitBlend - 0.038 * curlBlend;

  rig.bodyGroup.position.y = rig.baseBodyY + sitY + strideBounce + breath + hoverBob + hopY;

  // Torso pitch & bank
  const runPitch = Math.sin(motion.gait * 2) * 0.045 * gallop * moveBlend;
  const sitPitch = -0.22 * sitBlend * (1 - curlBlend * 0.75);
  const flyPitch = clamp(speed * 0.025, 0, 0.30) * flyBlend;
  rig.bodyGroup.rotation.x = runPitch + sitPitch + flyPitch;
  rig.bodyGroup.rotation.z = -bank * 0.45 * flyBlend + Math.sin(motion.gait) * 0.035 * moveBlend;
  rig.bodyGroup.rotation.y = 0.22 * curlBlend;

  // Quadruped legs: trotting/galloping vs seated tuck vs aerial aerodynamic tuck
  const sA = Math.sin(motion.gait);
  const sB = Math.sin(motion.gait + PI);
  const swingAmp = (0.48 + gallop * 0.36) * moveBlend;

  const flWalk = sA * swingAmp;
  const frWalk = (gallop > 0.35 ? Math.sin(motion.gait + 0.55) : sB) * swingAmp;
  const blWalk = (gallop > 0.35 ? Math.sin(motion.gait + PI + 0.4) : sB) * swingAmp;
  const brWalk = (gallop > 0.35 ? Math.sin(motion.gait + PI) : sA) * swingAmp;

  // Seated: front legs stay planted neatly, back legs fold forward under hips
  const frontSit = 0.18 * sitBlend + 0.65 * curlBlend;
  const backSit = -1.08 * sitBlend - 0.28 * curlBlend;

  // Aerial jetpack hover: cute superhero trailing legs with gentle flutter
  const flyFlutter = Math.sin(t * 7.5) * 0.14 * flyBlend;
  const frontFly = -0.38 * flyBlend + flyFlutter;
  const backFly = 0.56 * flyBlend - flyFlutter;

  rig.legs.fl.rotation.x = lerp(flWalk + frontSit, frontFly, flyBlend);
  rig.legs.fr.rotation.x = lerp(frWalk + frontSit, -flyFlutter - 0.38 * flyBlend, flyBlend);
  rig.legs.bl.rotation.x = lerp(blWalk + backSit, backFly, flyBlend);
  rig.legs.br.rotation.x = lerp(brWalk + backSit, 0.56 * flyBlend + flyFlutter, flyBlend);

  // Cute expressive head tilt, curiosity & Photo Mode camera charm
  const idleCuriousTilt = Math.sin(t * 1.45) * 0.14 * sitBlend * (1 - curlBlend * 0.6);
  const photoTilt = isPhoto ? (0.14 + Math.sin(t * 1.7) * 0.05) : 0;
  const idleLookYaw = Math.sin(t * 0.85) * 0.18 * sitBlend * (isPhoto ? 0.18 : 1);
  const headBob = -Math.sin(motion.gait * 2) * 0.05 * moveBlend;
  const sitCounterPitch = 0.18 * sitBlend + (isPhoto ? -0.10 : 0) + 0.14 * curlBlend - 0.22 * flyBlend;

  rig.headPivot.rotation.x = headBob + sitCounterPitch;
  rig.headPivot.rotation.y = idleLookYaw - 0.18 * curlBlend;
  rig.headPivot.rotation.z = isPhoto ? photoTilt : idleCuriousTilt;

  // Lively ear twitches
  const twitchPulse = Math.pow(Math.max(0, Math.sin(t * 2.1) * Math.sin(t * 6.3)), 8);
  for (let i = 0; i < rig.ears.length; i++) {
    const e = rig.ears[i];
    const twitch = (i === 0 ? twitchPulse : 0) * 0.26 * e.side;
    const windBack = -0.22 * (gallop * moveBlend + flyBlend * 0.7);
    e.pivot.rotation.z = e.baseZ + twitch + Math.sin(motion.gait) * 0.05 * moveBlend * e.side;
    e.pivot.rotation.x = (rig.id === 'shiba' ? 0.24 : 0.08) + windBack;
  }

  // Expressive tail wagging / swishing
  const wagFreq = isPhoto ? 7.8 : (4.8 + moveBlend * 5.2 + flyBlend * 3.0);
  const wagAmp = curlBlend > 0.5 ? 0.14 : (isPhoto ? 0.42 : 0.26 + moveBlend * 0.24);
  if (rig.tailMode === 'swish') {
    rig.tailPivot.rotation.z = Math.sin(t * (wagFreq * 0.62)) * (wagAmp * 0.85);
    rig.tailPivot.rotation.x = 0.08 + Math.cos(t * 2.2) * 0.08 + 0.45 * curlBlend;
  } else if (rig.tailMode === 'curl') {
    rig.tailPivot.rotation.z = Math.sin(t * (wagFreq * 1.15)) * (wagAmp * 0.72);
    rig.tailPivot.rotation.x = Math.sin(t * wagFreq) * 0.09;
  } else {
    rig.tailPivot.rotation.y = Math.sin(t * wagFreq) * wagAmp;
    rig.tailPivot.rotation.x = 0.10 + Math.abs(Math.sin(t * wagFreq)) * 0.14;
  }

  // Contact shadow fades smoothly when airborne with jetpack
  if (rig.shadowDisc) {
    rig.shadowDisc.visible = flyBlend < 0.78;
    const shScale = clamp(1 - hopY * 1.2 - flyBlend * 0.5, 0.45, 1.05);
    rig.shadowDisc.scale.set(shScale, shScale, 1);
    rig.shadowDisc.material.opacity = clamp(0.88 * (1 - flyBlend) * (1 - hopY * 1.1), 0, 0.9);
  }
}

// ---------------------------------------------------------------------------
// Apple Light Companion Selector Sheet
// ---------------------------------------------------------------------------
function injectPickerCSS() {
  if (typeof document === 'undefined' || document.getElementById('dfPetPickerCSS')) return;
  const style = document.createElement('style');
  style.id = 'dfPetPickerCSS';
  style.textContent = PET_PICKER_CSS;
  document.head.appendChild(style);
}

function renderPickerCards() {
  if (!pickerDialog) return;
  const body = pickerDialog.querySelector('.petBody');
  if (!body) return;

  body.replaceChildren(
    ...PET_CATALOG.map((pet) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'petCard';
      btn.dataset.petId = pet.id;
      const isSelected = activeId === pet.id;
      btn.setAttribute('aria-pressed', String(isSelected));
      const traitsHtml = pet.traits.map((tr) => `<span>${tr}</span>`).join('');
      btn.innerHTML = `
        <div class="petIconBox">
          ${pet.svg}
          <i class="petSwatchDot" style="--pet-swatch:${pet.swatch}"></i>
        </div>
        <div class="petInfo">
          <div class="petTitleRow">
            <strong>${pet.name}</strong>
            <span class="petBadge">${isSelected ? '当前随行' : '选择'}</span>
          </div>
          <div class="petRole">${pet.role}</div>
          <div class="petDesc">${pet.desc}</div>
          <div class="petTraits">${traitsHtml}</div>
        </div>
      `;
      btn.onclick = () => {
        setCompanion(pet.id);
        renderPickerCards();
      };
      return btn;
    })
  );
}

function ensurePickerDialog() {
  if (pickerDialog || typeof document === 'undefined') return pickerDialog;
  injectPickerCSS();

  const dlg = document.createElement('dialog');
  dlg.id = 'petPickerPanel';
  dlg.className = 'petPickerPanel';
  dlg.innerHTML = `
    <div class="petSheet">
      <div class="petHead">
        <div>
          <h2>萌宠伴行</h2>
          <small>选择一位 3D 小伙伴陪你漫步大丰、河畔垂钓、喷射飞行与拍照合影</small>
        </div>
        <button type="button" class="petClose" aria-label="关闭">${CLOSE_ICON_SVG}</button>
      </div>
      <div class="petBody"></div>
      <div class="petFoot">
        <span class="petFootNote">选择会自动保存，随时可切换伙伴</span>
        <button type="button" class="petDoneBtn">确认随行</button>
      </div>
    </div>
  `;

  dlg.querySelector('.petClose').onclick = () => closePetPicker();
  dlg.querySelector('.petDoneBtn').onclick = () => closePetPicker();
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) closePetPicker();
  });
  dlg.addEventListener('close', () => {
    deps.onClose?.();
  });

  document.body.appendChild(dlg);
  pickerDialog = dlg;
  return dlg;
}

// ---------------------------------------------------------------------------
// Public API Exports
// ---------------------------------------------------------------------------
export function initCompanion(nextDeps = {}) {
  deps = { ...deps, ...nextDeps };
  ensureContainer();
  activeId = loadStoredPetId();
  applyActiveRigVisibility();
  return companionState();
}

function applyActiveRigVisibility() {
  for (const [id, rig] of rigCache.entries()) {
    rig.root.visible = id === activeId;
  }
  if (activeId === 'none') {
    activeRig = null;
    return;
  }
  activeRig = getOrCreateRig(activeId);
  if (activeRig) {
    activeRig.root.visible = true;
    activeRig.root.position.set(motion.x, motion.y, motion.z);
    activeRig.root.rotation.y = motion.yaw;
  }
}

export function setCompanion(id) {
  const nextId = PET_IDS.has(id) ? id : 'milu';
  const changed = nextId !== activeId;
  activeId = nextId;
  saveStoredPetId(activeId);
  ensureContainer();
  applyActiveRigVisibility();

  const meta = PET_CATALOG.find((c) => c.id === activeId);
  if (changed && meta) {
    if (activeId === 'none') {
      deps.toast?.('萌宠已回到大丰驿站休息', 1300);
    } else {
      deps.toast?.(`已切换随行伙伴 · ${meta.name}`, 1400);
    }
  }
  deps.dirty?.();
  return companionState();
}

export function openPetPicker() {
  const dlg = ensurePickerDialog();
  if (!dlg) return false;
  renderPickerCards();
  if (!dlg.open) dlg.showModal();
  deps.onOpen?.();
  return true;
}

export function closePetPicker() {
  if (!pickerDialog) return false;
  if (pickerDialog.open) pickerDialog.close();
  return true;
}

export function petModalOpen() {
  return !!pickerDialog?.open;
}

export function companionState() {
  const meta = PET_CATALOG.find((c) => c.id === activeId) || PET_CATALOG[0];
  return {
    id: activeId,
    name: meta.name,
    role: meta.role,
    active: activeId !== 'none',
    mode: motion.modeLabel,
    position: { x: motion.x, y: motion.y, z: motion.z },
    catalog: PET_CATALOG.map(({ id, name, role, desc, traits, swatch }) => ({
      id,
      name,
      role,
      desc,
      traits,
      swatch,
    })),
  };
}

export function companionFrame(dt = 0.016, p = null, drive = null, sim = null, inPhotoMode = false) {
  ensureContainer();
  if (activeId === 'none' || !p) {
    if (activeRig) activeRig.root.visible = false;
    return;
  }
  if (!activeRig || activeRig.id !== activeId) {
    applyActiveRigVisibility();
  }
  if (!activeRig) return;

  const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0.001, 0.05);
  motion.elapsed += safeDt;

  const mode = drive?.mode ?? 0;
  const isJetpack = mode === 5;
  const isClosedVehicle = (mode === 2 || mode === 3) && !inPhotoMode;
  const isPhoto = Boolean(inPhotoMode || deps.isPhotoMode?.());
  const isFishing = Boolean(p.fishing || deps.isFishing?.());
  const isClimbing = Boolean(p.climbing);

  if (isClosedVehicle) {
    activeRig.root.visible = false;
    motion.modeLabel = 'stowed';
    return;
  }
  activeRig.root.visible = true;

  // Player heading & world basis (+fwd = (sin h, -cos h), +right = (cos h, sin h))
  const heading = (mode === 1 || mode === 4)
    ? (drive?.heading ?? p.yaw ?? 0)
    : (p.climbing?.heading ?? p.yaw ?? 0);
  const fwdX = Math.sin(heading);
  const fwdZ = -Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = Math.sin(heading);

  const playerBaseY = terrainY(p.x, p.z) + (p.h || 0);

  let tx = p.x + rightX * 1.12 - fwdX * 0.84;
  let tz = p.z + rightZ * 1.12 - fwdZ * 0.84;
  let ty = sampleGroundY(tx, tz, p.h || 0);
  let targetYaw = Math.atan2(fwdX, fwdZ);
  let wantSit = false;
  let wantCurl = false;

  if (isPhoto) {
    // Photogenic spot right beside the player's feet facing the camera for 人宠合照!
    const camPos = deps.cam?.position || defaultCam?.position;
    let toCamX = -fwdX;
    let toCamZ = -fwdZ;
    if (camPos) {
      const dx = camPos.x - p.x;
      const dz = camPos.z - p.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.05) {
        toCamX = dx / len;
        toCamZ = dz / len;
      }
    }
    const camRightX = toCamZ;
    const camRightZ = -toCamX;
    tx = p.x + camRightX * 0.78 + toCamX * 0.30;
    tz = p.z + camRightZ * 0.78 + toCamZ * 0.30;

    if (isJetpack) {
      ty = playerBaseY + 0.56 + Math.sin(motion.elapsed * 3.4) * 0.06;
    } else {
      const sampledY = sampleGroundY(tx, tz, p.h || 0);
      ty = Math.abs(sampledY - playerBaseY) > 0.65 ? playerBaseY : sampledY;
      wantSit = true;
    }
    targetYaw = camPos
      ? Math.atan2(camPos.x - tx, camPos.z - tz)
      : Math.atan2(toCamX, toCamZ);
    motion.modeLabel = 'photo';
  } else if (isJetpack) {
    // Mini-thruster aerial co-flying beside and slightly above the player!
    tx = p.x + rightX * 1.18 - fwdX * 0.76;
    tz = p.z + rightZ * 1.18 - fwdZ * 0.76;
    ty = playerBaseY + 0.58 + Math.sin(motion.elapsed * 3.2) * 0.08;
    const vLen = Math.hypot(p.vx || 0, p.vz || 0);
    targetYaw = vLen > 0.8 ? Math.atan2(p.vx, p.vz) : Math.atan2(fwdX, fwdZ);
    motion.modeLabel = 'jetpack';
  } else if (isFishing) {
    // Curl cozily beside the angler facing the water
    tx = p.x + rightX * 0.92 + fwdX * 0.24;
    tz = p.z + rightZ * 0.92 + fwdZ * 0.24;
    const sampledY = sampleGroundY(tx, tz, p.h || 0);
    ty = Math.abs(sampledY - playerBaseY) > 0.65 ? playerBaseY : sampledY;
    targetYaw = Math.atan2(fwdX - rightX * 0.18, fwdZ - rightZ * 0.18);
    wantSit = true;
    wantCurl = true;
    motion.modeLabel = 'fishing';
  } else {
    // Standard 1.4m offset following (walking, sprinting, climbing, biking/moto)
    const rideExtra = (mode === 1 || mode === 4) ? 1.12 : 1.0;
    tx = p.x + rightX * (1.12 * rideExtra) - fwdX * (0.84 * rideExtra);
    tz = p.z + rightZ * (1.12 * rideExtra) - fwdZ * (0.84 * rideExtra);
    const sampledY = sampleGroundY(tx, tz, p.h || 0);
    if (isClimbing) {
      ty = Math.max(sampledY, playerBaseY - 0.12);
    } else if ((p.h || 0) > 0.45 && Math.abs(sampledY - playerBaseY) > 1.2) {
      ty = playerBaseY;
    } else {
      ty = sampledY;
    }
    motion.modeLabel = 'follow';
  }

  // Snap smoothly on first spawn or after long-distance teleport / fast travel
  const distToTarget = Math.hypot(tx - motion.x, tz - motion.z);
  if (!motion.spawned || distToTarget > 28) {
    motion.spawned = true;
    motion.x = tx;
    motion.y = ty;
    motion.z = tz;
    motion.vx = 0;
    motion.vz = 0;
    motion.yaw = targetYaw;
  } else {
    // Critically damped spring pursuit
    const stiffness = isPhoto ? 56 : (isJetpack ? 36 : 26);
    const damping = isPhoto ? 14 : (isJetpack ? 10 : 9.2);
    const ax = (tx - motion.x) * stiffness - motion.vx * damping;
    const az = (tz - motion.z) * stiffness - motion.vz * damping;
    motion.vx += ax * safeDt;
    motion.vz += az * safeDt;

    const maxSpd = isJetpack ? 26 : ((mode === 1 || mode === 4) ? 18 : 11.5);
    const curSpd = Math.hypot(motion.vx, motion.vz);
    if (curSpd > maxSpd) {
      const s = maxSpd / curSpd;
      motion.vx *= s;
      motion.vz *= s;
    }

    motion.x += motion.vx * safeDt;
    motion.z += motion.vz * safeDt;

    // Smooth vertical grounding / hovering
    const groundAtCur = isJetpack
      ? ty
      : (isPhoto || isFishing)
        ? ty
        : sampleGroundY(motion.x, motion.z, p.h || 0);
    const finalTargetY = (!isJetpack && Math.abs(groundAtCur - ty) > 1.5) ? ty : groundAtCur;
    const yEase = 1 - Math.exp(-safeDt * (isJetpack ? 8.5 : 14));
    motion.y = lerp(motion.y, finalTargetY, yEase);
  }

  motion.speed = Math.hypot(motion.vx, motion.vz);
  const playerHorizSpeed = Math.hypot(p.vx || 0, p.vz || 0);
  const moving = motion.speed > 0.24 && distToTarget > 0.14;

  // Heading update: face travel vector while running, face desired pose heading when arrived
  let desiredYaw = targetYaw;
  if (moving && !isPhoto) {
    desiredYaw = Math.atan2(motion.vx, motion.vz);
  } else if (!isPhoto && !isJetpack && !isFishing && motion.idleTime > 1.2) {
    // When sitting idly, gently angle toward the player!
    const toPX = p.x - motion.x;
    const toPZ = p.z - motion.z;
    if (Math.hypot(toPX, toPZ) > 0.2) {
      desiredYaw = Math.atan2(toPX, toPZ);
    }
  }
  const yawDiff = wrapAngle(desiredYaw - motion.yaw);
  motion.yaw = wrapAngle(motion.yaw + yawDiff * (1 - Math.exp(-safeDt * (isPhoto ? 12 : 9.5))));

  // Idle timer for automatic sitting transition
  if (!moving && playerHorizSpeed < 0.22 && !isJetpack) {
    motion.idleTime += safeDt;
  } else {
    motion.idleTime = 0;
  }

  const shouldSit = !isJetpack && (wantSit || (motion.idleTime > 1.05 && distToTarget < 0.42));
  const shouldCurl = !isJetpack && wantCurl && distToTarget < 0.55;

  const sitAlpha = 1 - Math.exp(-safeDt * 6.5);
  motion.sitBlend = lerp(motion.sitBlend, shouldSit ? 1 : 0, sitAlpha);
  motion.curlBlend = lerp(motion.curlBlend, shouldCurl ? 1 : 0, 1 - Math.exp(-safeDt * 5.0));
  motion.flyBlend = lerp(motion.flyBlend, isJetpack ? 1 : 0, 1 - Math.exp(-safeDt * 7.5));

  if (motion.sitBlend > 0.65 && motion.modeLabel === 'follow') {
    motion.modeLabel = 'sit';
  }

  // Joyful empathetic little hop when player jumps
  const playerAir = Boolean(p.air && !isJetpack && !isClimbing && mode === 0);
  if (playerAir && !motion.wasPlayerAir && motion.hopTimer <= 0) {
    motion.hopTimer = 0.42;
  }
  motion.wasPlayerAir = playerAir;
  let hopY = 0;
  if (motion.hopTimer > 0) {
    motion.hopTimer = Math.max(0, motion.hopTimer - safeDt);
    const u = 1 - motion.hopTimer / 0.42;
    hopY = Math.sin(u * PI) * 0.20;
  }

  // Advance quadruped gait phase
  if (motion.speed > 0.16 && !isJetpack) {
    motion.gait += safeDt * (4.6 + motion.speed * 2.15);
  }

  // Apply world transform & rig animation
  activeRig.root.position.set(motion.x, motion.y, motion.z);
  activeRig.root.rotation.y = motion.yaw;

  const bank = clamp(yawDiff * 1.4, -0.75, 0.75);
  animateCompanionRig(activeRig, safeDt, {
    speed: motion.speed,
    sitBlend: motion.sitBlend,
    curlBlend: motion.curlBlend,
    flyBlend: motion.flyBlend,
    isPhoto,
    bank,
    hopY,
  });

  // Subtle night ambient tint boost isn't needed with standard PBR lights; sim kept for future weather cues
  void sim;
}
