// Unified stylized wardrobe & socket fitting for both male and female rigs.
// Uses stylizedMat from studioModel.js so head, neck, collar, and body share
// identical NPR lighting and rim shading with zero seams.
import * as T from 'three';
import { defaultLook } from './studioFace.js';
import { studioHead, studioLight, stylizedMat } from './studioModel.js';

const V = (...a) => new T.Vector3(...a);
const col = hex => new T.Color(hex);

function jacket(light, female = false) {
 const m = new T.MeshBasicMaterial({ side: T.DoubleSide });
 const u = {
  skin: { value: col(defaultLook.skin) },
  top: { value: col(defaultLook.top) },
  accent: { value: col(defaultLook.accent) },
  denim: { value: col(defaultLook.denim) },
  shoes: { value: col(defaultLook.shoes) },
  outfit: { value: 0 },
  femaleBody: { value: female ? 1.0 : 0.0 },
  keyDir: { value: light.key },
  tint: { value: light.tint },
  edge: { value: light.rim }
 };
 m.userData.setLook = a => {
  for (const k of ['skin', 'top', 'accent', 'denim', 'shoes']) {
   if (a[k]) u[k].value.set(a[k]);
  }
  u.outfit.value = a.cut || 0;
 };
 m.customProgramCacheKey = () => 'coast-traveller-jacket.7';
 m.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, u);
  shader.vertexShader = 'varying vec3 restAt,clothN,clothV;\n' + shader.vertexShader
   .replace('#include <begin_vertex>', '#include <begin_vertex>\nrestAt=position;')
   .replace('#include <project_vertex>', '#include <project_vertex>\nclothV=-mvPosition.xyz;\nclothN=normalize(normalMatrix*vec3(skinMatrix*vec4(normal,0.)));');
  shader.fragmentShader = [
   'varying vec3 restAt,clothN,clothV;',
   'uniform vec3 top,accent,denim,skin,shoes,keyDir,tint,edge;',
   'uniform float outfit,femaleBody;',
   'float aaBand(float v,float lo,float hi,float w){return smoothstep(lo-w,lo+w,v)*(1.-smoothstep(hi-w,hi+w,v));}',
   'float aaLine(float v,float c,float hw,float w){return 1.-smoothstep(hw-w,hw+w,abs(v-c));}'
  ].join('\n') + '\n' + shader.fragmentShader.replace('#include <opaque_fragment>', [
   'vec3 n=normalize(clothN);',
   'vec3 v=normalize(clothV);',
   // Normalize male/female bind-pose coordinates into canonical garment space.
   'float sx=mix(1.0,1.18,femaleBody);',
   'float sy=mix(1.0,1.122,femaleBody);',
   'float x=abs(restAt.x)*sx;',
   'float y=restAt.y*sy;',
   'float z=restAt.z - femaleBody*0.014;',
   'float shade=clamp(dot(n,keyDir),-1.,1.);',
   'float contour=1.-clamp(abs(dot(n,v)),0.,1.);',
   'float rim=pow(contour,3.0);',
   'float lit=smoothstep(-.26,.18,shade)*.58 + smoothstep(.10,.92,shade)*.42;',

   // Palette derivations.
   'vec3 ivory=vec3(.975,.948,.882);',
   'vec3 darkTop=top*.48;',
   'vec3 deepTop=top*.66;',
   'vec3 shoeDark=shoes*.55;',
   'vec3 denimDark=denim*.66;',

   // Clean subtle fabric micro-weave (modern anime cel clarity, never noisy).
   'float weave=(sin(x*290.)*sin(y*290.)*.5+.5)*.009 + (sin((x+y)*180.)*.5+.5)*.005;',
   'float ribKnit=(sin(x*380.)*.5+.5)*.015;',

   // Arm, sleeve & torso masks calibrated cleanly along forearm axis `a`.
   // Forearm elbow sits around a=0.25, wrist joint at a=0.48..0.50; sleeves terminate
   // cleanly BEFORE the wrist joint so ZERO cuff blotch ever bleeds onto the hand!
   'float a=dot(vec2(x-.196,y-1.376),vec2(.45,-.89));',
   'float sleeveMask=smoothstep(.208,.222,x)*smoothstep(1.48-x*1.66-.012,1.48-x*1.66+.012,y);',
   'float armRegion=max(smoothstep(.316,.332,x)*smoothstep(.640,.675,y), sleeveMask*smoothstep(.212,.230,a));',
   'float hemLine=.926+.086*x;',
   'float torsoMask=smoothstep(hemLine-.008,hemLine+.008,y)*(1.-armRegion);',
   'float shoeMask=1.-smoothstep(.164,.178,y);',
   'float isSkin=0.0;',

   // 1) Base trousers (denim / chinos) with clean cuff, seam & pocket shading.
   'vec3 tone=denim*(.992+weave);',
   'float cuff=1.-smoothstep(.212,.228,y);',
   'tone=mix(tone,denimDark,cuff*.42);',
   'float beltZone=aaBand(y,.775,.815,.006);',
   'tone=mix(tone,denim*.64,beltZone*.52);',
   'float outseam=aaLine(x,.214,.0032,.002)*smoothstep(.58,.64,y);',
   'tone=mix(tone,denim*1.20,outseam*.40);',
   'float trouserShade=smoothstep(.88,.94,y)*.11;',
   'tone*=1.-trouserShade;',

   // 2) Sneakers with customizable shoes + accent trim + crisp ivory sole.
   'vec3 shoeCol=shoes;',
   'float soleBand=1.-smoothstep(.034,.044,y);',
   'float collarBand=smoothstep(.120,.132,y);',
   'shoeCol=mix(shoeCol,ivory,max(soleBand,collarBand*.92));',
   'shoeCol=mix(shoeCol,shoeDark,aaBand(y,.044,.076,.005)*.65);',
   'float toeCap=smoothstep(.042,.056,z)*smoothstep(.086,.098,y)*(1.-collarBand);',
   'shoeCol=mix(shoeCol,ivory,toeCap*.85);',
   'float shoeAccent=aaLine(z,.118,.014,.004)*smoothstep(.062,.074,y)*(1.-collarBand);',
   'shoeCol=mix(shoeCol,accent,shoeAccent);',
   'tone=mix(tone,shoeCol,shoeMask);',

   // 3) Torso outfits (5 distinct cuts: 0 Windbreaker, 1 Preppy Knit, 2 Street Tee, 3 Utility Jacket, 4 Raglan Sweatshirt).
   'vec3 topCol=top*(.992+weave);',
   'if(outfit<.5){',
   '  // Cut 0: 海风冲锋衣 (sleek two-tone colorblock tech windbreaker)',
   '  float cutline=1.298+.175*x;',
   '  float yoke=smoothstep(cutline-.007,cutline+.007,y);',
   '  topCol=mix(topCol,ivory*(.99+weave),yoke);',
   '  topCol=mix(topCol,accent,aaLine(y,cutline,.011,.0035));',
   '  topCol=mix(topCol,darkTop,aaLine(y,cutline-.015,.0035,.002));',
   '  float hemTrim=1.-smoothstep(.978,.994,y);',
   '  topCol=mix(topCol,darkTop,hemTrim);',
   '  float zipCenter=aaLine(x,0.,.0055,.0025)*smoothstep(0.,.02,z);',
   '  float zipTrim=aaLine(x,.009,.003,.002)*smoothstep(0.,.02,z);',
   '  topCol=mix(topCol,ivory,zipTrim*.8);',
   '  topCol=mix(topCol,darkTop,zipCenter);',
   '  float pkt=aaLine((y-1.094)*.62+x,.122,.0035,.002)*aaBand(y,1.02,1.145,.006)*smoothstep(-.01,.02,z);',
   '  topCol=mix(topCol,darkTop,pkt*.9);',
   '  float backV=aaLine(y,1.108+.28*x,.018,.004)*aaBand(y,1.04,1.24,.008)*(1.-smoothstep(-.112,-.096,z));',
   '  topCol=mix(topCol,ivory,backV*.92);',
   '}else if(outfit<1.5){',
   '  // Cut 1: 学院针织毛衣 (cozy preppy V-neck knit sweater with stripes)',
   '  topCol=top*(.986+ribKnit);',
   '  float ribHem=1.-smoothstep(.984,1.002,y);',
   '  topCol=mix(topCol,deepTop,ribHem*.82);',
   '  float stripeMain=aaLine(y,1.228,.024,.004)*smoothstep(.19,.16,x);',
   '  float stripeSub=aaLine(y,1.178,.0075,.003);',
   '  topCol=mix(topCol,ivory,stripeMain*.92);',
   '  topCol=mix(topCol,accent,stripeSub);',
   '  float vNeck=smoothstep(1.32+x*1.12-.008,1.32+x*1.12+.008,y)*smoothstep(-.02,.02,z)*(1.-smoothstep(.085,.105,x));',
   '  float vTrim=aaLine(y,1.32+x*1.12,.008,.003)*smoothstep(-.02,.02,z)*(1.-smoothstep(.095,.115,x));',
   '  topCol=mix(topCol,ivory,vNeck);',
   '  topCol=mix(topCol,accent,vTrim*.85);',
   '}else if(outfit<2.5){',
   '  // Cut 2: 宽松潮酷T恤 (relaxed streetwear tee with layered under-hem & graphic band)',
   '  float underHem=1.-smoothstep(.948,.964,y);',
   '  topCol=mix(topCol,ivory,underHem*.95);',
   '  float chestBar=aaBand(y,1.175,1.215,.004)*(1.-smoothstep(.135,.150,x))*smoothstep(0.,.03,z);',
   '  float chestThin=aaLine(y,1.158,.005,.0025)*(1.-smoothstep(.115,.130,x))*smoothstep(0.,.03,z);',
   '  topCol=mix(topCol,accent,chestBar*.92);',
   '  topCol=mix(topCol,ivory,chestThin*.9);',
   '  float sleeveEdge=aaLine(a,.176,.012,.0035)*smoothstep(.178,.192,x);',
   '  topCol=mix(topCol,accent,sleeveEdge);',
   '}else if(outfit<3.5){',
   '  // Cut 3: 复古工装夹克 (utility jacket with open inner tee & chest pockets)',
   '  float innerShirt=(1.-smoothstep(.038,.050,x))*smoothstep(0.,.025,z);',
   '  float placket=aaLine(x,.048,.006,.0025)*smoothstep(0.,.025,z);',
   '  topCol=mix(topCol,ivory*(.99+weave),innerShirt);',
   '  topCol=mix(topCol,darkTop,placket);',
   '  float pktBox=aaBand(x,.072,.148,.004)*aaBand(y,1.14,1.225,.004)*smoothstep(0.,.025,z);',
   '  float pktFlap=aaBand(x,.070,.150,.003)*aaLine(y,1.225,.008,.003)*smoothstep(0.,.025,z);',
   '  float pktBtn=smoothstep(.009,.005,length(vec2(x-.110,y-1.202)))*smoothstep(0.,.025,z);',
   '  topCol=mix(topCol,deepTop,pktBox*.55);',
   '  topCol=mix(topCol,darkTop,pktFlap*.82);',
   '  topCol=mix(topCol,accent,pktBtn);',
   '  float beltHem=1.-smoothstep(.972,.988,y);',
   '  topCol=mix(topCol,darkTop,beltHem*.75);',
   '}else{',
   '  // Cut 4: 极简撞色卫衣 (clean raglan athletic sweatshirt)',
   '  float raglan=smoothstep(1.245-x*.78-.008,1.245-x*.78+.008,y)*smoothstep(.075,.092,x);',
   '  float raglanSeam=aaLine(y,1.245-x*.78,.005,.0025)*smoothstep(.075,.092,x);',
   '  vec3 ragCol=mix(ivory,accent,.22);',
   '  topCol=mix(topCol,ragCol*(.99+weave),raglan);',
   '  topCol=mix(topCol,accent,raglanSeam*.88);',
   '  float waistRib=1.-smoothstep(.976,.992,y);',
   '  topCol=mix(topCol,darkTop,waistRib*.78);',
   '  float kangaroo=aaLine(y,1.035,.0045,.0025)*(1.-smoothstep(.115,.128,x))*smoothstep(0.,.02,z);',
   '  topCol=mix(topCol,darkTop,kangaroo*.65);',
   '}',

   // Clean upper-chest skin opening transitioning seamlessly into the sculpted neck.
   'float neckSkin=(1.-smoothstep(.076,.092,x))*smoothstep(1.404,1.422,y)*smoothstep(-.125,-.095,z);',
   'topCol=mix(topCol,skin,neckSkin);',
   'tone=mix(tone,topCol,torsoMask);',
   'isSkin=max(isSkin, torsoMask*neckSkin);',

   // 4) Arms & Sleeves (razor-clean perpendicular cuff cut above the wrist joint!).
   'vec3 armCol=skin;',
   'float sleeveLen=outfit>1.5 && outfit<2.5 ? .226 : mix(.448,.426,femaleBody);',
   'float inSleeve=1.-smoothstep(sleeveLen-.006,sleeveLen+.006,a);',
   'float cuffDist=sleeveLen-a;',
   'vec3 slvBase=outfit>3.5 ? mix(ivory,accent,.22) : top;',
   'slvBase*=(.992+weave);',
   'if(outfit<.5){',
   '  // Windbreaker clean sporty cuff + crisp accent stripe',
   '  slvBase=mix(slvBase,darkTop,1.-smoothstep(.038,.050,cuffDist));',
   '  slvBase=mix(slvBase,ivory,aaLine(cuffDist,.032,.007,.0025));',
   '  slvBase=mix(slvBase,ivory,aaLine(a,.188,.011,.003));',
   '  slvBase=mix(slvBase,accent,aaBand(a,.158,.175,.003));',
   '}else if(outfit<1.5){',
   '  // Preppy sweater ribbed cuff + ivory stripe',
   '  slvBase=mix(slvBase,deepTop,(1.-smoothstep(.034,.046,cuffDist))*.85);',
   '  slvBase=mix(slvBase,ivory,aaLine(cuffDist,.046,.007,.0025));',
   '  slvBase=mix(slvBase,accent,aaLine(cuffDist,.064,.0055,.002));',
   '}else if(outfit<2.5){',
   '  // Street tee short-sleeve cuff trim',
   '  slvBase=mix(slvBase,accent,aaLine(cuffDist,.016,.009,.003));',
   '}else if(outfit<3.5){',
   '  // Utility jacket dark cuffed sleeve',
   '  slvBase=mix(slvBase,darkTop,(1.-smoothstep(.034,.046,cuffDist))*.85);',
   '  slvBase=mix(slvBase,accent,aaLine(cuffDist,.046,.0045,.002));',
   '}else{',
   '  // Raglan sweatshirt crisp dark cuff & ivory band',
   '  slvBase=mix(slvBase,darkTop,(1.-smoothstep(.034,.046,cuffDist))*.85);',
   '  slvBase=mix(slvBase,ivory,aaLine(cuffDist,.046,.0065,.0025));',
   '}',
   'armCol=mix(armCol,slvBase,inSleeve);',
   'tone=mix(tone,armCol,armRegion);',
   'isSkin=max(isSkin, armRegion*(1.-inSleeve));',

   // Unified NPR lighting matching studioModel.js stylizedMat 100% identically!
   'vec3 clothLit=mix(vec3(.78,.76,.84),vec3(1.05,1.03,1.01),lit);',
   'float skinLitK=smoothstep(-.34,.22,shade)*.62 + smoothstep(.10,.92,shade)*.38;',
   'vec3 skinLit=mix(vec3(.968,.828,.808),vec3(1.032,1.012,1.002),skinLitK);',
   'outgoingLight=tone*mix(clothLit,skinLit,isSkin)*tint;',
   'float clothRim=rim*(.14+.34*max(0.,n.y))+.014*max(0.,n.y);',
   'float skinRim=pow(contour,3.2)*(.11+.26*max(0.,n.y))+.012*max(0.,n.y);',
   'outgoingLight+=edge*mix(clothRim,skinRim,isSkin);',
   'outgoingLight*=1.-smoothstep(mix(.89,.90,isSkin),1.,contour)*mix(.20,.16,isSkin);',
   '#include <opaque_fragment>'
  ].join('\n'));
 };
 return m;
}

