// 景区敞篷风景游览车（Mint CC0 1.0 高尔夫观光车 3D 外景实体 + 入口乘车站牌 + 第一人称通透敞篷座舱）。
// 仅在公园与命名景区内显示，模型与贴图均离线内嵌于 scenicCart.asset.js，零外部网络请求。
import {T,scene,sim,cam,mats,canvas,material,box,beam,face,chunkGroup} from './gfx.js';
import {PI,clamp} from './layout.js';
import {F,nightPaint} from './urbanPaint.js';
import {terrainY} from './terrain.js';
import {roadPitch} from './defengGrade.js';
import scenicCartAsset from './scenicCart.asset.js';

const bodyIvory='#ede6d6',skirtTeal='#1f7a72',teak='#9a6b3e';

let artReady=false,cartRes=null,cabinGroup=null;
let cabinScreen=null,cabinTex=null,cabinKey='';
let roofScreen=null,roofTex=null,roofKey='';
let movingCar=null,parkedCar=null,stopPost=null,stopScreen=null,stopKey='';
let smoothRoll=0,smoothPitch=0,smoothBounce=0,lastSuspTime=-1;

function unpackBase64(b64,Ctor){
 const bin=atob(b64);
 const bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new Ctor(bytes.buffer,bytes.byteOffset,bytes.byteLength/Ctor.BYTES_PER_ELEMENT);
}

