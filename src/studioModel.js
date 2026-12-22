// Articulated stylized character head asset with refined anime profile rings,
// sculpted diamond-profile Catmull-Rom hair blades, 7 hairstyles, 6 accessories,
// unified NPR shader with anime angel-ring specular, and real-time expressions.
// Units in millimetres, facing local +Z.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { faceMap, defaultLook } from './studioFace.js';

const V = (...p) => new T.Vector3(...p);
const C = c => new T.Color(c);
const pi = Math.PI, tau = 2 * pi;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => C(a).lerp(C(b), k);
const gauss = (x, s) => Math.exp(-x * x / (s * s));
const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

const defaultLight = {
 key: new T.Vector3(-0.38, 0.58, 0.86).normalize(),
 tint: new T.Color(1, 1, 1),
 rim: new T.Color(0.32, 0.50, 0.68)
};

export function studioLight() {
 const l = defaultLight;
 return { key: l.key.clone(), tint: l.tint.clone(), rim: l.rim.clone() };
}

// Unified NPR stylized shader shared across head, neck, collars, hair and accessories.
// skin=true: warm creamy peach-rosy subsurface shadow tint (never muddy grey).
// hair=true: crisp anisotropic anime "angel-ring" crown specular + silk sheen & coastal rim.
export function stylizedMat(options = {}, light = studioLight(), skin = false, hair = false) {
 const m = new T.MeshBasicMaterial({ side: T.DoubleSide, ...options });
 const modeKey = skin ? 'skin' : hair ? 'hair' : 'npr';
 m.customProgramCacheKey = () => `df-studio-${modeKey}-v7`;
 m.onBeforeCompile = shader => {
  shader.uniforms.artLight = { value: light.key };
  shader.uniforms.artFill = { value: light.tint };
  shader.uniforms.artEdge = { value: light.rim };
  shader.vertexShader = 'varying vec3 poseNormal,poseView,poseLocal;\n' + shader.vertexShader.replace(
   '#include <project_vertex>',
   '#include <project_vertex>\n poseNormal=normalize(normalMatrix*normal); poseView=-mvPosition.xyz; poseLocal=position;'
  );
  const body = skin ? [
   'vec3 n=normalize(poseNormal), v=normalize(poseView);',
   'float d=dot(n,artLight);',
   'float contour=1.-clamp(abs(dot(n,v)),0.,1.);',
   'float lit=smoothstep(-.34,.22,d)*.62 + smoothstep(.10,.92,d)*.38;',
   'vec3 sssShadow=vec3(.968,.828,.808);',
   'vec3 litTone=vec3(1.032,1.012,1.002);',
   'outgoingLight*=mix(sssShadow,litTone,lit);',
   'outgoingLight*=artFill;',
   'outgoingLight+=artEdge*(pow(contour,3.2)*(.11+.26*max(0.,n.y))+.012*max(0.,n.y));',
   'outgoingLight*=1.-smoothstep(.90,1.,contour)*.16;',
   '#include <opaque_fragment>'
  ] : hair ? [
   'vec3 n=normalize(poseNormal), v=normalize(poseView);',
   'float d=dot(n,artLight);',
   'float contour=1.-clamp(abs(dot(n,v)),0.,1.);',
   'float lit=smoothstep(-.26,.16,d)*.56 + smoothstep(.08,.88,d)*.44;',
   'vec3 h=normalize(artLight+v);',
   // Crisp anime "angel-ring" horizontal specular crown band + subtle silk sheen.
   'float ringAlign=exp(-pow((n.y*.92 - h.y*.58 - .14)*5.4, 2.0));',
   'float crownBand=smoothstep(18., 72., poseLocal.y)*(1.-smoothstep(144., 184., poseLocal.y));',
   'float strandMod=.76 + .24*sin(atan(poseLocal.x, poseLocal.z+12.)*30. + poseLocal.y*.025);',
   'float frontGate=smoothstep(.06, .52, max(0., dot(n, h)));',
   'float angelRing=smoothstep(.28, .64, ringAlign*strandMod)*crownBand*frontGate;',
   'float silk=pow(clamp(dot(n,h),0.,1.),18.)*(.16+.18*max(0.,n.y));',
   'outgoingLight*=mix(vec3(.77,.73,.84),vec3(1.06,1.03,1.01),lit);',
   'outgoingLight+=(outgoingLight*.88 + vec3(.22,.20,.20))*(angelRing*.42 + silk*.58);',
   'outgoingLight*=artFill;',
   'outgoingLight+=artEdge*(pow(contour,2.8)*(.17+.40*max(0.,n.y))+.016*max(0.,n.y));',
   'outgoingLight*=1.-smoothstep(.88,1.,contour)*.24;',
   '#include <opaque_fragment>'
  ] : [
   'vec3 n=normalize(poseNormal), v=normalize(poseView);',
   'float d=dot(n,artLight);',
   'float contour=1.-clamp(abs(dot(n,v)),0.,1.);',
   'float lit=smoothstep(-.26,.18,d)*.58 + smoothstep(.10,.92,d)*.42;',
   'outgoingLight*=mix(vec3(.78,.76,.84),vec3(1.05,1.03,1.01),lit);',
   'outgoingLight*=artFill;',
   'outgoingLight+=artEdge*(pow(contour,3.)*(.14+.34*max(0.,n.y))+.014*max(0.,n.y));',
   'outgoingLight*=1.-smoothstep(.89,1.,contour)*.20;',
   '#include <opaque_fragment>'
  ];
  shader.fragmentShader = 'varying vec3 poseNormal,poseView,poseLocal;uniform vec3 artLight,artFill,artEdge;\n' +
   shader.fragmentShader.replace('#include <opaque_fragment>', body.join('\n'));
 };
 return m;
}

const tri = (g, mat, name) => {
 const mesh = new T.Mesh(g, mat);
 mesh.name = name;
 mesh.frustumCulled = false;
 return mesh;
};

