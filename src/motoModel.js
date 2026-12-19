// 独立摩托车 3D 外景与第一人称座舱模型（彻底区别于带菜篮子的城市自行车）。
// 长 2.06m × 宽 0.76m × 高 1.12m：流线油箱、熏黑斜风挡、双后视镜、粗胎、引擎块、阶梯双座与右后斜扬排气管。
import {T,scene,mats,canvas,material,box,beam,quad,face,plane,chunkGroup} from './gfx.js';
import {PI,TAU,clamp} from './layout.js';
import {rideGloves} from './grips.js';
import twoWheel from './twoWheel.asset.js';

const tankTeal='#1b6f6a',accentOrange='#d95b38',ivoryTrim='#ede6d6',frameDark='#202930',engineGrey='#4c5860',chromeCol='#b8c4c6',tyreCol='#1f2225',seatDark='#262b2f';

let motoReady=false,motoCockpit=null,motoBars=null,motoFront=null,motoGloves=null,motoLevers=[],motoFlame=null;
let motoGaugeCtx=null,motoGaugeTag='';

function circle(x,y,z,R,r,c,axis='x',m='cockpit',steps=30){
 const pts=[];
 for(let i=0;i<=steps;i++){
  const t=i*TAU/steps,a=R*Math.sin(t),b=R*Math.cos(t);
  pts.push(axis==='z'?[x+a,y+b,z]:axis==='x'?[x,y+a,z+b]:[x+a,y,z+b]);
 }
 for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],r,r,c,m,7);
}

function ensureMotoMaterials(){
 if(motoReady)return;
 motoReady=true;
 const tex=canvas(640,256,()=>{});
 motoGaugeCtx=tex.getContext('2d');
 material('motoGauge',tex,{flat:true,wrap:false,shadow:false});
 material('motoGlass',null,{transparent:true,depthWrite:false,opacity:.48,shadow:false,flat:true});
 material('nitroGlow',null,{transparent:true,depthWrite:false,opacity:.82,shadow:false,flat:true});
}

export function drawMotoDial(v,c,sport){
 ensureMotoMaterials();
 const kmh=Math.round(Math.abs(v)*3.6);
 const gear=c?.gear||1;
 const rpm=Math.round((c?.rpm||1400)/50)*50;
 const nitro=Math.round((sport?.nitro||0)*100);
 const boosting=!!(sport?.nitroTime>0);
 const wheelie=!!sport?.wheelie;
 const tag=`${kmh}:${gear}:${rpm}:${nitro}:${boosting}:${wheelie}`;
 if(tag===motoGaugeTag)return;
 motoGaugeTag=tag;

 const g=motoGaugeCtx,w=640,h=256;
 g.fillStyle='#0d1820';g.fillRect(0,0,w,h);
 g.strokeStyle='#264955';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);

 // 弧形转速条（青 -> 琥珀 -> 红）
 const frac=clamp((rpm-1200)/7600,0,1);
 const segs=22;
 for(let i=0;i<segs;i++){
  const t=i/(segs-1),x=28+t*584,y=46-Math.sin(t*PI)*16;
  const active=t<=frac;
  const col=t>.78?'#f43f5e':t>.54?'#ffb84d':'#27d7c4';
  g.fillStyle=active?col:'#1d313b';
  g.fillRect(x,y,19,20);
 }

 // 居中大字时速
 g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=boosting?'#ff8647':'#f2faf7';
 g.font='700 124px Arial';g.fillText(String(kmh),320,148,270);
 g.fillStyle='#89b7bd';g.font='600 28px Arial';g.fillText('KM/H',320,218);

 // 左侧档位
 g.fillStyle='#162a34';g.fillRect(28,104,116,120);
 g.fillStyle='#89b7bd';g.font='700 22px Arial';g.fillText('GEAR',86,128);
 g.fillStyle='#ffd178';g.font='700 68px Arial';g.fillText(String(gear),86,184);

 // 右侧氮气/特技指示灯
 g.fillStyle='#162a34';g.fillRect(496,104,116,120);
 g.fillStyle=boosting?'#ff6a2b':nitro>=18?'#27d7c4':'#56737c';
 g.font='700 22px Arial';g.fillText(boosting?'NITRO!':'NITRO',554,128);
 g.fillStyle='#effaf6';g.font='700 44px Arial';g.fillText(nitro+'%',554,174);
 if(wheelie){
  g.fillStyle='#f43f5e';g.fillRect(508,198,92,22);
  g.fillStyle='#fff';g.font='700 16px Arial';g.fillText('WHEELIE',554,210);
 }

 mats.motoGauge.map.needsUpdate=true;
}

