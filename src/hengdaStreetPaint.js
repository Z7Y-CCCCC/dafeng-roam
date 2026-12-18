import {PI,seeded} from './layout.js';
import {canvas,material,mats,plane} from './gfx.js';
import {northRoad,canalRoad,schoolX,bridgeX,station,canalBrick} from './hengdaEdgePlan.js';

export function warningPaint(){
 if(mats.hdYield)return;
 const r=seeded(221206);
 function worn(g,w,h,n){
  for(let i=0;i<n;i++)g.clearRect(r()*w,r()*h,1+r()*3.2,1+r()*6.3)
 }
 material('hdYield',canvas(240,1024,(g,w,h)=>{
  g.fillStyle='#fffaf2';g.textAlign='center';g.textBaseline='middle';
  g.font='800 225px "Microsoft YaHei", sans-serif';
  // The driver reaches 礼 first, 人 just before the stop bar.
  Array.from('人行让礼').forEach((ch,i)=>g.fillText(ch,w*.5,(i+.5)*h/4,219));
  worn(g,w,h,2330)
 }),{alphaTest:.42,shadow:false,wrap:false});
 material('hdRhombus',canvas(160,352,(g,w,h)=>{
  g.strokeStyle='#fffef7';g.lineWidth=14;
  g.beginPath();g.moveTo(80,18);g.lineTo(151,176);g.lineTo(80,334);g.lineTo(9,176);g.closePath();g.stroke();
  worn(g,w,h,516)
 }),{alphaTest:.45,shadow:false,wrap:false})
}
// Keep the old paint UVs on both sides of the break. The crossing and
// pair of stop bars belong to streetLife, not to this routine.
export function edgeBand(e,lo,hi,emit){
 const canal=e.index===canalRoad;
 if(!canal&&e.index!==northRoad)return emit;
 const target=station(e,canal?schoolX:3046.64);
 const t=e.crossings.find(p=>Math.abs(p-target)<1.4);
 if(t==null)return emit;
 const sign=canal?1:-1,angle=e.angle-sign*PI/2;
 const warn=(dt,d,w,len,col,m,dir=sign)=>{
  const at=t+dir*dt;if(at<lo||at>=hi)return;
  warningPaint();
  const p=e.point(at,d);plane(p.x,.064,p.z,w,len,col,m,0,dir===sign?angle:angle+PI)
 };
 if(canal){
  for(const dir of [-1,1]){
   warn(10.62,-dir*2.73,1.54,9.19,'#dbb25a','hdYield',dir);
   for(const d of [19.3,32.8])warn(d,-dir*2.73,1.62,3.52,'#eeeae1','hdRhombus',dir)
  }
 }else{
  for(const d of [2.42,6.83])warn(10.61,d,1.42,8.92,'#d5ac54','hdYield')
 }
 return (road,l,h,off,w,y,c,m,repeat)=>{
  if(h<=l)return;
  const edge=Math.abs(off)>=e.profile.lane1-.02;
  const split=(a,b)=>{
   if(b-a<.001)return;
   // Single centre dash on the school approach, solid near the bar.
   const solid=(canal&&!off||!canal&&!edge&&Math.abs(off)>.25&&Math.sign(off)===Math.sign(t-(a+b)*.5))&&m==='laneDash';
   if(!solid){emit(road,a,b,off,w,y,c,m,repeat);return}
   const head=t-21.61,tail=t+21.61;
   emit(road,a,Math.min(b,head),off,w,y,c,m,repeat);
   emit(road,Math.max(a,head),Math.min(b,tail),off,w,y,c);
   emit(road,Math.max(a,tail),b,off,w,y,c,m,repeat)
  };
  const paint=(a,b)=>{
   if(b<=a)return;
   const gap=edge&&!canal&&off>0?6.24:4.35;
   split(a,Math.min(b,t-gap));split(Math.max(a,t+gap),b)
  };
  if(canal&&edge){
   const side=Math.sign(off);
   if(Math.abs(off)>e.profile.lane1+.5){
    // No second white stripe running along the photographed yellow kerb.
    for(const p of e.paving[side>0?1:0]){
     if(p.b<=l||p.a>=h||canalBrick(e,side,(p.a+p.b)*.5))continue;
     paint(Math.max(l,p.a),Math.min(h,p.b))
    }
    return
   }
   if(side>0){paint(l,h);return}
   const bridge=station(e,bridgeX,off);
   paint(l,Math.min(h,bridge-4.41));paint(Math.max(l,bridge+4.41),h)
  }else paint(l,h)
 }
}
