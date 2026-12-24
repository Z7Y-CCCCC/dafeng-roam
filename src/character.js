// Offline skinned traveller + first-person contact controls. Third-person
// riding uses the same two grip and pedal targets as the cockpit view.
import {person,playerHand} from './peopleRig.js';
import {defaultLook} from './studioFace.js';
import {createZACharacter} from './za/zaRig.js';
import {DEFAULT_DNA,normalizeDNA,cloneDNA,getSkinToneById} from './za/zaCatalog.js';
import {T,scene,chunkGroup,mats,beam,box,quad,post,plane,shade,oval,material,sim,canvas} from './gfx.js';
import {PI,TAU,clamp,groundHeight} from './layout.js';
import {terrainY} from './terrain.js';
import {roadPitch} from './defengGrade.js';
import {rooms,roomAt} from './teaching.js';
import {seatedEye,benchAt,diningAt} from './directory.js';
import {handsVisible,barWrist} from './vehicles.js';
import {rideGloves} from './grips.js';
import {onRoad,siteAt} from './town.js';
const cloth='#dfd6bb',off='#f8f1da',seam='#aa9c80',teal='#36635e',deep='#213f40',ink='#28343e',pants='#344b60',blue='#58758b',leather='#875938',brown='#ad7847',tan='#d7ab72',silver='#babdb5',skin='#dda57e',palm='#edb990',hair='#292426',night='#202729';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const vDown=v(0,-1,0),vForward=v(0,0,-1);
const clip=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const group=fn=>chunkGroup(fn,false);
const part='jacket';
const band=(x,z,profile,c,n=14)=>{
 const pt=([y,w,d,o=0,dx=0],j)=>[x+dx+Math.cos(TAU*j/n)*w,y,z+Math.sin(TAU*j/n)*d+o];

 const rows=profile[0][0]<profile.at(-1)[0]?profile:profile.slice().reverse();
 // Use the tangent of the garment profile, not vertical cylinder normals
 // on spherical joints, fingertips, knees and the tops of the shoes.
 const N=rows.map(([y,w,d],i)=>{
  const lo=rows[Math.max(0,i-1)],hi=rows[Math.min(rows.length-1,i+1)];
  return Array.from({length:n+1},(_,j)=>{
   const a=TAU*j/n,co=Math.cos(a),si=Math.sin(a);
   const r=co*Math.max(.0002,d),q=si*Math.max(.0002,w);
   const slope=-(r*(co*(hi[1]-lo[1])+(hi[4]||0)-(lo[4]||0))+q*(si*(hi[2]-lo[2])+(hi[3]||0)-(lo[3]||0)))/Math.max(.00001,hi[0]-lo[0]);
   const L=Math.hypot(r,slope,q);
   return [r/L,slope/L,q/L]
  })
 });
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i],col=Array.isArray(c)&&typeof c[0]==='string'?c[Math.min(c.length-1,i-1)]:c;
  for(let j=0;j<n;j++){
   const p=[pt(a,j+1),pt(a,j),pt(b,j),pt(b,j+1)];
   const fabric=mats.twill&&[cloth,pants,blue,teal,deep,off].includes(col),u=TAU*(a[1]+a[2])*1.3/n;
   quad(p,col,fabric?'twill':part,fabric?[(j+1)*u,a[0]*2.6,j*u,a[0]*2.6,j*u,b[0]*2.6,(j+1)*u,b[0]*2.6]:undefined,[N[i-1][j+1],N[i-1][j],N[i][j],N[i][j+1]])
  }
 }
};
function bulb(x,y,z,rx,ry,rz,c,n=10){
 const rows=[];for(let j=0;j<=7;j++){let a=PI*(j/7-.5);rows.push([y+ry*Math.sin(a),rx*Math.cos(a),rz*Math.cos(a)])}
 band(x,z,rows,c,n)
}
const B=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,part);
const rod=(a,b,r,c,d=r,n=9)=>beam(a,b,r,d,c,part,n);
const line=(pts,r,c)=>{for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,r,6)};
function limbs(s){
 const hand=new T.Group();hand.add(playerHand(s<0?0:1));
 return {thigh:new T.Group(),shin:new T.Group(),shoe:new T.Group(),hand,upper:new T.Group(),lower:new T.Group()}
}
// Wheel, fork and cranks are separate joints. The frame and chain do not
// rotate with the spokes. Y=0 at each tyre contact, not at world zero.
let tyres,steering,drivetrain,tread,frame,casting,patches,outsideGloves;
const metal='#9ca9a9',copper='#b7773f',steel='#7f9692',carbon='#273b40';
function wheel(){
 const p=(a,r,dx=0)=>[dx,Math.cos(a)*r,Math.sin(a)*r];
 for(let i=0;i<40;i++){
  const a=i*TAU/40,b=(i+1)*TAU/40;
  rod(p(a,.326),p(b,.326),.027,night,.027,8);
  rod(p(a,.296),p(b,.296),.011,silver,.011,6);
  if(i%2===0)for(let s of [-1,1])rod(p(a+s*.31,.029,s*.027),p(a,.293,s*.004),.00178,steel,.00178,4);
  if(i%20<2)rod(p(a,.204),p(b,.204),.013,'#ce8b3a',.013,5);
  if(i%5===0)for(let s of [-1,1])rod(p(a,.328,s*.026),p(b,.328,s*.026),.0016,'#918e7a',.0016,4)
 }
 rod([-.063,0,0],[.063,0,0],.031,metal);
 rod([0,.242,0],[0,.296,0],.005,carbon)
}
function mudguard(z){
 const p=(a,r,u)=>[u,.353+Math.cos(a)*r,z+Math.sin(a)*r];
 for(let i=-9;i<12;i++){
  let a=i*.119,b=(i+1)*.119;
  quad([p(a,.382,-.037),p(b,.382,-.037),p(b,.382,.037),p(a,.382,.037)],teal,part);
  for(let d of [-.037,.037])rod(p(a,.379,d),p(b,.379,d),.006,deep,.006,5)
 }
}
function bicycle(){
 for(let s of [-1,1]){
  rod([s*.06,.353,.563],[s*.043,.31,.018],.018,teal);
  rod([s*.052,.353,.563],[s*.024,.79,.116],.016,teal);
  rod([s*.033,.345,.561],[s*.041,.755,.644],.008,steel);
  rod([s*.063,.349,.558],[s*.08,.764,.376],.007,steel);
  rod([s*.085,.771,.304],[s*.085,.771,.807],.012,steel);
 }
 for(let [a,b,c,q]of [[[0,.307,.018],[0,.883,.142],teal,.029],[[0,.318,.018],[0,.687,-.471],teal,.034],[[0,.721,.11],[0,.75,-.446],teal,.026],[[0,.626,-.467],[0,1.043,-.424],carbon,.023]])rod(a,b,q,c);
 bulb(0,.873,.133,.116,.043,.142,leather);B(0,.758,.546,.16,.017,.463,steel);
 B(0,.705,.792,.126,.064,.036,'#442d2d');B(0,.712,.813,.109,.044,.018,'#d55128');
 B(0,.797,.717,.157,.032,.052,copper);
 for(let s of [-1,1])rod([.078,.353+s*.045,.563],[.078,.317+s*.099,.018],.006,'#3c4038');
 mudguard(.563)
}
function forks(){
 for(let s of [-1,1]){
  rod([s*.054,.353,-.563],[s*.034,.736,-.457],.021,teal);
  rod([s*.209,1.112,-.522],[s*.324,1.113,-.488],.021,leather);
  line([[0,1.099,-.561],[s*.154,1.1,-.551],[s*.228,1.114,-.518],[s*.318,1.114,-.491]],.013,silver);
  line([[s*.205,1.112,-.526],[s*.107,1.062,-.638],[s*.039,.839,-.645],[s*.042,.704,-.502]],.004,ink);
  rod([s*.052,.357,-.559],[s*.116,.831,-.786],.006,steel);
 }
 rod([0,1.043,-.424],[0,1.104,-.56],.018,silver);
 B(0,.837,-.744,.263,.017,.197,carbon);
 for(let i=0;i<3;i++){
  const y=.84+i*.106,x=.132+i*.017,z=.103+i*.016;
  line([[-x,y,-.744-z],[x,y,-.744-z],[x,y,-.744+z],[-x,y,-.744+z],[-x,y,-.744-z]],.005,carbon);
 }
 for(let k=-6;k<=6;k++)for(let s of [-1,1]){
  rod([.022*k,.84,-.744+s*.103],[.0276*k,1.052,-.744+s*.135],.0024,carbon,.0024,4);
  rod([.132*s,.84,-.744+.017*k],[.166*s,1.052,-.744+.0225*k],.0024,carbon,.0024,4)
 }
 B(0,.885,-.872,.104,.063,.024,off);bulb(-.158,1.133,-.55,.029,.018,.029,copper);
 mudguard(-.563)
}
function crankset(){
 for(let s of [-1,1]){
  rod([s*.085,0,0],[s*.095,s*.158,0],.013,metal,.011);
  rod([s*.09,s*.158,0],[s*.165,s*.158,0],.008,carbon);
 }
 rod([-.094,0,0],[.094,0,0],.029,steel);
 for(let i=0;i<32;i++){
  const p=(j,r)=>[.078,Math.sin(j*TAU/32)*r,Math.cos(j*TAU/32)*r];
  rod(p(i,.097),p(i+1,.097),.008,metal,.008,5);
  if(i%8===0)rod(p(i,.027),p(i,.098),.008,steel,.008,5)
 }
}
// Local articulated contact shadow, not a duplicate skinned scene. The sun
// shadow map is static; this small projection moves with the rider instead.
let lastCast='',lastTime=-9;
function shadowSketch(p,q,t){
 const c=q.cycle,mt=mats.riderContact,tex=mt.map,ctx=tex.image.getContext('2d');
 const walk=q.mode===0,angle=walk?p.yaw:q.heading;
 const key=[sim.phase,sim.season,q.mode,Math.round(angle*61),Math.round((walk?p.gait:c.crank)*13),Math.round((walk?p.walkBlend:c.lean)*32),Math.round((p.fastBlend||0)*18)].join('/');
 if(key===lastCast||lastTime<=t&&t-lastTime<.042&&sim.phase===+lastCast[0]&&lastCast.split('/')[2]===String(q.mode))return;
 lastCast=key;lastTime=t;
 const sun=scene.children.find(g=>g.isDirectionalLight);
 const light=sun?sun.target.position.clone().sub(sun.position):new T.Vector3(-356,-268,-218);
 const X=light.x/-light.y,Z=light.z/-light.y;
 const co=Math.cos(angle),si=Math.sin(angle),u=X*co+Z*si-(walk?0:c.lean),v=-X*si+Z*co;
 const span=Math.max(3.9,2.02+Math.hypot(u,v)*1.81),k=256/span;
 // Lift above the painted lane arrows (not just the road mesh).
 casting.scale.set(span,1,span);casting.position.set(u*.864,walk?.063:.036,v*.864);
 const map=(x,y,z)=>[128+k*(x+u*(y-.864)),128+k*(z+v*(y-.864))];
 ctx.clearRect(0,0,256,256);ctx.fillStyle=ctx.strokeStyle='#1c2228';ctx.lineCap=ctx.lineJoin='round';
 const line=(r,...pts)=>{
  ctx.lineWidth=r*k;ctx.beginPath();ctx.moveTo(...map(...pts[0]));
  for(let j=1;j<pts.length;j++)ctx.lineTo(...map(...pts[j]));ctx.stroke()
 };
 if(walk){
  // The mobile soft shadow is projected from *this frame's* actual
  // skeleton, so the foot on the ground and the sleeves move in phase.
  const B=adult.points(),P=(i,x=0,y=0,z=0)=>[-B[i].x+x,B[i].y+y,-B[i].z+z];
  for(let j=0;j<2;j++){
   const h=j?21:13,n=j?5:1;
   line(.157,P(n),P(n+1));line(.118,P(n+1),P(n+2));
   line(.106,P(n+2,0,-.046,.038),P(n+3,0,-.005,-.062));
   line(.136,P(h),P(h+1));line(.089,P(h+1),P(h+2));
   line(.077,P(h+2),P(h+2,0,-.117,-.028))
  }
  line(.322,P(0,0,-.012),P(10),P(11));line(.18,P(13),P(21));
  line(.142,P(11),P(17));line(.217,P(17,0,.084,-.046),P(17,0,.176,-.04));
  mt.opacity=sim.sunset?.32:.361;tex.needsUpdate=true;return
 }
 for(let s of [-1,1]){
  const pt=a=>[0,.354+.327*Math.cos(a),.563*s+.327*Math.sin(a)];
  const points=Array.from({length:25},(_,i)=>pt(i*TAU/24));line(.044,...points);
  for(let j=0;j<8;j++)line(.006,pt(j*TAU/16),pt(j*TAU/16+PI));
  const ankle=[s*.132,.43+.158*s*Math.cos(c.crank),.096-.158*s*Math.sin(c.crank)];
  line(.143,[s*.09,1,.128],[s*.132,.678,-.168],ankle);
  line(.106,[s*.177,1.42,-.09],[s*.25,1.208,-.212],[s*.287,1.115,-.495]);
  line(.043,[0,.352,.563*s],[0,.317,.018],[0,.898,.116]);
 }
 line(.044,[0,.353,-.562],[0,1.12,-.438],[0,1.114,-.61]);
 line(.179,[0,.882,-.746],[0,1.02,-.774]);line(.351,[0,1.015,.125],[0,1.404,-.094]);
 line(.208,[0,1.521,-.16],[0,1.738,-.203]);line(.28,[0,1.103,.22],[0,1.365,.162]);
 mt.opacity=sim.night?.105:sim.season===3?.22:sim.sunset?.32:.36;tex.needsUpdate=true
}
// The frame mesh is shared with the third-person rig. Build it without
// the rider's gloves or body when it is waiting by the road.
export function parkedBicycle(){
 const root=new T.Group(),body=group(bicycle),fork=group(forks);
 root.add(body,fork);
 for(const s of [-1,1]){
  const tyre=group(wheel);tyre.position.set(0,.353,s*.563);root.add(tyre);
  const pedal=group(()=>B(0,0,0,.099,.023,.094,carbon));
  pedal.position.set(s*.136,.317+s*.158,.018);root.add(pedal)
 }
 const crank=group(crankset);crank.position.set(0,.317,.018);root.add(crank);
 root.add(group(()=>{
  rod([-.046,.271,.14],[-.235,.006,.251],.013,steel);
  plane(0,.023,0,.81,2.28,'#fff','lowAO');
  for(const s of [-1,1])plane(0,.025,s*.563,.213,.376,'#fff','lowAO')
 }));
 return root
}
function makeBike(){
 bike=group(bicycle);bike.name='touring frame';
 steering=group(forks);steering.name='fork';outsideGloves=rideGloves(true);steering.add(outsideGloves);
 tyres=[group(wheel),group(wheel)];tyres[0].name='rear rolling hub';tyres[1].name='front rolling hub';
 tyres[0].position.set(0,.353,.563);tyres[1].position.set(0,.353,-.563);
 steering.add(tyres[1]);bike.add(steering,tyres[0]);
 drivetrain=group(crankset);drivetrain.position.set(0,.317,.018);drivetrain.name='crankset';
 tread=[-1,1].map(s=>{
  const g=group(()=>{B(0,0,0,.099,.023,.094,carbon);B(0,0,.049,.076,.012,.005,'#ec9e3b')});
  g.name='footplate '+s;return g
 });
 material('riderContact',canvas(256,256,()=>{}),{flat:true,shadow:false,transparent:true,depthWrite:false,wrap:false});
 casting=group(()=>plane(0,0,0,1,1,'#ffffff','riderContact'));casting.name='moving rider silhouette';
 patches=[-1,1].map(s=>{
  const g=group(()=>{plane(0,0,0,.276,.592,'#fff','lowAO');plane(0,.001,0,.117,.338,'#fff','lowAO')});
  g.name='tire contact '+s;return g
 })
}
const joint=(g,a,b,L)=>{
 const delta=b.clone().sub(a);
 g.position.copy(a);g.scale.y=delta.length()/L;
 g.quaternion.setFromUnitVectors(vDown,delta.normalize())
};
const bend=(a,b,t,pole)=>{
 const diff=b.clone().sub(a),len=diff.length();diff.normalize();
 const aim=pole.addScaledVector(diff,-diff.dot(pole)).normalize();
 return a.clone().lerp(b,.5).addScaledVector(aim,Math.sqrt(Math.max(.0004,t*t-len*len*.25)))
};
let lap,lapLimbs,lastSeat,seated;
const ZA_AVATAR_STORE='df.za.avatar.v2';
const AVATAR_STORE='df.avatar.v2';
let savedDNA=cloneDNA(DEFAULT_DNA);
let savedLook={...defaultLook};
let currentBody=0;
let photoPoseState=null;
let prevAir=false,jumpBlend=0,landSquash=0,lastPoseTime=-1;
const _zaLightDir=new T.Vector3(.45,.68,.58).normalize();
const _zaLightTint=new T.Color(1,1,1);

