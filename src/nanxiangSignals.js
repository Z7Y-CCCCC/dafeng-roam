// The two crossings at Dongning are staggered. Stationing is measured in
// local game metres and always increases eastward, even on a westbound strip.
// See the observation keys in research/civic/nanxiangNorth/routeNotes.md.
import {canvas,material,mats,beam,post,face,plane,strip,quad,T} from './gfx.js';
import {PI,TAU} from './layout.js';
import {lanePosition} from './roadProfiles.js';
import {roadBand} from './avenueSections.js';
import {F} from './urbanPaint.js';
const white='#f4f1e7',silver='#bfc7ca',steel='#586567',bark='#21403f';
const point=(e,t,d,y)=>{const a=e.point(t,d);return [a.x,y,a.z]};
export function nxMaterials(){
 if(mats.nxDongning)return;
 function street(key,n,roman,exit=false){
  material(key,canvas(640,288,(g,w,h)=>{
   g.fillStyle='#10458d';g.fillRect(0,0,w,h);
   g.strokeStyle='#eff3e9';g.lineWidth=7;g.strokeRect(7,7,w-14,h-14);
   g.save();g.translate(exit?529:108,137);if(exit)g.rotate(PI*.23);
   g.fillStyle='#fbfaf2';g.beginPath();
   for(const [x,y]of [[0,-78],[67,-10],[26,-24],[26,69],[-26,69],[-26,-24],[-67,-10]])g.lineTo(x,y);
   g.closePath();g.fill();g.restore();
   const x=exit?238:395;
   g.textAlign='center';g.textBaseline='middle';g.font='600 112px '+F;g.fillStyle='#fafbf1';g.fillText(n,x,105,382);
   g.font='bold 37px Arial';g.fillText(roman,x,207,354);
  }),{shadow:false,wrap:false});
 }
 street('nxDongning','东宁路','DONGNING LU');
 street('nxFunan','阜南路','FUNAN LU',true);
 material('nxRightOnly',canvas(224,224,(g,w,h)=>{
  g.fillStyle='#fffefa';g.beginPath();g.arc(112,112,110,0,TAU);g.fill();
  g.strokeStyle='#ba2420';g.lineWidth=16;g.beginPath();g.arc(112,112,98,0,TAU);g.stroke();
  g.fillStyle='#272b2e';g.beginPath();
  for(const [x,y]of [[45,91],[96,51],[96,77],[129,77],[152,93],[157,112],[157,166],[131,166],[131,115],[121,103],[96,103],[96,128]])g.lineTo(x,y);
  g.closePath();g.fill();g.lineWidth=16;g.beginPath();g.moveTo(44,43);g.lineTo(180,182);g.stroke()
 }),{alphaTest:.54,shadow:false,wrap:false});
 material('nxJadeBanner',canvas(120,420,(g,W,H)=>{
  const wash=g.createLinearGradient(0,0,55,H);wash.addColorStop(0,'#d8e8c6');wash.addColorStop(.31,'#a3caa2');wash.addColorStop(.68,'#607fa2');wash.addColorStop(1,'#385580');
  g.fillStyle=wash;g.fillRect(0,0,W,H);
  for(let i=0;i<4;i++){
   g.strokeStyle='rgba(243,242,216,.48)';g.lineWidth=2+i;g.beginPath();g.moveTo(-14,278+i*7);g.bezierCurveTo(46,284+i*6,73,342+i*12,148,304+i*8);g.stroke()
  }
  for(let [x,y,r]of [[50,72,23],[64,50,16],[80,77,15]]){
   g.fillStyle='#ffffff75';g.beginPath();g.ellipse(x,y,r*.5,r,x/83,0,TAU);g.fill()
  }
 }),{shadow:false,side:T.DoubleSide});
}
// Only model the visible family of lamps, without inventing advertising
// copy or duplicating generic lamp columns on top of the side reservation.
export function nxLantern(e,t,d,flag,detail){
 const p=e.point(t,d),P=(v,y,q=0)=>[p.x-e.v*v+e.u*q,y,p.z+e.u*v+e.v*q];
 const h=10.24;
 if(!detail){
  beam(P(0,.127),P(0,h-.98),.137,.081,bark,'solid',8);
  post(p.x,p.z,.174,1.17,.171,'#2b4542','fine',8);
  post(p.x,p.z,h-1.07,1.282,.066,silver,'fine',7);
  for(const s of [-1,1]){
   const A=P(.13*s,h-.624),B=P(1.938*s,h-.079);
   beam(A,B,.047,.037,silver,'fine',6);
   beam(P(1.46*s,h-.056),P(2.48*s,h+.193),.153,.093,'#8b989e','fine',8);
   beam(P(1.53*s,h-.157),P(2.42*s,h+.051),.081,.062,'#f9f3d2','litDecor',6);
   if(flag){
    face(...P(.465*s,4.934),.632,2.119,white,'nxJadeBanner',PI*.5-e.angle);
    for(const y of [3.87,5.99])beam(P(0,y),P(s*.813,y),.029,.023,steel,'fine',5)
   }
  }
  return
 }
 for(const s of [-1,1]){
  const edge=[P(.174*s,h-1.277),P(.193*s,h-.944),P(.341*s,h-.672),P(.582*s,h-.488),P(.904*s,h-.38)];
  for(let i=1;i<edge.length;i++)beam(edge[i-1],edge[i],.025,.027,silver,'fine',5);
  beam(P(s*.14,h-1.316),P(s*.14,h-.981),.027,.024,silver,'fine',4);
  const v=P(2.31*s,.079);
  plane(v[0],v[1],v[2],12.73,13.28,'#fff','lightCone')
 }
}
export function nxSigns(e,l,h){
 if(e.index===1011||e.index===994||e.index===982){
  const sign=e.index===982?-1:1;
  const t=sign<0?10.377:e.L-10.923;
  if(t<l||t>=h)return;
  const p=e.point(t,sign*(e.w*.5+.57)),a=Math.atan2(-sign*e.u,-sign*e.v);
  post(p.x,p.z,.123,3.352,.044,steel,'fine',6);
  face(p.x-e.u*sign*.064,3.145,p.z-e.v*sign*.064,.796,.796,white,'nxRightOnly',a);
  return
 }
 if(e.controlled!==125)return;
 const t=(4647.3-e.a.x)/e.u;
 if(t<l||t>=h)return;
 const d=-14.14,p=e.point(t,d),A=(v,y,q=0)=>point(e,t+q,d+v,y);
 post(p.x,p.z,.145,7.537,.129,steel,'solid',9);
 for(const sign of [-1,1]){
  for(const y of [6.404,7.181])beam(A(0,y),A(sign*4.94,y),.065,.058,silver,'fine',6);
  face(...A(sign*3.02,6.81,.121),4.02,1.714,white,sign>0?'nxDongning':'nxFunan',PI*.5-e.angle);
  face(...A(sign*3.02,6.81,-.131),4.02,1.714,'#929d9e','fine',-PI*.5-e.angle);
  for(let i=0;i<3;i++)beam(A(sign*1.03,6.11+i*.68,-.159),A(sign*5,6.11+i*.68,-.159),.037,.042,silver,'fine',4)
 }
}
export function servicePaint(e,l,h){
 const W=e.series==='W',D=e.series==='D';
 if(!W&&!D){roadBand(e,l,h,0,.122,.055,white,'dfLane35',8.95);return}
 const barX=W?4327:4311.8,station=(barX-e.a.x)/e.u;
 // Lane paint becomes solid on the approach and stops under the zebra.
 roadBand(e,l,Math.min(h,station-27.12),0,.122,.056,white,'dfLane35',8.95);
 roadBand(e,Math.max(l,station-27.12),Math.min(h,station-2.77),0,.157,.056,white);
 roadBand(e,Math.max(l,station+2.75),h,0,.122,.056,white,'dfLane35',8.95);
 const inside=t=>t>=l-.0001&&t<h-.0001;
 for(const before of [11.68,23.03,53.1,114.4]){
  const t=station-before;if(!inside(t))continue;
  for(const i of [0,1]){
   const d=lanePosition(e,i),p=e.point(t,d);
   if(before<30)plane(p.x,.068,p.z,1.174,4.58,white,'rnArrow161',0,e.angle+PI*.5);
   else{
    const pts=[[0,-.655],[1.81,0],[0,.655],[-1.81,0]];
    for(let j=0;j<4;j++){
     const a=pts[j],b=pts[(j+1)%4],u=e.point(t+a[0],d+a[1]),v=e.point(t+b[0],d+b[1]);
     strip(u.x,u.z,v.x,v.z,.171,white,'rnWorn16',.063)
    }
   }
  }
 }
 if(inside(station-3.16)){
  const p=e.point(station-3.16);plane(p.x,.069,p.z,.383,e.w-.127,white,'linePaint',0,e.angle)
 }
 if(inside(station)){
  const p=e.point(station);
  plane(p.x,.071,p.z,4.763,e.w-.146,white,'stripes',1.052,e.angle);
  const n=e.point(station,-e.w*.5-1.186);
  plane(n.x,.072,n.z,4.62,2.46,'#ccc3af','walk',2.26,e.angle)
 }
}
export function nxExtensions(e,l,h){
 if(!e.flares)return;
 for(const f of e.flares){
  const a=Math.max(l,f.l),b=Math.min(h,f.h);if(b-a<.001)continue;
  const offset=t=>f.start+f.rate*(t-f.l),half=e.w/2;
  const n=Math.ceil((b-a)/9.62);
  for(let i=0;i<n;i++){
   const t=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;
   const x=half+offset(t),y=half+offset(v),k=half-.153;
   const P=(j,d)=>point(e,j,f.side*d,.0394);
   const poly=[P(t,x),P(v,y),P(v,k),P(t,k)],uv=[t/7.72,x/7.72,v/7.72,y/7.72,v/7.72,k/7.72,t/7.72,k/7.72];
   if(f.side<0){poly.reverse();uv.splice(0,8,t/7.72,k/7.72,v/7.72,k/7.72,v/7.72,y/7.72,t/7.72,x/7.72)}
   quad(poly,'#c3c7cc','street',uv,[0,1,0])
  }
 }
 // Narrow red island just past the village entrance. The cycle strip
 // and the dedicated turn arrow are outside the three through lanes.
 if(e.controlled===125){
  const T=x=>(x-e.a.x)/e.u;
  roadBand(e,Math.max(l,T(4585)),Math.min(h,T(4664.65)),16.38,.151,.062,white);
  roadBand(e,Math.max(l,T(4585)),Math.min(h,T(4664.65)),18.41,.141,.062,white);
  for(const x of [4621.5,4654.3]){
   const t=T(x);if(t<l||t>=h)continue;
   const p=e.point(t,14.46);
   plane(p.x,.069,p.z,1.638,5.173,white,'rnArrow162',0,e.angle+PI/2)
  }
 }
}