const twoWheelMeshes=new Map(),twoWheelTextures=new Map();
const unpack=(s,C)=>{
 const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 return new C(b.buffer,b.byteOffset,b.byteLength/C.BYTES_PER_ELEMENT)
};
function twoWheelTexture(a){
 const key=a.name;if(twoWheelTextures.has(key))return twoWheelTextures.get(key);
 const map=new T.TextureLoader().load('data:image/jpeg;base64,'+a.albedo);
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.name=a.name+' · embedded albedo';
 twoWheelTextures.set(key,map);return map
}
function twoWheelMaterial(a){
 const map=twoWheelTexture(a);
 const m=new T.MeshStandardMaterial({map,metalness:.16,roughness:.34,envMap:scene.environment||null,envMapIntensity:1.15});
 m.name=a.name+' · CC0 PBR';return m
}
function buildTwoWheelExterior(kind){
 const a=twoWheel[kind==='bike'?1:0];
 let source=twoWheelMeshes.get(a.name);
 if(!source){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(unpack(a.p,Int16Array),v=>v/16000),3));
  g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpack(a.n,Int8Array),v=>v/127),3));
  g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(unpack(a.u,Uint16Array),v=>v/65535),2));
  g.setIndex(new T.BufferAttribute(unpack(a.i,Uint16Array),1));g.computeBoundingSphere();
  source={geometry:g,material:twoWheelMaterial(a)};twoWheelMeshes.set(a.name,source)
 }
 const root=new T.Group(),steer=new T.Group(),mesh=new T.Mesh(source.geometry,source.material);
 root.name=kind==='bike'?'city bicycle · exterior':'sport motorcycle · exterior';
 steer.name=kind==='bike'?'bicycle steering':'motorcycle steering';steer.add(mesh);root.add(steer);
 mesh.castShadow=mesh.receiveShadow=true;root.userData.twoWheel={kind,steer,asset:a};
 return root
}
export function animateTwoWheel(body,q){
 const m=body?.userData?.twoWheel;if(!m)return;
 const c=q.cycle||{};m.steer.rotation.y=-(c.bar||0)*.46;
}
export function buildMotoExterior(){
 // 长 2.08m × 宽 0.78m × 高 1.12m，前向为 -Z；网格来自离线 CC0 资产。
 return buildTwoWheelExterior('moto');
}
export function buildBikeExterior(){
 // 长 1.78m × 宽 0.58m × 高 1.06m，前向为 -Z；网格来自离线 CC0 资产。
 return buildTwoWheelExterior('bike');
}
/*
  Legacy procedural motorcycle geometry is intentionally retained below as a
  reference for the first-person cockpit and for old save compatibility.
  Third-person and parked instances use the packed CC0 mesh above.
  return chunkGroup(()=>{
  // 粗胎前后轮（径 0.58m -> r=0.29m；前轮宽 0.13m，后轮宽 0.17m）
  const r=.29;
  for(const [wz,tw] of [[-.72,.13],[.72,.17]]){
   beam([-tw*.5,r,wz],[tw*.5,r,wz],r,r,tyreCol,'fine',16);
   beam([-tw*.5-.005,r,wz],[tw*.5+.005,r,wz],r*.58,r*.58,chromeCol,'fine',12);
   beam([-tw*.5-.01,r,wz],[tw*.5+.01,r,wz],r*.22,r*.22,frameDark,'fine',8);
  }
  // 引擎块与主车架
  box(0,.44,.04,.34,.36,.58,engineGrey,'solid');
  box(0,.34,.02,.38,.12,.48,frameDark,'solid');
  for(const s of [-1,1]){
   beam([s*.11,.56,-.48],[s*.12,.36,.68],.028,.024,frameDark,'solid',8);
   beam([s*.10,.74,-.36],[s*.11,.62,.42],.024,.024,frameDark,'solid',8);
   // 前倒置避震叉
   beam([s*.11,.94,-.54],[s*.10,r,-.72],.026,.022,chromeCol,'fine',10);
   // 脚踏板
   beam([s*.16,.34,.14],[s*.28,.34,.14],.016,.016,chromeCol,'fine',6);
  }
  // 流线削角油箱（宽 0.34m，青绿主色 + 暖橙/米白撞色条）
  box(0,.82,-.16,.36,.24,.58,tankTeal,'solid');
  box(0,.91,-.19,.30,.08,.44,accentOrange,'solid');
  for(const s of [-1,1])box(s*.185,.82,-.18,.025,.12,.46,ivoryTrim,'solid');
  // 阶梯式双人鞍座 + 尾部翘翼
  box(0,.74,.32,.29,.12,.46,seatDark,'solid');
  box(0,.84,.68,.26,.11,.36,seatDark,'solid');
  box(0,.78,.86,.24,.10,.26,tankTeal,'solid');
  box(0,.80,1.00,.14,.07,.05,'#e02828','litDecor');
  // 前灯罩、圆灯、熏黑斜风挡
  box(0,.86,-.64,.24,.18,.20,frameDark,'solid');
  box(0,.86,-.74,.16,.13,.04,'#fff8d6','litDecor');
  quad([[-.15,.94,-.64],[.15,.94,-.64],[.12,1.12,-.48],[-.12,1.12,-.48]],'#17242c','motoGlass');
  // 分体运动车把与双后视镜
  for(const s of [-1,1]){
   beam([s*.08,.96,-.50],[s*.36,.92,-.42],.018,.018,frameDark,'fine',8);
   beam([s*.24,.95,-.47],[s*.34,1.08,-.50],.010,.010,chromeCol,'fine',6);
   box(s*.36,1.10,-.51,.12,.065,.035,frameDark,'solid');
  }
  // 右后斜扬银黑双色排气管
  beam([.17,.36,.08],[.21,.34,.42],.032,.036,chromeCol,'fine',10);
  beam([.21,.34,.42],[.23,.52,.92],.042,.052,frameDark,'fine',12);
  beam([.23,.52,.92],[.235,.55,.97],.048,.044,chromeCol,'fine',10);
  plane(0,.02,0,.92,2.24,'#fff','lowAO');
 },false);
 */

