import {centralSouthZone} from './centralSouthPlan.js';
import {cxZone} from './changxinShadesPlan.js';
import {jySouthApron} from './jinyuFrontPlan.js';
import {acrossApproach} from './town.js';
import {plantedDivider} from './avenueSections.js';
import {vergeAt} from './roadProfiles.js';
import {pavementHeight} from './kerbs.js';
import {fleetPaint,motorBody} from './motors.js';
import {parkedScooter,scooterPaint,nearestRoadsideScooter,takeRoadsideScooter,restoreRoadsideScooter,roadsideScooterCount} from './scooterBody.js';
export {nearestRoadsideScooter,takeRoadsideScooter,restoreRoadsideScooter,roadsideScooterCount};
import {parkingDeck} from './parkingDeck.js';
import {oldBlock} from './corners.js';
// Road furniture and the inhabited strip between a shop and the carriageway.
// All prototypes are drawn locally and batched into the same streamed 224 m tiles.
import {T,sim,canvas,mats,material,grain,shade,box,quad,face,post,beam,plane,oval,ao,ring,strip} from './gfx.js';
import {seeded,clamp,PI,TAU} from './layout.js';
import {bin,onRoad,wet,siteAt,places,landAt,d2,register,closestRoad} from './town.js';
import {nightPaint,atlas,F,labelFace,crown} from './urbanPaint.js';
const white='#f9f6e8',stone='#aeb5b4',ink='#263338',steel='#626d71',brass='#af8656',light='#ffdf9b';
const paint=['#eceee6','#b13333','#dbd2c2','#487e75','#f0ebdc','#192833','#657786','#f3f3ef','#315266','#8b5537','#e4e6df','#22282a'];
const hues=['#dcac46','#d3c6a3','#518389','#c8694b','#ad3840','#577693','#bbb4ad','#ac8b6b'];
export function planar(x,z,a=0,y=0){
 const s=Math.sin(a),c=Math.cos(a);
 const P=(u,H,v)=>[x+u*c+v*s,y+H,z-u*s+v*c];
 const L=(u,H,v,U,Y,V,r,C=steel,m='fine',segs=5)=>beam(P(u,H,v),P(U,Y,V),r,r,C,m,segs);
 const B=(u,H,v,W,h,D,C,M='fine',bottom=false)=>{
  const l=u-W/2,r=u+W/2,f=v+D/2,b=v-D/2,A=H-h/2,B=H+h/2;
  let a=P(l,A,f),d=P(r,A,f),e=P(r,B,f),g=P(l,B,f),p=P(l,A,b),q=P(r,A,b),t=P(r,B,b),j=P(l,B,b);
  quad([a,d,e,g],C,M);quad([q,p,j,t],C,M);quad([d,q,t,e],C,M);
  quad([p,a,g,j],C,M);quad([g,e,t,j],C,M);if(bottom)quad([p,q,d,a],C,M)
 };
 const F=(u,H,v,W,h,C,M='fine',rot=0)=>face(...P(u,H,v),W,h,C,M,a+rot);
 const A=(mat,tag,u,H,v,W,h,rot=0)=>labelFace(mat,tag,...P(u,H,v),W,h,a+rot);
 return {P,B,L,F,A}
}
export function streetscapePaint(){
 if(mats.dfRail)return;fleetPaint();scooterPaint();
 const r=seeded(4019);
 material('dfRail',canvas(512,192,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(let [t,c]of [[0,'#faf9f1'],[.08,'#e9eee8'],[.48,'#e2e7e6'],[.83,'#fffdf7'],[1,'#a7b3ba']])grad.addColorStop(t,c);
  for(let i=0;i<14;i++){
   let x=i*w/14;
   g.fillStyle=grad;g.fillRect(x+2,18,8,152);
   g.fillStyle='#f8faf7';g.fillRect(x+4,18,3,151);g.fillStyle='#bac1bf';g.fillRect(x+10,18,2.1,153)
  }
  for(let y of [9,151]){
   g.fillStyle='#abb6b9';g.fillRect(0,y+5,w,11);g.fillStyle=y<10?'#fffdf8':'#e8e9e2';g.fillRect(0,y,w,10)
  }
  g.fillStyle='#f9faf4';g.fillRect(0,0,15,179);g.fillStyle='#a8aa9e';g.fillRect(15,0,4,178);
  g.fillStyle='#3a4f58';g.fillRect(0,176,28,16);g.fillRect(w-12,176,12,16);g.fillStyle='#cd9053';g.fillRect(2,29,12,11)
 }),{side:T.DoubleSide,shadow:true,alphaTest:.36});
 material('keepRight',canvas(128,272,(g,w,h)=>{
  g.fillStyle='#fbf7ed';g.fillRect(0,0,w,h);g.fillStyle='#1d68ae';g.fillRect(4,4,120,120);
  g.fillStyle='#fff';g.save();g.translate(64,64);g.rotate(-.76);g.beginPath();
  g.moveTo(-10,-45);g.lineTo(10,-45);g.lineTo(10,10);g.lineTo(28,10);g.lineTo(0,46);g.lineTo(-28,10);g.lineTo(-10,10);g.fill();g.restore();
  g.beginPath();g.rect(8,131,112,h-136);g.clip();g.fillStyle='#ce3424';
  for(let i=-1;i<4;i++){let y=134+i*64;g.beginPath();g.moveTo(4,y);g.lineTo(124,y+49);g.lineTo(124,y+82);g.lineTo(4,y+33);g.fill()}
 }),{shadow:false,wrap:false});
 nightPaint(atlas('smallBanner',[4,2,192,386],['幸福大丰','黄海之滨','清风徐来','麋鹿故乡','花海迎春','烟火金街','书香盐城','城市漫游'],(g,w,h,t,j)=>{
  let d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,['#af2c22','#135895','#1a6c6b','#b16628'][j%4]);d.addColorStop(1,['#d36535','#218baa','#6b9c7a','#bd4740'][j%4]);g.fillStyle=d;g.fillRect(0,0,w,h);
  g.fillStyle='#f8efdb';for(let i=0;i<t.length;i++){g.font='bold 57px KaiTi,'+F;g.fillText(t[i],w/2,53+66*i)}
  g.font='14px Arial';g.fillText('D A F E N G',w/2,306);
  for(let i=0;i<3;i++){g.beginPath();g.strokeStyle='#ffdcad';g.lineWidth=2;g.moveTo(0,340+9*i);g.bezierCurveTo(60,304+12*i,116,391+i*9,w,336+i*9);g.stroke()}
 }),.62);
 material('shadeCloth',null,{side:T.DoubleSide,shadow:true});
 material('grainRows',canvas(512,512,(g,w,h)=>{
  g.fillStyle='#b3c565';g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++){g.fillStyle='#605c3b5a';g.fillRect(0,j*32,w,6)}
  for(let i=0;i<21341;i++){let x=r()*512,y=r()*512;g.fillStyle=['#cddb925c','#d2bf5688','#64764459','#4a842e4a','#d8e39d80'][~~(r()*5)];g.fillRect(x,y,r()*6+1,1+r()*6)}
  grain(g,w,h,11,r)
 }),{shadow:false});
 const bushes=material('lowGreen',canvas(384,152,(g,w,h)=>{
  for(let i=0;i<3245;i++){
   let x=r()*w,y=8+r()*(h-5),l=24+36*r()+(100-y)*.14;
   g.fillStyle='hsl('+(64+58*r())+','+(38+31*r())+'%,'+l+'%)';g.beginPath();g.ellipse(x,y,3+r()*6,1+r()*4,r()*PI,0,TAU);g.fill()
  }
 }),{shadow:false,side:T.DoubleSide,alphaTest:.38});
}
export function median(e,l,h,near=false){
 if(e.profile.mid>.2)return plantedDivider(e,l,h,near);
 const a=-e.angle-PI/2,dark=e.profile.divider==='dark';
 for(const [i,j] of e.medians){
  let lo=Math.max(l,i),hi=Math.min(h,j);if(hi-lo<.02)continue;
  const p=e.point(lo),q=e.point(hi);
  if(!near){
   const w=(hi-lo)/2.61;
   quad([[p.x,.062,p.z],[q.x,.062,q.z],[q.x,1.04,q.z],[p.x,1.04,p.z]],dark?'#373e43':'#fff','dfRail',[0,0,w,0,w,1,0,1]);
   for(let [t,k]of [[i,1],[j,-1]])if(t>=l&&t<h+.01&&!(e.controlled&&(t<.01&&e.a.merge||t>e.L-.01&&e.b.merge))){
    const end=t<.01?e.a:t>e.L-.01?e.b:null;
    if(end&&(end.rightOnly===e.k||e.k===1&&(end.i===26||end.i===28||end.i===33)))continue;
    const pt=e.point(t);
    post(pt.x,pt.z,.047,1.423,.071,steel,'fine',6);
    box(pt.x,.147,pt.z,.48,.236,.48,'#353e42');
    for(let s of [-1,1])face(pt.x+s*e.u*.078,1.109,pt.z+s*e.v*.078,.543,1.256,white,'keepRight',a+(s===1?PI:0))
   }
  }else{
   beam([p.x,1.002,p.z],[q.x,1.002,q.z],.029,.029,dark?'#515860':'#fbfcef','fine',4);
   if(dark)for(const y of [.36,.57,.779])beam([p.x,y,p.z],[q.x,y,q.z],.029,.029,'#363e44','fine',4);
   for(let t=i+2.3;t<j-1;t+=7.83)if(t>=l&&t<h){
    const at=e.point(t);
    box(at.x,.12,at.z,.256,.193,.261,'#46525c','fine');
    box(at.x,.557,at.z,.086,.963,.086,dark?'#444b51':white,'fine')
   }
   if(e.index>=670&&e.index<=674){
    // Small blue-and-white piers with a thin seasonal planter on the
    // median; tall multi-globe lamps here stand on the verges instead.
    for(let t=i+3.1;t<j-1;t+=7.83)if(t>=l&&t<h){
     const p=e.point(t);
     box(p.x,.59,p.z,.641,1.08,.285,'#edece4','fine');
     box(p.x,1.14,p.z,.726,.107,.326,'#ddddcf','fine');
     for(const s of [-1,1]){
      const o=e.point(t,.164*s);
      face(o.x,.584,o.z,.469,.691,'#24577e','fine',-e.angle+(s<0?PI:0))
     }
     face(p.x,1.248,p.z,.69,.281,'#a9c68a','planeTree',-e.angle)
    }
    continue
   }
   if(dark||j-i<37||e.index>=32&&e.index<=34)continue;
   const n=Math.max(1,Math.floor((j-i)/38));
   for(let idx=0;idx<n;idx++){
    const t=i+(j-i)*(idx+.5)/n;if(t<l||t>=h)continue;
    const m=e.point(t),H=e.w>=23?10.21:9.273;
    post(m.x,m.z,.062,H-.93,.094,'#545e66','solid',7);post(m.x,m.z,.058,1.23,.164,'#37404a','fine',6);
    for(let s of [-1,1]){
     const A=(f,y)=>[m.x-e.v*s*f,y,m.z+e.u*s*f];
     const fork=[A(0,H-2.13),A(.345,H-1.36),A(.977,H-.615),A(1.84,H-.13),A(2.879,H+.16)];
     for(let j=1;j<fork.length;j++)beam(fork[j-1],fork[j],.075-j*.006,.078-j*.008,'#556169','fine',5);
     beam(A(2.72,H+.158),A(3.702,H+.258),.144,.119,'#47545c','fine',7);
     beam(A(2.85,H+.042),A(3.63,H+.116),.088,.074,'#fff6d4','litDecor',7);
     plane(m.x-e.v*s*4,.078,m.z+e.u*s*4,14.87,13.66,'#fff','lightCone')
    }
    if(e.k<4&&idx%4===1){
     let n=(e.index+idx)%4;
     for(let s of [-1,1])labelFace('smallBanner',n,m.x+s*e.u*.13,5.476,m.z+s*e.v*.13,.849,1.779,a+(s===1?PI:0))
    }
   }
  }
 }
}
export function crossings(e,l,h){
 for(const t of e.crossings){
  if(t<l-.01||t>=h-.01)continue;
  const m=e.point(t);
  if(e.index===1261){
   const q=t<e.L*.5?-1:1,bar=q<0?22:e.L-7.44;
   const {lane0,lane1}=e.profile,stop=e.point(bar,q*(lane0+lane1)*.5);
   plane(m.x,.068,m.z,4.81,e.w-.68,'#f8f5ed','stripes',1.027,e.angle);
   plane(stop.x,.065,stop.z,.35,lane1-lane0+.13,'#f8f5ed','linePaint',0,e.angle);
   continue
  }
  plane(m.x,.068,m.z,5.858,e.w-.881,'#f8f5ed','stripes',1.043,e.angle);
  for(let side of [-1,1]){
   // Side alleys only have a stop bar on their approach to the one-way lane.
   if(e.bxEnds&&e.crossings.length===2&&side!==(t===Math.min(...e.crossings)?-1:1))continue;
   if(e.index===982&&side<0||(e.index===994||e.index===1011)&&side>0)continue;
   const stop=e.point(t+side*4.35,-side*e.w*.23);
   plane(stop.x,.064,stop.z,.232,e.w*.435,'#fff6ea','base',0,e.angle)
  }
 }
}
// Bus bays have a white stretched membrane over a glazed shelter. No textures
// are copied from video; the ribs, fixing cables and frame are actual meshes.
export function sail(x,z,a,w=8.7,d=3.72,base=3.156,roof='#f7f3e6',ribs='#dce3e1'){
 const {P,L}=planar(x,z,a),n=10;
 for(let s of [-1,1]){
  const pos=(u,t)=>P(u*w/2,base+.25*Math.cos(u*PI*.91)+.596*Math.abs(u)**2+.588*t*t-.29*t+.432*Math.sin(u*PI*.5)*s*t,t*d*.5*s);
  for(let j=0;j<n;j++){
   let u=j*2/n-1,v=u+2/n;
   for(let k=0;k<3;k++)quad([pos(u,k/3),pos(v,k/3),pos(v,(k+1)/3),pos(u,(k+1)/3)],roof,'shadeCloth');
   beam(pos(u,1),pos(v,1),.039,.039,ribs,'fine',5)
  }
  for(let side of [-1,1]){
   const top=P(side*w*.386,base+1.46,0);
   beam(P(side*w*.386,.035,0),top,.084,.05,ribs,'solid',7);
   beam(top,pos(side,1),.016,.016,steel,'fine',4);
   beam(top,pos(side*.129,1),.011,.011,steel,'fine',4);
   beam(pos(side,0),pos(side,1),.046,.038,ribs,'fine',6)
  }
 }
 L(-w*.418,base-.01,0,w*.418,base-.01,0,.096,ribs)
}
export function shopTrim(b,at,trim,W,S,t,index,r,a){
 const [x,z]=at(t,1.23);
 if(S<4.22||onRoad(x,z,1.8)||siteAt(x,z,.76))return;
 const accent=hues[(index+b.i)%hues.length],display=r();
 if(display<.38){
  const {P,L}=planar(x,z,a);
  for(let j=0;j<8;j++){
   let u=(j/8-.5)*(S-.24),v=u+(S-.24)/8;
   quad([P(u,2.819,-1),P(v,2.819,-1),P(v,2.466,.33),P(u,2.466,.33)],j%2?accent:white,'shadeCloth');
   trim((u+v)*.5+t,1.54,2.372,v-u,.192,.059,j%2?accent:white)
  }
  for(let j of [-1,1])L(j*(S*.5-.26),2.72,-.973,j*(S*.5-.26),2.48,.303,.031,ink)
 }
}