function loadCartTexture(b64,isAlbedo,label){
 const tex=new T.TextureLoader().load('data:image/jpeg;base64,'+b64);
 tex.flipY=false;
 tex.anisotropy=4;
 tex.name='scenicCart.'+label;
 if(isAlbedo&&'colorSpace'in tex&&T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
 return tex;
}

function makeCanvasTexture(w,h,draw){
 const cnv=canvas(w,h,draw);
 const tex=new T.CanvasTexture(cnv);
 if('colorSpace'in tex&&T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=2;
 return {cnv,ctx:cnv.getContext('2d'),tex};
}

function nextStopLabel(s){
 if(!s)return '环线赏景';
 const stops=s.stops;
 if(!stops?.length)return s.siteName||'环线赏景';
 const curIdx=s.stopIndex||0;
 const idx=(!s.boarded||s.dwell>0)?(curIdx+1)%stops.length:curIdx;
 const raw=stops[idx]?.name||s.siteName||'环线赏景';
 return raw.includes('·')?raw.split('·').pop().trim():raw;
}

function drawRoofLED(s,q){
 ensureArt();
 const site=s?.siteName||'大丰景区';
 const nextName=nextStopLabel(s);
 const paused=!!(q?.mode===3&&q?.scenic?.boarded&&q.busPause);
 const key=`${site}|${nextName}|${paused?1:0}`;
 if(key===roofKey)return;
 roofKey=key;
 const g=roofScreen,w=896,h=128;
 // 海岸青底板 + 暖金描边 + 右侧深青 LED 报站条
 g.fillStyle='#145f59';g.fillRect(0,0,w,h);
 g.fillStyle='#0d2225';g.fillRect(344,10,w-354,h-20);
 g.strokeStyle='#f2d59b';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);
 g.fillStyle='#f2d59b';g.fillRect(340,10,4,h-20);
 g.textBaseline='middle';
 g.textAlign='center';
 g.fillStyle='#fffaf0';g.font='700 40px '+F;
 g.fillText('大丰景区观光车',172,h/2+2,316);
 g.textAlign='left';
 g.fillStyle=paused?'#ffd27d':'#5be0cf';g.font='700 32px '+F;
 g.fillText(paused?'暂 停':'下一站',366,h/2+1,112);
 g.fillStyle='#fff4d6';g.font='700 40px '+F;
 g.fillText('· '+nextName,478,h/2+2,396);
 roofTex.needsUpdate=true;
}

function ensureArt(){
 if(artReady)return;
 artReady=true;

 const cab=makeCanvasTexture(896,144,()=>{});
 cabinScreen=cab.ctx;cabinTex=cab.tex;

 const rf=makeCanvasTexture(896,128,()=>{});
 roofScreen=rf.ctx;roofTex=rf.tex;

 const signCnv=canvas(512,320,()=>{});
 stopScreen=signCnv.getContext('2d');
 const signMat=material('scenicSign',signCnv,{wrap:false,shadow:false});
 nightPaint(signMat,.45);

 drawRoofLED(null,null);
}

function getScenicCartResources(){
 if(cartRes)return cartRes;
 ensureArt();
 const a=scenicCartAsset;
 const scale=a.scale||6000;
 const geo=new T.BufferGeometry();
 const pos=Float32Array.from(unpackBase64(a.p,Int16Array),v=>v/scale);
 const norm=Float32Array.from(unpackBase64(a.n,Int8Array),v=>v/127);
 const uv=Float32Array.from(unpackBase64(a.u,Uint16Array),v=>v/65535);
 const idx=unpackBase64(a.i,Uint16Array);
 geo.setAttribute('position',new T.BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.BufferAttribute(norm,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setIndex(new T.BufferAttribute(idx,1));
 geo.computeBoundingSphere();
 geo.computeBoundingBox();
 geo.name=a.name||'golf-cart';
 geo.userData.sharedInTown=true;

 const albedo=loadCartTexture(a.albedo,true,'albedo');
 const rough=loadCartTexture(a.rough,false,'rough');
 const normal=loadCartTexture(a.normal,false,'normal');

 const bodyMat=new T.MeshStandardMaterial({
  map:albedo,
  roughnessMap:rough,
  normalMap:normal,
  normalScale:new T.Vector2(.75,.75),
  roughness:.85,
  metalness:.14,
  envMap:scene.environment||null,
  envMapIntensity:1.08,
 });
 bodyMat.name='scenicCart · CC0 PBR';

 const shadowTex=makeCanvasTexture(128,256,(g,w,h)=>{
  g.clearRect(0,0,w,h);
  g.save();g.translate(w/2,h/2);g.scale(1,h/w);
  const gr=g.createRadialGradient(0,0,w*.12,0,0,w*.48);
  gr.addColorStop(0,'rgba(12,18,22,0.68)');
  gr.addColorStop(0.58,'rgba(12,18,22,0.36)');
  gr.addColorStop(1,'rgba(12,18,22,0.0)');
  g.fillStyle=gr;g.fillRect(-w/2,-w/2,w,w);
  g.restore();
 }).tex;

 const glowTex=makeCanvasTexture(64,64,(g,w,h)=>{
  g.clearRect(0,0,w,h);
  const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w*.48);
  gr.addColorStop(0,'rgba(255,245,205,0.62)');
  gr.addColorStop(0.45,'rgba(255,226,158,0.24)');
  gr.addColorStop(1,'rgba(255,215,135,0.0)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);
 }).tex;

 const shadowGeo=new T.PlaneGeometry(2.15,4.10);
 shadowGeo.rotateX(-PI/2);
 shadowGeo.userData.sharedInTown=true;

 const roofBoxGeo=new T.BoxGeometry(1.16,.165,.11);
 const roofTrimGeo=new T.BoxGeometry(1.18,.022,.12);
 const roofLedGeo=new T.PlaneGeometry(1.08,.13);
 const headGeo=new T.BoxGeometry(.16,.085,.036);
 const glowGeo=new T.PlaneGeometry(.34,.24);
 const cabinBoxGeo=new T.BoxGeometry(.86,.12,.048);
 const cabinLedGeo=new T.PlaneGeometry(.81,.098);
 for(const g of [roofBoxGeo,roofTrimGeo,roofLedGeo,headGeo,glowGeo,cabinBoxGeo,cabinLedGeo])g.userData.sharedInTown=true;

 cartRes={
  geo,albedo,rough,normal,bodyMat,
  roofBoxGeo,roofTrimGeo,roofLedGeo,headGeo,glowGeo,shadowGeo,cabinBoxGeo,cabinLedGeo,
  tealMat:new T.MeshStandardMaterial({color:0x145f59,roughness:.38,metalness:.16,envMap:scene.environment||null}),
  goldMat:new T.MeshStandardMaterial({color:0xf2d59b,roughness:.40,metalness:.22,envMap:scene.environment||null}),
  roofLedMat:new T.MeshBasicMaterial({map:roofTex}),
  cabinLedMat:new T.MeshBasicMaterial({map:cabinTex}),
  headMat:new T.MeshStandardMaterial({color:0xfff8e2,emissive:0xffe2a3,emissiveIntensity:.78,roughness:.18,metalness:.05}),
  glowMat:new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.72}),
  shadowMat:new T.MeshBasicMaterial({
   map:shadowTex,transparent:true,opacity:.56,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  }),
 };
 return cartRes;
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
 ensureArt();
 const s=q.scenic;
 const siteName=s?.siteName||'大丰景区观光车';
 const stopTitle=s?.stops?.[s.stopIndex]?.name||siteName;
 const nextName=nextStopLabel(s);
 const status=q.busPause?'暂停赏景':s?.dwell>0?'站点停靠':'下一站';
 const headline=s?.dwell>0?stopTitle:`${siteName} · ${nextName}`;
 const progress=s?.stops?.length?`${(s.stopIndex||0)+1}/${s.stops.length}站`:'';
 const key=headline+status+progress;
 if(key===cabinKey)return;
 cabinKey=key;
 const g=cabinScreen,w=896,h=144;
 g.fillStyle='#102426';g.fillRect(0,0,w,h);
 g.strokeStyle='#2f8b82';g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);
 g.fillStyle='#145f59';g.fillRect(8,8,196,h-16);
 g.textBaseline='middle';
 g.textAlign='center';g.fillStyle='#e8fff9';g.font='700 36px '+F;g.fillText(status,106,72,182);
 g.textAlign='center';g.fillStyle='#fff4d6';g.font='700 42px '+F;g.fillText(headline,478,72,500);
 g.textAlign='right';g.fillStyle='#ffd27d';g.font='700 34px '+F;g.fillText(progress,w-24,72,140);
 cabinTex.needsUpdate=true;
}