export function initMotoCockpit(){
 ensureMotoMaterials();
 if(motoCockpit)return motoCockpit;
 motoCockpit=chunkGroup(g=>{
  // 油箱肩部（第一人称低头可见，青绿 + 暖橙撞色）
  box(0,-.72,-.36,.38,.26,.54,tankTeal,'cockpit');
  box(0,-.58,-.38,.30,.05,.40,accentOrange,'cockpit');
  for(const s of [-1,1])box(s*.195,-.69,-.36,.024,.10,.42,ivoryTrim,'cockpit');
  // 油箱盖
  beam([0,-.55,-.34],[0,-.54,-.34],.042,.042,chromeCol,'cockpitMetal',12);

  motoBars=chunkGroup(b=>{
   // 上联板与倒置前叉顶盖
   box(0,-.48,-.64,.30,.04,.11,frameDark,'cockpitMetal');
   for(const s of [-1,1]){
    beam([s*.11,-.46,-.64],[s*.11,-1.18,-.80],.025,.022,chromeCol,'cockpitMetal',10);
    // 分体运动手把 + 橡胶握把 + 刹车/离合拉杆
    beam([s*.11,-.45,-.64],[s*.35,-.42,-.54],.018,.018,frameDark,'cockpitMetal',10);
    beam([s*.24,-.43,-.58],[s*.38,-.415,-.525],.023,.023,'#1a2024','cockpit',10);
    beam([s*.38,-.415,-.525],[s*.395,-.413,-.52],.022,.020,accentOrange,'cockpitMetal',8);
    const lever=chunkGroup(()=>{
     beam([0,0,0],[s*.12,.008,.025],.007,.007,chromeCol,'cockpitMetal',8);
    },false);
    lever.position.set(s*.22,-.43,-.61);
    motoLevers.push(lever);b.add(lever);
    // 双后视镜
    beam([s*.22,-.41,-.58],[s*.34,-.24,-.66],.009,.009,chromeCol,'cockpitMetal',7);
    box(s*.38,-.22,-.67,.14,.078,.032,frameDark,'cockpit');
    box(s*.38,-.22,-.652,.124,.064,.008,'#7898a2','cockpitMetal');
   }
   // 居中自发光运动液晶表盘
   box(0,-.41,-.73,.26,.125,.046,'#141f25','cockpit');
   face(0,-.408,-.704,.242,.106,'#fff','motoGauge');
   // 熏黑斜风挡
   quad([[-.20,-.36,-.76],[.20,-.36,-.76],[.15,-.13,-.63],[-.15,-.13,-.63]],'#1a2b34','motoGlass');
   // 车头灯壳
   box(0,-.56,-.80,.22,.14,.16,frameDark,'cockpit');
   // 宽前轮（低头可见滚动）
   motoFront=chunkGroup(()=>{
    circle(0,0,0,.275,.048,tyreCol,'x','cockpit',32);
    circle(0,0,0,.205,.012,chromeCol,'x','fine',24);
   },false);
   motoFront.position.set(0,-1.18,-.80);b.add(motoFront);
   motoGloves=rideGloves();motoGloves.position.set(0,-.045,.035);b.add(motoGloves);
  },false);
  motoBars.name='moto bars';g.add(motoBars);
 },false);
 motoCockpit.name='motorcycle · first person';
 motoCockpit.visible=false;
 scene.add(motoCockpit);
 return motoCockpit;
}

