// 景区敞篷风景游览车（3D 外景实体 + 入口乘车站牌 + 第一人称通透敞篷座舱）。
// 仅在公园与命名景区内显示，使用程序化几何，零外部网络素材。
import {T,scene,cam,mats,canvas,material,box,beam,quad,face,plane,chunkGroup,shade} from './gfx.js';
import {PI,TAU,clamp} from './layout.js';
import {F,nightPaint} from './urbanPaint.js';
import {terrainY} from './terrain.js';
import {roadPitch} from './defengGrade.js';

const bodyIvory='#ede6d6',skirtTeal='#1f7a72',roofWhite='#f6f1e3',teak='#9a6b3e',chassis='#223034',seatBlue='#286475',tyreCol='#23282b',rimCol='#b6c2c0';

let artReady=false,cabinGroup=null,cabinScreen=null,cabinKey='';
let exteriorProto=null,movingCar=null,parkedCar=null,stopPost=null,stopScreen=null,stopKey='';

function ensureArt(){
 if(artReady)return;
 artReady=true;
 const led=canvas(896,144,()=>{});
 cabinScreen=led.getContext('2d');
 material('scenicLED',led,{wrap:false,flat:true,shadow:false});

 const signCnv=canvas(512,320,()=>{});
 stopScreen=signCnv.getContext('2d');
 const signMat=material('scenicSign',signCnv,{wrap:false,shadow:false});
 nightPaint(signMat,.45);

 const roofBadge=material('scenicRoofBadge',canvas(512,112,(g,w,h)=>{
  g.fillStyle='#145f59';g.fillRect(0,0,w,h);
  g.strokeStyle='#f2d59b';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
  g.fillStyle='#fffaf0';g.font='700 44px '+F;g.textAlign='center';g.textBaseline='middle';
  g.fillText('景 区 游 览 车',w/2,h/2+2)
 }),{wrap:false,shadow:false});
 nightPaint(roofBadge,.65);

 material('scenicGlass',null,{transparent:true,depthWrite:false,opacity:.26,shadow:false,flat:true});
}

function drawStopSign(siteName){
 const key=siteName||'景区';
 if(key===stopKey)return;
 stopKey=key;
 const g=stopScreen,w=512,h=320;
 g.fillStyle='#f8f3e6';g.fillRect(0,0,w,h);
 g.fillStyle='#1f7a72';g.fillRect(0,0,w,82);
 g.strokeStyle='#1f7a72';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#fffaf0';g.textAlign='center';g.textBaseline='middle';
 g.font='700 36px '+F;g.fillText('风 景 游 览 车 乘 车 点',w/2,43);
 g.fillStyle='#183f3b';g.font='700 42px '+F;g.fillText(key,w/2,150,450);
 g.fillStyle='#9a6b3e';g.fillRect(86,198,340,4);
 g.fillStyle='#1d685f';g.font='600 30px '+F;g.fillText('走近按 E 上车 · 环线赏景',w/2,248,460);
 mats.scenicSign.map.needsUpdate=true;
}

function drawCabinLED(q){
 const s=q.scenic;
 const siteName=s?.siteName||'景区观光车';
 const stopTitle=s?.stops?.[s.stopIndex]?.name||siteName;
 const status=q.busPause?'暂停赏景':s?.dwell>0?'站点停靠':'环线游览';
 const progress=s?.stops?.length?`${(s.stopIndex||0)+1}/${s.stops.length}站`:'';
 const key=siteName+stopTitle+status+progress;
 if(key===cabinKey)return;
 cabinKey=key;
 const g=cabinScreen,w=896,h=144;
 g.fillStyle='#102426';g.fillRect(0,0,w,h);
 g.strokeStyle='#2f8b82';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);
 g.textBaseline='middle';
 g.textAlign='left';g.fillStyle='#5be0cf';g.font='700 38px '+F;g.fillText(status,24,72,210);
 g.textAlign='center';g.fillStyle='#fff4d6';g.font='700 44px '+F;g.fillText(stopTitle,476,72,440);
 g.textAlign='right';g.fillStyle='#ffd27d';g.font='700 36px '+F;g.fillText(progress,w-24,72,150);
 mats.scenicLED.map.needsUpdate=true;
}