function surface(m, n, point, reverse = false) {
 const pos = [], uv = [], color = [], idx = [];
 for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) {
  const u = i / m, v = j / n, [p, c, x = u, y = v] = point(u, v);
  pos.push(...p.toArray());
  uv.push(x, y);
  color.push(c?.r ?? 1, c?.g ?? 1, c?.b ?? 1);
  if (i < m && j < n) {
   const a = j * (m + 1) + i, b = a + m + 1;
   idx.push(...(reverse ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b]));
  }
 }
 const g = new T.BufferGeometry();
 g.setIndex(idx);
 g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
 g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
 g.setAttribute('color', new T.Float32BufferAttribute(color, 3));
 g.computeVertexNormals();
 return g;
}

function blendRows(rows, y) {
 let j = 1;
 while (j < rows.length - 1 && y > rows[j][0]) j++;
 const a = rows[j - 1], b = rows[j], before = rows[Math.max(0, j - 2)], after = rows[Math.min(j + 1, rows.length - 1)];
 const h = b[0] - a[0], u = clamp((y - a[0]) / h);
 return a.slice(1).map((x, t) => {
  const i = t + 1;
  const f = (b[i] - before[i]) * h / (b[0] - before[0]);
  const g = (after[i] - x) * h / (after[0] - a[0]);
  return x + (f + ((3 * (b[i] - x) - 2 * f - g) + (2 * (x - b[i]) + f + g) * u) * u) * u;
 });
}

// 4 refined modern anime face shapes (slimmer cheekbones, graceful V-tapered jaw & delicate chin):
// 0: 清爽鹅蛋 | 1: 精致瓜子 | 2: 元气圆润 | 3: 俊朗轮廓
function faceGeometry(shape = 0, faceWidth = 0) {
 const widthAdj = 1 + clamp(faceWidth || 0, -0.12, 0.12);
 const baseScale = ([1.0, 0.945, 1.035, 0.975][shape] || 1.0) * widthAdj;
 const yScale = shape === 3 ? 1.032 : shape === 1 ? 1.014 : shape === 2 ? 0.985 : 1.0;
 const rows = [
  [-148, 2, 6, 62],
  [-142, 18, 26, 48],
  [-126, 44, 58, 24],
  [-105, 70, 82, 9],
  [-78, 92, 99, 2],
  [-48, 107, 109, -1],
  [-14, 114, 117, -3],
  [18, 116, 121, -4],
  [54, 117, 125, -6],
  [88, 111, 124, -10],
  [120, 92, 108, -13],
  [145, 65, 81, -13],
  [162, 32, 41, -12],
  [168, 0.3, 0.5, -12]
 ];
 return surface(104, 90, (u, v) => {
  const t = (u - 0.5) * tau, cs = Math.cos(t), sn = Math.sin(t);
  const y = lerp(-148, 168, v);
  const [w, d, offset] = blendRows(rows, y);
  const cheek = (shape === 2 ? 7.2 : shape === 1 ? -5.8 : shape === 3 ? -2.8 : 0) * gauss(y + 82, 42);
  const jaw = (shape === 3 ? 4.0 : shape === 1 ? -4.2 : 0) * gauss(y + 114, 24);
  const x = (w + cheek + jaw) * sn * baseScale;
  let z = offset + d * cs;
  if (cs > 0) {
   const front = smoothstep(0.0, 0.18, cs);
   z += cs * front * (
    // Dainty anime nose tip & clean slender nose bridge.
    9.4 * gauss(x, 8.2) * gauss(y + 52, 9.5) +
    5.4 * gauss(x, 11.0) * gauss(y + 28, 24) +
    // Subtle lip-plane & chin contour.
    6.4 * gauss(y + 88, 34) * gauss(x, 32) +
    // Gentle soft cheek curvature & subtle eye-socket plane.
    5.2 * gauss(y + 54, 28) * gauss(Math.abs(x) - 58, 28) -
    2.6 * gauss(y + 10, 24) * gauss(Math.abs(x) - 52, 28)
   );
   z += 15.0 * cs * (1 - cs) * gauss(y, 92);
  }
  const yu = y / (shape === 1 ? 1.015 : shape === 2 ? 0.985 : 1.0);
  const yv = clamp((yu + 178) / 364, 0.004, 0.996);
  const frontU = clamp(0.5 + x / (292 * widthAdj), 0.015, 0.985);
  const edgeU = sn >= 0 ? 0.994 : 0.006;
  const wrapBlend = smoothstep(-0.14, 0.14, cs);
  const uvX = lerp(edgeU, frontU, wrapBlend);
  return [V(x, y * yScale, z), null, uvX, yv];
 });
}

function blob(x, y, z, w, h, d, c, tilt = 0, bank = 0) {
 const g = new T.SphereGeometry(1, 26, 18);
 g.scale(w, h, d);
 g.rotateZ(tilt);
 g.rotateY(bank);
 g.translate(x, y, z);
 const col = C(c), arr = [];
 for (let i = 0; i < g.attributes.position.count; i++) arr.push(col.r, col.g, col.b);
 g.setAttribute('color', new T.Float32BufferAttribute(arr, 3));
 return g;
}

function torusPart(r, tube, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, segs = 28) {
 const g = new T.TorusGeometry(r, tube, 10, segs);
 g.scale(sx, sy, sz);
 g.rotateX(rx);
 g.rotateY(ry);
 g.rotateZ(rz);
 g.translate(x, y, z);
 const col = C(c), arr = [];
 for (let i = 0; i < g.attributes.position.count; i++) arr.push(col.r, col.g, col.b);
 g.setAttribute('color', new T.Float32BufferAttribute(arr, 3));
 return g;
}

const cat = p => new T.CatmullRomCurve3(p.map(q => V(...q)), false, 'centripetal');

function tubeColored(points, radius, colorHex, tubularSegs = 28, radialSegs = 8) {
 const g = new T.TubeGeometry(cat(points), tubularSegs, radius, radialSegs, false);
 const col = C(colorHex), arr = [];
 for (let i = 0; i < g.attributes.position.count; i++) arr.push(col.r, col.g, col.b);
 g.setAttribute('color', new T.Float32BufferAttribute(arr, 3));
 return g;
}

