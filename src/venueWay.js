// Walking directions inside the *game*, not a real-world floor plan.
// A storey is a separate sheet. Only the stairs built by siteKit may join
// sheets, and the lower market is never reachable through the floor.
import {groundHeight,clamp} from './layout.js';
import {sites,dist} from './town.js';
import {platforms} from './siteKit.js';
import {deckAt,deckY,shaft} from './liftPlan.js';
import {footLine} from './parkWay.js';
import {push,pop} from './pathHeap.js';

export const isVenue=s=>['wy','ml','rt','xy'].includes(s?.id);
export const levelOf=(s,h)=>s.id==='wy'?deckAt(h):s.id==='ml'?1+Math.round((h-.127)/4.87):s.id==='xy'&&h>1.92?2:1;
const floorY=(s,n)=>s.id==='wy'?deckY(n):s.id==='ml'?.127+(n-1)*4.87:s.id==='xy'?(n===2?3.794:.095):.126;
const sheets=new Map(),dirs=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
let work;
const at=(s,x,z,feet)=>{
 const p=s.world(x,z);return {...p,h:groundHeight(p.x,p.z,feet)}
};
function layer(s,fl,hit){
 const name=s.id+':'+fl;
 if(sheets.has(name))return sheets.get(name);
 const step=s.id==='xy'?.25:.5,y=floorY(s,fl);
 const [l,t,r,b]=fl===-1||fl>1&&s.id!=='xy'?[-67,-124,67,-22]:[s.x0-1,s.z0-1,s.x1+1,s.z1+1];
 const w=Math.ceil((r-l)/step)+1,h=Math.ceil((b-t)/step)+1,N=w*h;
 // Only cell clearance is cached across requests. All storeys share one
 // search buffer, keeping a visit to the entire district modest in memory.
 const cost=new Uint8Array(N);
 const centre=i=>at(s,l+(i%w)*step,t+Math.floor(i/w)*step,y);
 const cell=i=>{
  if(i<0||i>=N||i%w===0||i%w===w-1)return 1;
  if(cost[i])return cost[i];
  const p=centre(i);
  if(Math.abs(p.h-y)>.23||hit(p.x,p.z,p.h,.36))return cost[i]=1;
  return cost[i]=hit(p.x,p.z,p.h,.635)?14:10
 };
 function nearest(q){
  const pos=s.local(q.x,q.z),i=Math.round((pos.x-l)/step)+Math.round((pos.z-t)/step)*w;
  let best=-1,d=Infinity;
  for(let n=0;n<=6&&best===-1;n++)for(let u=-n;u<=n;u++)for(let v=-n;v<=n;v++){
   if(Math.max(Math.abs(u),Math.abs(v))!==n)continue;
   const k=i+u+v*w;if(cell(k)===1)continue;
   const p=centre(k),m=dist(q,p);
   if(m<d&&footLine(q,p,hit,.325)){best=k;d=m}
  }
  return best
 }
 function path(a,b){
  if(footLine(a,b,hit,.47))return [a,b];
  const first=nearest(a),last=nearest(b);
  if(first<0||last<0)return null;
  if(!work||work.n<N){
   work={n:N,closed:new Uint32Array(N),visited:new Uint32Array(N),parent:new Int32Array(N),score:new Float64Array(N),stamp:0}
  }
  const {closed,visited,parent,score}=work;
  const stamp=++work.stamp,queue=[],ex=last%w,ez=Math.floor(last/w);
  push(queue,first,0);visited[first]=stamp;score[first]=0;parent[first]=-1;
  let done=false;
  while(queue.length){
   const k=pop(queue);
   if(k===last){done=true;break}
   if(closed[k]===stamp)continue;
   closed[k]=stamp;
   for(let [u,v]of dirs){
    const j=k+u+v*w;
    if(closed[j]===stamp)continue;
    const m=cell(j);
    if(m===1||u&&v&&(cell(k+u)===1||cell(k+v*w)===1))continue;
    const d=score[k]+m*(u&&v?Math.SQRT2:1);
    if(visited[j]===stamp&&score[j]<=d+.0001)continue;
    const dx=Math.abs(j%w-ex),dz=Math.abs(Math.floor(j/w)-ez);
    visited[j]=stamp;score[j]=d;parent[j]=k;
    push(queue,j,d+10.19*(Math.max(dx,dz)+.41421356*Math.min(dx,dz)))
   }
  }
  if(!done)return null;
  const raw=[b];for(let i=last;i>=0;i=parent[i])raw.push(centre(i));
  raw.push(a);raw.reverse();
  // String-pull in open areas; keep a little more room on the inside of
  // corners than the physical player needs so a running turn is possible.
  const result=[a];
  for(let i=0;i<raw.length-1;){
   let n=i+1;
   for(let j=i+2;j<Math.min(i+83,raw.length);j++){
    const dx=raw[j].x-raw[i].x,dz=raw[j].z-raw[i].z;
    let clean=true;
    for(let z=i+1;z<j;z++){
     if(Math.abs((raw[z].x-raw[i].x)*dz-(raw[z].z-raw[i].z)*dx)>.76*Math.hypot(dx,dz)){clean=false;break}
    }
    if(!clean)break;n=j
   }
   while(n>i+1&&!footLine(raw[i],raw[n],hit,.435))n--;
   if(n===i+1&&!footLine(raw[i],raw[n],hit,.325))return null;
   if(dist(result.at(-1),raw[n])>.04||n===raw.length-1)result.push(raw[n]);i=n
  }
  return result
 }
 sheets.set(name,path);return path
}
function flight(s,v,up){
 const {x,z0,z1,y0,y1}=v,d=Math.sign(z1-z0),offset=s.id==='xy'?.86:1.46;
 const steps=[at(s,x,z0-d*offset,y0),at(s,x,z0,y0),at(s,x,z1,y1),at(s,x,z1+d*offset,y1)];
 if(!up)steps.reverse();
 steps[2].rise=levelOf(s,steps[2].h);
 return steps
}
const simple=p=>({x:p.x,z:p.z,h:p.h});
export function venueWay(start,q,hit){
 const s=sites[q.site];
 if(!s?.root||!isVenue(s)||s.gap(start.x,start.z)>1.5)return null;
 let from=simple(start);
 const to={x:q.x,z:q.z,h:groundHeight(q.x,q.z,q.level??q.h??0)};
 const ramps=platforms.filter(p=>p.site===s.id);
 let fl=levelOf(s,from.h),dest=levelOf(s,to.h);
 const P=[from];
 const append=(path)=>{
  if(!path)return false;
  for(let n of path.slice(1)){
   if(!footLine(P.at(-1),n,hit,.325))return false;
   if(dist(P.at(-1),n)>.001)P.push(n)
  }
  from=P.at(-1);return true
 };
 // A request made midway on a ramp must stay on this flight. Its deck
 // below may occupy exactly the same horizontal coordinates.
 const pos=s.local(from.x,from.z);
 for(const v of ramps){
  const t=(pos.z-v.z0)/(v.z1-v.z0),h=v.y0+t*(v.y1-v.y0);
  if(t<-.001||t>1.001||Math.abs(pos.x-v.x)>v.w*.5||Math.abs(from.h-h)>.059)continue;
  const up=dest>=levelOf(s,v.y1);
  const leg=flight(s,v,up);
  if(!append([from,...leg.slice(2)]))return null;
  fl=levelOf(s,from.h);break
 }
 // A journey across B1 pauses at the actual lift landing. Only the player
 // can choose a deck; on opening, the next leg is planned from the cab.
 if(s.id==='wy'&&fl!==dest&&(dest===-1||fl===-1)){
  const call=at(s,shaft.x,shaft.front-1.84,deckY(fl));
  if(!append(layer(s,fl,hit)(from,call)))return null;
  P.lift=dest
 }else{
  while(fl!==dest){
   const up=dest>fl;
   const flights=ramps.filter(v=>levelOf(s,up?v.y0:v.y1)===fl).map(v=>flight(s,v,up));
   const price=p=>dist(from,p[0])+dist(p.at(-1),to)*.533;
   flights.sort((a,b)=>price(a)-price(b));
   let next=false;
   for(const leg of flights){
    const walk=layer(s,fl,hit)(from,leg[0]);
    if(!walk)continue;
    if(!append(walk)||!append(leg))return null;
    fl+=up?1:-1;next=true;break
   }
   if(!next)return null
  }
  if(!append(layer(s,fl,hit)(from,to)))return null
 }
 if(P.length<2)P.push({...P[0]});
 return P
}