function dnaToLegacyLook(dna){
 const skin=getSkinToneById(dna?.base?.skinToneId);
 return {
  ...defaultLook,
  body:(dna?.base?.frameBuild??0)<-.08?1:0,
  skin:skin?.albedo||defaultLook.skin,
  hair:dna?.hair?.baseColor||defaultLook.hair,
  eyes:dna?.eyes?.leftPrimaryColor||defaultLook.eyes,
  top:dna?.fashion?.primaryColor||defaultLook.top,
  accent:dna?.fashion?.accentColor||defaultLook.accent,
  denim:dna?.fashion?.bottomsColor||defaultLook.denim,
  shoes:dna?.fashion?.shoesColor||defaultLook.shoes
 }
}
function loadSavedDNA(){
 try{
  if(typeof localStorage!=='undefined'){
   const rawZA=localStorage.getItem(ZA_AVATAR_STORE);
   if(rawZA){
    const parsed=JSON.parse(rawZA);
    if(parsed&&typeof parsed==='object')return normalizeDNA(parsed)
   }
   const rawLegacy=localStorage.getItem(AVATAR_STORE);
   if(rawLegacy){
    const parsed=JSON.parse(rawLegacy);
    if(parsed&&typeof parsed==='object')return normalizeDNA(parsed)
   }
  }
 }catch{}
 return cloneDNA(DEFAULT_DNA)
}
function persistDNA(dna){
 try{
  if(typeof localStorage!=='undefined')localStorage.setItem(ZA_AVATAR_STORE,JSON.stringify(dna))
 }catch{}
}
function updateZALighting(){
 if(!zaRig?.isReady())return;
 const {sunset,night,solar}=sim;
 const day=solar?.day??1,k=solar?.gold??+sunset,n=solar?.night??+night;
 _zaLightDir.set(solar?.x??.45,.44+day*.44,solar?.z??.55).normalize();
 _zaLightTint.setRGB(1-.36*n+.08*k,.99-.28*n-.08*k,1-.14*n-.16*k);
 zaRig.setLighting(_zaLightDir,_zaLightTint)
}
function syncHandSkin(skinHex){
 if(!skinHex||!limb)return;
 const base=new T.Color('#e2b394'),target=new T.Color(skinHex);
 const r=clamp(target.r/Math.max(.1,base.r),.62,1.16);
 const g=clamp(target.g/Math.max(.1,base.g),.62,1.16);
 const b=clamp(target.b/Math.max(.1,base.b),.62,1.16);
 const tintCol=new T.Color(1+(r-1)*.65,1+(g-1)*.65,1+(b-1)*.65);
 for(const side of limb){
  const handMesh=side?.hand?.getObjectByName?.('finger curl');
  if(handMesh?.material?.color)handMesh.material.color.copy(tintCol)
 }
}
function updateProfileLight(mesh,yaw,t,reduced=false){
 const profile=mesh?.userData?.profile;
 if(!profile)return;
 const {sunset,night,solar}=sim;
 const day=solar?.day??1,k=solar?.gold??+sunset,n=solar?.night??+night;
 profile.key.set((solar?.x??.5)*Math.cos(yaw)+(solar?.z??.35)*Math.sin(yaw),.42+day*.45,.68).normalize();
 profile.tint.setRGB(1-.54*n+.06*k,.99-.42*n-.12*k,1-.24*n-.20*k);
 profile.rim.setRGB(.30+.40*k,.48-.12*n,.64-.32*k);
 if(!reduced)mesh.userData.blink?.(t)
}
function swapSeatedBody(female){
 if(!lap)return;
 if(seated){
  lap.remove(seated.mesh);
  seated.mesh.userData.dispose?.();
 }
 seated=person(female,true);
 seated.mesh.rotation.y=PI;
 seated.mesh.name='seated · skin';
 seated.mesh.userData.fit?.(savedLook);
 lap.add(seated.mesh)
}
function restPose(seat,p){
 if(!lap){
  lap=new T.Group();lap.name='seated lap';
  seated=person(currentBody===1,true);seated.mesh.rotation.y=PI;seated.mesh.name='seated · skin';
  seated.mesh.userData.fit?.(savedLook);
  lap.add(seated.mesh);
  lapLimbs=limb.map(g=>{
   const copy={};
   for(let name of ['thigh','shin','shoe','hand','upper','lower']){
    const obj=g[name].clone();obj.name='seated '+obj.name;
    obj.visible=true;copy[name]=obj;lap.add(obj)
   }
   return copy
  });
  scene.add(lap)
 }
 if(lastSeat!==seat){
  lastSeat=seat;
  // Even if the player looks over their shoulder, the legs stay facing
  // the desk/bench. Never move the player out of the navigation aisle.
  const room=seat.room&&rooms.find(r=>r.id===seat.room);
  const yaw=room?room.dir*1.554:seat.cinema?seat.watchYaw:seat.bench?benchAt(p)?.yaw:diningAt(p)?.yaw;
  lap.rotation.y=-(yaw??p.yaw)
 }
 const open=seat.bench||seat.cinema;
 lap.visible=true;lap.position.set(seat.x,terrainY(seat.x,seat.z)+seat.y-(seat.cinema?1.425:seat.bench?1.269:seat.dining?1.326:1.257),seat.z);
 for(let j=0;j<2;j++){
  const s=j?1:-1,g=lapLimbs[j];
  const hip=v(s*.097,open?.514:.564,.096),knee=v(s*(open?.151:.122),open?.499:.52,-.281);
  const foot=v(s*(open?.174:.116),.107,-.335+s*.038),wrist=v(s*(open?.142:.128),open?.621:.675,-.088+s*.027);
  joint(g.thigh,hip,knee,.405);joint(g.shin,knee,foot,.397);g.shoe.position.copy(foot);g.shoe.rotation.set(0,-s*.11,0);
  const shoulder=v(s*.211,1.092,.086),elbow=v(s*.253,.771,.179);
  joint(g.upper,shoulder,elbow,.319);joint(g.lower,elbow,wrist,.314);
  g.hand.position.copy(wrist);g.hand.rotation.set(1.335,s*.29,-s*1.07,'YXZ');
  g.hand.getObjectByName('finger curl').morphTargetInfluences[0]=.236
 }
 seated.eyes(lapLimbs,true)
}
// Contact is centred on the sound-step phase, alternating by half a cycle.
// On the planted half the foot moves back relative to the hips. The return
// follows an eased arc, with the toes rolling off first. There is no running
// bounce on a stationary heel or on both feet simultaneously when walking.
function strideAt(phase,s,run){
 const r=((phase+(s<0?PI:0)-PI*.5)%TAU+TAU)%TAU/TAU,d=.5-run*.119;
 const on=r<d,k=on?r/d:(r-d)/(1-d),arc=Math.sin(k*PI);
 const sweep=on?(1-2*k)*.718+Math.cos(k*PI)*.282:-Math.cos(k*PI);
 const up=on?0:arc*arc;
 const ankle=on?.107*(1-2*k):-.107*Math.cos(k*PI)-.27*arc*(.43+.57*run);
 return {sweep,up,ankle}
}
let actor,limb,bike,shadow,adult,zaRig=null,jetpackMount,jetpackObj=null;
let rainUmbrellaPivot=null,rainUmbrellaObj=null,umbrellaOverride=null,umbrellaBlend=0;
function createRainUmbrella(){
 const root=new T.Group();
 root.name='rain-umbrella';
 const R=.54,rimY=.64,apexY=.90,runnerY=.67;
 const pearlMat=new T.MeshStandardMaterial({color:'#f4f1ea',roughness:.24,metalness:.05});
 const shaftMat=new T.MeshStandardMaterial({color:'#e6eaef',roughness:.26,metalness:.52});
 const ribMat=new T.MeshStandardMaterial({color:'#f8fafc',roughness:.30,metalness:.14});
 const hemMat=new T.MeshStandardMaterial({color:'#f7f9fc',roughness:.28,metalness:.06,transparent:true,opacity:.86});
 const canopyMat=new T.MeshPhysicalMaterial({
  color:'#edf6ff',transparent:true,opacity:.33,roughness:.07,metalness:.03,
  clearcoat:1,clearcoatRoughness:.06,reflectivity:.92,side:T.DoubleSide,depthWrite:false
 });

 const shaft=new T.Mesh(new T.CylinderGeometry(.0052,.0052,apexY,8),shaftMat);
 shaft.position.y=apexY*.5;
 root.add(shaft);

 const handleCurve=new T.CatmullRomCurve3([
  new T.Vector3(0,.018,0),
  new T.Vector3(0,-.052,0),
  new T.Vector3(0,-.116,.004),
  new T.Vector3(0,-.142,.024),
  new T.Vector3(0,-.144,.054),
  new T.Vector3(0,-.124,.078),
  new T.Vector3(0,-.094,.082)
 ]);
 const jHandle=new T.Mesh(new T.TubeGeometry(handleCurve,14,.0095,7,false),pearlMat);
 root.add(jHandle);

 const jCap=new T.Mesh(new T.SphereGeometry(.0095,7,6),pearlMat);
 jCap.position.set(0,-.094,.082);
 root.add(jCap);

 const gripRing=new T.Mesh(new T.CylinderGeometry(.0115,.0115,.014,8),pearlMat);
 gripRing.position.y=.018;
 root.add(gripRing);

 const runner=new T.Mesh(new T.CylinderGeometry(.011,.013,.030,8),pearlMat);
 runner.position.y=runnerY;
 root.add(runner);

 const canopyGroup=new T.Group();
 canopyGroup.name='rain-umbrella-canopy';
 canopyGroup.position.y=apexY;
 root.add(canopyGroup);

 const lathePts=[];
 const ribPts=[];
 const steps=6;
 for(let i=0;i<=steps;i++){
  const u=i/steps;
  const r=i===0?.004:R*Math.sin(u*PI*.5);
  const y=(rimY+(apexY-rimY)*Math.pow(Math.cos(u*PI*.5),.78))-apexY;
  lathePts.push(new T.Vector2(r,y));
  ribPts.push(new T.Vector3(r,y-.003,0));
 }
 const canopyMesh=new T.Mesh(new T.LatheGeometry(lathePts,16),canopyMat);
 canopyMesh.renderOrder=4;
 canopyGroup.add(canopyMesh);

 const hemMesh=new T.Mesh(new T.TorusGeometry(R,.0042,6,32),hemMat);
 hemMesh.rotation.x=PI*.5;
 hemMesh.position.y=rimY-apexY;
 hemMesh.renderOrder=4;
 canopyGroup.add(hemMesh);

 const ferrule=new T.Mesh(new T.CylinderGeometry(.0038,.0085,.064,8),pearlMat);
 ferrule.position.y=.028;
 canopyGroup.add(ferrule);

 const ribGeo=new T.TubeGeometry(new T.CatmullRomCurve3(ribPts),10,.0032,5,false);
 const tipGeo=new T.SphereGeometry(.0062,6,5);
 const midPt=ribPts[3];
 const hubPt=new T.Vector3(0,runnerY-apexY,0);
 const strutDir=midPt.clone().sub(hubPt);
 const strutLen=strutDir.length();
 const strutGeo=new T.CylinderGeometry(.0021,.0021,strutLen,5);
 const strutQuat=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),strutDir.clone().normalize());
 const strutPos=hubPt.clone().lerp(midPt,.5);

 for(let i=0;i<8;i++){
  const spoke=new T.Group();
  spoke.rotation.y=i*TAU/8;
  spoke.add(new T.Mesh(ribGeo,ribMat));
  const tip=new T.Mesh(tipGeo,pearlMat);
  tip.position.set(R+.002,rimY-apexY-.003,0);
  spoke.add(tip);
  const strut=new T.Mesh(strutGeo,ribMat);
  strut.position.copy(strutPos);
  strut.quaternion.copy(strutQuat);
  spoke.add(strut);
  canopyGroup.add(spoke);
 }

 root.traverse(o=>{
  if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false}
 });
 root.userData.canopy=canopyGroup;
 return root
}
function isIndoorsForUmbrella(p){
 if(!p)return false;
 if(sim.sheltered||p.inside||(p.h||0)<-1.35)return true;
 if(roomAt(p.x,p.z,p.h||0))return true;
 const s=siteAt(p.x,p.z);
 if(!s)return false;
 if(s.id==='lib'){
  const loc=s.local(p.x,p.z);
  if((p.h||0)>.27&&loc.z<=1.4)return true
 }
 if(s.id==='fz'&&p.x>-234&&p.x<-182&&p.z>-134&&p.z<-76)return true;
 return false
}
function shouldShowRainUmbrella(p,q,third,photoOpts=null){
 if(!third)return false;
 if(q?.mode||p?.climbing||p?.fishing)return false;
 if(photoOpts){
  if(photoOpts.umbrella===false)return false;
  if(photoOpts.umbrella===true)return true;
  const pose=POSE_ALIAS[photoOpts.pose]||'neutral';
  if(pose==='hover'||pose==='fly'||pose==='cheer'||pose==='armsCrossed')return false;
 }
 if(umbrellaOverride!==null)return !!umbrellaOverride;
 const rainingOutdoors=typeof p?.rainingOutdoors==='boolean'
  ?p.rainingOutdoors
  :(sim.weather==='rain'&&!isIndoorsForUmbrella(p));
 return rainingOutdoors
}
function updateRainUmbrella(p,q,third,t,dt,stride=0,run=0,phase=0,reduced=false,photoOpts=null){
 if(!rainUmbrellaPivot||!rainUmbrellaObj)return;
 const want=shouldShowRainUmbrella(p,q,third,photoOpts);
 const rate=want?10:13;
 umbrellaBlend+=((want?1:0)-umbrellaBlend)*(1-Math.exp(-clamp(dt||.016,.001,.05)*rate));
 if(umbrellaBlend<.004&&!want){
  umbrellaBlend=0;
  rainUmbrellaPivot.visible=false;
  return
 }
 if(umbrellaBlend>.996&&want)umbrellaBlend=1;
 rainUmbrellaPivot.visible=true;
 const k=umbrellaBlend*umbrellaBlend*(3-2*umbrellaBlend);
 const heroH=zaRig?.isReady()?zaRig.getTotalHeight():1.68;
 const bob=reduced?0:Math.sin(phase*2-PI*.5)*.015*stride;
 const windX=reduced?0:Math.sin(t*1.48)*.032+Math.sin(t*2.95+.7)*.011;
 const windZ=reduced?0:Math.cos(t*1.22)*.036+Math.sin(t*2.32)*.012;
 const sprintTilt=-.11*run*stride;
 rainUmbrellaPivot.position.set(.245,heroH*.70+bob,-.14);
 rainUmbrellaPivot.rotation.set(.055+sprintTilt+windX,0,.16+windZ,'YXZ');
 rainUmbrellaPivot.scale.setScalar(.28+.72*k);
 const canopy=rainUmbrellaObj.userData?.canopy;
 if(canopy)canopy.scale.set(.18+.82*k,.42+.58*k,.18+.82*k);
}
export function setActorRainUmbrella(show){
 if(show===null||show===undefined)umbrellaOverride=null;
 else umbrellaOverride=!!show;
 return umbrellaOverride
}
function syncJetpackMount(){
 if(!adult&&!zaRig)return;
 if(!jetpackMount){
  jetpackMount=new T.Group();
  jetpackMount.name='jetpack · mount';
  jetpackMount.visible=false
 }
 const zaAnchor=zaRig?.isReady()?zaRig.getJetpackAnchor():null;
 const host=zaAnchor||adult?.backMount||adult?.mesh?.userData?.backMount||adult?.mesh;
 if(host&&jetpackMount.parent!==host){
  jetpackMount.parent?.remove(jetpackMount);
  host.add(jetpackMount)
 }
}
export function attachJetpack(obj){
 createActor();
 syncJetpackMount();
 if(jetpackObj&&jetpackObj!==obj){
  jetpackMount.remove(jetpackObj)
 }
 jetpackObj=obj||null;
 if(jetpackObj){
  jetpackObj.frustumCulled=false;
  jetpackObj.traverse?.(n=>{if(n.isMesh)n.frustumCulled=false});
  if(jetpackObj.parent!==jetpackMount)jetpackMount.add(jetpackObj)
 }
 return jetpackMount
}
export function setJetpackModel(obj){return attachJetpack(obj)}
export function updateJetpackRig(jetpackGroup,q,t=0){
 if(jetpackGroup&&jetpackGroup!==jetpackObj)attachJetpack(jetpackGroup);
 syncJetpackMount();
 if(!jetpackMount)return;
 const flying=q?.mode===5;
 jetpackMount.visible=flying;
 const target=jetpackGroup||jetpackObj;
 if(target){
  target.visible=flying;
  if(flying)target.userData?.update?.(q,t)
 }
}
export function createActor(){
 if(actor)return;
 savedDNA=loadSavedDNA();
 savedLook=dnaToLegacyLook(savedDNA);
 currentBody=savedLook.body===1?1:0;
 material(part,null,{side:T.DoubleSide,shadow:false});
 actor=new T.Group();actor.name='traveller';
 makeBike();frame=new T.Group();
 adult=person(currentBody===1,true);adult.mesh.rotation.y=PI;adult.mesh.visible=false;
 adult.mesh.userData.fit?.(savedLook);
 frame.add(adult.mesh);
 zaRig=createZACharacter(savedDNA,{targetHeight:1.68,name:'player-za-vrm'});
 zaRig.group.rotation.y=PI;
 zaRig.group.visible=false;
 frame.add(zaRig.group);
 zaRig.ready.then(()=>{
  if(photoPoseState?.expr)zaRig.setExpression(photoPoseState.expr);
  syncJetpackMount();
  updateZALighting();
 }).catch(err=>console.warn('[character] Z-A rig load fallback:',err));
 syncJetpackMount();
 rainUmbrellaPivot=new T.Group();
 rainUmbrellaPivot.name='rain-umbrella-pivot';
 rainUmbrellaPivot.visible=false;
 rainUmbrellaObj=createRainUmbrella();
 rainUmbrellaPivot.add(rainUmbrellaObj);
 frame.add(rainUmbrellaPivot);
 // Grounded contact shadow close to shoe soles (two layered soft AO ovals).
 shadow=group(()=>{
  plane(0,.024,0,.92,.84,'#fff','lowAO');
  plane(0,.026,0,.52,.44,'#fff','lowAO');
 });
 actor.add(frame,shadow,casting,...patches);frame.add(bike,drivetrain,...tread);limb=[limbs(-1),limbs(1)];
 for(let [j,q] of limb.entries()){
  const side=j?'r':'l';q.hand.name='hand-'+side;q.shoe.name='shoe-'+side;
  q.thigh.name='thigh-'+side;q.shin.name='shin-'+side;
  frame.add(...Object.values(q))
 }
 syncHandSkin(savedLook.skin);
 scene.add(actor);actor.visible=false
}
export function setActorAppearance(next={}){
 createActor();
 const isStructured=next&&(next.base||next.eyes||next.hair||next.fashion||next.makeup||next.brows);
 savedDNA=isStructured?normalizeDNA(next):normalizeDNA({...savedDNA,...next});
 savedLook=dnaToLegacyLook(savedDNA);
 const nextBody=savedLook.body===1?1:0;
 if(nextBody!==currentBody){
  currentBody=nextBody;
  const wasVis=adult?.mesh?.visible??false;
  if(jetpackMount?.parent&&jetpackMount.parent!==zaRig?.getJetpackAnchor())jetpackMount.parent.remove(jetpackMount);
  if(adult){
   frame.remove(adult.mesh);
   adult.mesh.userData.dispose?.();
  }
  adult=person(currentBody===1,true);
  adult.mesh.rotation.y=PI;
  adult.mesh.visible=wasVis&&!zaRig?.isReady();
  frame.add(adult.mesh);
  syncJetpackMount();
  if(seated)swapSeatedBody(currentBody===1)
 }
 zaRig?.applyDNA(savedDNA);
 adult?.mesh?.userData?.fit?.(savedLook);
 seated?.mesh?.userData?.fit?.(savedLook);
 if(photoPoseState?.expr){
  adult?.mesh?.userData?.setExpression?.(photoPoseState.expr);
  zaRig?.setExpression(photoPoseState.expr);
 }
 syncHandSkin(savedLook.skin);
 persistDNA(savedDNA);
 return cloneDNA(savedDNA)
}
export function actorAppearance(){
 if(!actor){savedDNA=loadSavedDNA();savedLook=dnaToLegacyLook(savedDNA)}
 return cloneDNA(savedDNA)
}
export function hideActor(){if(actor)actor.visible=false;if(lap)lap.visible=false}
const POSE_ALIAS={natural:'neutral',neutral:'neutral',wave:'wave',peace:'peace',hips:'hip',hip:'hip',cool:'armsCrossed',armsCrossed:'armsCrossed',cheer:'cheer',hover:'hover',fly:'fly',jetFly:'fly'};
const EXPR_ALIAS={natural:'neutral',neutral:'neutral',smile:'smile',laugh:'laugh',wink:'wink',gentle:'soft',soft:'soft',cool:'cool',confident:'cool',surprised:'surprised'};
export function setActorPhotoPose(opts=null){
 if(!opts){
  photoPoseState=null;
  adult?.mesh?.userData?.setExpression?.('neutral');
  zaRig?.setExpression('neutral');
  return null
 }
 const pose=POSE_ALIAS[opts.pose]||'neutral';
 const expr=EXPR_ALIAS[opts.expr||opts.expression]||'smile';
 photoPoseState={...opts,pose,expr,lookYaw:opts.lookYaw??opts.headYaw??0,lookPitch:opts.lookPitch??opts.headPitch??0,yawOffset:opts.yawOffset||0};
 adult?.mesh?.userData?.setExpression?.(expr);
 zaRig?.setExpression(expr);
 return {...photoPoseState}
}
export function poseActorForPhoto(p,q,arg3=0,arg4=null){
 createActor();
 const swap=arg3&&typeof arg3==='object';
 const t=swap?(typeof arg4==='number'?arg4:0):(typeof arg3==='number'?arg3:0);
 const photoOpts=swap?arg3:arg4;
 const opts={...(photoPoseState||{}),...(photoOpts||{})};
 if(lap)lap.visible=false;
 if(opts.visible===false){actor.visible=false;return}
 actor.visible=true;
 const flying=q?.mode===5;
 const groundY=(p.h||0)+terrainY(p.x,p.z);
 let heading=p.yaw||0;
 if(typeof opts.yaw==='number'){
  heading=opts.yaw
 }else if(opts.cameraPos){
  heading=Math.atan2(opts.cameraPos.x-p.x,-(opts.cameraPos.z-p.z))+(opts.yawOffset||0)
 }else if(opts.faceCamera){
  heading=(p.yaw||0)+PI+(opts.yawOffset||0)
 }else{
  heading=(p.yaw||0)+(opts.yawOffset||0)
 }
 actor.position.set(p.x,groundY,p.z);
 actor.rotation.set(0,-heading,0);
 frame.rotation.set(0,0,0,'YXZ');
 frame.position.set(0,0,0);
 bike.visible=false;drivetrain.visible=false;casting.visible=false;
 for(const platform of tread)platform.visible=false;
 for(const g of patches)g.visible=false;
 for(const g of limb)for(const obj of Object.values(g))obj.visible=false;
 const useZA=!!zaRig?.isReady();
 adult.mesh.visible=!useZA;
 if(zaRig)zaRig.group.visible=useZA;
 const rawPose=opts.pose&&opts.pose!=='natural'&&opts.pose!=='neutral'?opts.pose:(flying?'hover':opts.pose);
 const pose=POSE_ALIAS[rawPose]||(flying?'hover':'neutral');
 const expr=EXPR_ALIAS[opts.expr||opts.expression]||'smile';
 const lookYaw=opts.lookYaw??opts.headYaw??0;
 const lookPitch=opts.lookPitch??opts.headPitch??0;
 const dt=lastPoseTime>=0?clamp(t-lastPoseTime,.001,.05):.016;
 lastPoseTime=t;
 if(useZA){
  zaRig.setExpression(expr);
  zaRig.setPose(pose,t,lookYaw,lookPitch,dt);
  updateZALighting();
 }else{
  adult.studioPose(pose,t,lookYaw,lookPitch);
  adult.mesh.userData.setExpression?.(expr);
  updateProfileLight(adult.mesh,heading,t,!!opts.reduced);
 }
 updateJetpackRig(jetpackObj,q,t);
 updateRainUmbrella(p,q,true,t,dt,0,0,0,!!opts.reduced,opts);
 shadow.visible=!flying||(p.h||0)<.35;
 shadow.position.set(0,flying?-(p.h||0):0,0);
 shadow.scale.set(1.02,1,1.02);
}
// These targets are local to the wall normal and not to the direction
// of the camera. Looking around while hanging must not rotate the hands
// off the coping or drag the shoes through the wall.
function climbPose(c,first){
 const {catchHand:grip,lift,tuck,over,landing,crouch}=c;
 const press=clip(c.t,c.catchAt,c.upAt),kneeUp=lift*.64+over*.79;
 const lean=lift*(c.low?.46:.178)+.51*tuck+.142*landing;
 for(let j=0;j<2;j++){
  const s=j?1:-1,g=limb[j],lead=j?.26:1;
  const gait=kneeUp*lead,leg=c.low?over*(j?.41:1):tuck*(j?.04:1);
  const hip=v(s*.103,.902-crouch*.764,(first?.148:.031)+crouch*.19);
  const ankle=v(s*(.117+.091*leg),.103+.204*gait+.113*leg,(first?-.031:.01)-.113*gait+.13*tuck*(j?1:-1));
  const knee=bend(hip,ankle,.412,v(s*(.106+.434*kneeUp),0,-1));
  joint(g.thigh,hip,knee,.405);joint(g.shin,knee,ankle,.397);
  g.shoe.position.copy(ankle);g.shoe.rotation.set(-.148*gait,-s*(.069+.128*leg),0);
  g.upper.visible=g.lower.visible=g.shin.visible=g.thigh.visible=g.shoe.visible=first;
  g.hand.visible=true;
  const shoulder=v(s*.211,1.389-crouch,first?.012-.098*lean:-.323*lean);
  const restY=.835-.421*crouch+.158*tuck+.163*landing;
  const wrist=v(s*(.25+.12*tuck+.035*landing),restY,-.104-.276*over-.139*landing);
  const contact=v(s*.226,Math.max(c.handY,shoulder.y-.582),c.handZ);
  wrist.lerp(contact,grip);wrist.y+=.104*Math.sin(press*PI)*grip;
  const elbow=bend(shoulder,wrist,.32,v(s*.423,-.746,.628));
  joint(g.upper,shoulder,elbow,.319);joint(g.lower,elbow,wrist,.314);
  g.hand.position.copy(wrist);
  g.hand.rotation.set(.17+1.359*grip+.61*tuck,.13*s*(1-grip),s*(.08+1.394*grip),'ZXY');
  g.hand.getObjectByName('finger curl').morphTargetInfluences[0]=.099+grip*(c.surface==='rail'?.59:.194)
 }
 if(first)adult.eyes(limb);else adult.climb(limb,lean)
}
export function poseActor(p,q,third,visible,t,motion,reduced){
 if(photoPoseState){poseActorForPhoto(p,q,t,{...photoPoseState,reduced});return}
 const seat=seatedEye();
 if(seat){umbrellaBlend=0;if(rainUmbrellaPivot)rainUmbrellaPivot.visible=false;if(handsVisible())restPose(seat,p);return}
 if((q.mode===2||q.mode===3)||!visible){umbrellaBlend=0;if(rainUmbrellaPivot)rainUmbrellaPivot.visible=false;return}
 createActor();
 const dt=lastPoseTime>=0?clamp(t-lastPoseTime,.001,.05):.016;
 lastPoseTime=t;
 const useZA=!!(third&&zaRig?.isReady());
 const jetpack=q.mode===5;
 if(jetpack){
  if(!third){actor.visible=false;updateJetpackRig(jetpackObj,{mode:0},t);return}
  actor.visible=true;
  prevAir=false;jumpBlend=0;landSquash=0;
  const jp=q.jetpack||q.flight||{};
  const hSpd=Math.hypot(p.vx||0,p.vz||0);
  const speedRatio=clamp(jp.speedRatio??(hSpd/20),0,1);
  const climbRate=clamp(jp.climbRate??((p.vy||0)/10),-1,1);
  const bank=clamp(jp.bank??jp.roll??(q.sport?.lean||0)*.6,-.8,.8);
  const boost=clamp(typeof jp.boost==='number'?jp.boost:jp.boost?1:(jp.boostAmt??0),0,1);
  const heading=q.heading??p.yaw;
  const alt=Math.max(0,p.h||0);
  actor.position.set(p.x,(p.h||0)+terrainY(p.x,p.z),p.z);
  actor.rotation.set(0,-heading,0);
  frame.rotation.set(0,0,bank*.42,'YXZ');
  frame.position.set(0,0,0);
  bike.visible=false;drivetrain.visible=false;casting.visible=false;
  for(const platform of tread)platform.visible=false;
  for(const g of patches)g.visible=false;
  for(const g of limb)for(const obj of Object.values(g))obj.visible=false;
  adult.mesh.visible=!useZA;
  if(zaRig)zaRig.group.visible=useZA;
  if(useZA){
   zaRig.setAnimState({mode:5,time:t,speedRatio,climbRate,bank,boost},dt);
   updateZALighting();
  }else{
   adult.flyPose(t,speedRatio,climbRate,bank,boost);
   updateProfileLight(adult.mesh,heading,t,reduced);
  }
  updateJetpackRig(jetpackObj,q,t);
  updateRainUmbrella(p,q,false,t,dt,0,0,0,reduced);
  shadow.visible=alt<1.8;
  if(shadow.visible){
   const s=Math.max(.35,1-alt*.38);
   shadow.position.set(0,-alt,0);
   shadow.scale.set(s,1,s)
  }
  return
 }
 actor.visible=true;
 updateJetpackRig(jetpackObj,q,t);
 const cycling=q.mode===1,moto=q.mode===4,riding=cycling||moto,heading=riding?q.heading:p.climbing?.heading??p.yaw,reach=clamp(Math.hypot(p.vx,p.vz)/3.3,0,1);
 const first=!third,run=p.fastBlend??(p.run?1:0);
 actor.position.set(p.x,p.h+terrainY(p.x,p.z),p.z);actor.rotation.set(0,-heading,0);
 const c=q.cycle,grade=riding?roadPitch(p.x,p.z,heading,(c.front-c.rear)/1.126):0;
 const wheelie=riding?(q.sport?.wheelieBlend||0)*(moto?.26:.20):0;
 const roll=riding?(reduced?c.lean*.65:c.roll)+(moto?(q.sport?.lean||0)*.22:0):0;
 frame.rotation.set(grade+wheelie,0,roll,'YXZ');
 frame.position.y=riding?.004*(1-Math.cos(roll)):0;
 if(cycling){
  for(const mesh of tyres)mesh.rotation.x=-c.wheel;
  steering.rotation.y=-c.bar;steering.position.set(-Math.sin(c.bar)*.461,0,-.461*(1-Math.cos(c.bar)));
  drivetrain.rotation.x=-c.crank;
  for(let j=0;j<2;j++){
   const s=j*2-1;
   outsideGloves.userData.press[j].rotation.x=-.33*c.grip;
   tread[j].position.set(s*.136,.317+.158*s*Math.cos(c.crank),.018-.158*s*Math.sin(c.crank));
   patches[j].position.set(0,.035+(j?c.rear:c.front)-actor.position.y+terrainY(p.x-Math.sin(heading)*s*.563,p.z+Math.cos(heading)*s*.563),s*.563)
  }
  casting.visible=Math.abs(c.front-c.rear)<.037;
  if(casting.visible)shadowSketch(p,q,t)
 }else casting.visible=false;
 for(const g of patches)g.visible=cycling;
 const phase=p.gait??p.walk*.52,stride=motion*(reduced?.43:1),bob=Math.sin(phase*2-PI/2)*.018*stride,air=p.air&&!riding?1:0;
 const isAirJump=!!(p.air&&!riding&&!p.climbing);
 if(prevAir&&!isAirJump)landSquash=1.0;
 prevAir=isAirJump;
 if(landSquash>0)landSquash=Math.max(0,landSquash-dt/.22);
 jumpBlend+=((isAirJump?1:0)-jumpBlend)*(1-Math.exp(-dt*(isAirJump?18:14)));
 if(jumpBlend<.002&&!isAirJump)jumpBlend=0;
 const stepLift=Math.min(.74,Math.abs(p.rise||0)*.92);
 const offsetZ=moto?.26:cycling?.138:first?.156:.012;
 const hips=moto?.905-.02*c.plant:cycling?.993-.031*c.plant:.904+bob*.58;

 const torsoY=moto?.045-.02*c.plant+(reduced?0:c.heave):cycling?.092-.031*c.plant+(reduced?0:c.heave):bob*.67;
 const lean=moto?-.42-.06*c.load+.08*c.brake:cycling?-.334-.041*c.load+.044*c.brake:-.056*run*stride-.026*stride;
 adult.mesh.visible=!useZA;
 if(zaRig)zaRig.group.visible=useZA;
 if(third&&!useZA)updateProfileLight(adult.mesh,p.yaw,t,reduced);
 shadow.visible=third&&!moto&&!p.air&&Math.abs(p.rise||0)<.14;
 shadow.position.y=riding?-.018:0;
 const sScale=riding?1.08:(.96+.08*stride);
 shadow.scale.set(riding?.78:sScale,1,riding?1.52:sScale);
 bike.visible=cycling&&third;drivetrain.visible=cycling;
 for(const platform of tread)platform.visible=cycling;
 if(p.climbing){
  updateRainUmbrella(p,q,false,t,dt,0,0,0,reduced);
  frame.position.y=first?0:-.064*p.climbing.tuck;
  if(useZA){
   for(const g of limb)for(const obj of Object.values(g))obj.visible=false;
   zaRig.setAnimState({mode:0,time:t,climbing:p.climbing},dt);
   updateZALighting();
  }else{
   climbPose(p.climbing,first);
  }
  return
 }
 const speed=Math.hypot(p.vx,p.vz)||1,front=clamp((Math.sin(heading)*p.vx-Math.cos(heading)*p.vz)/speed,-1,1),sideMotion=(Math.cos(heading)*p.vx+Math.sin(heading)*p.vz)/speed;
 const amount=first&&!riding?clip(p.pitch,-1.22,-.275):0;
 for(let j=0;j<2;j++){
  const s=j*2-1,g=limb[j],swing=Math.sin(phase)*s*stride,step=strideAt(phase,s,run);
  const support=step.sweep*stride*(1-.36*stepLift),up=step.up*stride;
  let dx=sideMotion*support*.178,dz=-front*support*(.304+run*.089);
  g.upper.visible=g.lower.visible=g.hand.visible=first&&!riding;
  g.thigh.visible=g.shin.visible=g.shoe.visible=first;
  const ped=cycling?c.crank:0;
  const hip=v(s*.097,hips,offsetZ);
  const px=s*(moto?.23:cycling?.136:.106),footZ=moto?.14:cycling?.098-.158*s*Math.sin(ped):offsetZ+dz-(first?.207:0)+.098*air;
  const footX=px+dx;
  let rise=0;
  if(!riding&&!p.air){
   const x=p.x+Math.cos(heading)*footX-Math.sin(heading)*footZ,z=p.z+Math.sin(heading)*footX+Math.cos(heading)*footZ;
   const floor=groundHeight(x,z,p.h);
   rise=clamp((!floor&&onRoad(x,z)?.w?.036:floor)+terrainY(x,z)-actor.position.y,-.17,.17)
  }
  const toe=step.ankle*stride*(1-stepLift*.69)+air*.125;
  const rolling=Math.max(0,Math.sin(toe)*(toe>0?.076:-.18));
  const ankle=v(footX,moto?.36:cycling?.425+.158*s*Math.cos(ped):.099+rise+(.098+run*.127+stepLift*.109)*up+rolling+air*(.143+.055*s),footZ);
  if(riding&&c.plant>.0001){
   const gait=c.travel*5.21+(s>0?PI:0),shuffle=c.scoot,amount=c.plant*(s<0?1:shuffle);
   // Rest a lifted heel on the pavement. Follow the same two tyre heights
   // as the frame to avoid a dangling shoe when stopped across a bevel.
   const normal=clip(Math.abs(c.grade),.009,.13);
   const floor=normal?groundHeight(p.x+s*.218*Math.cos(heading),p.z+s*.218*Math.sin(heading),0):p.h;
   const y=.117+.071*shuffle*Math.max(0,Math.cos(gait))+(floor-p.h)*normal;
   ankle.lerp(v(s*(moto?.27:.218),y,(moto?.22:.137)+.157*shuffle*Math.sin(gait)),amount)
  }
  const knee=bend(hip,ankle,.412,v(s*(moto?.14:.065),0,-1));
  joint(g.thigh,hip,knee,.405);joint(g.shin,knee,ankle,.397);
  g.shoe.position.copy(ankle);g.shoe.rotation.set(cycling?.057*Math.sin(ped)*s:moto?.04:toe,-s*.067,0);
  const shoulder=v(s*.218,1.393+torsoY,offsetZ+Math.sin(lean)*.51-.033);
  const pend=first?swing*(.082+.084*run):swing*(.201+.112*run);
  const handZ=offsetZ-.117+pend-run*.098-air*.093;
  let wrist=v(s*(.253+.032*run),.872+bob+Math.max(0,-swing)*(.142+.139*run)+run*.069+air*.087,handZ);
  if(riding){
   const x=s*(moto?.33:.274),z=moto?-.04:-.031,co=Math.cos(c.bar),si=Math.sin(c.bar);
   wrist.set(co*x-si*z,moto?1.02:1.181,(moto?-.44:-.461)+si*x+co*z);
   if(first&&cycling)frame.worldToLocal(barWrist(j,wrist))
  }
  if(!riding){
   // A quiet arm hangs by the seam, not in front of the stomach.
   const easy=1-stride;
   wrist.x+=s*.011*easy;wrist.z+=.068*easy;wrist.y-=.061*easy
  }
  if(amount>0){
   // A relaxed walk only brings the knuckles to the bottom edge. Keep the
   // same foot phase when accelerating; shoulders rise progressively at a run.
   const pump=-swing*(1-.35*(p.stairBlend||0)),thrust=Math.max(0,pump);
   const near=v(s*(.383-.012*pump+.01*run),1.189+.111*thrust+.039*run+.012*stride+air*.052,-.451-.075*pump-.018*run);
   // At rest the hands stay down. Only the moving arm comes as high as
   // the edge of the lower peripheral field of view.
   near.y-=.159*(1-stride);near.z+=.147*(1-stride);
   wrist.lerp(near,amount);
   shoulder.lerp(v(s*.31,1.221,-.08),amount);
  }
  const elbow=bend(shoulder,wrist,.32,v(s*.254,-.727,.72));
  joint(g.upper,shoulder,elbow,.319);joint(g.lower,elbow,wrist,.314);
  g.hand.position.copy(wrist);
  g.hand.rotation.set(riding?.51:amount*(.487+.534*stride+.061*run)+.135+Math.max(0,-swing)*(first?.129:.34),.17*s,.103*s,'YXZ');
  g.hand.getObjectByName('finger curl').morphTargetInfluences[0]=.076+.178*stride+.322*run
 }
 const jumpInfo={vy:p.vy||0,jumpBlend,landSquash,fishing:!!p.fishing,fishingBite:!!p.fishingBite};
 if(useZA){
  zaRig.setAnimState({
   mode:q.mode,time:t,air:isAirJump,vy:p.vy||0,
   phase,stride,run,side:sideMotion,reverse:front<-.15,
   fishing:!!p.fishing,fishingBite:!!p.fishingBite,
   crank:c?.crank||0,bar:c?.bar||0,plant:c?.plant||0
  },dt);
  updateZALighting();
  if(!riding&&!sim.night&&!p.air&&Math.abs(p.rise||0)<.04&&p.h>-.13&&p.h<.23){
   // Keep fallback skeleton synced lightly only when projecting ground contact shadow
   const road=onRoad(p.x,p.z);
   if(road?.w||p.h===0&&!rooms.some(o=>Math.abs(o.x-p.x)<7&&Math.abs(o.z-p.z)<7)){
    adult.walk(phase,stride,run,t,!!air,sideMotion,front<-.15,jumpInfo);
    casting.visible=true;shadowSketch(p,q,t)
   }
  }
 }else{
  if(riding)adult.ride(limb,c,first);
  else if(third)adult.walk(phase,stride,run,t,!!air,sideMotion,front<-.15,jumpInfo);
  else adult.eyes(limb);
  if(third&&!riding&&!sim.night&&!p.air&&Math.abs(p.rise||0)<.04&&p.h>-.13&&p.h<.23){
   const road=onRoad(p.x,p.z);
   if(road?.w||p.h===0&&!rooms.some(o=>Math.abs(o.x-p.x)<7&&Math.abs(o.z-p.z)<7)){
    casting.visible=true;shadowSketch(p,q,t)
   }
  }
 }
 updateRainUmbrella(p,q,third,t,dt,stride,run,phase,reduced)
}