// Sculpted diamond/crescent-profile anime hair blade generator.
// Flat-backed against the scalp, gentle crisp central spine ridge on the outer face,
// thin depth ratio (~0.35-0.46 of width), razor-clean tapered pointed tip,
// and subtle longitudinal strand groove shading.
function lock(pts, width, depth, color, aspect = 0, spec = 1, soft = false) {
 const curve = cat(pts), rows = 28, cols = 14, axes = [];
 let prev;
 for (let j = 0; j <= rows; j++) {
  const u = j / rows, p = curve.getPoint(u), t = curve.getTangent(u);
  const f = V(Math.sin(aspect), 0.04, Math.cos(aspect));
  let side = V().crossVectors(t, f).normalize();
  if (prev && prev.dot(side) < 0) side.negate();
  if (side.lengthSq() < 0.1) side = prev || V(1, 0, 0);
  axes.push({ p, side, up: V().crossVectors(side, t).normalize() });
  prev = side;
 }
 // Keep every hair ribbon sleek & sculpted (never fat Play-Doh sausages).
 const effDepth = Math.min(depth, width * (soft ? 0.46 : 0.42));
 const base = C(color);
 const deep = mix(base, '#1f1628', 0.24);
 const high = mix(base, '#fff6e6', 0.36);
 const shine = mix(base, '#fffbe6', 0.72);
 return surface(cols, rows, (u, v) => {
  const { p, side, up } = axes[Math.round(v * rows)];
  const ang = u * tau, cs = Math.cos(ang), sn = Math.sin(ang);

  // Smooth root blend -> full graceful ribbon -> razor-clean pointed anime tip.
  const rootBlend = smoothstep(0.0, 0.14, v);
  const tipPower = soft ? 0.62 : 0.78;
  const tipTaper = Math.pow(Math.max(0.0001, 1 - v), tipPower);
  const widthProfile = lerp(0.55, 1.0, rootBlend) * tipTaper * (1.08 + 0.14 * Math.sin(v * pi));
  const depthProfile = lerp(0.45, 1.0, rootBlend) * Math.pow(Math.max(0.0001, 1 - v), tipPower * 1.08);

  // Diamond/crescent blade cross-section:
  // Outer face (sn >= 0): crisp gentle central spine ridge tapering to sharp blade edges.
  // Inner back face (sn < 0): flat-backed against the head so ZERO sausage bulk or forehead gap!
  const bladeX = cs * (1.0 - 0.08 * Math.abs(sn));
  const bladeY = sn >= 0
   ? (0.56 * sn + 0.44 * Math.pow(sn, 2.2))
   : (0.24 * sn);

  const q = p.clone()
   .addScaledVector(side, width * widthProfile * bladeX)
   .addScaledVector(up, effDepth * depthProfile * bladeY);

  // Subtle longitudinal strand groove shading + root/tip anime richness.
  const outer = Math.max(0, sn);
  const groove = 1.0 + spec * 0.055 * Math.cos(cs * pi * 3.0) * outer;
  const spineLift = 0.08 * Math.pow(outer, 2.4) * Math.sin(v * pi);
  const rootTipShade = 0.78 + 0.28 * Math.sin(clamp(v * 0.92 + 0.06, 0, 1) * pi);
  const c = base.clone().multiplyScalar(rootTipShade * groove);
  c.lerp(deep, (1 - smoothstep(0.0, 0.22, v)) * 0.22 + (1 - outer) * 0.24);

  // Crisp subtle mid-band anime ribbon sheen (complements the shader's angel-ring highlight).
  const wave = v - 0.34 + 0.05 * cs;
  c.lerp(high, spec * (0.12 * outer + spineLift + 0.16 * gauss(wave, 0.10) * outer));
  c.lerp(shine, spec * 0.18 * gauss(wave, 0.028) * gauss(cs, 0.45) * outer);
  // Subtle crisp edge definition along outer blade margins.
  c.multiplyScalar(1 - spec * 0.08 * gauss(Math.abs(cs) - 0.88, 0.09));
  return [q, c];
 }, true);
}