function buildExterior(){
 // 长 3.4m × 宽 1.32m × 高 2.02m，前向为 -Z（与全城车辆保持一致）
 return chunkGroup(()=>{
  const w=1.32,L=3.40;
  // 底盘与地板（地板 y=0.34）
  box(0,.24,0,w*.92,.14,L*.92,chassis,'solid');
  box(0,.35,0,w,.08,L-.16,bodyIvory,'solid');
  // 侧裙青绿腰线
  for(const s of [-1,1]){
   box(s*(w*.5-.02),.48,0,.05,.24,L-.22,skirtTeal,'solid');
   box(s*(w*.5-.02),.64,0,.055,.10,L-.24,bodyIvory,'solid');
   // 两侧柚木低腰扶栏（全敞篷无玻璃窗）
   beam([s*(w*.5-.04),.78,-1.05],[s*(w*.5-.04),.78,1.28],.024,.024,teak,'solid',8);
   for(const z of [-.95,.15,1.22])beam([s*(w*.5-.04),.66,z],[s*(w*.5-.04),.78,z],.018,.018,teak,'solid',7);
  }
  // 流线前脸与后围
  box(0,.62,-L*.5+.26,w,.50,.52,bodyIvory,'solid');
  box(0,.44,-L*.5+.02,w*.98,.22,.08,skirtTeal,'solid');
  box(0,.58,L*.5-.14,w,.44,.28,bodyIvory,'solid');
  box(0,.42,L*.5-.01,w*.96,.18,.06,skirtTeal,'solid');
  // 矮前风挡（半透明，不挡视线）
  box(0,1.18,-L*.5+.42,w-.12,.54,.04,'#9fd0d6','scenicGlass');
  box(0,.91,-L*.5+.43,w-.06,.05,.06,chassis,'solid');
  // 四角 4 根细立柱（r=0.022m）撑起微拱米白顶棚（y=2.00）
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const px=sx*(w*.5-.06),pz=sz<0?-L*.5+.44:L*.5-.20;
   beam([px,.68,pz],[px,1.98,pz],.022,.022,skirtTeal,'fine',8);
  }
  // 顶棚与顶部「景区游览车」标牌
  box(0,2.00,.06,w+.06,.06,L-.42,roofWhite,'solid');
  box(0,2.04,.06,w-.12,.04,L-.62,shade(roofWhite,.95),'solid');
  box(0,2.10,-L*.5+.56,.62,.14,.10,skirtTeal,'solid');
  face(0,2.10,-L*.5+.505,.58,.12,'#fff','scenicRoofBadge');
  // 3 排座椅（前排驾驶座+副驾，中后两排各 2 座）
  for(const rz of [-.62,.28,1.12]){
   box(0,.54,rz,w-.16,.11,.42,seatBlue,'solid');
   box(0,.82,rz+.18,w-.16,.44,.09,seatBlue,'solid');
   box(0,.62,rz+.19,w-.14,.05,.10,teak,'solid');
  }
  // 驾驶方向盘柱
  beam([-.28,.56,-1.18],[-.28,.95,-1.02],.022,.022,chassis,'fine',8);
  box(-.28,.96,-1.00,.24,.04,.24,chassis,'fine');
  // 前灯与尾灯
  for(const s of [-1,1]){
   box(s*.44,.60,-L*.5-.01,.18,.12,.05,'#fff7cc','litDecor');
   box(s*.46,.62,L*.5+.01,.16,.11,.05,'#d93829','litDecor');
  }
  // 4 个车轮（直径 0.42m，r=0.21m）
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const wx=sx*(w*.5-.03),wz=sz*1.12,r=.21;
   beam([wx-sx*.11,r,wz],[wx+sx*.05,r,wz],r,r,tyreCol,'fine',12);
   beam([wx+sx*.045,r,wz],[wx+sx*.065,r,wz],r*.58,r*.58,rimCol,'fine',10);
  }
  plane(0,.02,0,w*1.45,L*1.18,'#fff','lowAO');
 },false);
}

function buildStopPost(){
 // 2.1m × 0.86m 双青柱 + 青绿瓦檐 + 暖米青框乘车站牌
 return chunkGroup(()=>{
  for(const s of [-1,1])beam([s*.38,0,0],[s*.38,2.04,0],.032,.032,skirtTeal,'solid',8);
  box(0,2.08,0,1.02,.08,.26,skirtTeal,'solid');
  box(0,2.14,0,.92,.05,.18,teak,'solid');
  box(0,1.58,0,.86,.56,.06,bodyIvory,'solid');
  face(0,1.58,.034,.82,.52,'#fff','scenicSign');
  face(0,1.58,-.034,.82,.52,'#fff','scenicSign',PI);
  box(0,.04,0,.94,.08,.22,'#8f9d99','solid');
 },false);
}

