// A vehicle stays on one continuous ribbon. Along its chosen public
// detour it has the exact same longitudinal ordering and signal gates;
// no despawning at the end of a one-way road, and no reverse return run.
import {streets} from './town.js';
import {lanePosition} from './roadProfiles.js';
import {clamp} from './layout.js';
const byKind=new Map();
for(const e of streets)if(e.kind==='service'){
 if(!byKind.has(e.series))byKind.set(e.series,[]);
 byKind.get(e.series).push(e)
}
const paths=[];
for(const [series,edges]of byKind){
 const s=Math.sign(edges[0].u);
 edges.sort((a,b)=>s*(a.a.x-b.a.x));
 const first=edges[0],last=edges.at(-1);
 const start=first.a.links.find(g=>g.e.slip?.entering)?.to.x;
 const end=last.b.links.find(g=>g.e.slip&&!g.e.slip.entering)?.to.x;
 if(!Number.isFinite(start+end))throw Error('Unpaired service end '+series);
 // The western diagonal drops over 32 m beyond the last midpoint.
 // A centre-only box made a car jump out of its merge by 6.8 m.
 const centres=first.k===5?edges.flatMap(e=>[e.a.z,e.b.z]):edges.map(e=>e.z);
 const zMin=Math.min(...centres)-32,zMax=Math.max(...centres)+32;
 paths.push({series,s,edges,first,last,start,end,zMin,zMax})
}
const smooth=f=>f*f*(3-2*f);
export function byFrontage(point,cycle){
 const {x,z,seg}=point;
 if(Math.abs(seg.u)<.91||!(x>=1998&&x<=4680&&(z>876&&z<920||z>2290&&z<2464)||x>=-3940&&x<=1950&&z>2195&&z<2530))return point;
 for(const way of paths){
  const {series,s,edges,first,last,start,end,zMin,zMax}=way;
  if(seg.u*s<.925||!cycle&&series==='H'||z<zMin||z>zMax||(start-x)*s>0||(x-end)*s>0)continue;
  const e=edges.find(q=>s*(q.b.x-x)>.00001)||last;
  const off=cycle?(e.w<5?.837:lanePosition(e,1)+.44):lanePosition(e,0);
  const centre=e.a.z+(x-e.a.x)*e.v/e.u,target=centre+off/e.u;
  if((centre-z)*s<.56||Math.abs(centre-z)>14.84)continue;
  const inDelta=first.a.x-start,outDelta=end-last.b.x;
  const m=clamp(Math.min((x-start)/inDelta,(end-x)/outDelta),0,1);
  const z2=z+smooth(m)*(target-z);
  return {...point,z:z2,frontage:series,inside:m>.999}
 }
 return point
}
