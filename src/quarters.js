// Two open quarters, not closed compounds. A site uses the same street
// geometry, walking surface, kerbs and entrances as the surrounding city.
import {plane,strip,oval} from './siteKit.js';
import {quarterPaint} from './quarterPaint.js';
import {buildXingfu} from './xingfu.js';
import {buildHengsheng} from './hengsheng.js';
function groundwork(k){
 const {s}=k,q=s.district;
 // Open districts are always in the world frame, with a single origin offset.
 const P=(x,z)=>[x-s.x,z-s.z];
 const rows=q.footprints.map(b=>({...b,x:b.x-s.x,z:b.z-s.z}));
 const paths=q.paths.map(([w,line])=>[w,line.map(p=>P(...p))]);
 s.footTraffic=[];s.quarterRows=rows;s.quarterGates=[];
 const mark=(label,x,z,yaw,pitch)=>k.mark(label,...P(x,z),yaw,pitch,0);
 const walk=(n,...a)=>s.footTraffic.push([a.map(p=>P(...p)),n]);
 const green=s.id==='xq';
 let i=0;
 for(let [l,t,r,b]of q.regions){
  const [x,z]=P((l+r)/2,(t+b)/2);
  plane(x,-.018-i++*.0018,z,r-l+.26,b-t+.26,green?'#d0d2c8':'#e5e3d9','laneRoad',7.74)
 }
 for(let [w,p]of paths){
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],c=green?'#e3e0d7':'#dcdbd4';
   strip(...a,...b,w+.56,'#a6a69d','walk',.0097,3.543);
   strip(...a,...b,w,c,green?'laneRoad':'street',.0194,6.11);
   for(let [u,v]of [a,b])oval(u,.0189,v,w*.5,w*.5,c,green?'laneRoad':'street',12,6.11)
  }
 }
 return {P,rows,paths,walk,mark}
}
export function buildQuarter(k){
 quarterPaint();let q=groundwork(k);
 if(k.s.id==='xq')buildXingfu(k,q);else buildHengsheng(k,q)
}

