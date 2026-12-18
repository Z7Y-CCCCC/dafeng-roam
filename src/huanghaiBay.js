// h22/h24/h25 and the close overhead window ghRibbonE. The shelters are
// offset: the two sides of this block do not share a boarding area.
// Artwork is original. Do not put unconfirmed line numbers on the panels.
import {T,mats,material,canvas,grain,quad,plane,post,beam,strip,face,box} from './gfx.js';
import {PI,TAU,seeded,slope,clamp} from './layout.js';
import {register,streets,onRoad,wet} from './town.js';
import {planar} from './streetLife.js';
import {atlas,F,nightPaint} from './urbanPaint.js';
import {lanePosition} from './roadProfiles.js';
import {roadBand} from './avenueSections.js';
import {livingTree} from './foliage.js';
const beryl='#324446',ash='#aeb7ae',white='#f1efe1',stops=[];
const at=(e,x,d)=>e.point((x-e.a.x)/e.u,d);
const round=([x,y,z],r)=>register('trees',{x,z,r,streetFixture:'huanghaiBay'},x,z,r+1,r+1);
function artwork(){
 if(mats.hhPlate)return;
 material('hhStopText',canvas(192,832,(g,w,h)=>{
  const r=seeded(9135);
  g.font='bold 147px '+F;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';
  for(let i=0;i<4;i++)g.fillText('公共汽车'[i],w/2,h*(i+.5)/4);
  for(let n=0;n<829;n++)g.clearRect(r()*w,r()*h,3*r(),1+5*r())
 }),{shadow:false,alphaTest:.43,wrap:false});
 nightPaint(atlas('hhPlate',[4,1,340,554],['黄海东路','水绿大丰','四季花海','文明出行'],(g,w,h,title,k)=>{
  const r=seeded(7173+k*671),base=['#246c65','#396768','#9e3636','#356357'][k];
  g.fillStyle='#f7f3df';g.fillRect(0,0,w,h);
  g.fillStyle=base;g.fillRect(0,0,w,99);g.fillStyle='#fff';g.font='600 45px '+F;g.fillText(title,w/2,50);
  if(!k){
   for(let j=0;j<4;j++){
    const y=139+j*101;
    g.fillStyle=base;g.fillRect(30,y,w-60,4);
    for(let n=0;n<10;n++){
     const x=30+n*(w-60)/9;g.fillStyle='#fff';g.beginPath();g.arc(x,y+2,6,0,TAU);g.fill();g.strokeStyle=base;g.lineWidth=3;g.stroke();
     for(let a=0;a<3+(r()*4|0);a++){g.fillStyle='#74817b';g.fillRect(x-3,y+17+a*9,6,5)}
    }
   }
  }else if(k===1){
   let wash=g.createLinearGradient(0,97,0,h);
   wash.addColorStop(0,'#a3d3ce');wash.addColorStop(.53,'#ebdeab');wash.addColorStop(1,'#509892');
   g.fillStyle=wash;g.fillRect(0,99,w,h-99);
   g.fillStyle='#fff1c1';g.beginPath();g.arc(123,198,47,0,TAU);g.fill();
   for(let i=0;i<50;i++){let x=r()*w,H=r()*83;g.fillStyle=r()<.5?'#427775':'#65988d';g.fillRect(x,328-H,2+17*r(),H)}
   g.fillStyle='#efefda';for(let i=0;i<132;i++)g.fillRect(r()*w,332+r()*218,40*r(),1+r()*2)
  }else if(k===2){
   g.fillStyle='#a43b32';g.fillRect(0,98,w,h);
   for(let i=0;i<75;i++){let x=r()*w,y=156+r()*403;g.fillStyle=['#eccb87','#bd5447','#d97f62','#f4da9a'][i%4];g.beginPath();g.ellipse(x,y,10+r()*12,5+r()*12,r()*PI,0,TAU);g.fill()}
  }else {
   g.fillStyle='#9cc8ad';g.fillRect(0,100,w,h-99);
   g.fillStyle='#175a42';g.beginPath();g.arc(170,308,121,0,TAU);g.fill();g.fillStyle='#fdfae2';g.beginPath();g.roundRect(83,229,174,142,26);g.fill();
   g.fillStyle='#26634d';g.fillRect(96,248,148,69);for(const x of [116,224]){g.beginPath();g.arc(x,345,12,0,TAU);g.fill()}
   g.fillStyle='#f7f0cf';g.font='bold 25px '+F;g.fillText('礼 让 斑 马 线',170,487)
  }
  grain(g,w,h,16,r)
 }),.79)
}
export function initBay(){
 artwork();if(stops.length)return;
 const e=streets.find(q=>q.controlled===60&&q.a.x<2160&&q.b.x>2226);
 for(const [x,side] of [[2234,1],[2153.2,-1]]){
  const v=side>0?8.205:-8.33,o=at(e,x,v),rot=-e.angle+(side>0?PI:0),{P}=planar(o.x,o.z,rot);
  stops.push({x,e,side,o,rot});
  if(side>0)slope(o.x,o.z,17.8,2.51,(x,z)=>{
   const A=x-o.x,B=z-o.z,U=A*e.u+B*e.v,V=B*e.u-A*e.v;
   return Math.abs(U)<8.84&&Math.abs(V)<1.055?.046+.114*clamp((8.8-Math.abs(U))/.79,0,1):0
  });
  for(let t=-6.74;t<6.851;t+=.24)round(P(t,.2,-.56),.136);
  for(let k of [-5.75,5.75])for(let d=-.59;d<.59;d+=.125)round(P(k,1.3,d),.115);
  for(let t=-4.9;t<4.91;t+=.23)round(P(t,.44,-.23),.193);
  round(P(7.2,.52,-.02),.354)
 }
}
function house(o,rot,near){
 const {B,L,F:front,A,P}=planar(o.x,o.z,rot,.16);
 if(!near){
  for(let k of [-1,1]){
   const t=k*5.9;
   B(t,1.487,-.067,.167,2.912,1.28,beryl);
   B(t,2.916,-.047,.203,.111,1.416,ash);
   for(let s of [-1,1])A('hhPlate',0,t+s*.089,1.546,-.063,1.127,1.956,s*PI/2)
  }
  for(let t of [-4.22,-2.1,0,2.1,4.22]){
   B(t,1.469,-.596,2.101,1.891,.112,beryl);
   A('hhPlate',Math.abs(Math.round(t*5))%3+1,t,1.47,-.531,1.964,1.754);
   A('hhPlate',Math.abs(Math.round(t*5))%3+1,t,1.47,-.662,1.946,1.754,PI)
  }
  for(let t of [-5.24,-1.064,1.064,5.24]){
   B(t,1.244,-.568,.149,2.49,.162,beryl);
   B(t,.233,-.551,.192,.484,.224,'#506062')
  }
  for(let k of [-1,1])B(k*2.675,.465,-.201,5.03,.114,.458,'#996142');
  for(let j=0;j<6;j++){
   const t=-1.05+j*.363,u=t+.363,H=v=>2.596-.11*v*v;
   quad([P(-5.571,H(t),t),P(-5.571,H(u),u),P(5.571,H(u),u),P(5.571,H(t),t)],'#355458','two');
   for(const s of [-1,1])L(s*5.554,H(t),t,s*5.554,H(u),u,.048,beryl)
  }
  B(0,2.447,1.123,11.126,.135,.1,'#344d4d');B(0,2.428,.668,10.57,.025,.095,'#f6e6c4','litDecor',true);
  B(7.2,.497,-.024,.724,.992,.527,'#4a5050');B(7.2,1.01,-.024,.788,.053,.581,'#999d94')
 }else{
  for(let k of [-1,1]){
   for(let j=0;j<5;j++)B(k*2.676,.531,-.371+j*.085,5.034,.028,.072,'#c27945');
   for(let n=1;n<5;n++)B(k*1.11*n,.229,-.176,.072,.45,.343,beryl);
   B(7.2+.17*k,.56,.248,.321,.472,.012,k<0?'#316981':'#598069');B(7.2+.17*k,.837,.251,.298,.129,.016,'#20282b')
  }
  for(let i=-5;i<=5;i++)B(i*1.052,2.451,0,.022,.018,2.176,ash)
 }
}
function stripe(e,x,v,X,V,w,c=white){
 const a=at(e,x,v),b=at(e,X,V);strip(a.x,a.z,b.x,b.z,w,c,'linePaint',.0658)
}
function lantern(e,x,side){
 const d=side>0?8.21:-8.409,U=at(e,x,d);
 const P=(r,h)=>[U.x-e.v*r*side,h,U.z+e.u*r*side];
 post(U.x,U.z,.138,8.318,.071,'#475454','fine',8);post(U.x,U.z,.147,1.74,.138,'#4c5658','solid',7);
 for(const sign of [-1,1]){
  const H=sign>0?6.36:10.47,W=sign>0?1.546:2.25;
  const Q=(t,b=0)=>P(sign*W*t*t,H-(1-t)*(1-t)*1.97+b);
  for(let i=0;i<6;i++)beam(Q(i/6),Q((i+1)/6),.057-i*.003,.054-i*.003,'#46535a','solid',6);
  if(sign<0)beam(Q(.23,-.495),Q(.82,-.017),.02,.021,'#414d56','fine',5);
  beam(P(sign*(W-.105),H),P(sign*(W+.582),H+.028),.071,.132,'#455257','fine',7);
  beam(P(sign*W,H-.076),P(sign*(W+.587),H-.063),.054,.087,'#ffeabd','litDecor',6)
 }
 plane(U.x,.078,U.z,13,13,'#fff','lightCone')
}
export function baySurface(e,l,h,near){
 if(e.kind==='service'){
  if(e.series==='H'&&!near&&e.b.x===2216&&h>=e.L-.01){
   const p=e.point(e.L);
   plane(p.x,.069,p.z,5.82,e.w-.06,white,'stripes',1.04,e.angle);
   const m=e.point(e.L-4.395);
   plane(m.x,.067,m.z,.31,e.w-.139,white,'linePaint',0,e.angle)
  }
  return
 }
 if(e.controlled!==60||e.a.x>=2323)return;
 const own=x=>{const t=(x-e.a.x)/e.u;return t>=l&&t<h};
 for(const item of stops)if(item.e===e&&own(item.x))house(item.o,item.rot,near);
 if(near){
  for(const s of [-1,1])for(const x of s<0?[2072,2111,2147,2183,2226,2267,2301]:[2103,2140,2178,2208,2247,2287])if(own(x))lantern(e,x,s);
  return
 }
 for(const [x,sign]of [[2158.8,1],[2184.9,1],[2278.2,-1],[2259.7,-1]])if(own(x)){
  for(let i=0;i<2;i++){
   const d=sign*lanePosition(e,i);
   for(const a of [-1,1])for(const b of [-1,1])stripe(e,x,d+b*.723,x+a*1.67,d,.163)
  }
 }
 for(const sign of [-1,1]){
  const x=2216-sign*12.53;
  if(own(x))for(let i=0;i<2;i++){
   const d=sign*lanePosition(e,i),p=at(e,x,d);
   plane(p.x,.067,p.z,1.178,4.774,white,'rnArrow161',0,e.angle+sign*PI/2)
  }
 }
 for(const {x,side:s,e:axis}of stops){
  if(e!==axis||!own(x))continue;
  const mid=(e.profile.lane0+e.profile.lane1)*.5,d0=(mid+.18)*s,d1=(e.w*.5-.33)*s;
  stripe(e,x-11.61,d0,x+11.61,d0,.291);
  for(const k of [-1,1]){
   const a=x+k*5.22,b=x+k*10.56;
   for(const t of [a,b])stripe(e,t,d0,t,d1,.149,'#e3ae35');
   stripe(e,a,d0,b,d1,.188,'#e3ae35');stripe(e,a,d1,b,d0,.188,'#e3ae35')
  }
  const p=at(e,x,(d0+d1)*.5);
  plane(p.x,.071,p.z,1.733,7.49,white,'hhStopText',0,e.angle+s*PI/2)
 }
}
export function platform(e,g,a,b,near){
 if(near)return;
 const mid=(g.outer+g.inner)*.5,w=g.outer-g.inner;
 const value=t=>.046+.114*clamp(Math.min(t-g.start,g.end-t)/.79,0,1);
 const pos=(t,r,y)=>{const q=e.point(t,r);return [q.x,y,q.z]};
 const parts=[a,...[g.start+.79,g.end-.79].filter(t=>t>a&&t<b),b];
 for(let i=1;i<parts.length;i++){
  const L=parts[i-1],R=parts[i],y=value(L),Y=value(R);
  quad([pos(L,g.outer,y),pos(R,g.outer,Y),pos(R,g.inner,Y),pos(L,g.inner,y)],'#dbdbd1','walk',[L/4,0,R/4,0,R/4,.51,L/4,.51]);
  for(const d of [g.inner,g.outer])quad([pos(L,d,.03),pos(R,d,.03),pos(R,d,Y),pos(L,d,y)],'#dad5c9','edgeStone',[L/5,0,R/5,0,R/5,.22,L/5,.22])
 }
}