// Parked transport. The same plan transform is used by commercial forecourts.
export function parked(x,z,a,index=0,floor=.013,lined=true){
 const {P}=planar(x,z,a),C=paint[index%paint.length],deck=parkingDeck(floor);
 motorBody(x,z,a,deck,C,index);
 if(lined){
  // Put the white box on the paving too. The old markings were buried
  // under the raised footway; don't overlay a second, floating pavement.
  const point=(u,v)=>{const p=P(u,0,v);p[1]=(typeof deck==='number'?deck:deck(p[0],p[2]))+.003;return p};
  const bar=(l,b,r,t)=>quad([point(l,b),point(r,b),point(r,t),point(l,t)],white,'base');
  for(let s of [-1,1]){
   bar(s*1.242-.0455,2.671,s*1.242+.0455,-2.671);
   bar(-1.259,s*2.67+.0455,1.259,s*2.67-.0455)
  }
 }
}
export function scooter(x,z,a,index=0,y=.016){
 const i=(index>>>0)%paint.length;
 parkedScooter(x,z,a,index,y,paint[(i+2)%paint.length])
}
export function bikeRow(k,x,z,n,a=0,step=.95,y=.046){
 const r=seeded(1024+x*34+z*23),c=Math.cos(a),s=Math.sin(a);
 for(let i=0;i<n;i++){
  let u=x+(i-(n-1)*.5)*step*c,v=z-(i-(n-1)*.5)*step*s;
  scooter(u,v,a+.28*(r()-.5),~~(r()*144),y);
  if(k)k.wall(u,v,.627*Math.abs(c)+1.452*Math.abs(s),.627*Math.abs(s)+1.452*Math.abs(c),y+1.183,y)
 }
}
import {nanxiangSouthZone} from './nanxiangSouthPlan.js';
import {northLinksZone} from './northLinksPlan.js';
import {chZone} from './channelPlan.js';
import {yongweiZone} from './yongweiPlan.js';
import {centralLinksZone} from './centralLinksPlan.js';
import {nanxiangNorthZone} from './nanxiangNorthPlan.js';
import {nanxiangBendZone} from './nanxiangBendPlan.js';
import {northZone} from './northJunctionPlan.js';
import {westBranchZone} from './westBranchPlan.js';
import {trafficAlleyZone} from './trafficAlleyPlan.js';
export function curbScene(e,entry,seed){
 if(e.z < -2310||e.L<61||e.w<8||e.profile.type==='trunk'||e.profile.type==='lake')return;
 const r=seeded(seed),range=e.w>12?19.9:24.1;
 const downtown=e.x>1200&&e.x<4070&&e.z>-1270&&e.z<2000;
 const free=(x,z,pad)=>{
  if(cxZone(x,z)||jySouthApron(x,z))return false;
  if(trafficAlleyZone(x,z)||westBranchZone(x,z)||northZone(x,z)||nanxiangBendZone(x,z)||nanxiangSouthZone(x,z)||nanxiangNorthZone(x,z)||northLinksZone(x,z)||chZone(x,z)||yongweiZone(x,z)||centralLinksZone(x,z)||centralSouthZone(x,z))return false;
  if(acrossApproach(x,z,pad+1.1)||oldBlock(x,z)||onRoad(x,z,pad-.038)||wet(x,z,pad)||siteAt(x,z,pad+1.3))return false;
  const data=bin(x,z);
  for(let o of data.trees)if((o.x-x)**2+(o.z-z)**2<(o.r+pad+.079)**2)return false;
  for(let o of data.buildings)if(Math.abs(o.x-x)<o.w/2+pad&&Math.abs(o.z-z)<o.d/2+pad)return false;
  return true
 };
 for(let s of [-1,1]){
  let lead=24+r()*6;
  for(let i=lead;i<e.L-27;i+=range*(.516+r()*.289)){
   let t=r();if(t>(e.profile.bays?.891:downtown?.827:e.w>=17?.684:.479))continue;
   const edge=vergeAt(e,i,s);
   if(!edge.bays&&!edge.beds)continue;
   if(e.crossings.some(o=>Math.abs(o-i)<10.75))continue;
   let type=t<.244?2:t<.514?3:4;
   if(e.w>26||e.z>2630||!edge.bays)type=4;
   else if(e.profile.bays&&t>.236)type=3;
   if(type===4&&(!edge.beds||e.profile.sidewalk<3.4))continue;
   const offset=e.w*.5+(type===3?1.645:type===4?2.915:1.238);
   let p=e.point(i,s*offset);
   if(type!==4&&!bin(p.x,p.z).buildings.some(o=>Math.abs(o.x-p.x)<o.w/2+27&&Math.abs(o.z-p.z)<o.d/2+27))continue;
   if(type!==4&&e.id&&e.L>345&&Math.abs(i-(s===1?.32:.68)*e.L)<8.15)continue;
   const n=type===3?3:type===2?2+~~(r()*3):1,g=type===3?1.365:type===2?.929:0,R=type===3?.91:type===2?.39:.126;
   let poses=Array.from({length:n},(_,j)=>e.point(i+g*(j-(n-1)*.5),s*offset));
   if(poses.some(a=>!free(a.x,a.z,R)))continue;
   if(type===2&&poses.some(q=>!free(q.x-e.v*s*.53,q.z+e.u*s*.53,R)))continue;
   if(type!==4)for(let u of poses)register('trees',{x:u.x,z:u.z,r:R},u.x,u.z,R+1.5,R+1.5);
   const ang=-e.angle+(s===1?0:PI);
   const obj={type,x:p.x,z:p.z,a:ang+(type===3?-PI/2+(r()-.5)*.067:0),n,color:~~(r()*66),e,side:s,t:i};
   entry(p.x,p.z).near.push(obj)
  }
 }
}
export function curbPaint(o){
 const {x,z,a,color,n,e,t,side}=o;
 const pavement=Math.max(.023,pavementHeight(x,z));
 if(o.type===3)parked(x,z,a,color,{street:.013});
 else if(o.type===2)bikeRow(null,x,z,n,a,.929,pavement);
 else if(o.type===4){
  const L=3.894+color%4*.655;
  const {B,F,P}=planar(x,z,a,pavement-.023);
  if(acrossApproach(x,z,L*.5+.45)||bin(x,z).trees.some(b=>b.r>=.14&&(b.x-x)**2+(b.z-z)**2<(L*.48+b.r+.37)**2))return;
  B(0,.082,0,L,.192,1.257,'#acab9f');B(0,.191,0,L-.096,.041,1.115,'#5a543e');
  const rand=seeded(color*359+Math.round(Math.abs(x*153+z*48)));
  for(const s of [-1,1])B(0,.207,.586*s,L,.082,.085,'#bbb8aa');
  for(let i=0;i<L-.25;i+=.72){
   const pos=i+.31-L/2;
   for(let k of [-1,1]){
    const H=.362+.24*rand(),p=P(pos,.196+H*.465,k*(.21+rand()*.073));
    face(...p,1.39+rand()*.29,H*1.47,shade(color%6?'#d6dfaa':'#deb494',.79+rand()*.46),'planeTree',a+rand()*.37+k*.79)
   }
  }
  if(color%7===1){
   const [u,Y,v]=P(L*.36,.1,0);
   for(let s of [-1,1]){let [U,H,V]=P(.34*s,0,1.08);box(U,.49,V,.593,.943,.563,s>0?'#416773':'#418376');box(U,.914,V,.643,.093,.589,'#455052')}
  }
 }
}
export function solarHeater(x,y,z,yaw=0,scale=1,drop=0){
 const {P,L}=planar(x,z,yaw,y);
 const W=.84*scale,H0=.22*scale,H1=1.02*scale,v0=.64*scale,v1=-.42*scale;
 // Angled dark-navy glass evacuated-tube collector panel + dark slate backing frame
 const f0=P(-W,H0,v0),f1=P(W,H0,v0),f2=P(W,H1,v1),f3=P(-W,H1,v1);
 quad([f0,f1,f2,f3],'#152a44','screenGlass');
 const b0=P(-W,H0-.04*scale,v0-.03*scale),b1=P(W,H0-.04*scale,v0-.03*scale),b2=P(W,H1-.04*scale,v1-.03*scale),b3=P(-W,H1-.04*scale,v1-.03*scale);
 quad([b1,b0,b3,b2],'#28333b','fine');
 // Collector manifold rails (silver-aluminum top & bottom bars)
 L(-W,H0,v0,W,H0,v0,.028*scale,'#c6cfd4','fine',4);
 L(-W,H1,v1,W,H1,v1,.028*scale,'#c6cfd4','fine',4);
 // White horizontal insulated cylinder storage tank + stainless end collars
 const tY=H1+.19*scale,tV=v1-.03*scale,tR=.21*scale;
 L(-W*1.08,tY,tV,W*1.08,tY,tV,tR,'#f2f4f5','fine',7);
 L(-W*1.09,tY,tV,-W*.96,tY,tV,tR*1.03,'#c5cdd2','fine',6);
 L(W*.96,tY,tV,W*1.09,tY,tV,tR*1.03,'#c5cdd2','fine',6);
 // Slender galvanized steel A-frame support struts
 for(const s of [-1,1]){
  const u=s*W*.76;
  L(u,-drop,v1-.02*scale,u,tY-.04*scale,tV,.025*scale,'#8d979c','fine',4);
  L(u,-drop,v0-.04*scale,u,H0,v0,.024*scale,'#8d979c','fine',4);
  L(u,.05*scale,v0-.04*scale,u,.42*scale,v1-.02*scale,.019*scale,'#808a90','fine',4)
 }
}
export function roofShape(b,c){
 const {x,z,h,w,d,k,i}=b;
 if(k===3){
  // Corrugated split industrial roof. Keep a visible eave and ridge.
  const H=h+.436,rise=Math.min(3.81,d*.076);
  for(let s of [-1,1]){
   const A=[x-w*.51,H,z+s*d*.51],B=[x+w*.51,H,z+s*d*.51],C=[x+w*.51,H+rise,z],D=[x-w*.51,H+rise,z];
   quad(s>0?[A,B,C,D]:[B,A,D,C],['#5b8fa5','#889ba6','#6a929b','#779cb4'][i%4],'roofTin',[0,0,w/4.7,0,w/4.7,d/4,0,d/4]);
   quad([[x+w*.51*s,H,z-d*.51],[x+w*.51*s,H,z+d*.51],[x+w*.51*s,H+rise,z]],'#9ca4a7','two')
  }return
 }
 if(k===2||h>=32||w<10||d<8||i%7<3){
  if(k===2&&h>19){
   for(let q of [-1,1]){
    box(x+q*w*.434,h+1.34,z,.38,1.84,d*.925,'#c7c7be','fine');
    box(x,h+1.34,z+q*d*.463,w*.879,1.84,.376,'#abb4b2','fine');
    box(x,h+2.288,z+q*d*.463,w*.891,.1,.422,'#ffce7c','litDecor')
   }
   return
  }
  // Raised perimeter parapet coping walls around flat roofs
  const top=h+.415,pH=.74,pT=.26,pCol=c?shade(c,.91):'#cbc5b7';
  for(const q of [-1,1]){
   box(x+q*(w*.5-.13),top+pH*.5,z,pT,pH,d,pCol,'fine');
   box(x+q*(w*.5-.13),top+pH+.045,z,pT+.08,.09,d+.08,'#d0cabd','fine');
   box(x,top+pH*.5,z+q*(d*.5-.13),w,pH,pT,pCol,'fine');
   box(x,top+pH+.045,z+q*(d*.5-.13),w+.08,.09,pT+.08,'#d0cabd','fine')
  }
  // Mid-rise stairhead penthouse & HVAC housing (h > 21 already gets a penthouse in facadeBlocks)
  if(k<2&&h>=9&&h<=21&&w>=9&&d>=7.5){
   const pw=clamp(w*.24,3.1,5.2),pd=clamp(d*.28,2.6,4.2),ph=2.45;
   const px=x+(i%2?1:-1)*Math.min(w*.16,2.2),pz=z-d*.14;
   box(px,top+ph*.5,pz,pw,ph,pd,c?shade(c,1.02):'#dbd6c9','solid');
   box(px,top+ph+.09,pz,pw+.28,.18,pd+.28,'#b7b4aa','fine');
   box(px,top+ph*.45,pz+pd*.5+.03,Math.min(1.4,pw*.42),ph*.56,.06,'#444f55','fine');
   if(w>=13){
    const hx=x-(i%2?1:-1)*Math.min(w*.22,3.4);
    box(hx,top+.65,pz,1.9,1.3,1.4,'#aeb6ba','fine');
    box(hx,top+.55,pz+1.5,1.5,1.0,1.0,'#5e6970','fine')
   }
  }
  // Batched Jiangsu rooftop solar water heaters facing south on residential flat roofs
  if(k<2&&h<=28&&w>=7&&d>=6){
   const count=clamp(Math.floor((w-2.4)/4.4),1,3);
   const span=Math.min(w-3.6,count*3.4);
   const sz=z+Math.min(d*.28,Math.max(1.4,d*.5-2.0));
   for(let n=0;n<count;n++){
    const sx=x+(count===1?0:((n/(count-1))-.5)*span);
    solarHeater(sx,top+.01,sz,0,.96,0)
   }
  }
  return
 }
 const D=Math.min(d,w),u=w>d?1:0,H=h+.436,R=Math.min(4.112,D*.183),a=(1-u)*PI*.5,X=Math.max(w,d)*.5+.394,Z=D*.5+.344;
 const {P}=planar(x,z,a),v=Math.max(.1,X-Math.min(Z*.786,5.66)),tint=['#9e4d3a','#8b4636','#764d3e','#a75c46','#62686d'][i%5];
 const C=i%6===4?'#545c63':tint;
 const A=P(-X,H,Z),B=P(X,H,Z),p=P(-X,H,-Z),q=P(X,H,-Z),j=P(-v,H+R,0),l=P(v,H+R,0);
 for(let pts of [[A,B,l,j],[q,p,j,l],[p,A,j],[B,q,l]])quad(pts,C,i%6===4?'roofTin':'tile',pts.flatMap(([x,y,z])=>[(x+z)*.227,y*.286]));
 beam(j,l,.11,.11,shade(C,1.15),'fine',5);
 if(h<20&&i%4===3)box(x,h+R*.657+.557,z,.426,R*.926,.514,'#bbab98','fine');
 // Batched rooftop solar water heaters on south/sun-facing pitched roof slope
 if(k<2&&h<=24&&v>=1.6){
  const count=clamp(Math.floor((v*2)/5.2),1,3);
  const shY=H+R*.44-.12,shZ=Z*.54,shYaw=u?0:PI*.5;
  for(let n=0;n<count;n++){
   const su=count===1?0:((n/(count-1))-.5)*Math.min(v*1.3,count*3.6);
   const pt=P(su,shY,shZ);
   solarHeater(pt[0],pt[1],pt[2],shYaw,.88,.34)
  }
 }
}
export function elevation(b,at,trim,W,level,angle,shop,c){
 const {x,z,w,h,d,i,k}=b;
 const random=seeded(i*4897+263),top=h+.413;
 const floors=Math.max(1,Math.round((h-level)/3.16)),rise=(h-level)/floors;
 const edge=['#ab8069','#79644d','#96a1a0','#877869','#f4e9da'][i%5];
 if(k===2){
  const n=Math.max(1,Math.round(W/5.6));
  for(let j=0;j<=n;j++)trim(-W*.5+j*W/n,.196,(level+h)*.5,.217,h-level,.436,'#c2d0cf');
  const y=level+Math.max(1,floors-1.3)*rise;
  trim(0,.274,Math.min(h-.51,y),W+.362,.194,.573,'#efefea');
  return
 }
 const m=Math.max(1,Math.round(W/10.45)),A=W/m;
 if(h>8&&W>10&&i%5!==0){
  for(let j=0;j<m;j++){
   let U=(j+.5)*A-W/2;
   if((j+i)%4===1){
    trim(U,.314,(h+level)*.5,1.228,h-level,.747,edge);
    trim(U,.699,(h+level)*.5,.44,h-level,.056,'#565f62');
    for(let n=1;n<floors;n++)trim(U,.72,level+n*rise,1.28,.25,.088,edge);
    continue
   }
   const bal=Math.min(4.68,A*.632);
   for(let f=0;f<Math.min(10,floors);f++){
    if(f===0&&!shop||k===0&&f%2===0&&i%3===1)continue;
    const y=level+rise*f+.147;
    trim(U,.467,y,bal,.199,1.01,'#e5dfcf');
    trim(U,.938,y+.564,bal,.842,.113,i%3?'#928c7e':'#708591','solid');
    trim(U,.999,y+.988,bal+.08,.069,.146,'#f4ebd5');
    if(i%3)trim(U,.997,y+.549,bal-.216,.511,.031,'#65808c','screenGlass');
    if(random()>.74){
     const cloth=hues[~~(random()*hues.length)];trim(U-.656,.855,y+1.11,.588,.552,.117,cloth)
    }
   }
   if(k===1&&h>21){
    trim(U-bal*.5,.552,(h+level)*.5,.171,h-level,.77,edge);
    trim(U+bal*.5,.552,(h+level)*.5,.171,h-level,.77,edge)
   }
  }
 }
 if(!shop){
  trim(0,.052,1.422,2.311,2.866,.247,'#3f5158');
  trim(0,.52,2.948,3.741,.232,1.274,edge);
  for(let s of [-1,1])trim(s*1.217,.34,1.48,.256,2.89,.72,'#e2d3bb')
 }
 if(h>21&&i%4!==3){
  trim(0,.053,h-.476,W+.246,.181,.714,'#be9766','litDecor');
  for(let s of [-1,1])trim(s*(W*.5-.51),.157,(h+level)*.5,.089,h-level,.167,'#eaba76','litDecor')
 }
}
// Low-resolution land-cover cues: lawns, street-side hardscape and agricultural bands.