// Attach in measured bind space so head/collar/back sockets never bake animation drift.
function socket(bones, rest, i, pos) {
 const root = new T.Group(), q = rest[i].R.clone().invert();
 root.quaternion.copy(q);
 root.position.copy(pos).sub(rest[i].P).applyQuaternion(q);
 bones[i].add(root);
 return root;
}

// Tailor slender seamless sculpted neck & sleek fashion-tailored anime collars
// for all 5 outfit cuts — ZERO puffy donut collars, ZERO Z-fighting!
function tailor(collarRoot, light, female = false) {
 const fitRoot = new T.Group();
 fitRoot.name = 'wardrobe · tailor';
 if (female) {
  // Calibrated to woman-in-sweater.asset.js chest/collarbone geometry.
  fitRoot.scale.set(0.87, 0.91, 0.90);
  fitRoot.position.set(0, -0.004, 0.017);
 }
 collarRoot.add(fitRoot);

 const dyed = stylizedMat({ color: defaultLook.top }, light, false, false);
 // vertexColors: true multiplies cleanly with skinMat.color so chin-shadow gradient
 // adapts automatically to every skin tone!
 const skinMat = stylizedMat({ color: defaultLook.skin, vertexColors: true }, light, true, false);
 const contrast = stylizedMat({ color: '#1b3545' }, light, false, false);
 const accentMat = stylizedMat({ color: defaultLook.accent }, light, false, false);
 const ivory = stylizedMat({ color: '#faf3e2' }, light, false, false);
 const brass = stylizedMat({ color: '#f0b861' }, light, false, false);

 const materials = [dyed, skinMat, contrast, accentMat, ivory, brass];
 const geometries = [];

 const mesh = (parent, g, m) => {
  geometries.push(g);
  const obj = new T.Mesh(g, m);
  obj.frustumCulled = false;
  parent.add(obj);
  return obj;
 };
 const tube = (parent, pts, r, m) => mesh(
  parent,
  new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => V(...q))), 26, r, 8, false),
  m
 );

 // Clean outward-normal lofted ring/arc mesh (supports full closed rings or open-front V-notches
 // plus optional per-vertex color shading for warm under-chin shadows).
 function ring(parent, rows, m, opts = {}) {
  const { tStart = 0, tEnd = Math.PI * 2, segs = 54, shadeFn = null } = opts;
  const p = [], cols = [], idx = [];
  for (let j = 0; j < rows.length; j++) {
   const [y, x, z, cz, rise = 0, seam = 0] = rows[j];
   for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const t = tStart + u * (tEnd - tStart);
    const cs = Math.cos(t), sn = Math.sin(t);
    const s = seam * Math.sin(t * 20);
    p.push(sn * (x + s), y + rise * (1 - cs) * 0.5, cz + (z + s) * cs);
    if (shadeFn) {
     const c = shadeFn(j, t, cs, sn);
     cols.push(c[0], c[1], c[2]);
    }
    if (j && i) {
     const b = j * (segs + 1) + i, a = b - segs - 1;
     // Consistent outward counter-clockwise winding for BOTH triangles!
     idx.push(a - 1, a, b, a - 1, b, b - 1);
    }
   }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  if (shadeFn) g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(parent, g, m);
 }

 // 1) Smooth, slender, anatomically graceful sculpted neck with subtle warm chin cast-shadow
 //    baked into vertex colors at the top of the throat — ZERO overlap with cropped torso!
 ring(fitRoot, [
  [1.388, 0.084, 0.076, -0.044],
  [1.426, 0.056, 0.055, -0.046],
  [1.468, 0.047, 0.048, -0.047],
  [1.516, 0.046, 0.048, -0.047],
  [1.560, 0.048, 0.052, -0.046]
 ], skinMat, {
  segs: 56,
  shadeFn: (j, _t, cs) => {
   const front = Math.max(0, cs);
   // Gentle warm peach-rose cast shadow directly under the chin (rows 3 & 4).
   const k = j === 4 ? (0.85 + 0.15 * front) : j === 3 ? (0.28 + 0.42 * front) : j === 2 ? (0.04 * front) : 0;
   return [1 - 0.075 * k, 1 - 0.175 * k, 1 - 0.190 * k];
  }
 });

 const zOff = female ? 0.015 : 0;

 // 2) Cut 0 (海风冲锋衣): Sleek low stand-collar with crisp open V-front zip notch +
 //    neat flat-draped folded hood strictly BEHIND the upper back/shoulders + minimalist drawstrings!
 const windbreakerCollar = new T.Group();
 fitRoot.add(windbreakerCollar);
 // Open-front tailored stand collar (leaves crisp V-notch open in front of throat).
 ring(windbreakerCollar, [
  [1.396, 0.086, 0.080, -0.043],
  [1.418, 0.074, 0.072, -0.045, 0.005],
  [1.442, 0.068, 0.068, -0.046, 0.010],
  [1.444, 0.064, 0.064, -0.046, 0.010],
  [1.416, 0.060, 0.060, -0.046, 0.004]
 ], dyed, { tStart: 0.24, tEnd: Math.PI * 2 - 0.24, segs: 44 });
 // Crisp dark inner collar lining visible along the open front edges.
 ring(windbreakerCollar, [
  [1.404, 0.062, 0.062, -0.046, 0.003],
  [1.438, 0.061, 0.061, -0.046, 0.009]
 ], contrast, { tStart: 0.24, tEnd: Math.PI * 2 - 0.24, segs: 36 });
 // Neat flat-folded hood draped strictly BEHIND the upper back/shoulders (NEVER around throat!).
 ring(windbreakerCollar, [
  [1.344, 0.112, 0.098, -0.072],
  [1.368, 0.122, 0.112, -0.076, 0.004],
  [1.398, 0.114, 0.106, -0.072, 0.008],
  [1.422, 0.092, 0.086, -0.062, 0.006]
 ], dyed, { tStart: Math.PI * 0.58, tEnd: Math.PI * 1.42, segs: 28 });
 // Inner contrast fold shadow inside back hood drape.
 ring(windbreakerCollar, [
  [1.360, 0.100, 0.096, -0.074],
  [1.394, 0.098, 0.094, -0.072, 0.006],
  [1.416, 0.082, 0.078, -0.062, 0.005]
 ], contrast, { tStart: Math.PI * 0.62, tEnd: Math.PI * 1.38, segs: 24 });
 // Crisp V-notch front trim & minimalist thin drawstrings with brass aglets.
 for (const s of [-1, 1]) {
  tube(windbreakerCollar, [
   [s * 0.015, 1.394, 0.036 + zOff * 0.4],
   [s * 0.022, 1.418, 0.026 + zOff * 0.3],
   [s * 0.018, 1.442, 0.019 + zOff * 0.2]
  ], 0.0032, ivory);
  tube(windbreakerCollar, [
   [0.036 * s, 1.396, 0.056 + zOff],
   [0.035 * s, 1.356, 0.078 + zOff],
   [0.036 * s, 1.308, 0.082 + zOff],
   [0.038 * s, 1.268 + s * 0.005, 0.088 + zOff]
  ], 0.0023, accentMat);
  tube(windbreakerCollar, [
   [0.038 * s, 1.268 + s * 0.005, 0.088 + zOff],
   [0.039 * s, 1.252 + s * 0.005, 0.090 + zOff]
  ], 0.0030, brass);
 }

 // 3) Cut 1 (学院针织毛衣): Crisp thin layered white shirt collar peeking neatly above V-neck knit rib.
 const preppyCollar = new T.Group();
 fitRoot.add(preppyCollar);
 ring(preppyCollar, [
  [1.396, 0.074, 0.072, -0.044],
  [1.422, 0.062, 0.062, -0.046, 0.005],
  [1.440, 0.058, 0.058, -0.046, 0.007],
  [1.426, 0.053, 0.053, -0.046, 0.004]
 ], ivory, { tStart: 0.16, tEnd: Math.PI * 2 - 0.16, segs: 42 });
 for (const s of [-1, 1]) {
  // Crisp folded white shirt collar points.
  tube(preppyCollar, [
   [s * 0.014, 1.396, 0.040 + zOff * 0.5],
   [s * 0.046, 1.404, 0.034 + zOff * 0.4],
   [s * 0.065, 1.424, -0.002],
   [s * 0.060, 1.442, -0.066]
  ], 0.0068, ivory);
  // Sleek V-neck knit rib accent piping.
  tube(preppyCollar, [
   [s * 0.004, 1.348, 0.068 + zOff],
   [s * 0.054, 1.394, 0.048 + zOff * 0.5],
   [s * 0.078, 1.418, -0.014]
  ], 0.0042, accentMat);
 }

 // 4) Cut 2 (潮酷T恤): Clean slim ribbed crewneck ring flush with the shoulders.
 const crewNeck = ring(fitRoot, [
  [1.394, 0.088, 0.082, -0.042],
  [1.404, 0.086, 0.080, -0.043],
  [1.418, 0.076, 0.072, -0.045, 0.003, 0.0006],
  [1.420, 0.058, 0.058, -0.046]
 ], ivory, { segs: 48 });

 // 5) Cut 3 (复古工装夹克): Sharp tailored open lapel collar with clean inner tee neckline.
 const lapelGroup = new T.Group();
 fitRoot.add(lapelGroup);
 // Clean inner ivory tee rim peeking cleanly inside the open jacket.
 ring(lapelGroup, [
  [1.396, 0.072, 0.068, -0.044],
  [1.414, 0.066, 0.064, -0.045],
  [1.416, 0.056, 0.056, -0.046]
 ], ivory, { segs: 40 });
 // Sharp open jacket stand/turnover collar.
 ring(lapelGroup, [
  [1.394, 0.090, 0.084, -0.044],
  [1.420, 0.082, 0.078, -0.046, 0.008],
  [1.440, 0.072, 0.070, -0.047, 0.011],
  [1.424, 0.062, 0.062, -0.046, 0.006]
 ], dyed, { tStart: 0.34, tEnd: Math.PI * 2 - 0.34, segs: 42 });
 for (const s of [-1, 1]) {
  tube(lapelGroup, [
   [s * 0.042, 1.322, 0.078 + zOff],
   [s * 0.066, 1.372, 0.062 + zOff * 0.7],
   [s * 0.082, 1.418, 0.012],
   [s * 0.070, 1.442, -0.068]
  ], 0.0085, dyed);
  tube(lapelGroup, [
   [s * 0.048, 1.326, 0.082 + zOff],
   [s * 0.072, 1.376, 0.066 + zOff * 0.7]
  ], 0.0028, accentMat);
 }

 // 6) Cut 4 (撞色卫衣): Clean sporty mock-neck / thin trim band.
 const mockNeck = new T.Group();
 fitRoot.add(mockNeck);
 ring(mockNeck, [
  [1.396, 0.084, 0.080, -0.043],
  [1.416, 0.070, 0.068, -0.045, 0.004],
  [1.434, 0.062, 0.062, -0.046, 0.005],
  [1.432, 0.055, 0.056, -0.046, 0.004]
 ], dyed, { segs: 48 });
 ring(mockNeck, [
  [1.422, 0.067, 0.066, -0.046, 0.004],
  [1.428, 0.064, 0.064, -0.046, 0.005]
 ], accentMat, { segs: 48 });

 // Coastal crest chest badge (visible for cuts 0 and 3).
 const badge = new T.Group();
 fitRoot.add(badge);
 badge.position.set(-0.098, 1.272, female ? 0.130 : 0.098);
 badge.rotation.y = -0.38;
 mesh(badge, new T.CylinderGeometry(0.025, 0.025, 0.0045, 32), contrast).rotation.x = Math.PI / 2;
 mesh(badge, new T.TorusGeometry(0.023, 0.0018, 7, 28), ivory).position.z = 0.0025;
 tube(badge, [[-0.013, -0.005, 0.0045], [-0.005, 0.0035, 0.0045], [0, -0.002, 0.0045], [0.005, 0.0035, 0.0045], [0.013, 0.009, 0.0045]], 0.0021, ivory);
 const coin = mesh(badge, new T.SphereGeometry(0.0048, 12, 10), accentMat);
 coin.position.set(-0.0035, 0.009, 0.0045);

 function update(a) {
  const cut = Math.round(a.cut || 0);
  dyed.color.set(a.top || defaultLook.top);
  skinMat.color.set(a.skin || defaultLook.skin);
  contrast.color.set(a.top || defaultLook.top).multiplyScalar(0.45);
  accentMat.color.set(a.accent || defaultLook.accent);
  windbreakerCollar.visible = cut === 0;
  preppyCollar.visible = cut === 1;
  crewNeck.visible = cut === 2;
  lapelGroup.visible = cut === 3;
  mockNeck.visible = cut === 4;
  badge.visible = cut === 0 || cut === 3;
 }

 function dispose() {
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
 }

 return { update, dispose };
}

