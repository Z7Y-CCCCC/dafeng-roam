// Aerial Jetpack Flight Dynamics (mode === 5)
// Intuitive 360° camera-relative flight, effortless auto-hover stabilization,
// regenerating afterburner turbo gauge, altitude-aware building collision,
// and cushion-braked soft landing.
import { clamp, collisions } from './layout.js';
import { bin, withinSchool, norm } from './town.js';

const CRUISE_SPEED = 18.0;     // ~65 km/h
const BOOST_SPEED = 34.0;      // ~122 km/h
const CLIMB_SPEED = 14.0;      // +14 m/s climb
const BOOST_CLIMB = 16.5;      // +16.5 m/s boosted climb
const DESCEND_SPEED = 12.0;    // -12 m/s controlled descent
const CEILING_H = 165.0;       // 165 m above datum
const SOFT_CEILING = 158.0;

// Generous world flight boundaries inside terrainGrid.json extent
const MAIN_MIN_X = -3920;
const MAIN_MAX_X = 6820;
const MAIN_MIN_Z = -7300;
const MAIN_MAX_Z = 4560;
const ENCLAVE_MIN_X = -4100;
const ENCLAVE_MAX_X = 28600;

export function createJetpackState() {
  return {
    vx: 0,
    vy: 0,
    vz: 0,
    altitude: 0,
    floor: 0,
    airborne: false,
    fuel: 100,
    boosting: false,
    boostLockedOut: false,
    boostBlend: 0,
    surgeTime: 0,
    throttle: 0,
    climb: 0,
    bank: 0,
    pitch: 0,
    hoverPhase: 0,
    landing: false,
    landedJustNow: false,
    speed: 0,
    hSpeed: 0,
    stepDist: 0,
    fovBoost: 0,
    enclaveMode: false,
  };
}

export function resetJetpack(jp) {
  if (!jp) return;
  jp.vx = 0;
  jp.vy = 0;
  jp.vz = 0;
  jp.altitude = 0;
  jp.floor = 0;
  jp.airborne = false;
  jp.fuel = 100;
  jp.boosting = false;
  jp.boostLockedOut = false;
  jp.boostBlend = 0;
  jp.surgeTime = 0;
  jp.throttle = 0;
  jp.climb = 0;
  jp.bank = 0;
  jp.pitch = 0;
  jp.hoverPhase = 0;
  jp.landing = false;
  jp.landedJustNow = false;
  jp.speed = 0;
  jp.hSpeed = 0;
  jp.stepDist = 0;
  jp.fovBoost = 0;
  jp.enclaveMode = false;
}

// Altitude-aware horizontal collision:
// - Grounded/skimming (h <= floor + 0.45): full ground collision (walls, curbs, pools).
// - Airborne below rooftops: only solid building volumes up to their roof height.
// - Above roofs & over water/trees/roads: completely unobstructed skyline flight!
function aerialBlocked(x, z, h, floor, collidesFn) {
  const r = 0.36;
  if (h <= floor + 0.45) {
    return typeof collidesFn === 'function' ? collidesFn(x, z, h, r) : false;
  }
  // Campus solid buildings/walls respect actual top/base heights (skip water pools when airborne)
  if (withinSchool(x, z)) {
    for (let i = 0; i < collisions.length; i++) {
      const a = collisions[i];
      if (h > a.top - 0.05 || h + 1.65 < a.base) continue;
      const dx = Math.abs(x - a.x);
      const dz = Math.abs(z - a.z);
      if (a.r) {
        if (dx * dx + dz * dz < (a.r + r) * (a.r + r)) return true;
      } else if (dx < a.a + r && dz < a.b + r) {
        return true;
      }
    }
    return false;
  }
  // City skyline buildings: only block when below actual roof height (a.h)
  const cell = bin(x, z);
  const bldgs = cell?.buildings;
  if (bldgs) {
    for (let i = 0; i < bldgs.length; i++) {
      const b = bldgs[i];
      const roof = Number.isFinite(b.h) ? b.h : 12;
      if (h >= roof - 0.1) continue;
      if (Math.abs(x - b.x) < b.w * 0.5 + r && Math.abs(z - b.z) < b.d * 0.5 + r) {
        return true;
      }
    }
  }
  return false;
}