// 7 distinct sculpted anime hairstyles (feathered multi-strand bangs, zero forehead gap):
// 0: 清爽偏分 | 1: 日系波波 | 2: 蓬松狼尾 | 3: 活力高马尾
// 4: 温柔长直 | 5: 双丸子半扎 | 6: 韩系中分微卷
function hairSet(a) {
 const mats = [];
 const style = clamp(Math.round(a.style || 0), 0, 6);
 const hair = C(a.hair || defaultLook.hair);
 const accent = C(a.accent || defaultLook.accent);
 const ribbonCol = mix(accent, '#fff0dc', 0.12);
 const wAdj = 1 + clamp(a.faceWidth || 0, -0.12, 0.12) * 0.65;

 const isBob = style === 1;
 const isWolf = style === 2;
 const isPony = style === 3;
 const isLong = style === 4;
 const isTwinBun = style === 5;
 const isCurtain = style === 6;

 // Fitted sculpted scalp dome hugging the refined 116mm head with natural crown volume
 // and clean forehead hairline coverage (eliminating any dark hollow gap behind bangs).
 mats.push(surface(76, 32, (u, v) => {
  const t = (u - 0.5) * tau, cs = Math.cos(t), sn = Math.sin(t);
  const edge = cs > 0.24 ? lerp(0.45, 1.38, clamp((cs - 0.24) / 0.62)) : lerp(-1.0, 0.45, clamp((cs + 1) / 1.24));
  // Front hairline hugs down to y=60..70mm; back covers nape smoothly.
  const bottom = cs > 0.24 ? lerp(18, 66, clamp((cs - 0.24) / 0.52)) : -86 + 104 * clamp((cs + 1) / 1.24);
  const phi = lerp(Math.asin(clamp((bottom - 22) / 158, -0.99, 0.99)), pi / 2, v);
  const radial = (1 + 0.012 * Math.sin(19 * t + v * 2)) * Math.cos(phi);
  const rx = (isBob ? 136 : isLong || isTwinBun ? 132 : 129) * wAdj;
  const rz = (isBob ? 139 : 136);
  const p = V(rx * sn * radial, 22 + 158 * Math.sin(phi), -12 + rz * cs * radial);
  const root = hair.clone().multiplyScalar(0.68 + 0.36 * v + 0.06 * edge);
  return [p, root];
 }));

 const add = (pts, w, d, col = hair, angle = 0, h = 1, soft = false) =>
  mats.push(lock(pts.map(([x, y, z]) => [x * wAdj, y, z]), w, d, col, angle, h, soft));

 // Helper: subtle under-fringe bridge ribbons sitting flush along the upper brow hairline
 // so NO hollow dark gap is ever visible under any angle of the bangs.
 const addHairlineFiller = (startX, endX, count = 6, dropY = 58) => {
  for (let i = 0; i < count; i++) {
   const f = count > 1 ? i / (count - 1) : 0.5;
   const x = lerp(startX, endX, f);
   const zCurve = 123 - (x * x) / 360;
   add([
    [x * 0.45, 166, 36],
    [x * 0.85, 122, zCurve - 12],
    [x, dropY + Math.abs(x) * 0.06, zCurve + 2]
   ], 20, 7.5, hair, x * 0.006, 0.72);
  }
 };

 // Sculpted back curtain blades tailored to each silhouette.
 const backCount = isLong ? 19 : isBob || isTwinBun ? 17 : 15;
 for (let i = 0; i < backCount; i++) {
  const t = 1.15 + i * (tau - 2.30) / (backCount - 1);
  const s = Math.sin(t), c = Math.cos(t);
  const baseLen = isLong ? 242 : isTwinBun ? 176 : isBob ? 124 : isWolf ? 116 : isCurtain ? 98 : isPony ? 80 : 68;
  const tail = -baseLen - 16 * Math.cos(i * 4.3) - 22 * (-c);
  const at = (radius, y, dr = 0) => [radius * s + dr * c, y, -12 + radius * c - dr * s];
  if (isLong) {
   add([
    at(54, 164, 2), at(118, 108, 4), at(133, 12, 2),
    at(128, tail + 86, 4), at(120 + 5 * Math.sin(i), tail, 8)
   ], 28, 11, hair, t, 0.76, true);
  } else if (isBob) {
   // Sleek inward-curving Japanese bob tips framing the jawline.
   add([
    at(54, 164, 2), at(122, 106, 4), at(136, 12, 2),
    at(128, tail + 34, 4), at(104 + 4 * Math.sin(i), tail, 6)
   ], 29, 11.5, hair, t, 0.74);
  } else if (isWolf) {
   // Textured wolf-cut with airy sharp outward-flicked nape ends.
   const flick = 22 + 12 * (i % 2);
   add([
    at(54, 168, 2), at(120, 108, 6), at(130, 14, 3),
    at(120, tail + 40, 6), at(136 + flick * 0.42, tail + 8, 14)
   ], 24, 9.5, hair, t, 0.72);
  } else {
   add([
    at(54, 164, 2), at(116, 108, 5), at(129, 14, 0),
    at(isTwinBun ? 124 : 114, tail + 36, 4),
    at((isTwinBun ? 118 : isCurtain ? 104 : 94) + 6 * Math.sin(i), tail, 12)
   ], isTwinBun ? 27 : 23, 9.5, hair, t, 0.66);
  }
 }

 // Delicate cheek-framing & temple locks (sleek sculpted anime blades tapering past the jaw).
 for (const k of [-1, 1]) {
  const at = p => p.map(([x, y, z]) => [x * k, y, z]);
  add(at([[64, 148, 52], [110, 86, 56], [116, 10, 52], [100, -68, 54]]), 18, 7.5, hair, k * 1.05, 0.78);
  add(at([[76, 152, 28], [124, 90, 22], [127, 20, 8], [118, -32, 18]]), 18, 7.5, hair, k * 0.92, 0.76);

  if (isBob || isLong || isTwinBun) {
   const endY = isLong ? -218 : isTwinBun ? -168 : -136;
   add(at([
    [70, 156, 46], [124, 88, 60], [128, -4, 58],
    [122, endY * 0.56, 38], [98, endY, 34]
   ]), 26, 10.5, hair, k * 0.80, 0.86, true);
   add(at([
    [104, 132, 4], [137, 56, 0], [137, -50, -8],
    [118, endY * 0.76, -12], [96, endY - 10, -24]
   ]), 27, 10.5, hair, k * 1.48, 0.82, true);
  } else if (isPony) {
   // Long graceful face-framing hime strands for high ponytail.
   add(at([[62, 150, 56], [114, 76, 70], [116, -14, 68], [92, -108, 64]]), 19, 7.8, hair, k * 0.70, 0.90);
   add(at([[74, 148, 36], [124, 72, 40], [122, -22, 36], [104, -84, 34]]), 15, 6.2, hair, k * 0.98, 0.82);
  } else if (isWolf || isCurtain) {
   // Layered ear-to-jaw framing wisps hugging cheekbones.
   add(at([[64, 150, 56], [116, 78, 66], [120, -14, 60], [102, -98, 52]]), 20, 8.2, hair, k * 0.82, 0.86);
  }
 }

 // Style-specific feathered multi-strand bangs, crowns, ponytails, buns & accents.
 if (style === 0) {
  // 0: 清爽偏分 — 9 overlapping tapered sweeping bang blades from off-center part + clean ahoge.
  addHairlineFiller(-82, 82, 6, 56);
  const partX = 34;
  // 6 long-to-medium left-sweeping tapered blades fanning smoothly from part across forehead.
  const leftStrands = [
   // [midX, tipX, tipY, zBump, width, depth, aspect]
   [14, -14, 24, 127, 17, 6.8, -0.10],
   [-4, -38, 16, 129, 20, 7.8, -0.22],
   [-24, -64, 10, 125, 22, 8.6, -0.34],
   [-46, -88, 2, 117, 23, 9.0, -0.48],
   [-68, -106, -18, 102, 24, 9.2, -0.64],
   [-86, -112, -56, 80, 22, 8.5, -0.82]
  ];
  for (const [mx, tx, ty, zb, w, d, ang] of leftStrands) {
   add([
    [partX, 172, 26],
    [lerp(partX, mx, 0.55), 138, zb - 16],
    [mx, 86, zb],
    [lerp(mx, tx, 0.65), lerp(86, ty, 0.62), zb - 2],
    [tx, ty, zb - 8]
   ], w, d, hair, ang, 0.90);
  }
  // 3 sleek right-sweeping part blades framing right brow & temple.
  const rightStrands = [
   [52, 68, 26, 122, 17, 6.8, 0.28],
   [74, 96, 8, 110, 21, 8.2, 0.48],
   [94, 114, -34, 88, 23, 8.8, 0.72]
  ];
  for (const [mx, tx, ty, zb, w, d, ang] of rightStrands) {
   add([
    [partX + 4, 170, 24],
    [lerp(partX, mx, 0.55), 136, zb - 14],
    [mx, 84, zb],
    [tx, ty, zb - 10]
   ], w, d, hair, ang, 0.88);
  }
  // Sculpted crown volume sweep on each side of the part.
  add([[partX, 176, 14], [-34, 178, 36], [-102, 126, 42], [-132, 34, 12]], 30, 12, hair, -0.58, 0.82);
  add([[partX + 6, 174, 14], [78, 162, 38], [122, 102, 38], [134, 24, 8]], 28, 11.5, hair, 0.62, 0.82);
  // Crisp delicate anime ahoge blade.
  add([[partX - 18, 168, 12], [-8, 194, 20], [-2, 214, 4], [24, 220, -4], [36, 206, -8]], 7.5, 3.2, hair, 0, 0.85);
 } else if (style === 1) {
  // 1: 日系波波 — 9 delicate overlapping feathered air-bangs + sleek inward-curved silk bob.
  addHairlineFiller(-84, 84, 6, 54);
  for (let j = -4; j <= 4; j++) {
   const x = j * 21.5;
   const curveZ = 128 - j * j * 2.1;
   const lenY = 20 + Math.abs(j) * 2.2 + (j % 2 === 0 ? -4 : 3);
   const sway = j < 0 ? -4 : j > 0 ? 4 : 1.5;
   add([
    [x * 0.36 + 4, 174, 18],
    [x * 0.78, 128 - Math.abs(j) * 3, curveZ - 14],
    [x * 0.96, 74, curveZ],
    [x + sway, lenY, curveZ - 5]
   ], j === 0 ? 15.5 : 17.5, 6.8, hair, j * 0.13, 0.90);
  }
  // Smooth layered bob crown volume.
  for (const k of [-1, 1]) {
   add([[k * 16, 176, 10], [k * 84, 148, 28], [k * 130, 70, 22], [k * 132, -20, 10], [k * 104, -96, 24]], 30, 12, hair, k * 1.08, 0.78);
  }
 } else if (style === 2) {
  // 2: 蓬松狼尾 — dynamic layered anime wolf-cut with swept crown blades & 9-strand feathery fringe.
  addHairlineFiller(-82, 82, 6, 56);
  // Sculpted airy layered crown blades (thin & tapered, never fat rolls).
  add([[-16, 168, 22], [-44, 194, 42], [-86, 162, 56], [-116, 92, 46], [-128, 18, 24]], 26, 10.5, hair, -0.45, 0.88);
  add([[18, 170, 22], [52, 192, 44], [94, 154, 52], [120, 84, 40], [128, 16, 20]], 26, 10.5, hair, 0.45, 0.88);
  add([[0, 178, 10], [-18, 204, 18], [-46, 212, -10], [-72, 182, -44]], 22, 8.8, hair, -0.3, 0.84);
  add([[10, 176, 12], [38, 202, 14], [68, 198, -16], [88, 164, -48]], 22, 8.8, hair, 0.3, 0.84);
  // 9 feathery asymmetrical wolf-fringe blades.
  for (let j = -4; j <= 4; j++) {
   const x = j * 21;
   const curveZ = 128 - j * j * 2.0;
   const tipY = 18 + (j % 2 ? 12 : -2) + Math.abs(j) * 1.8;
   const flick = (j % 2 ? 7 : -6);
   add([
    [x * 0.38, 172, 24],
    [x * 0.76, 124, curveZ - 12],
    [x * 0.94, 72, curveZ],
    [x + flick, tipY, curveZ - 4]
   ], 16, 6.4, hair, j * 0.14, 0.92);
  }
 } else if (style === 3) {
  // 3: 活力高马尾 — sleek swept crown + 8 side-swept feathered bangs + 5-ribbon cascading ponytail!
  addHairlineFiller(-80, 80, 6, 58);
  // 5 layered flowing ponytail ribbons (replacing 3 fat sausages!).
  add([[0, 118, -96], [-4, 164, -172], [8, 114, -214], [-4, -70, -222], [-22, -224, -184]], 48, 20, hair, pi, 0.82, true);
  add([[-12, 122, -102], [44, 148, -166], [58, 72, -198], [48, -62, -206], [20, -182, -190]], 30, 13, hair, 2.45, 0.82, true);
  add([[12, 122, -102], [-46, 144, -164], [-58, 60, -194], [-46, -78, -202], [-18, -190, -182]], 30, 13, hair, -2.45, 0.80, true);
  add([[0, 126, -100], [22, 174, -162], [32, 126, -222], [18, -14, -236], [4, -144, -216]], 26, 11, hair, 2.85, 0.88, true);
  add([[0, 126, -100], [-22, 170, -160], [-30, 118, -218], [-18, -28, -230], [-6, -152, -208]], 24, 10.5, hair, -2.85, 0.86, true);
  // Refined accent scrunchie.
  mats.push(torusPart(28, 11, ribbonCol, 0, 124, -142, 0.45, 0, 0, 1.08, 1.0, 0.92, 26));
  mats.push(blob(0, 120, -146, 28, 20, 16, mix(accent, '#ffffff', 0.15)));
  // 8 delicate side-swept feathered bangs.
  const partX = -28;
  const ponyBangs = [
   [-12, 10, 26, 127, 16.5, 6.6, 0.10],
   [6, 36, 18, 129, 19, 7.6, 0.22],
   [24, 62, 12, 125, 20, 8.0, 0.34],
   [46, 86, 4, 116, 21, 8.2, 0.48],
   [68, 104, -16, 100, 21, 8.2, 0.64],
   [-46, -64, 24, 121, 16.5, 6.6, -0.26],
   [-68, -92, 6, 108, 19.5, 7.8, -0.48],
   [-88, -108, -32, 86, 20, 8.0, -0.70]
  ];
  for (const [mx, tx, ty, zb, w, d, ang] of ponyBangs) {
   add([
    [partX, 170, 24],
    [lerp(partX, mx, 0.55), 136, zb - 15],
    [mx, 84, zb],
    [tx, ty, zb - 8]
   ], w, d, hair, ang, 0.90);
  }
 } else if (style === 4) {
  // 4: 温柔长直 — 9 wispy airy straight bangs + hime cheek locks + flowing silk long hair + glossy clip.
  addHairlineFiller(-84, 84, 6, 56);
  for (let j = -4; j <= 4; j++) {
   const x = j * 21;
   const curveZ = 128 - j * j * 2.1;
   const gap = j === 0 ? 5 : 0;
   add([
    [x * 0.36, 174, 20],
    [x * 0.78, 128 - Math.abs(j) * 3, curveZ - 14],
    [x * 0.96, 72 + gap, curveZ],
    [x * 1.02, 22 + Math.abs(j) * 3.2 + gap, curveZ - 5]
   ], j === 0 ? 14.5 : 16.5, 6.4, hair, j * 0.13, 0.92);
  }
  // Extra silky long front-shoulder cascading ribbon locks.
  for (const k of [-1, 1]) {
   add([
    [k * 60, 164, 24], [k * 124, 92, 46], [k * 134, -16, 42],
    [k * 124, -134, 26], [k * 102, -238, 18]
   ], 28, 11, hair, k * 0.94, 0.88, true);
  }
  // Sleek glossy hair clip accent on left temple.
  mats.push(blob(-86, 98, 108, 15, 4.8, 5.2, ribbonCol, 0.24, -0.55));
 } else if (style === 5) {
  // 5: 双丸子半扎 — 9 cute wispy bangs + sculpted twin coiled buns with ribbon wraps & tails.
  addHairlineFiller(-84, 84, 6, 56);
  for (const k of [-1, 1]) {
   mats.push(blob(k * 96, 158, -24, 40, 38, 38, hair, k * 0.15));
   mats.push(torusPart(31, 11, mix(hair, '#fff2dd', 0.12), k * 95, 156, -22, 0.6, k * 0.4, 0, 1.0, 1.0, 0.9, 24));
   mats.push(torusPart(37, 6.5, ribbonCol, k * 92, 138, -22, 1.25, k * 0.35, 0, 1.0, 1.0, 1.0, 24));
   add([[k * 100, 134, -38], [k * 122, 88, -70], [k * 128, 24, -78], [k * 116, -38, -68]], 10, 3.8, ribbonCol, k * 1.4, 0.55);
   add([[k * 90, 132, -42], [k * 102, 80, -82], [k * 104, 14, -90], [k * 92, -48, -82]], 8.5, 3.4, mix(ribbonCol, '#ffffff', 0.18), k * 1.6, 0.55);
  }
  for (let j = -4; j <= 4; j++) {
   const x = j * 21;
   const curveZ = 128 - j * j * 2.1;
   add([
    [x * 0.36, 174, 18],
    [x * 0.78, 126 - Math.abs(j) * 3, curveZ - 14],
    [x * 0.96, 70, curveZ],
    [x + (j < 0 ? -3 : 3), 24 + Math.abs(j) * 3.0, curveZ - 5]
   ], 16, 6.2, hair, j * 0.13, 0.90);
  }
 } else if (style === 6) {
  // 6: 韩系中分微卷 — 8 layered S-curve feather-tapered center-part curtain bangs & soft wavy volume.
  addHairlineFiller(-82, 82, 6, 60);
  for (const k of [-1, 1]) {
   // 4 layered sweeping S-curve curtain blades per side.
   add([
    [k * 3, 172, 34], [k * 20, 144, 112], [k * 52, 98, 130],
    [k * 86, 42, 118], [k * 106, -24, 88], [k * 94, -78, 66]
   ], 24, 9.6, hair, k * 0.42, 0.92, true);
   add([
    [k * 6, 168, 42], [k * 36, 132, 120], [k * 76, 82, 124],
    [k * 108, 18, 98], [k * 104, -56, 72]
   ], 22, 8.8, hair, k * 0.58, 0.90, true);
   add([
    [k * 4, 164, 52], [k * 22, 118, 128], [k * 46, 68, 130],
    [k * 64, 22, 118]
   ], 15, 6.0, hair, k * 0.26, 0.90);
   add([
    [k * 14, 176, 16], [k * 78, 150, 42], [k * 126, 80, 34],
    [k * 134, -8, 18], [k * 118, -82, 26]
   ], 28, 11.2, hair, k * 1.02, 0.82, true);
  }
 }

 return mats;
}