export function createScenicCartMesh({shadow=true,roofSign=true,headlights=true,castShadow=true}={}){
 const res=getScenicCartResources();
 const root=new T.Group();
 root.rotation.order='YXZ';
 root.name='景区敞篷游览车 · Mint CC0';
 root.userData.scenicAsset={name:scenicCartAsset.name,license:scenicCartAsset.license,size:scenicCartAsset.size};

 const body=new T.Mesh(res.geo,res.bodyMat);
 body.name='scenicCart · body';
 body.castShadow=castShadow;
 body.receiveShadow=true;
 root.add(body);

 // 海岸青车顶前檐 LED 线路牌（大丰景区观光车 · 下一站）
 if(roofSign){
  const header=new T.Mesh(res.roofBoxGeo,res.tealMat);
  header.position.set(0,2.095,-.99);
  header.castShadow=castShadow;
  header.receiveShadow=true;
  root.add(header);

  const trim=new T.Mesh(res.roofTrimGeo,res.goldMat);
  trim.position.set(0,2.182,-.99);
  root.add(trim);

  const frontLed=new T.Mesh(res.roofLedGeo,res.roofLedMat);
  frontLed.position.set(0,2.095,-1.048);
  frontLed.rotation.y=PI;
  root.add(frontLed);

  const backLed=new T.Mesh(res.roofLedGeo,res.roofLedMat);
  backLed.position.set(0,2.095,-.932);
  root.add(backLed);
 }

 // 柔和暖色前大灯与微光晕（对齐前围拐角 x=±0.46, y=0.515, z=-1.725）
 if(headlights){
  for(const s of [-1,1]){
   const lamp=new T.Mesh(res.headGeo,res.headMat);
   lamp.position.set(s*.46,.515,-1.725);
   root.add(lamp);

   const glow=new T.Mesh(res.glowGeo,res.glowMat);
   glow.position.set(s*.46,.515,-1.752);
   glow.rotation.y=PI;
   root.add(glow);
  }
 }

 // 车底柔和接触阴影
 if(shadow){
  const sh=new T.Mesh(res.shadowGeo,res.shadowMat);
  sh.position.set(0,.018,0);
  sh.renderOrder=1;
  root.add(sh);
 }

 return root;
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
 // 第一人称敞篷乘客座舱：直接使用 Mint CC0 1.0 高尔夫观光车实模，
 // 将乘客眼位安放在副驾/敞篷观景位 (local +0.18, 1.44, +0.14)，四周无遮挡、车顶在眼位上方 +0.50m。
 const res=getScenicCartResources();
 const root=new T.Group();
 root.rotation.order='YXZ';
 root.name='景区敞篷游览车 · 座舱';

 const cart=createScenicCartMesh({shadow:false,roofSign:true,headlights:true,castShadow:false});
 cart.position.set(-.18,-1.44,-.14);
 root.add(cart);

 // 车顶前檐下方的乘客报站 LED 条（贴合顶棚前缘，不挡前方与两侧风景）
 const ledBox=new T.Mesh(res.cabinBoxGeo,res.tealMat);
 ledBox.position.set(-.18,.425,-1.12);
 root.add(ledBox);

 const ledFace=new T.Mesh(res.cabinLedGeo,res.cabinLedMat);
 ledFace.position.set(-.18,.425,-1.094);
 root.add(ledFace);

 root.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
 return root;
}