export function jetpackStep(p, q, dt, input, groundHeightFn, collidesFn) {
  const jp = q.jetpack || (q.jetpack = createJetpackState());
  const safeDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.08);
  jp.landedJustNow = false;
  jp.stepDist = 0;

  if (safeDt <= 0) return jp;

  const sampleGround = typeof groundHeightFn === 'function' ? groundHeightFn : () => 0;
  const fwdRaw = clamp(Number(input?.fwd) || 0, -1, 1);
  const rightRaw = clamp(Number(input?.right) || 0, -1, 1);
  const ascend = Boolean(input?.ascend);
  const descend = Boolean(input?.descend);
  const boostReq = Boolean(input?.boost);
  const lookYaw = Number.isFinite(input?.lookYaw) ? input.lookYaw : (p.yaw || 0);

  // Detect if launched inside a remote enclave (e.g. Nanyang east enclave)
  if (!jp.enclaveMode && p.x > MAIN_MAX_X + 200) {
    jp.enclaveMode = true;
  }

  // Pressing Space aborts an in-progress Z auto-landing immediately
  if (ascend && jp.landing) {
    jp.landing = false;
  }

  // ── 1. Regenerating Afterburner Turbo Gauge ──
  if (jp.surgeTime > 0) {
    jp.surgeTime = Math.max(0, jp.surgeTime - safeDt);
  }
  if (jp.fuel >= 9) {
    jp.boostLockedOut = false;
  }
  const wantsBoost = (boostReq && !jp.boostLockedOut && jp.fuel > 0.5) || jp.surgeTime > 0;
  const activeBoost = wantsBoost && !jp.landing;
  jp.boosting = activeBoost;

  if (activeBoost && jp.surgeTime <= 0) {
    jp.fuel = Math.max(0, jp.fuel - 18.0 * safeDt);
    if (jp.fuel <= 0.4) {
      jp.boostLockedOut = true;
      jp.boosting = false;
    }
  } else if (!activeBoost) {
    jp.fuel = Math.min(100, jp.fuel + 26.0 * safeDt);
  }

  jp.boostBlend += ((jp.boosting ? 1 : 0) - jp.boostBlend) * (1 - Math.exp(-safeDt * 7.5));
  if (jp.boostBlend < 0.002) jp.boostBlend = 0;

  // ── 2. Camera-Relative Horizontal Flight Velocity ──
  let fwd = fwdRaw;
  let right = rightRaw;
  const mag = Math.hypot(fwd, right);
  if (mag > 1) {
    fwd /= mag;
    right /= mag;
  }

  const maxH = CRUISE_SPEED + (BOOST_SPEED - CRUISE_SPEED) * jp.boostBlend;
  const moveScale = jp.landing ? 0.35 : 1.0;
  const sinY = Math.sin(lookYaw);
  const cosY = Math.cos(lookYaw);

  // Forward = (+sinY, -cosY), Right = (+cosY, +sinY)
  const targetVx = (sinY * fwd + cosY * right) * maxH * moveScale;
  const targetVz = (-cosY * fwd + sinY * right) * maxH * moveScale;

  const hasMoveInput = mag > 0.04;
  const hRate = hasMoveInput ? (jp.boosting ? 5.2 : 4.6) : 4.2;
  const hAlpha = 1 - Math.exp(-safeDt * hRate);
  jp.vx += (targetVx - jp.vx) * hAlpha;
  jp.vz += (targetVz - jp.vz) * hAlpha;
  if (!hasMoveInput && jp.vx * jp.vx + jp.vz * jp.vz < 0.0025) {
    jp.vx = 0;
    jp.vz = 0;
  }

  // ── 3. Vertical Flight & Auto-Hover Stabilization ──
  const floorNow = sampleGround(p.x, p.z, p.h);
  const altNow = Math.max(0, p.h - floorNow);
  jp.floor = floorNow;
  jp.hoverPhase += safeDt * 2.4;

  let targetVy = 0;
  let vRate = 5.6;

  if (jp.landing) {
    // Smooth rapid descent with pillow-soft cushion braking near touchdown
    const cushion = altNow < 1.5 ? 1.15 : altNow < 6.0 ? 1.15 + ((altNow - 1.5) / 4.5) * 8.8 : 11.5;
    targetVy = -cushion;
    vRate = 6.8;
  } else if (ascend && !descend) {
    const rawClimb = CLIMB_SPEED + (BOOST_CLIMB - CLIMB_SPEED) * jp.boostBlend;
    // Softly taper climb rate as approaching 165m flight ceiling
    const ceilingFactor = p.h >= SOFT_CEILING
      ? clamp((CEILING_H - p.h) / (CEILING_H - SOFT_CEILING), 0, 1)
      : 1;
    targetVy = rawClimb * ceilingFactor;
    vRate = 6.2;
  } else if (descend && !ascend) {
    // Automatic soft landing cushion near ground/rooftops
    const cushion = altNow < 5.0
      ? 2.0 + (altNow / 5.0) * (DESCEND_SPEED - 2.0)
      : DESCEND_SPEED;
    targetVy = -cushion;
    vRate = 6.4;
  } else {
    // Auto-hover stabilization: zero-drift buoyant float in mid-air
    if (altNow > 0.25) {
      // Gentle harmonic float (+0.08 * sin(t * 2.4) => derivative = 0.192 * cos(t * 2.4))
      targetVy = 0.08 * 2.4 * Math.cos(jp.hoverPhase);
      vRate = 5.4;
    } else if (altNow > 0.02) {
      targetVy = -Math.min(1.6, altNow * 3.5);
      vRate = 8.0;
    } else {
      targetVy = 0;
      vRate = 10.0;
    }
  }

  jp.vy += (targetVy - jp.vy) * (1 - Math.exp(-safeDt * vRate));

  // ── 4. Integrate Position with Safe World Bounds & Altitude-Aware Collision ──
  const oldX = p.x;
  const oldZ = p.z;
  const oldH = p.h;

  const minX = jp.enclaveMode ? ENCLAVE_MIN_X : MAIN_MIN_X;
  const maxX = jp.enclaveMode ? ENCLAVE_MAX_X : MAIN_MAX_X;

  let nextX = clamp(p.x + jp.vx * safeDt, minX, maxX);
  let nextZ = clamp(p.z + jp.vz * safeDt, MAIN_MIN_Z, MAIN_MAX_Z);

  if (nextX !== p.x + jp.vx * safeDt) jp.vx = 0;
  if (nextZ !== p.z + jp.vz * safeDt) jp.vz = 0;

  // Axis-separated horizontal collision check so grazing a building wall glides smoothly
  if (nextX !== p.x && !aerialBlocked(nextX, p.z, p.h, floorNow, collidesFn)) {
    p.x = nextX;
  } else if (nextX !== p.x) {
    jp.vx *= 0.25;
  }

  if (nextZ !== p.z && !aerialBlocked(p.x, nextZ, p.h, floorNow, collidesFn)) {
    p.z = nextZ;
  } else if (nextZ !== p.z) {
    jp.vz *= 0.25;
  }

  // Vertical integration & hard floor/ceiling safety
  const newFloor = sampleGround(p.x, p.z, p.h);
  let nextH = p.h + jp.vy * safeDt;
  if (nextH > CEILING_H) {
    nextH = CEILING_H;
    if (jp.vy > 0) jp.vy = 0;
  }
  if (nextH <= newFloor) {
    nextH = newFloor;
    if (jp.vy < 0) jp.vy = 0;
  }

  p.h = nextH;
  jp.floor = newFloor;
  jp.altitude = Math.max(0, p.h - newFloor);
  jp.airborne = jp.altitude > 0.25;

  // Complete Z auto-landing once feet touch down cleanly
  if (jp.landing && jp.altitude <= 0.08) {
    jp.landing = false;
    jp.landedJustNow = true;
    jp.vx = 0;
    jp.vy = 0;
    jp.vz = 0;
    p.h = newFloor;
    jp.altitude = 0;
    jp.airborne = false;
  }

  // ── 5. Telemetry, Heading, Smooth Aerial Banking & Pitch ──
  const dx = p.x - oldX;
  const dz = p.z - oldZ;
  const dh = p.h - oldH;
  jp.stepDist = Math.hypot(dx, dz, dh);
  jp.hSpeed = Math.hypot(jp.vx, jp.vz);
  jp.speed = Math.hypot(jp.vx, jp.vy, jp.vz);

  p.vx = jp.vx;
  p.vy = jp.vy;
  p.vz = jp.vz;
  p.air = jp.airborne;
  p.walking = false;
  p.run = false;

  // Heading tracks camera lookYaw smoothly so character & minimap stay cohesive
  const yawDelta = norm(lookYaw - q.heading);
  q.heading = norm(q.heading + yawDelta * (1 - Math.exp(-safeDt * 12)));
  p.yaw = lookYaw;

  // Local-space velocity components relative to lookYaw for natural lean & bank
  const localFwd = jp.vx * sinY - jp.vz * cosY;
  const localRight = jp.vx * cosY + jp.vz * sinY;

  // Positive pitch = forward dive lean during forward flight/boost
  const targetPitch = clamp(
    (localFwd / BOOST_SPEED) * 0.42 + jp.boostBlend * 0.14 - (jp.vy > 2 ? 0.08 : 0),
    -0.22,
    0.46
  );
  // Negative bank = lean right when strafing right / turning clockwise
  const targetBank = clamp(
    -(localRight / CRUISE_SPEED) * 0.34 - clamp(yawDelta * 0.45, -0.22, 0.22),
    -0.44,
    0.44
  );

  const attAlpha = 1 - Math.exp(-safeDt * 7.5);
  jp.pitch += (targetPitch - jp.pitch) * attAlpha;
  jp.bank += (targetBank - jp.bank) * attAlpha;

  const targetClimb = ascend ? 1 : descend ? -1 : clamp(jp.vy / CLIMB_SPEED, -1, 1);
  jp.climb += (targetClimb - jp.climb) * (1 - Math.exp(-safeDt * 8.5));

  const targetThrottle = jp.landing
    ? 0.28
    : clamp(
        (jp.airborne ? 0.30 : 0.06) +
          (jp.hSpeed / CRUISE_SPEED) * 0.38 +
          (ascend ? 0.38 : 0) +
          jp.boostBlend * 0.42 -
          (descend ? 0.16 : 0),
        0,
        1
      );
  jp.throttle += (targetThrottle - jp.throttle) * (1 - Math.exp(-safeDt * 9.0));

  const targetFov = jp.boostBlend * 9.5 + clamp((jp.hSpeed - 12) / 22, 0, 1) * 3.5;
  jp.fovBoost += (targetFov - jp.fovBoost) * (1 - Math.exp(-safeDt * 6.5));

  return jp;
}
