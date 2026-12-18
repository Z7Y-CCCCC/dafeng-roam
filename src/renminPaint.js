// Renmin Road (2016). The straight street has a *single* yellow line.
// White rails separate traffic from bikes; there are no painted shoulders.
// See research/civic/arcadeWest/断面复核.md and the north/south panoramas.
import {PI,seeded} from './layout.js';
import {canvas,material,mats,plane,quad,grain} from './gfx.js';
import {renminOffset} from './renminRoadPlan.js';
const white='#eeeade',yellow='#e3b445';
export function paintKit(){
 if(mats.rnWorn16)return;
 let rnd=seeded(160506);
 // Fine longitudinal abrasion. Areas of missing paint are actually open to
 // the asphalt underneath and never use a screen-space procedural shader.
 material('rnWorn16',canvas(640,72,(g,w,h)=>{
  g.fillStyle='#f3f1ed';g.fillRect(0,0,w,h);
  grain(g,w,h,21,rnd);
  for(let i=0;i<1060;i++){
   let y=rnd()<.5?rnd()*h:rnd()<.5?rnd()*6:h-rnd()*6;
   g.clearRect(rnd()*w,y,1+rnd()*6,.25+rnd()*3)
  }
 }),{alphaTest:.47,shadow:false});
 for(let kind of [-1,0,1]){
  material('rnArrow16'+(kind+1),canvas(184,500,(g,w,h)=>{
   g.fillStyle='#fffdf4';
   if(!kind){
    g.beginPath();g.moveTo(92,5);g.lineTo(178,182);g.lineTo(114,149);g.lineTo(114,494);
    g.lineTo(70,494);g.lineTo(70,149);g.lineTo(6,182);g.closePath();g.fill()
   }else{
    if(kind>0){g.translate(w,0);g.scale(-1,1)}
    // Hooked 90 degree direction arrows, as in road-wingS and road-healthN.
    g.beginPath();g.moveTo(5,109);g.lineTo(110,8);g.lineTo(90,79);g.lineTo(119,79);
    g.bezierCurveTo(166,79,181,117,181,185);g.lineTo(181,494);g.lineTo(138,494);
    g.lineTo(138,196);g.bezierCurveTo(138,147,129,135,111,135);g.lineTo(89,135);g.lineTo(109,207);
    g.closePath();g.fill()
   }
   for(let i=0;i<1070;i++)g.clearRect(rnd()*w,rnd()*h,rnd()*2.7,rnd()*5.1)
  }),{shadow:false,alphaTest:.43,wrap:false})
 }
}
// Straight-through line offsets, keyed by world z. The extra approach lane
// widens into the opposite side of the road; the second yellow stripe only
// appears after the bend. Never mirror a stop line across both directions.
export function renminPaint(e,l,h){
 if(e.index<355||e.index>359)return;
 paintKit();
 const lo=e.a.z+e.v*l,hi=e.a.z+e.v*h;
 const owns=z=>z>=lo-.00001&&z<hi-.00001;
 const at=(z,d)=>[e.a.x+((z-e.a.z)*e.u-d)/e.v,z];
 function edge(z,d,y){const [x,t]=at(z,d);return [x,y,t]}
 function mark(a,b,p,q,width=.154,c=yellow,y=.057){
  const A=Math.max(a,lo),B=Math.min(b,hi);if(B-A<.0001)return;
  const D=z=>p+(q-p)*(z-a)/(b-a),w=width*.5;
  const P=(z,j)=>edge(z,D(z)+j*w,y);
  quad([P(A,1),P(B,1),P(B,-1),P(A,-1)],c,'rnWorn16',[A/3.79,0,B/3.79,0,B/3.79,1,A/3.79,1],[0,1,0])
 }
 const yellowLine=(a,b,p=0,q=p)=>mark(a,b,p,q);
 const double=(a,b,d)=>{for(let f of [-1,1])mark(a,b,d+.173*f,d+.173*f,.133)};
 // StreetLife already draws each e.crossings crosswalk at the three public
 // shopping passages. Deliberately interrupt the yellow paint under them.
 yellowLine(108,236.7);yellowLine(243.3,392);
 yellowLine(80,108,.984,0);
 yellowLine(61,80,.984);
 // Jiankang junction: southbound left / straight / right, northbound twin
 // approaches. End the arrows before the stop bars, not on the crosswalks.
 yellowLine(392,415,0,-2.053);double(415,455.21,-2.053);
 double(490.79,513.4,1.442);yellowLine(513.4,539,1.442,0);
 yellowLine(539,606.25);yellowLine(612.85,681.70);yellowLine(688.30,725.3);
 // Short broken yellow towards Gongnong East Rd precedes the zebra crossing.
 for(let z of [727.25,733.26,739.27])yellowLine(z,z+3.12);
 yellowLine(766.9,802.8);
 const bar=(z,p,q,width)=>{
  if(!owns(z))return;
  const [x,Z]=at(z,(p+q)*.5);
  plane(x,.062,Z,width,Math.abs(q-p),white,'linePaint',0,e.angle)
 };
 const zebra=(z,w=4.7)=>{
  if(!owns(z)||e.crossings.some(t=>Math.abs(e.a.z+e.v*t-z)<6.12))return;
  const [x,Z]=at(z,0);
  plane(x,.066,Z,w,e.w-.73,white,'stripes',1.036,e.angle)
 };
 const arrow=(z,d,kind,dir)=>{
  if(!owns(z))return;const [x,Z]=at(z,d);
  plane(x,.065,Z,kind===0?1.118:1.57,4.91,white,'rnArrow16'+(kind+1),0,e.angle+dir*PI/2)
 };
 const lane=(a,b,d)=>{
  // The first few metres of the channelisation are broken white, then solid.
  const side=Math.sign(b-a);
  for(let i=0;i<2;i++){
   const z=a+side*i*5.38,Z=z+side*2.66;
   mark(Math.min(z,Z),Math.max(z,Z),d,d,.126,white,.056)
  }
  const z=a+side*10.76;mark(Math.min(z,b),Math.max(z,b),d,d,.136,white,.056)
 };
 const west=renminOffset(452)-.22,east=-renminOffset(495)+.22;
 const L=-2.053+.236,W=(west-L)/3;
 for(let i of [1,2])lane(416.79,455.2,L+W*i);
 for(let i=0;i<3;i++)arrow(441.94,L+W*(i+.5),i-1,1);
 bar(455.37,L-.033,west,.32);zebra(459.02,4.951);
 const A=1.442-.236,V=(A-east)/2;
 lane(512.8,490.86,A-V);
 arrow(501.93,A-V*.5,-1,-1);arrow(501.93,A-V*1.5,0,-1);
 bar(490.64,east,A+.035,.318);zebra(486.96,4.951);
 // Additional junctions: no double-drawing the straight-through street's
 // crossing array, no arbitrary elephant tracks or same-direction dashes.
 zebra(57.55,4.432);bar(61.03,-6.15,.74,.305);arrow(73.01,-2.86,0,-1);
 zebra(744.84,4.281);zebra(803.14,4.13)
}