function updateSuspension(q,x,z,time){
 const dt=lastSuspTime>=0&&time>=lastSuspTime?clamp(time-lastSuspTime,.001,.08):.016;
 lastSuspTime=time;
 const speed=Math.abs(q?.speed||0);
 const f=clamp(speed*.26,0,1);
 const turnRate=q?.scenic?.turnRate||0;
 const accel=q?.scenic?.accel||0;
 const targetRoll=clamp(-turnRate*.036-(q?.steer||0)*f*.012,-.055,.055);
 const basePitch=roadPitch(x,z,q?.heading||0);
 const squat=clamp(-accel*.0075,-.022,.022);
 const targetPitch=basePitch+squat+f*Math.sin(time*3.8)*.0045;
 const targetBounce=f*(Math.sin(time*5.4)*.0095+Math.sin(time*11.6)*.0032);
 const aRoll=1-Math.exp(-dt*7.5);
 const aPitch=1-Math.exp(-dt*8.2);
 const aBounce=1-Math.exp(-dt*10.5);
 smoothRoll+=(targetRoll-smoothRoll)*aRoll;
 smoothPitch+=(targetPitch-smoothPitch)*aPitch;
 smoothBounce+=(targetBounce-smoothBounce)*aBounce;
 if(cartRes){
  const dusk=!!(sim.night||sim.sunset);
  cartRes.headMat.emissiveIntensity=sim.night?1.55:dusk?1.18:.68;
  cartRes.glowMat.opacity=sim.night?.88:dusk?.68:.24;
 }
}

export function scenicCabinFrame(q,cam,time){
 ensureArt();
 if(!cabinGroup){cabinGroup=buildCabin();scene.add(cabinGroup)}
 updateSuspension(q,cam.position.x,cam.position.z,time);
 cabinGroup.visible=true;
 cabinGroup.position.copy(cam.position);
 cabinGroup.position.y+=smoothBounce*.55;
 cabinGroup.rotation.set(smoothPitch,-q.heading,smoothRoll,'YXZ');
 drawCabinLED(q);
 drawRoofLED(q.scenic,q);
}

export function scenicWorldFrame(q,p,time,chase,nearbyScenic){
 ensureArt();
 const boarded=!!(q.mode===3&&q.scenic?.boarded);
 const activeScenic=boarded?q.scenic:nearbyScenic;
 if(!activeScenic||!activeScenic.position){hideScenic();return}

 drawRoofLED(activeScenic,q);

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
   if(!movingCar){movingCar=createScenicCartMesh();movingCar.name='景区敞篷游览车 · 第三人称';scene.add(movingCar)}
   updateSuspension(q,p.x,p.z,time);
   movingCar.visible=true;
   movingCar.position.set(p.x,p.h+terrainY(p.x,p.z)+smoothBounce,p.z);
   movingCar.rotation.set(smoothPitch,-q.heading,smoothRoll,'YXZ');
  }else{
   if(movingCar)movingCar.visible=false;
   scenicCabinFrame(q,cam,time);
  }
 }else{
  if(cabinGroup)cabinGroup.visible=false;
  if(movingCar)movingCar.visible=false;
  if(cartRes){
   const dusk=!!(sim.night||sim.sunset);
   cartRes.headMat.emissiveIntensity=sim.night?1.45:dusk?1.08:.62;
   cartRes.glowMat.opacity=sim.night?.82:dusk?.60:.20;
  }
  const sp=activeScenic.position;
  if(Math.hypot(sp.x-p.x,sp.z-p.z)<240){
   if(!parkedCar){parkedCar=createScenicCartMesh();parkedCar.name='景区敞篷游览车 · 停靠待客';scene.add(parkedCar)}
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