function buildCabin(){
 // 第一人称中排敞篷赏景座舱（原点为中排乘客眼位 y=1.44m，顶棚在 +0.58m，视野通透无侧柱）
 return chunkGroup(()=>{
  const hw=.64;
  // 顶部敞篷遮阳檐（高于眼位 0.58m，完全不挡前侧 ±70° 视野）
  box(0,.58,-.12,hw*2+.06,.055,2.75,roofWhite,'cockpit');
  box(0,.55,-1.44,hw*2+.02,.04,.09,skirtTeal,'cockpit');
  // 4 根纤细角落立柱（前柱远在 z=-1.42，后柱在 z=1.18）
  for(const s of [-1,1]){
   beam([s*hw,-.88,-1.42],[s*hw,.56,-1.42],.020,.020,skirtTeal,'cockpitMetal',8);
   beam([s*hw,-.88,1.16],[s*hw,.56,1.16],.020,.020,skirtTeal,'cockpitMetal',8);
   // 两侧低腰柚木扶手（在眼位下方 -0.66m，完全敞开赏景）
   beam([s*hw,-.66,-1.38],[s*hw,-.66,1.14],.022,.022,teak,'cockpit',8);
   box(s*hw,-.88,-.12,.04,.38,2.56,bodyIvory,'cockpit');
  }
  // 底部地板与前排座椅背靠（给乘客明确的乘车空间感）
  box(0,-1.08,-.16,hw*2,.06,2.68,'#4e6a6a','cockpit');
  box(0,-.58,-.86,hw*1.82,.42,.08,seatBlue,'cockpit');
  beam([-hw+.08,-.34,-.84],[hw-.08,-.34,-.84],.019,.019,teak,'cockpit',8);
  // 矮半透前挡风 + 简洁前楣 LED 报站屏
  box(0,-.18,-1.44,hw*1.92,.44,.028,'#9fd0d6','scenicGlass');
  box(0,-.42,-1.44,hw*1.98,.05,.05,chassis,'cockpit');
  box(0,.46,-1.36,.88,.14,.05,chassis,'cockpit');
  face(0,.46,-1.33,.84,.12,'#fff','scenicLED');
 },false);
}

export function scenicCabinFrame(q,cam,time){
 ensureArt();
 if(!cabinGroup){cabinGroup=buildCabin();cabinGroup.name='景区敞篷游览车 · 座舱';scene.add(cabinGroup)}
 const f=clamp(Math.abs(q.speed)*.18,0,1);
 cabinGroup.visible=true;
 cabinGroup.position.copy(cam.position);
 cabinGroup.position.y+=f*Math.sin(time*7.2)*.0022;
 cabinGroup.rotation.set(roadPitch(cam.position.x,cam.position.z,q.heading),-q.heading,-(q.steer||0)*f*.012,'YXZ');
 drawCabinLED(q);
}

export function scenicWorldFrame(q,p,time,chase,nearbyScenic){
 ensureArt();
 const boarded=!!(q.mode===3&&q.scenic?.boarded);
 const activeScenic=boarded?q.scenic:nearbyScenic;
 if(!activeScenic||!activeScenic.position){hideScenic();return}

 // 1. 入口站牌（玩家进入该景区后在入口侧边 1.55m 处始终可见）
 const entry=activeScenic.stops?.[0];
 if(entry){
  if(!stopPost){stopPost=buildStopPost();stopPost.name='景区游览车乘车牌';scene.add(stopPost)}
  drawStopSign(activeScenic.siteName);
  const eyaw=activeScenic.route?.[0]?.yaw??activeScenic.position.yaw??0;
  const sideX=Math.cos(eyaw)*1.48,sideZ=Math.sin(eyaw)*1.48;
  const sx=entry.x+sideX,sz=entry.z+sideZ;
  stopPost.visible=true;
  stopPost.position.set(sx,terrainY(sx,sz),sz);
  stopPost.rotation.set(0,-eyaw+PI*.18,0);
 }

 if(boarded){
  if(parkedCar)parkedCar.visible=false;
  if(chase){
   if(cabinGroup)cabinGroup.visible=false;
   if(!exteriorProto)exteriorProto=buildExterior();
   if(!movingCar){movingCar=exteriorProto.clone();movingCar.name='景区敞篷游览车 · 第三人称';scene.add(movingCar)}
   movingCar.visible=true;
   movingCar.position.set(p.x,p.h+terrainY(p.x,p.z),p.z);
   movingCar.rotation.set(roadPitch(p.x,p.z,q.heading),-q.heading,0,'YXZ');
  }else{
   if(movingCar)movingCar.visible=false;
   scenicCabinFrame(q,cam,time);
  }
 }else{
  if(cabinGroup)cabinGroup.visible=false;
  if(movingCar)movingCar.visible=false;
  const sp=activeScenic.position;
  if(Math.hypot(sp.x-p.x,sp.z-p.z)<240){
   if(!exteriorProto)exteriorProto=buildExterior();
   if(!parkedCar){parkedCar=exteriorProto.clone();parkedCar.name='景区敞篷游览车 · 停靠待客';scene.add(parkedCar)}
   parkedCar.visible=true;
   parkedCar.position.set(sp.x,terrainY(sp.x,sp.z),sp.z);
   parkedCar.rotation.set(roadPitch(sp.x,sp.z,sp.yaw||0),-(sp.yaw||0),0,'YXZ');
  }else if(parkedCar){
   parkedCar.visible=false;
  }
 }
}

export function hideScenic(){
 if(cabinGroup)cabinGroup.visible=false;
 if(movingCar)movingCar.visible=false;
 if(parkedCar)parkedCar.visible=false;
 if(stopPost)stopPost.visible=false;
}
