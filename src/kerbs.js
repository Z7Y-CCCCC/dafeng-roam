import {rainbowReviewApron} from './rainbowReviewPlan.js';
import {xfZebra} from './xfApproachPlan.js';
import {hengdaCrossing,sideAprons,canalCuts,canalBrick} from './hengdaEdgePlan.js';
import {lakeHeight} from './lakeIslandsPlan.js';
import {cxKerb,cxFloor} from './changxinShadesPlan.js';
import {centralSouthApron} from './centralSouthPlan.js';
// A raised street section and its walkable profile, not a painted line.
// The source network has centre lines, not surveyed curb faces. All heights,
// aprons, planting strips and service covers are artistic street typologies.
import {PI,TAU,clamp,seeded,bindPavement} from './layout.js';
import {bridgeLift,overCanal} from './defengGrade.js';
import {outerPassage} from './healthPassage.js';
import {flareWidth} from './servicePlan.js';
import {bin,streets,d2,siteAt,wet,places,publicApproaches,closestRoad} from './town.js';
import {T,canvas,mats,material,grain,quad,plane,shade} from './gfx.js';
const asphalt=.036,lip=.183,bevel=.019,border=.267,fall=.026;
const blockWidth=e=>e.profile.sidewalk;
const at=(e,t,side,u)=>e.point(t,side*(e.w*.5+u+flareWidth(e,t,side)));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function ramp(aprons,t){
 let d=Infinity;
 for(const a of aprons)d=Math.min(d,Math.abs(t-a[0])-a[1]);
 return ease(d/1.63)
}
function endSlope(e,t,a,b,aprons){
 let start=a<.01&&e.flowStart?1:(t-a)/1.61;
 let end=b>e.L-.01&&e.flowEnd?1:(b-t)/1.61;
 return Math.min(1,Math.max(0,Math.min(start,end)),ramp(aprons,t))
}
// Deck falls back to ordinary paving at its far edge. Its little crossfall
// and terminal ramps are sampled by wheels and by feet from these same strips.
function rise(w,u,H){
 if(u<0||u>w)return 0;
 const crown=lip-(u<bevel?bevel-u:0);
 const body=u<=border?crown:lip-.008-Math.min(1,(u-border)/(w-border))*fall;
 return (asphalt+.005+(body-asphalt-.005)*H)*Math.min(1,(w-u)/.84)
}
function clear(e,t,s,w){
 if(cxKerb(e,t))return false;
 // Test the whole section, including the far corner on a merging slip road.
 const p=at(e,t,s,.04),q=at(e,t,s,w),cell=bin(p.x,p.z);
 if(e.controlled===117&&s<0&&p.x>2580.4&&p.x<2622.4)return false;
 if(!flareWidth(e,t,s)&&e.outerIslands?.some(g=>g.service&&g.side===s&&t>=g.start-.2&&t<=g.end+.2))return false;
 function away(f){
  if(f===e)return true;
  const dot=f.u*e.u+f.v*e.v;
  if(Math.abs(dot)>.9985&&(f.a===e.a||f.a===e.b||f.b===e.b||f.b===e.a)&&Math.abs(f.w-e.w)<.05)return true;
  const r=f.w/2+.53;
  if(d2(f,p.x,p.z)<r*r||d2(f,q.x,q.z)<r*r)return false;
  if(f.w<w+1.2){
   const u=(p.x+q.x)*.5,v=(p.z+q.z)*.5;
   if(d2(f,u,v)<r*r)return false
  }
  return true
 }
 return cell.streets.every(away)&&cell.turns.every(away)
}
function section(e,s){
 const w=blockWidth(e),len=e.L,n=Math.ceil(len/.94),spans=[];
 const aprons=sideAprons(e,s);
 let start=-1;
 for(let j=0;j<n;j++){
  const t=(j+.5)*len/n,ok=!overCanal(e,t)&&clear(e,t,s,w);
  if(ok&&start<0)start=j*len/n;
  if(start>=0&&(!ok||j===n-1)){
   const end=ok?len:j*len/n;
   if(end-start>2.63){
    const cuts=[start,end,Math.min(start+1.61,end),Math.max(start,end-1.61)];
    canalCuts(e,s,start,end,cuts);
    if(e.flares)for(const f of e.flares)if(f.side===s)for(const p of [f.l,f.h])if(p>start&&p<end)cuts.push(p);
    for(let [a,r]of aprons){
     if(a+r+1.64<start||a-r-1.64>end)continue;
     for(const sign of [-1,1])for(const h of [0,.55,1.09,1.63]){
      const k=a+(h+r)*sign;if(k>start&&k<end)cuts.push(k)
     }
    }
    cuts.sort((a,b)=>a-b);
    for(let i=1;i<cuts.length;i++){
     let a=cuts[i-1],b=cuts[i];if(b-a<.00001)continue;
     spans.push({a,b,s,w,A:endSlope(e,a,start,end,aprons),B:endSlope(e,b,start,end,aprons)})
    }
   }
   start=-1
  }
 }
 return spans
}
const interp=(r,t)=>r.A+(r.B-r.A)*clamp((t-r.a)/(r.b-r.a),0,1);
export function pavementHeight(x,z){
 const deck=bridgeLift(x,z);if(deck)return deck;
 let h=lakeHeight(x,z)||cxFloor(x,z);
 for(const e of bin(x,z).streets){
  if(!e.paving)continue;
  const dx=x-e.a.x,dz=z-e.a.z,l=dz*e.u-dx*e.v;
  // Reconciling an offset point with a split centre line can put it a
  // fraction of a millimetre beyond BOTH sections. Clamp only this margin;
  // the lip on a genuine crossing must still follow its ramp.
  const station=dx*e.u+dz*e.v;
  if(station<-.005||station>e.L+.005)continue;
  const t=clamp(station,0,e.L);
  const u=Math.abs(l)-e.w*.5-flareWidth(e,t,Math.sign(l));
  if(u<0||u>5.23)continue;
  for(const r of e.paving[l<0?0:1])if(t>=r.a-.00001&&t<=r.b+.00001){h=Math.max(h,rise(r.w,u,interp(r,t)));break}
 }
 return h
}
export function initKerbs(refresh){
 if(!refresh)materials();
 const openings=publicApproaches.map(({x,z,r})=>({...closestRoad(x,z),r}));
 for(const e of refresh?[refresh]:streets){
  hengdaCrossing(e);
  e.aprons=e.crossings.map(t=>[t,3.34]);if(e.lakeApron)e.aprons.push(e.lakeApron);outerPassage(e);centralSouthApron(e);rainbowReviewApron(e);
  if(e.kind==='service'&&['H','D','W'].includes(e.series)){
   const t=((e.series==='H'?2216:e.series==='W'?4327:4311.8)-e.a.x)/e.u;
   if(t>-5&&t<e.L+5)e.aprons.push([t,2.64])
  }
  if(e.controlled===125)e.aprons.push([(4327-e.a.x)/e.u,2.64]);
  // The south lane at 4570.5 is visible beyond the opening in the row.
  // Neither end of the north auxiliary road is a pedestrian crossing.
  if(e.flares&&e.controlled===125)e.aprons.push([(4570.5-e.a.x)/e.u,3.71]);
  for(const p of openings)if(p.e===e&&p.d<=e.w*.5+7.6)e.aprons.push([p.t,p.r+.46]);
  e.flowStart=e.a.links.length===2||e.a.merge;e.flowEnd=e.b.links.length===2||e.b.merge;
  const {a,b,L}=e.axis||e;
  if(a.links.length>=3&&!a.merge&&!a.frontage&&!xfZebra(a))e.aprons.push([a.w*.52+3.56-(e.station||0),2.73]);
  if(b.links.length>=3&&!b.merge&&!b.frontage&&!xfZebra(b))e.aprons.push([L-(e.station||0)-b.w*.52-3.56,2.73]);
  for(const p of places){
   if(p.stop?.e!==e)continue;
   e.aprons.push([p.stop.t,p.id==='fz'?16.7:p.id==='xy'?2.76:4.88])
  }
  e.paving=e.walkStreet||e.slip||e.profile.softShoulder?[[],[]]:[e.oneWay?[]:section(e,-1),section(e,1)]
 }
 if(!refresh)bindPavement(pavementHeight)
}
function materials(){
 const r=seeded(9761);material('linePaint',null,{shadow:false});
 material('edgeStone',canvas(768,192,(g,w,h)=>{
  g.fillStyle='#b8b6aa';g.fillRect(0,0,w,h);
  for(let n=0;n<6;n++){
   const x=n*128;
   g.fillStyle='rgba(50,46,39,'+(r()*.095)+')';g.fillRect(x,0,128,h);
   for(let i=0;i<1100;i++){
    let k=r();g.fillStyle=r()>.48?'#51483945':'#fffcdf4b';g.fillRect(x+r()*128,r()*h,1+1.4*k,.7+1.24*k)
   }
   g.fillStyle='#545451';g.fillRect(x,0,1.32,h);g.fillStyle='#e4dfd0';g.fillRect(x+1.35,0,.91,h);
   for(let i=0;i<19;i++){
    g.fillStyle='#524f4331';g.fillRect(x+r()*9-3,r()*h,r()*3,3+r()*6)
   }
  }
  grain(g,w,h,22,r)
 }),{side:T.DoubleSide,shadow:false});
 material('gutter',canvas(768,128,(g,w,h)=>{
  const c=g.createLinearGradient(0,h,0,0);
  for(let [a,v]of [[0,'#21232500'],[.28,'#26282a18'],[.68,'#35363646'],[.9,'#2324258c'],[1,'#101316d6']])c.addColorStop(a,v);
  g.fillStyle=c;g.fillRect(0,0,w,h);
  for(let j=0;j<370;j++){
   const x=r()*w,y=h*(1-r()**4),v=r();
   g.fillStyle=['#4e493e88','#6c634f78','#82785e6a','#3d3e3a78','#1f222488'][~~(r()*5)];g.beginPath();g.ellipse(x,y,v*3+.6,v*1.33+.45,r()*PI,0,TAU);g.fill()
  }
 }),{transparent:true,depthWrite:false,shadow:false,side:T.DoubleSide});
 material('kerbAO',canvas(512,128,(g,w,h)=>{
  const c=g.createLinearGradient(0,h,0,0);
  for(const [a,v]of [[0,'rgba(11,14,18,0)'],[.32,'rgba(11,14,18,.08)'],[.64,'rgba(10,13,17,.26)'],[.86,'rgba(9,11,15,.54)'],[1,'rgba(7,9,13,.82)']])c.addColorStop(a,v);
  g.fillStyle=c;g.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){
   const x=r()*w,y=r()*h*.55,rx=6+r()*26,ry=2+r()*9;
   g.fillStyle=r()>.4?'rgba(8,10,14,.14)':'rgba(32,36,40,.08)';
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()
  }
 }),{flat:true,transparent:true,depthWrite:false,shadow:false,side:T.DoubleSide});
 material('tactile',canvas(384,128,(g,w,h)=>{
  for(let j=0;j<3;j++){
   const x=j*128;g.fillStyle=['#ae996e','#b49b70','#b0996f'][j];g.fillRect(x,0,128,128);
   g.fillStyle='#655d4c';g.fillRect(x,0,2,128);g.fillRect(x,0,128,3);
   for(let i=0;i<4;i++){
    for(let [off,c]of [[3,'#70634d'],[0,'#d8be8e'],[1,'#c6aa77']]){
     g.fillStyle=c;g.beginPath();g.roundRect(x+8,10+29*i+off,112,10,4);g.fill()
    }
    // The directional strip is not a flat painted rectangle: small raised
    // ribs and a worn edge catch the same light as the real tactile tile.
    for(let i=0;i<4;i++){
     const y=15+29*i;
     for(let d=0;d<14;d++){
      const xx=x+12+d*7.55;
      g.fillStyle='rgba(244,222,174,.44)';g.beginPath();g.ellipse(xx,y,1.55,2.15,0,0,TAU);g.fill();
      g.fillStyle='rgba(91,75,51,.23)';g.beginPath();g.ellipse(xx+.55,y+1.05,1.1,.74,0,0,TAU);g.fill()
     }
    }
    g.fillStyle='rgba(255,236,190,.24)';g.fillRect(x+5,0,1,128);
   }
  }grain(g,w,h,27,r)
 }),{side:T.DoubleSide,shadow:false});
 material('ironGrille',canvas(512,256,(g,w,h)=>{
  g.fillStyle='#353837';g.fillRect(0,0,w,h);
  g.fillStyle='#706e65';g.fillRect(6,6,w-12,h-12);g.fillStyle='#454c49';g.fillRect(11,11,w-22,h-22);
  for(let i=0;i<15;i++)for(let j=0;j<2;j++){
   let x=18+i*32,y=21+j*116;
   for(let [a,c]of [[4,'#8c8a79'],[0,'#171d1b']]){g.fillStyle=c;g.beginPath();g.roundRect(x,y+a,19,93,8);g.fill()}
  }
  for(let x of [14,498])for(let y of [14,242]){g.fillStyle='#96958a';g.beginPath();g.arc(x,y,5,0,TAU);g.fill()}
  grain(g,w,h,24,r)
 }),{shadow:false,metalness:.32});
 material('serviceLid',canvas(384,384,(g,w,h)=>{
  g.translate(192,192);
  for(let [R,c]of [[191,'#474948'],[186,'#979384'],[181,'#52554f'],[167,'#282c2b'],[163,'#6a6a5e'],[156,'#4b504d']]){
   g.fillStyle=c;g.beginPath();g.arc(0,0,R,0,TAU);g.fill()
  }
  for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){
   if(x*x+z*z>79||x*x+z*z<13)continue;
   g.save();g.translate(x*16,z*16);g.rotate(PI/4*(1+2*((x+z)&1)));g.fillStyle='#303531';g.fillRect(-7,-1,14,5);g.fillStyle='#737368';g.fillRect(-7,-3,14,4);g.restore()
  }
  g.fillStyle='#a7a292';g.font='bold 34px Microsoft YaHei';g.textAlign='center';g.fillText('雨 水',0,10);
  g.setTransform(1,0,0,1,0,0);grain(g,w,h,23,r)
 }),{shadow:false,alphaTest:.4,wrap:false,roughness:.48,metalness:.35})
}
export function paveEdges(e,l,h){
 for(const list of e.paving)for(const r of list){
  const t=Math.max(l,r.a),u=Math.min(h,r.b);
  if(u<=t+.0001)continue;
  const A=interp(r,t),B=interp(r,u),s=r.s,w=r.w;
  function P(v,d,y){let p=at(e,v,s,d);return [p.x,y,p.z]}
  function band(from,to,ay,az,by,bz,c,m,div=1,V=1){
   const p=[P(t,from,ay),P(u,from,by),P(u,to,bz),P(t,to,az)];
   const U=t/div,X=u/div,uv=[U,0,X,0,X,V,U,V];
   if(s>0){p.reverse();uv.splice(0,8,U,V,X,V,X,0,U,0)}
   quad(p,c,m,uv)
  }
  function top(f,g,C,M,div=1,V=1,o=0){
   band(f,g,rise(w,f,A)+o,rise(w,g,A)+o,rise(w,f,B)+o,rise(w,g,B)+o,C,M,div,V)
  }
  // The near face, chamfer, crown, expansion space and pavement are real
  // geometry. Seam density is one joint per ~1.02 m, not one per road link.
  const bank=canalBrick(e,s,(t+u)/2),tint=bank||e.profile.tint;
  const kerb=tint?'#d19c41':e.profile.type==='lake'?'#babebc':'#d3d1c7';
  band(0,0,-.018,rise(w,0,A),-.018,rise(w,0,B),kerb,'edgeStone',6.1,.17);
  top(0,bevel,'#fffdf4','edgeStone',6.1,.04);top(bevel,border,tint?'#e7b657':'#eeeae1','edgeStone',6.1,.34);
  const red=bank||e.profile.pavers==='red',pave=red?'rustPavers':'walk',scale=red?2.82:4.14;
  const apron=Math.max(border+.04,w-.84);
  top(border,apron,red?'#f9eee3':'#d8d6ce',pave,scale,(apron-border)/scale);
  top(apron,w,red?'#ede6dc':'#cdcec8',pave,scale,.84/scale);
  if(e.w>=11&&e.z>-2420&&w>3.52&&e.profile.type!=='works'&&e.profile.type!=='trunk'){
   const guide=w>4.5?4.068:1.872;
   top(guide,guide+.292,'#fff','tactile',.91,1,.003)
  }
  band(-.41,0,.045,.045,.045,.045,'#fff','gutter',4.35,1);
  if(A>.2||B>.2)band(-.26,.006,.0462,.0462,.0462,.0462,'#fff','kerbAO',5.2,1);
  if(e.profile.surface==='earth')continue;
  for(let n=Math.ceil((t-7.1)/28.7);n*28.7+7.1<u;n++){
   const v=n*28.7+7.1,p=at(e,v,s,-.206);
   if(interp(r,v)<.85)continue;
   plane(p.x,.052,p.z,.713,.337,'#bfc3be','ironGrille',0,e.angle);
   if(n%2===0&&e.w>8&&!e.crossings.some(f=>Math.abs(f-v)<4.85)){
    const q=at(e,v,s,-Math.min(1.9,e.w*.188));
    plane(q.x,.051,q.z,.702,.702,'#c4c6c2','serviceLid',0,e.angle+s*.24)
   }
  }
 }
}

