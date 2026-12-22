// Original stylized traveller portrait atlas. Shared between the in-world
// rigged character, interactive studio, and photo mode. Drawn locally via 2D Canvas.
import * as T from 'three';

export const defaultLook = Object.freeze({
 body: 0,
 face: 0,
 skin: '#f8cfb4',
 hair: '#392a3e',
 style: 0,
 eyes: '#3699a1',
 shape: 0,
 brow: 0,
 mouth: 0,
 detail: 0,
 accessory: 0,
 top: '#2f6b8a',
 accent: '#f4a261',
 denim: '#2f3e58',
 shoes: '#3a4559',
 cut: 0,
 faceWidth: 0,
 eyeScale: 0,
 blush: 0.34
});

export const FACE_EXPRESSIONS = Object.freeze(['neutral', 'smile', 'laugh', 'wink', 'soft', 'cool']);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();
const tint = (a, x) => '#' + new T.Color(a).multiplyScalar(x).getHexString();

function paint(c, a, blinkAmt = 0, expr = 'neutral') {
 const s = a.skin || defaultLook.skin;
 const hairHex = a.hair || defaultLook.hair;
 const eyeHex = a.eyes || defaultLook.eyes;
 const blushBase = clamp(a.blush ?? defaultLook.blush, 0, 0.85);
 const eyeScale = 1 + clamp(a.eyeScale ?? 0, -0.15, 0.15);
 const blink = typeof blinkAmt === 'boolean' ? (blinkAmt ? 1 : 0) : clamp(blinkAmt || 0, 0, 1);

 // Warm creamy peach-rosy anime tones — never muddy grey or harsh pink.
 const warmShadow = mix(s, '#d47c70', 0.18);
 const hairlineTint = mix(s, '#c6736c', 0.24);
 const rosy = mix(s, '#e47a78', 0.44);
 const lid = mix(s, '#ba6b62', 0.48);
 const line = mix(tint(hairHex, 0.20), '#241625', 0.74);
 const lashTint = mix(hairHex, '#4d2e42', 0.35);
 const browCol = mix(hairHex, line, 0.30);

 const grad = (x, y, x2, y2, stops) => {
  const q = c.createLinearGradient(x, y, x2, y2);
  for (const [k, v] of stops) q.addColorStop(k, v);
  return q;
 };
 function path(d, f, w = 0) {
  const p = new Path2D(d);
  if (w) {
   c.lineWidth = w;
   c.strokeStyle = f;
   c.stroke(p);
  } else {
   c.fillStyle = f;
   c.fill(p);
  }
  return p;
 }
 function dot(x, y, w, h, fill, ang = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, w), Math.max(0.1, h), ang, 0, 2 * Math.PI);
  c.fillStyle = fill;
  c.fill();
 }
 function glow(x, y, w, h, color, k = 1) {
  if (k <= 0.002) return;
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  c.globalAlpha = clamp(k, 0, 1);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, color + '00');
  dot(0, 0, 1, 1, g);
  c.restore();
 }

 c.save();
 c.setTransform(c.canvas.width / 320, 0, 0, c.canvas.height / 364, c.canvas.width / 2, c.canvas.height * 186 / 364);
 c.lineCap = c.lineJoin = 'round';

 // Soft luminous multi-stop skin base with clean forehead-to-chin balance.
 c.fillStyle = grad(0, -186, 0, 178, [
  [0.00, hairlineTint],
  [0.16, warmShadow],
  [0.32, mix(s, '#fff5ea', 0.12)],
  [0.54, s],
  [0.74, mix(s, '#fff8ef', 0.16)],
  [0.90, s],
  [1.00, mix(s, '#de8276', 0.26)]
 ]);
 c.fillRect(-160, -186, 320, 364);

 // Delicate soft hairline drop-shadow so feathered bangs blend effortlessly into forehead skin.
 c.fillStyle = grad(0, -186, 0, -54, [
  [0.00, mix(s, '#b76c74', 0.22) + '78'],
  [0.45, mix(s, '#c97c76', 0.15) + '38'],
  [0.82, mix(s, '#da8e82', 0.08) + '12'],
  [1.00, '#ffffff00']
 ]);
 c.fillRect(-160, -186, 320, 134);

 // Subtle luminous center-face & brow-bridge glow (clean anime cel clarity).
 glow(0, -14, 118, 146, '#fffaf1', 0.22);
 glow(0, 28, 76, 54, '#fffcf5', 0.14);
 glow(0, 114, 34, 22, '#fff5ea', 0.12);

 const exprBlushBoost = expr === 'laugh' || expr === 'soft' ? 0.10 : expr === 'smile' || expr === 'wink' ? 0.05 : 0;
 const effectiveBlush = clamp(blushBase + exprBlushBoost + (a.detail === 3 ? 0.14 : 0), 0, 0.86);

 // Eyes, cheeks, details and brows (symmetrical pass).
 for (const sign of [-1, 1]) {
  c.save();
  c.scale(sign, 1);

  // Ultra-soft translucent airbrushed peach-rose cheek glow (never harsh pink blotches).
  glow(74, 52, 46, 25, '#f28286', effectiveBlush * 0.56);
  glow(66, 46, 36, 16, '#ffb2a8', effectiveBlush * 0.44);
  glow(72, 45, 14, 3.2, '#fff5ee', 0.16 + effectiveBlush * 0.26);

  // Face details (0 none, 1 freckles, 2 tear mole, 3 blush strokes, 4 star sticker, 5 nose bandage drawn below)
  if (a.detail === 1) {
   const freckleCol = mix(s, '#9a5240', 0.48);
   for (const [fx, fy, fr] of [
    [66, 50, 1.45], [78, 55, 1.2], [72, 60, 1.1], [59, 56, 1.0],
    [86, 49, 1.15], [48, 52, 0.85], [34, 56, 0.95], [21, 58, 0.85]
   ]) dot(fx, fy, fr, fr * 0.92, freckleCol);
  }
  if (a.detail === 2 && sign === 1) {
   dot(78, 43, 1.85, 1.85, line);
   dot(77.4, 42.3, 0.55, 0.55, '#fff4ea88');
  }
  if (a.detail === 3) {
   for (let j = 0; j < 3; j++) {
    path('M' + (64 + j * 6.0) + ' 51l-3.8 6.0', mix('#e8787d', rosy, 0.42), 1.35);
   }
  }
  if (a.detail === 4 && sign === -1) {
   c.save();
   c.translate(78, 54);
   c.rotate(-0.24);
   path('M0-9.2L2.3-2.5 9.0 0 2.3 2.5 0 9.2-2.3 2.5-9.0 0-2.3-2.5Z', '#ffd978');
   path('M0-5.8L1.4-1.5 5.6 0 1.4 1.5 0 5.8-1.4 1.5-5.6 0-1.4-1.5Z', '#fff9e4');
   c.restore();
  }

  // Modern anime eye placement (balanced inward spacing, sleeker almond proportions).
  c.translate(51.5, 14.5);
  const shapeRot = [-0.045, -0.14, 0.085, -0.015][a.shape] || 0;
  const shapeScaleY = [0.92, 0.86, 0.88, 0.74][a.shape] || 0.92;
  c.rotate(shapeRot + (expr === 'cool' ? 0.045 : expr === 'soft' ? -0.035 : 0));
  c.scale(eyeScale, eyeScale * shapeScaleY);

  // Delicate upper eyeshadow warm-peach wash.
  glow(-1, -14, 42, 20, lid, 0.20);

  // Per-eye animation state.
  const isWinkClosed = expr === 'wink' && sign === 1;
  const isLaughClosed = expr === 'laugh';
  const isSoftEye = expr === 'soft';
  const isCoolEye = expr === 'cool';

  if (isLaughClosed || isWinkClosed) {
   // Graceful calligraphic happy crescent arc.
   path('M-26 5Q-1 -16 27 4Q0 -8 -26 7.5Z', line);
   path('M19 -1L33 -7L26 3.5Z', line);
   path('M-17 -13Q0 -23 16 -14', lid, 1.15);
  } else if (blink >= 0.86) {
   // Sleek closed blink lash arc.
   path('M-26 3Q-2 15 28 -1Q4 19 -26 5.5Z', line);
   path('M19 4L32 -2L26 6.5Z', line);
   path('M-18 -11Q-2 -20 14 -15', lid, 1.1);
  } else {
   // Open or smoothly half-closed modern anime almond eye.
   const closeFactor = clamp(blink + (isCoolEye ? 0.20 : isSoftEye ? 0.11 : 0), 0, 0.85);
   const openY = 1 - closeFactor * 0.78;
   const upperLidY = -24 + closeFactor * 36;
   const lowerLidLift = isSoftEye ? 6.5 : expr === 'smile' ? 3.5 : 0;

   // Sleek almond/crescent sclera aperture.
   const scleraPath = new Path2D(
    `M-26 4C-23 ${-19 + closeFactor * 24} -6 ${-27 + closeFactor * 29} 13 ${-22 + closeFactor * 27}` +
    `C27 ${-18 + closeFactor * 23} 31 ${-4 + closeFactor * 8} 25 ${10 - lowerLidLift * 0.4}` +
    `C19 ${22 - lowerLidLift} 7 ${25 - lowerLidLift} -6 ${23 - lowerLidLift * 0.85}` +
    `Q-22 ${21 - lowerLidLift * 0.5} -26 4Z`
   );

   // Clean luminous sclera with cool-soft upper shadow.
   c.fillStyle = grad(0, upperLidY, 0, 22, [
    [0.00, '#cbc4d8'],
    [0.24, '#f0edf8'],
    [0.50, '#ffffff'],
    [1.00, '#fffcfa']
   ]);
   c.fill(scleraPath);

   c.save();
   c.clip(scleraPath);

   const ix = -1.5;
   const iy = 1.0 + closeFactor * 3.0;

   // Deep velvety outer limbal ring (refined oval so sclera breathes cleanly on both sides).
   dot(ix, iy, 16.8, 22.0, mix(tint(eyeHex, 0.16), line, 0.68));

   // Deep multi-stop luminous jewel iris gradient.
   const irisGrad = grad(0, iy - 21, 0, iy + 22, [
    [0.00, tint(eyeHex, 0.14)],
    [0.28, tint(eyeHex, 0.40)],
    [0.56, eyeHex],
    [0.80, mix(eyeHex, '#b8fff5', 0.42)],
    [1.00, mix(eyeHex, '#fff7c4', 0.74)]
   ]);
   dot(ix, iy, 15.1, 20.2, irisGrad);

   // Radiant lower glowing crescent inside iris (signature Genshin / Star Rail eye glow).
   glow(ix, iy + 10.5, 13.5, 10.5, mix(eyeHex, '#dbfff9', 0.62), 0.62);
   path(`M${ix - 11.5} ${iy + 10.5}Q${ix} ${iy + 21.5} ${ix + 11.5} ${iy + 10.5}Q${ix} ${iy + 25} ${ix - 11.5} ${iy + 10.5}`, '#fff9d8c8');

   // Crisp faceted anime radial iris shimmer (subtle lower-half rays).
   c.save();
   c.translate(ix, iy);
   c.scale(1, 1.32);
   for (let j = 0; j < 28; j++) {
    const u = (j + 1) * 0.224, co = Math.cos(u), si = Math.sin(u);
    if (si < 0.10) continue;
    c.beginPath();
    c.moveTo(co * (8.0 + (j % 3) * 0.8), si * (7.5 + (j % 3)));
    c.lineTo(co * 14.2, si * 14.2);
    c.strokeStyle = j % 2 ? '#fff9d658' : '#ffffff3a';
    c.lineWidth = 0.68;
    c.stroke();
   }
   c.restore();

   // Velvety dark pupil core with subtle jewel inner halo.
   dot(ix, iy - 2.2, 8.2, 12.6, mix(tint(eyeHex, 0.10), line, 0.54));
   dot(ix, iy - 3.6, 5.8, 8.8, '#161524');

   // Soft upper-lid occlusion shadow across upper iris.
   c.fillStyle = grad(0, upperLidY - 2, 0, iy + 5.5, [
    [0.0, '#231b36b0'],
    [0.62, '#34264f38'],
    [1.0, '#3e2d5c00']
   ]);
   c.fillRect(-32, -32, 64, 42);

   // Sharp geometric primary catchlight + tiny crisp secondary highlight.
   if (openY > 0.25) {
    // Primary diamond-oval catchlight upper corner.
    dot(ix - sign * 7.4, iy - 9.4, 4.4, 5.4, '#ffffff', -0.32 * sign);
    // Tiny crisp pinpoint secondary catchlight opposite lower corner.
    dot(ix + sign * 6.8, iy + 6.8, 1.95, 2.25, '#ffffff');
    // Subtle micro glint along upper-outer iris edge.
    dot(ix + sign * 9.5, iy - 3.8, 1.2, 1.2, '#fffef2e0');
   }
   c.restore();

   // Calligraphic dark-espresso upper eyelash line with graceful outer flick.
   const topL = -13 + closeFactor * 21;
   const topM = -27 + closeFactor * 29;
   const topR = -18 + closeFactor * 25;
   const innerM = -21.5 + closeFactor * 27;
   path(
    `M-26 6.5 C-27 ${topL} -12 ${topM} 7 ${topM + 0.8} Q22 ${topM + 1.5} 30 ${topR} ` +
    `L38 ${topR - 4.2} Q34.5 ${topR + 2.8} 29 ${topR + 5.2} ` +
    `Q32 ${-4 + closeFactor * 11} 26.5 ${8.5 - lowerLidLift * 0.4} ` +
    `C27 ${topL + 1.5} 17.5 ${innerM} 4.5 ${innerM} Q-22 ${innerM - 0.5} -26 6.5Z`,
    line
   );
   // Subtle hair-tinted specular highlight accent nestled inside upper lash arch.
   if (closeFactor < 0.35) {
    path(`M-8 ${topM + 2.4}Q7 ${topM + 1.8} 21 ${topR + 0.4}`, lashTint, 1.05);
    // Graceful outer eyelash flick feather.
    path(`M23 ${topR - 0.8}Q32 ${topR - 1.4} 38.5 ${topR - 6.2}Q35.5 ${topR + 1.4} 28.5 ${topR + 3.2}Z`, line);
   }

   // Crisp delicate double-eyelid crease line.
   path(`M-20 ${-20 + closeFactor * 17} Q-6 ${-32.5 + closeFactor * 20} 15 ${-30.5 + closeFactor * 19}`, lid, 1.15);

   // Minimal muted outer-third lower lash accent (never heavy or closed).
   path(
    `M-4 ${23.2 - lowerLidLift * 0.8} Q12 ${26.5 - lowerLidLift * 0.85} 23 ${16 - lowerLidLift * 0.5}`,
    mix(lid, line, 0.35),
    1.1
   );
  }
  c.restore();

  // Finely tapered expressive anime eyebrows sitting naturally beneath feathered bangs.
  c.save();
  c.scale(sign, 1);
  const browLift = expr === 'laugh' ? -4.5 : expr === 'smile' || expr === 'soft' ? -2.4 : expr === 'wink' && sign === 1 ? 3.0 : expr === 'cool' ? 2.8 : 0;
  const browTilt = expr === 'cool' ? 0.045 : expr === 'soft' ? -0.042 : 0;
  c.translate(0, browLift);
  c.rotate(browTilt);
  const browPaths = [
   'M22-33C42-44 72-46 89-31C71-41 49-39 26-29.5Q22-29 22-33Z',
   'M23-29C38-36 72-41 91-36L77-40C67-43 44-40 24-35Z',
   'M20-34Q47-51 71-42L91-32Q63-42 48-37L25-28Z',
   'M25-40Q60-44 87-27Q59-36 27-35.5Z'
  ];
  path(browPaths[a.brow] || browPaths[0], browCol);
  c.restore();
 }

 // Minimal delicate anime nose highlight + tiny soft warm shadow stroke.
 glow(-1.8, 54, 5.2, 11.5, '#fffaf2', 0.72);
 path('M-3.4 61.5Q0.4 64.6 4.0 60.4Q1.8 66.2 -3.4 61.5Z', mix(lid, s, 0.28));
 glow(0.3, 57.5, 2.2, 3.0, '#ffffff', 0.34);

 // Detail 5: Sporty nose bridge bandage.
 if (a.detail === 5) {
  c.save();
  c.translate(0, 42);
  c.rotate(-0.04);
  c.fillStyle = '#a8625838';
  c.beginPath();
  c.roundRect(-24, -6, 48, 14, 6.5);
  c.fill();
  c.fillStyle = grad(-24, -7, 24, 7, [[0, '#f4dfc8'], [0.5, '#fff4e6'], [1, '#eed5ba']]);
  c.beginPath();
  c.roundRect(-23.5, -7.2, 47, 13, 6);
  c.fill();
  c.strokeStyle = '#d3b294';
  c.lineWidth = 0.95;
  c.stroke();
  c.fillStyle = '#fff9f0';
  c.beginPath();
  c.roundRect(-9.5, -5.2, 19, 9.2, 2.2);
  c.fill();
  for (const px of [-18, -14.5, 14.5, 18]) {
   for (const py of [-2.8, 1.3]) dot(px, py, 0.85, 0.85, '#cda787');
  }
  c.restore();
 }

 // Refined graceful anime mouth — thin calligraphic lip line + soft lower-lip gloss tint.
 const lipLine = mix('#88424a', line, 0.26);
 const lipTint = mix('#ec8285', rosy, 0.42);

 const drawOpenSmile = (wide = 1, openH = 1) => {
  const w = 18.5 * wide;
  const topY = 89;
  const bottom = 104 + (openH - 1) * 6.5;
  const mouthOuter = path(
   `M${-w} ${topY}Q0 ${topY + 4.2} ${w} ${topY}C${w * 0.72} ${bottom} ${-w * 0.70} ${bottom} ${-w} ${topY}Z`,
   mix('#8f404b', line, 0.22)
  );
  c.save();
  c.clip(mouthOuter);
  c.fillStyle = grad(0, topY, 0, bottom, [[0, '#a34856'], [0.55, '#d66e74'], [1, '#f49996']]);
  c.fillRect(-30, topY - 4, 60, 34);
  // Soft coral tongue curve.
  path(`M${-w * 0.56} ${bottom - 4.5}Q0 ${bottom - 10} ${w * 0.56} ${bottom - 4.5}Q0 ${bottom + 2} ${-w * 0.56} ${bottom - 4.5}Z`, '#f7a5a1');
  // Crisp slender upper tooth arc.
  path(`M${-w * 0.78} ${topY + 0.8}Q0 ${topY + 4.4} ${w * 0.78} ${topY + 0.8}Q0 ${topY + 8.6} ${-w * 0.78} ${topY + 0.8}Z`, '#fffdf7');
  c.restore();
  path(`M${-w} ${topY}Q0 ${topY + 4.4} ${w} ${topY}`, lipLine, 1.35);
  glow(0, bottom + 1.8, 9.5, 2.0, '#fff8ed', 0.62);
 };

 if (expr === 'laugh') {
  drawOpenSmile(1.12, 1.18);
 } else if (expr === 'wink') {
  glow(0, 96, 15, 4.2, lipTint, 0.28);
  path('M-19 91Q-3 99 11 94Q18 91.5 22 85.5', lipLine, 1.55);
  path('M-8 98.5Q0 100.2 8 98.2', mix(lipTint, s, 0.35), 1.0);
  glow(0, 99.5, 9, 1.8, '#fffaf0', 0.72);
 } else if (expr === 'smile' || expr === 'soft') {
  const dip = expr === 'soft' ? 97.5 : 99.2;
  glow(0, 96.5, 16, 4.4, lipTint, 0.28);
  path(`M-20 90Q0 ${dip} 20 89.5`, lipLine, 1.5);
  path(`M-7 ${dip + 1.2}Q0 ${dip + 2.6} 7 ${dip + 1.2}`, mix(lipTint, s, 0.35), 1.0);
  glow(0, dip + 2.2, 9.5, 1.8, '#fffaf0', 0.74);
 } else if (expr === 'cool') {
  glow(1, 96, 13, 3.6, lipTint, 0.22);
  path('M-16 93.5Q1 95.5 14 91.5Q19 89.8 22 86', lipLine, 1.45);
  glow(1, 98.2, 8.5, 1.7, '#fff9ee', 0.60);
 } else {
  // Neutral expression uses base a.mouth (0..3).
  if (a.mouth === 2) {
   drawOpenSmile(0.96, 0.94);
  } else {
   glow(0, 96, 15, 4.0, lipTint, 0.25);
   const mPaths = [
    'M-19.5 91Q-4 97.8 11 93.8Q17 92.2 20.5 88.5',
    'M-15 93.5Q0 92.4 15 93.5',
    '',
    'M-18.5 93Q4 97.2 20 87.5'
   ];
   path(mPaths[a.mouth] || mPaths[0], lipLine, 1.48);
   // Soft lower-lip shadow & gloss hint.
   path('M-6.5 97.8Q0 99.4 6.5 97.8', mix(lipTint, s, 0.38), 0.95);
   glow(0, 99.0, 9.5, 1.8, '#fffaf0', 0.72);
  }
 }

 c.restore();
}

export function faceMap(a, side = 1152) {
 const canvas = document.createElement('canvas');
 canvas.width = side;
 canvas.height = side;
 const tex = new T.CanvasTexture(canvas);
 tex.colorSpace = T.SRGBColorSpace;
 tex.anisotropy = 4;
 const ctx = canvas.getContext('2d', { alpha: false });
 let last = '';
 function refresh(look, blinkAmt = 0, expr = 'neutral') {
  const b = typeof blinkAmt === 'boolean' ? (blinkAmt ? 1 : 0) : clamp(blinkAmt || 0, 0, 1);
  const bq = Math.round(b * 24);
  const k = [
   look.skin, look.eyes, look.hair, look.brow, look.shape, look.mouth, look.detail,
   (look.eyeScale || 0).toFixed(3), (look.blush ?? defaultLook.blush).toFixed(3),
   bq, expr
  ].join('|');
  if (k === last) return;
  last = k;
  paint(ctx, look, bq / 24, expr);
  tex.needsUpdate = true;
 }
 refresh(a, 0, 'neutral');
 function dispose() {
  tex.dispose();
 }
 return { tex, refresh, dispose };
}