export function fitTraveller(mesh, bones, rest, female = false) {
 const light = studioLight();
 // Calibrate head socket directly from rest[17] (Head bone) for refined 0.00087/0.00084 anime proportions.
 const headPos = female
  ? V(rest[17].P.x, rest[17].P.y + 0.128, rest[17].P.z + 0.008)
  : V(0, rest[17].P.y + 0.136, rest[17].P.z + 0.040);
 const head = socket(bones, rest, 17, headPos);
 const collar = socket(bones, rest, 11, V(0, 0, 0));
 // Upper-back socket on Spine (bone 11) for jetpack & backpack gear!
 const backMount = socket(bones, rest, 11, female ? V(0, 1.150, -0.134) : V(0, 1.275, -0.145));
 backMount.name = 'traveller · backMount';

 const portrait = studioHead(defaultLook, light);
 portrait.group.scale.setScalar(female ? 0.00084 : 0.00087);
 head.add(portrait.group);

 const wardrobe = tailor(collar, light, female);
 const material = mesh.material = jacket(light, female);

 const apply = next => {
  portrait.set(next);
  material.userData.setLook(portrait.look);
  wardrobe.update(portrait.look);
  mesh.userData.appearance = { ...portrait.look };
 };

 apply(defaultLook);
 mesh.userData.fit = apply;
 mesh.userData.profile = light;
 mesh.userData.backMount = backMount;
 mesh.userData.blink = portrait.blink;
 mesh.userData.setExpression = expr => portrait.setExpression(expr);
 mesh.userData.dispose = () => {
  portrait.dispose();
  wardrobe.dispose();
  material.dispose();
 };

 return { head, collar, backMount };
}