function sideDetails(a) {
 const out = [];
 const skin = C(a.skin || defaultLook.skin);
 const rosy = mix(skin, '#c86058', 0.44);
 const wAdj = 1 + clamp(a.faceWidth || 0, -0.12, 0.12) * 0.82;
 for (const k of [-1, 1]) {
  out.push(blob(k * 113 * wAdj, -34, -3, 18.5, 32, 14, skin, -k * 0.22));
  out.push(blob(k * 117.5 * wAdj, -34, 8, 10, 19.5, 4.8, rosy, -k * 0.28));
  out.push(blob(k * 114.5 * wAdj, -43, 12.5, 7.5, 9.5, 3.6, skin));
 }
 return out;
}

// 6 Accessories (calibrated cleanly to the refined 116mm anime head):
// 0: 无 | 1: 文艺圆框镜 | 2: 复古半框镜 | 3: 滨海墨镜 | 4: 金色流苏耳饰 | 5: 潮流头戴耳机
function buildAccessoryGroup(a, light) {
 const acc = clamp(Math.round(a.accessory || 0), 0, 5);
 const g = new T.Group();
 g.name = '配饰组';
 if (acc === 0) return g;

 const wAdj = 1 + clamp(a.faceWidth || 0, -0.12, 0.12) * 0.78;
 const accentHex = a.accent || defaultLook.accent;
 const baseMat = stylizedMat({ vertexColors: true }, light, false, false);
 const parts = [];

 if (acc === 1) {
  // 1: 文艺圆框镜 — slender bronze-gold round wire frames.
  const metal = '#5a4339', gold = '#d8aa62';
  for (const k of [-1, 1]) {
   const ring = [];
   for (let j = 0; j <= 56; j++) {
    const t = tau * j / 56;
    ring.push([k * (50 + 36 * Math.cos(t)) * wAdj, 35 * Math.sin(t) - 14, 130 - Math.cos(t) * 9]);
   }
   parts.push(tubeColored(ring, 1.9, metal, 60, 8));
   parts.push(tubeColored([[k * 86 * wAdj, -6, 121], [k * 107 * wAdj, 0, 92], [k * 122 * wAdj, -14, 2]], 1.85, metal, 16, 7));
   parts.push(tubeColored([[0, -5, 141], [k * 9 * wAdj, -6, 141], [k * 14 * wAdj, -11, 138]], 1.65, gold, 10, 7));
  }
  g.add(tri(meshSet(parts), baseMat, '文艺圆框镜'));
 } else if (acc === 2) {
  // 2: 复古半框镜 — sculpted dark browline upper rim + slender metallic lower wire.
  const browCol = '#2a222d', silver = '#b8c0cc';
  for (const k of [-1, 1]) {
   const topArc = [], botArc = [];
   for (let j = 0; j <= 32; j++) {
    const t = lerp(-0.08, pi + 0.08, j / 32);
    topArc.push([k * (50 + 38 * Math.cos(t)) * wAdj, 30 * Math.sin(t) - 10, 131 - Math.cos(t) * 9]);
   }
   for (let j = 0; j <= 28; j++) {
    const t = lerp(pi, tau, j / 28);
    botArc.push([k * (50 + 36 * Math.cos(t)) * wAdj, 31 * Math.sin(t) - 12, 130 - Math.cos(t) * 9]);
   }
   parts.push(tubeColored(topArc, 3.8, browCol, 34, 8));
   parts.push(tubeColored(botArc, 1.35, silver, 28, 7));
   parts.push(tubeColored([[k * 88 * wAdj, -4, 121], [k * 108 * wAdj, 1, 90], [k * 122 * wAdj, -13, 2]], 2.4, browCol, 16, 7));
   parts.push(tubeColored([[0, -4, 141], [k * 13 * wAdj, -6, 139]], 2.2, silver, 10, 7));
  }
  g.add(tri(meshSet(parts), baseMat, '复古半框镜'));
 } else if (acc === 3) {
  // 3: 滨海墨镜 — dark sculpted shades + semi-transparent tinted reflective lenses!
  const frameCol = '#1c202c';
  const lensGeos = [];
  for (const k of [-1, 1]) {
   const ring = [];
   for (let j = 0; j <= 48; j++) {
    const t = tau * j / 48;
    const rx = 39 * Math.cos(t), ry = (Math.sin(t) > 0 ? 27 : 33) * Math.sin(t);
    ring.push([k * (51 + rx) * wAdj, ry - 13, 131 - Math.cos(t) * 10]);
   }
   parts.push(tubeColored(ring, 4.0, frameCol, 52, 8));
   parts.push(tubeColored([[k * 90 * wAdj, -4, 121], [k * 110 * wAdj, 0, 88], [k * 122 * wAdj, -14, 2]], 3.2, frameCol, 16, 7));
   parts.push(tubeColored([[0, -3, 142], [k * 14 * wAdj, -4, 140]], 2.9, frameCol, 10, 7));

   const lg = new T.CircleGeometry(1, 32);
   lg.scale(37 * wAdj, 29, 1);
   lg.rotateY(k * 0.14);
   lg.translate(k * 51 * wAdj, -14, 130);
   lensGeos.push(lg);
  }
  g.add(tri(meshSet(parts), baseMat, '滨海墨镜框'));
  const lensMat = new T.MeshBasicMaterial({
   color: '#182b3a',
   transparent: true,
   opacity: 0.78,
   side: T.DoubleSide,
   depthWrite: false
  });
  g.add(tri(meshSet(lensGeos), lensMat, '滨海墨镜片'));
 } else if (acc === 4) {
  // 4: 金色流苏耳饰 — refined gold studs + dangling pearl & golden tassel drops.
  const gold = '#f5cb73', pearl = '#fff8ee', gem = mix(accentHex, '#fff4dc', 0.22);
  for (const k of [-1, 1]) {
   const ex = k * 121 * wAdj;
   parts.push(blob(ex, -60, 12, 6.5, 6.5, 6.5, gold));
   parts.push(blob(ex - k * 1.4, -59, 18, 2.5, 2.5, 2.2, pearl));
   parts.push(torusPart(6.8, 1.7, gold, ex, -71, 12, 0, pi / 2, 0, 1, 1.2, 1, 18));
   parts.push(blob(ex, -83, 12, 4.8, 5.8, 4.8, gem));
   for (let j = -1; j <= 1; j++) {
    parts.push(tubeColored([
     [ex, -86, 12],
     [ex + j * 3.2, -100, 12 + Math.abs(j) * 1.4],
     [ex + j * 4.8, -115 + Math.abs(j) * 3.5, 12]
    ], 1.5, gold, 12, 6));
   }
  }
  g.add(tri(meshSet(parts), baseMat, '金色流苏耳饰'));
 } else if (acc === 5) {
  // 5: 潮流头戴耳机 — modern cushioned wireless headphones with accent trim ring!
  const shellCol = '#273142', padCol = '#1b202b', metalCol = '#cdd6e2', trimCol = accentHex;
  const archPts = [];
  for (let j = 0; j <= 24; j++) {
   const t = lerp(-pi * 0.49, pi * 0.49, j / 24);
   archPts.push([Math.sin(t) * 148 * wAdj, 14 + Math.cos(t) * 172, -10 - Math.cos(t) * 6]);
  }
  parts.push(tubeColored(archPts, 10.5, shellCol, 36, 10));
  const cushPts = [];
  for (let j = 0; j <= 16; j++) {
   const t = lerp(-pi * 0.28, pi * 0.28, j / 16);
   cushPts.push([Math.sin(t) * 140 * wAdj, 10 + Math.cos(t) * 163, -10 - Math.cos(t) * 5]);
  }
  parts.push(tubeColored(cushPts, 7.8, padCol, 22, 8));
  for (const k of [-1, 1]) {
   const cx = k * 141 * wAdj;
   parts.push(tubeColored([[k * 146 * wAdj, 16, -10], [k * 148 * wAdj, -14, -5], [cx + k * 5, -36, -1]], 4.2, metalCol, 12, 8));
   parts.push(blob(cx - k * 11, -36, -1, 16, 42, 36, padCol, -k * 0.08));
   parts.push(blob(cx + k * 4, -36, -1, 20, 40, 34, shellCol, -k * 0.08));
   parts.push(torusPart(28, 3.8, trimCol, cx + k * 19, -36, -1, 0, pi / 2, 0, 1.0, 1.15, 1.0, 28));
   parts.push(blob(cx + k * 20, -36, -1, 5.5, 18, 16, mix(shellCol, '#ffffff', 0.14), -k * 0.08));
  }
  g.add(tri(meshSet(parts), baseMat, '潮流头戴耳机'));
 }

 return g;
}