export function motoCockpitFrame(q,p,c,softMotion,handsOn,groundOffset=0){
 initMotoCockpit();
 motoCockpit.visible=true;
 const wheelie=q.sport?.wheelieBlend||0;
 const lean=(softMotion?c.lean*.55:c.roll)+(q.sport?.lean||0)*.22;
 const shift=-1.26*lean,co=Math.cos(q.heading),si=Math.sin(q.heading);
 const lift=softMotion?0:c.shake-.26*lean*lean;
 motoCockpit.position.set(p.x+shift*co,p.eye+groundOffset+lift,p.z+shift*si);
 motoCockpit.rotation.set((softMotion?.35:.68)*c.grade+wheelie*.24,-q.heading,lean,'YXZ');
 const turn=c.bar+(softMotion?0:c.hand*.005);
 motoBars.rotation.y=-turn;
 motoBars.position.set(-Math.sin(turn)*.64,softMotion?0:.28*c.shake,-(1-Math.cos(turn))*.64);
 if(motoFront)motoFront.rotation.x=-c.wheel;
 if(motoGloves)motoGloves.visible=handsOn;
 for(let j=0;j<2;j++){
  if(motoLevers[j])motoLevers[j].rotation.y=-(2*j-1)*.18*c.grip;
  if(motoGloves?.userData?.press?.[j])motoGloves.userData.press[j].rotation.x=-.30*c.grip;
 }
 drawMotoDial(q.speed,c,q.sport);
}

export function hideMotoCockpit(){
 if(motoCockpit)motoCockpit.visible=false;
}
