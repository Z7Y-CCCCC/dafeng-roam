// Procedural Coastal-Aerospace Twin-Thruster Jetpack 3D Model
// Pearl-white & deep-ocean-teal contoured dual pods, gold/cyan arc core,
// deployable swept aero-wings, gimbaled titanium nozzles, dynamic 3-layer flame plumes,
// and 24 pooled zero-GC exhaust trail particles.
import { T, canvas } from './gfx.js';
import { clamp, TAU } from './layout.js';

const TRAIL_COUNT = 24;

function makePuffTexture() {
  const c = canvas(64, 64, (g, w, h) => {
    const grad = g.createRadialGradient(w * 0.5, h * 0.5, 2, w * 0.5, h * 0.5, w * 0.5);
    grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
    grad.addColorStop(0.28, 'rgba(220,248,255,0.72)');
    grad.addColorStop(0.62, 'rgba(130,210,235,0.26)');
    grad.addColorStop(1.0, 'rgba(60,120,160,0.0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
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

function makeFlameCone(radiusTop, radiusBottom, height, segs = 14) {
  const geo = new T.CylinderGeometry(radiusTop, radiusBottom, height, segs, 1, true);
  // Pivot at the top nozzle lip so scaling Y stretches cleanly downward (-Y)
  geo.translate(0, -height * 0.5, 0);
  return geo;
}

export function createJetpackModel() {
  const group = new T.Group();
  group.name = 'aerospace jetpack';

  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = (g) => { geometries.push(g); return g; };
  const trackMat = (m) => { materials.push(m); return m; };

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
    color: 0x70f6ff,
    transparent: true,
    opacity: 0.9,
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

  // ── 3. Contoured Dual Fuel Pods + Twin Gimbaled Rocket Nozzles ──
  const podMainGeo = trackGeo(new T.CylinderGeometry(0.052, 0.048, 0.25, 18));
  const podNoseGeo = trackGeo(new T.SphereGeometry(0.052, 16, 12, 0, TAU, 0, Math.PI * 0.55));
  const podLowerGeo = trackGeo(new T.CylinderGeometry(0.048, 0.036, 0.068, 16));
  const bandGoldGeo = trackGeo(new T.TorusGeometry(0.0525, 0.0046, 8, 20));
  const bandCyanGeo = trackGeo(new T.TorusGeometry(0.0512, 0.0034, 8, 20));
  const nozzleBellGeo = trackGeo(new T.CylinderGeometry(0.024, 0.042, 0.072, 16, 1, true));
  const nozzleCollarGeo = trackGeo(new T.TorusGeometry(0.031, 0.0055, 8, 16));
  const nozzleCoreGeo = trackGeo(new T.CircleGeometry(0.028, 16));
  const finGeo = trackGeo(new T.BoxGeometry(0.01, 0.14, 0.048));

  // Shared flame plume geometries (per-nozzle meshes share geometries, own dynamic materials/scales)
  const outerFlameGeo = trackGeo(makeFlameCone(0.034, 0.004, 0.42, 14));
  const midFlameGeo = trackGeo(makeFlameCone(0.023, 0.003, 0.34, 12));
  const coreFlameGeo = trackGeo(makeFlameCone(0.013, 0.001, 0.24, 10));
  const diamondGeo = trackGeo(new T.OctahedronGeometry(0.015, 0));

  const outerFlameMat = trackMat(new T.MeshBasicMaterial({
    color: 0xff8c2b,
    transparent: true,
    opacity: 0.62,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  }));
  const midFlameMat = trackMat(new T.MeshBasicMaterial({
    color: 0x3ef2ff,
    transparent: true,
    opacity: 0.78,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  }));
  const coreFlameMat = trackMat(new T.MeshBasicMaterial({
    color: 0xf4ffff,
    transparent: true,
    opacity: 0.94,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  }));
  const diamondMat = trackMat(new T.MeshBasicMaterial({
    color: 0xfff2c6,
    transparent: true,
    opacity: 0.0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  }));

  const nozzles = [];
  const flames = [];
  const wings = [];

  for (const side of [-1, 1]) {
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
    // Slight natural rearward angle (+Z) for balanced thrust silhouette
    nozzlePivot.rotation.x = 0.14;
    podGroup.add(nozzlePivot);

    const collar = new T.Mesh(nozzleCollarGeo, matGold);
    collar.rotation.x = Math.PI * 0.5;
    nozzlePivot.add(collar);

    const bell = new T.Mesh(nozzleBellGeo, matTitanium);
    bell.position.y = -0.036;
    nozzlePivot.add(bell);

    const plasmaRing = new T.Mesh(nozzleCoreGeo, matNozzleGlow);
    plasmaRing.rotation.x = Math.PI * 0.5;
    plasmaRing.position.y = -0.055;
    nozzlePivot.add(plasmaRing);

    // ── Dynamic Layered Flame Plume ──
    const plume = new T.Group();
    plume.position.set(0, -0.066, 0);
    nozzlePivot.add(plume);

    const outerMesh = new T.Mesh(outerFlameGeo, outerFlameMat);
    const midMesh = new T.Mesh(midFlameGeo, midFlameMat);
    const coreMesh = new T.Mesh(coreFlameGeo, coreFlameMat);

    const d1 = new T.Mesh(diamondGeo, diamondMat);
    d1.position.y = -0.14;
    d1.scale.set(0.85, 2.2, 0.85);
    const d2 = new T.Mesh(diamondGeo, diamondMat);
    d2.position.y = -0.32;
    d2.scale.set(0.65, 1.8, 0.65);

    plume.add(outerMesh, midMesh, coreMesh, d1, d2);
    nozzles.push({ side, pivot: nozzlePivot, tipLocal: new T.Vector3(0, -0.08, 0) });
    flames.push({ plume, outerMesh, midMesh, coreMesh, d1, d2 });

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

  // ── 6. Pooled Procedural Exhaust Trail Particles (Zero-GC Ring Buffer) ──
  const trailGroup = new T.Group();
  trailGroup.name = 'jetpack exhaust trail';
  const puffTex = makePuffTexture();
  textures.push(puffTex);

  const particles = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    const pMat = trackMat(new T.SpriteMaterial({
      map: puffTex,
      color: 0x8ef4ff,
      transparent: true,
      opacity: 0,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }));
    const sprite = new T.Sprite(pMat);
    sprite.visible = false;
    trailGroup.add(sprite);
    particles.push({
      sprite,
      mat: pMat,
      age: 99,
      life: 0.45,
      vx: 0,
      vy: 0,
      vz: 0,
      size0: 0.14,
      size1: 0.55,
      boosted: 0,
    });
  }

  let emitAccum = 0;
  let emitCursor = 0;
  let emitSideIdx = 0;
  let wingAnim = 0.15;

  // Scratch vectors & colors (zero per-frame heap allocation)
  const tmpPos = new T.Vector3();
  const tmpColAmber = new T.Color(0xff9436);
  const tmpColCyan = new T.Color(0x36f0ff);
  const tmpColHot = new T.Color(0xfff4d6);
  const tmpColSmoke = new T.Color(0xbce8f5);
  const tmpColWork = new T.Color();

  function computeNozzleWorldPos(side, worldPose, out) {
    // Local nozzle tip offset in actor space:
    // Mount is at (0, 1.18, 0.145), nozzle offset is (side * 0.118, -0.24, 0.055)
    const lx = side * 0.118;
    const ly = 1.18 - 0.24;
    const lz = 0.145 + 0.055;
    if (worldPose) {
      const yaw = worldPose.yaw || 0;
      const co = Math.cos(yaw);
      const si = Math.sin(yaw);
      // Matches Three.js rotateY(-yaw): x' = lx*co - lz*si, z' = lx*si + lz*co
      out.set(
        worldPose.x + lx * co - lz * si,
        worldPose.y + ly,
        worldPose.z + lx * si + lz * co
      );
      return out;
    }
    const nObj = nozzles[side < 0 ? 0 : 1];
    nObj.pivot.getWorldPosition(out);
    out.y -= 0.06;
    return out;
  }

  function spawnParticle(worldPose, throttle, boostBlend, climb) {
    const p = particles[emitCursor];
    emitCursor = (emitCursor + 1) % TRAIL_COUNT;
    const side = emitSideIdx === 0 ? -1 : 1;
    emitSideIdx = 1 - emitSideIdx;

    computeNozzleWorldPos(side, worldPose, tmpPos);
    const jitter = (emitCursor % 5 - 2) * 0.012;
    p.sprite.position.set(tmpPos.x + jitter, tmpPos.y, tmpPos.z - jitter);
    p.sprite.visible = true;
    p.age = 0;
    p.life = 0.28 + 0.24 * boostBlend + (emitCursor % 3) * 0.04;
    p.boosted = boostBlend;
    p.size0 = 0.13 + 0.08 * throttle + 0.09 * boostBlend;
    p.size1 = 0.42 + 0.28 * throttle + 0.48 * boostBlend;

    // Exhaust shoots downward and slightly backward relative to flight heading
    const yaw = worldPose?.yaw || 0;
    const backX = -Math.sin(yaw);
    const backZ = Math.cos(yaw);
    const jetSpeed = 3.2 + 4.5 * throttle + 6.0 * boostBlend + Math.max(0, climb) * 2.4;
    p.vx = backX * (1.2 + boostBlend * 3.8) + (side * 0.28) + jitter * 6;
    p.vy = -jetSpeed;
    p.vz = backZ * (1.2 + boostBlend * 3.8) - jitter * 6;
    p.sprite.scale.setScalar(p.size0);
    p.mat.opacity = 0.55 + 0.35 * boostBlend;
  }

  function update(dt, state = {}, t = 0, worldPose = null) {
    const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.08);
    const active = state.active !== false;
    const throttle = clamp(state.throttle ?? 0.25, 0, 1);
    const boostBlend = clamp(state.boostBlend ?? 0, 0, 1);
    const climb = clamp(state.climb ?? 0, -1, 1);
    const bank = clamp(state.bank ?? 0, -0.7, 0.7);
    const pitch = clamp(state.pitch ?? 0, -0.6, 0.6);
    const airborne = !!state.airborne;
    const fuel = clamp(state.fuel ?? 100, 0, 100);

    // 1. Deployable Swept Aero-Wings: fold cleanly at rest, unfold heroically in cruise & boost
    const speedRatio = clamp((state.speed || 0) / 26, 0, 1);
    const targetSpread = !active ? 0.05 : clamp(
      (airborne ? 0.36 : 0.12) + speedRatio * 0.32 + boostBlend * 0.58 + Math.max(0, climb) * 0.15,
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
    tmpColWork.copy(tmpColCyan).lerp(tmpColHot, boostBlend * 0.68 + pulse * 0.15);
    matCyanGlow.color.copy(tmpColWork);
    matCoreOrb.color.copy(tmpColHot).lerp(tmpColCyan, 0.35 * (1 - boostBlend));

    for (let i = 0; i < statusBars.length; i++) {
      const thresh = (i + 1) * 30;
      const lit = fuel >= thresh - 15;
      statusBars[i].material.color.setHex(
        boostBlend > 0.25 ? 0xffdc78 : lit ? 0x48f5ff : 0x1d3f4a
      );
    }

    // 3. Gimbaled Rocket Nozzles & Dynamic Layered Flame Plumes
    const flameIntensity = active
      ? (airborne ? Math.max(0.28, throttle) : throttle * 0.65)
      : 0;
    const boostScale = 1 + boostBlend * 1.45 + Math.max(0, climb) * 0.62;
    const flickA = 0.88 + 0.14 * Math.sin(t * 53.7) + 0.08 * Math.cos(t * 89.3);
    const flickB = 0.88 + 0.14 * Math.cos(t * 61.1) + 0.08 * Math.sin(t * 97.7);

    // Shift flame color from warm rocket amber to supersonic cyan-gold during afterburner
    outerFlameMat.color.copy(tmpColAmber).lerp(tmpColCyan, boostBlend * 0.65);
    outerFlameMat.opacity = clamp(flameIntensity * (0.58 + 0.30 * boostBlend), 0, 0.88);
    midFlameMat.color.copy(tmpColCyan).lerp(tmpColHot, boostBlend * 0.45);
    midFlameMat.opacity = clamp(flameIntensity * (0.72 + 0.25 * boostBlend), 0, 0.96);
    coreFlameMat.opacity = clamp(flameIntensity * 0.96, 0, 0.98);
    diamondMat.opacity = clamp((boostBlend * 0.85 + Math.max(0, climb) * 0.4) * flameIntensity, 0, 0.92);
    matNozzleGlow.opacity = clamp(0.25 + flameIntensity * 0.75, 0.12, 1);

    for (let i = 0; i < nozzles.length; i++) {
      const n = nozzles[i];
      const f = flames[i];
      const flk = i === 0 ? flickA : flickB;

      // Subtle thrust-vectoring gimbal into pitch & roll
      n.pivot.rotation.x = 0.12 + pitch * 0.55 + boostBlend * 0.18;
      n.pivot.rotation.z = -n.side * 0.04 + bank * 0.42;

      const showFlame = flameIntensity > 0.03;
      f.plume.visible = showFlame;
      if (showFlame) {
        const lenY = (0.38 + flameIntensity * 0.95) * boostScale * flk;
        const radXZ = (0.72 + flameIntensity * 0.36 + boostBlend * 0.32) * (0.94 + 0.08 * flk);
        f.outerMesh.scale.set(radXZ, lenY, radXZ);
        f.midMesh.scale.set(radXZ * 0.92, lenY * 0.96, radXZ * 0.92);
        f.coreMesh.scale.set(radXZ * 0.88, lenY * 0.92, radXZ * 0.88);
        const showDiamonds = boostBlend > 0.15 || climb > 0.35;
        f.d1.visible = showDiamonds;
        f.d2.visible = showDiamonds && boostBlend > 0.35;
        if (showDiamonds) {
          f.d1.position.y = -0.11 * lenY;
          f.d2.position.y = -0.24 * lenY;
        }
      }
    }

    // 4. Emit & Advance Pooled Exhaust Trail Particles (Zero GC)
    const shouldEmit = active && trailGroup.visible && (airborne || throttle > 0.12);
    if (shouldEmit && safeDt > 0) {
      const rate = 18 + throttle * 22 + boostBlend * 32; // particles/sec
      emitAccum += safeDt * rate;
      let spawned = 0;
      while (emitAccum >= 1 && spawned < 3) {
        emitAccum -= 1;
        spawnParticle(worldPose, throttle, boostBlend, climb);
        spawned++;
      }
      if (emitAccum > 2) emitAccum = 0;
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
      const damp = Math.exp(-safeDt * 3.8);
      p.vx *= damp;
      p.vy *= damp;
      p.vz *= damp;
      p.sprite.position.x += p.vx * safeDt;
      p.sprite.position.y += p.vy * safeDt;
      p.sprite.position.z += p.vz * safeDt;

      const sz = p.size0 + (p.size1 - p.size0) * (1 - (1 - u) * (1 - u));
      p.sprite.scale.setScalar(sz);

      // Color transitions from bright plasma near nozzle -> soft coastal exhaust mist
      if (p.boosted > 0.25) {
        tmpColWork.copy(tmpColCyan).lerp(tmpColSmoke, u);
      } else {
        tmpColWork.copy(tmpColAmber).lerp(tmpColSmoke, clamp(u * 1.4, 0, 1));
      }
      p.mat.color.copy(tmpColWork);
      p.mat.opacity = (1 - u) * (1 - u) * (0.42 + 0.32 * p.boosted);
    }
  }

  function clearTrail() {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      particles[i].sprite.visible = false;
      particles[i].age = 99;
    }
    emitAccum = 0;
  }

  function dispose() {
    clearTrail();
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    for (const tex of textures) tex.dispose();
  }

  return { group, trailGroup, update, clearTrail, dispose };
}