function disposeGroup(obj) {
 obj.traverse(node => {
  if (node.isMesh) {
   node.geometry?.dispose();
   if (Array.isArray(node.material)) node.material.forEach(m => m.dispose());
   else node.material?.dispose();
  }
 });
}

function meshSet(parts) {
 const merged = mergeGeometries(parts);
 for (const g of parts) g.dispose();
 return merged;
}

export function studioHead(look, light) {
 const a = { ...defaultLook, ...look };
 const group = new T.Group();
 group.name = '风信 · 定制头像';
 // Stylish balanced modern anime head-to-shoulder proportion (0.00087 male, 0.00084 female).
 group.scale.setScalar(0.00087);

 const atlas = faceMap(a);
 const faceMat = stylizedMat({ map: atlas.tex }, light, true, false);
 const hairMat = stylizedMat({ vertexColors: true }, light, false, true);
 const earMat = stylizedMat({ vertexColors: true }, light, true, false);

 const face = tri(faceGeometry(a.face, a.faceWidth), faceMat, '面部彩绘');
 const hair = tri(meshSet(hairSet(a)), hairMat, '层叠发束');
 const ear = tri(meshSet(sideDetails(a)), earMat, '耳廓');
 let accGroup = buildAccessoryGroup(a, light);
 group.add(ear, face, hair, accGroup);

 let lastBlinkAmt = 0;
 let currentExpr = 'neutral';

 function set(next = {}) {
  const b = { ...a, ...next };
  const change = (obj, geo) => { obj.geometry.dispose(); obj.geometry = geo; };
  if (a.face !== b.face || a.faceWidth !== b.faceWidth) {
   change(face, faceGeometry(b.face, b.faceWidth));
  }
  if (a.skin !== b.skin || a.faceWidth !== b.faceWidth) {
   change(ear, meshSet(sideDetails(b)));
  }
  if (a.hair !== b.hair || a.style !== b.style || a.accent !== b.accent || a.faceWidth !== b.faceWidth) {
   change(hair, meshSet(hairSet(b)));
  }
  if (a.accessory !== b.accessory || a.accent !== b.accent || a.faceWidth !== b.faceWidth) {
   group.remove(accGroup);
   disposeGroup(accGroup);
   accGroup = buildAccessoryGroup(b, light);
   group.add(accGroup);
  }
  Object.assign(a, b);
  atlas.refresh(a, lastBlinkAmt, currentExpr);
 }

 // Smooth natural bell-curve blink (~0.16s every ~3.8s).
 function blink(now) {
  const period = 3.82, dur = 0.16;
  const phase = ((now % period) + period) % period;
  const raw = phase > period - dur ? (phase - (period - dur)) / dur : 0;
  const amt = raw > 0 ? Math.sin(raw * pi) : 0;
  if (Math.abs(amt - lastBlinkAmt) > 0.015 || (amt === 0 && lastBlinkAmt !== 0)) {
   lastBlinkAmt = amt;
   atlas.refresh(a, amt, currentExpr);
  }
 }

 function setExpression(expr = 'neutral') {
  if (expr === currentExpr) return;
  currentExpr = expr;
  atlas.refresh(a, lastBlinkAmt, currentExpr);
 }

 function dispose() {
  face.geometry.dispose();
  hair.geometry.dispose();
  ear.geometry.dispose();
  faceMat.dispose();
  hairMat.dispose();
  earMat.dispose();
  disposeGroup(accGroup);
  atlas.dispose();
 }

 return { group, set, blink, setExpression, dispose, look: a };
}
