// Main, service and access roads are NOT interchangeable. An edge of type
// slip has two geometries: a graph join between centre lines, and a C1
// wheel track between offset lanes. Only the latter has physical asphalt.
import baseData from './serviceLinks.json';
import {addNanxiangWest,extendNanxiangWest,prepareNanxiangWest} from './nanxiangWestPlan.js';
import {lanePosition} from './roadProfiles.js';
import {clamp} from './layout.js';
const data=addNanxiangWest(baseData);
export const serviceData=data;
export function appendService(D,newLinks){
 if(D.verts.length!==data.baseVertex||newLinks.length+D.edges.length!==data.baseEdge)throw Error('Refresh frontage lanes with coverage/service.py');
 extendNanxiangWest(D);
 D.verts.push(...data.vertices);
 for(const q of data.fixes){
  const edge=D.edges[q.index];
  if(edge[q.end]!==q.was||D.verts[q.was].some((n,i)=>n!==q.old[i]))throw Error('Service access changed '+q.index);
  D.verts[q.v]=q.point;edge[q.end]=q.v
 }
 for(const [i,q]of Object.entries(data.heads)){
  if(q.was.some((n,j)=>n!==D.edges[i][j]))throw Error('Recheck main road '+i);
  D.edges[i][1]=q.end
 }
 newLinks.push(...data.links);
 D.frontage={start:data.baseEdge,taps:data.taps,access:[...data.fixes.map(f=>[f.index,f.v]),[data.archway.edge,data.archway.node]],
  directions:data.links.flatMap((q,i)=>q.oneWay?[i+data.baseEdge]:[])}
}
export function serviceNodes(vertices){
 for(const i of data.taps)vertices[i].merge=true;
 for(const q of data.fixes)vertices[q.v].serviceAccess=true;
 vertices[data.archway.node].serviceAccess=true;
 for(const f of data.links)if(f.kind==='service'){
  vertices[f.a].frontage=vertices[f.b].frontage=f.series
 }
}
function slipPath(e){
 const {entering,sgn}=e.slip;
 const nav=entering?e.a:e.b,service=entering?e.b:e.a;
 const main=nav.links.find(o=>!o.e.oneWay&&o.e.k===e.k&&Math.sign(o.to.x-nav.x)===(entering?-sgn:sgn)).e;
 const side=service.links.find(o=>o.e.kind==='service'&&(entering?o.e.a:o.e.b)===service).e;
 const contact=(arm,v,off)=>{
  const a=arm.b===v?arm.L:0;
  return arm.point(a,off)
 };
 const centre=contact(main,nav,lanePosition(main)*sgn);
 const outside=contact(side,service,lanePosition(side));
 const a=entering?centre:outside,b=entering?outside:centre;
 const from=entering?main:side,to=entering?side:main;
 const u=from.u*(entering?sgn:1),v=from.v*(entering?sgn:1),U=to.u*(entering?1:sgn),V=to.v*(entering?1:sgn);
 const H=Math.hypot(b.x-a.x,b.z-a.z)*.395;
 const p={x:a.x+u*H,z:a.z+v*H},q={x:b.x-U*H,z:b.z-V*H};
 function curve(t){
  const z=1-t,A=z*z*z,B=3*z*z*t,C=3*z*t*t,D=t*t*t;
  return {x:A*a.x+B*p.x+C*q.x+D*b.x,z:A*a.z+B*p.z+C*q.z+D*b.z}
 }
 const sum=[0],N=56;let old=a;
 for(let i=1;i<=N;i++){const s=curve(i/N);sum.push(sum[i-1]+Math.hypot(s.x-old.x,s.z-old.z));old=s}
 function point(f){
  const d=clamp(f,0,1)*sum[N];
  let i=1,j=N;while(i<j){let k=(i+j)>>1;if(sum[k]<d)i=k+1;else j=k}
  return curve((i-1+(d-sum[i-1])/(sum[i]-sum[i-1]))/N)
 }
 return {length:sum[N],point,main,side,entering,sgn}
}
export function serviceTurn(v,incoming,outgoing){
 if(outgoing.oneWay&&v!==outgoing.a||incoming.oneWay&&v!==incoming.b)return false;
 if(v.merge){
  if(incoming===outgoing||incoming.oneWay&&outgoing.oneWay)return false;
  const slip=incoming.slip||outgoing.slip;
  if(!slip)return true;
  const main=incoming.slip?outgoing:incoming;
  // Connect an eastbound taper ONLY to eastbound through lanes, etc.
  return (main.a===v?1:-1)*(outgoing===main?1:-1)*Math.sign(main.u)===slip.sgn
 }
 if(v.frontage&&(incoming===outgoing||outgoing.slip&&incoming.slip))return false;
 return true
}
// A taper splits an edge for route choice, NOT for street furniture.
// Track true nodes and stationing through every artificial split.
export function mainApproach(e,sign){
 const axis=e.axis;
 return sign>0?{node:axis?.b??e.b,t:axis?axis.L-e.station:e.L}:{node:axis?.a??e.a,t:axis?-e.station:0}
}
// The outer pavement keeps going after the final dotted service stripe.
// Width is per-side. In particular, it is NOT another invented through lane.
// Each cut is [local game x, outer distance from the main centre line].
const expanded=[
 // Extend the same surface to the outer cycling track. Previously only
 // the inner car trajectory had asphalt on these six existing tapers.
 [59,1,[[2001,7.12],[2005,7.79],[2013,11.16],[2017.5,11.85]]],
 [60,1,[[2302.6,12.68],[2307,12.44],[2314.6,10.25],[2319.8,8.96],[2323,7.12]]],
 [116,1,[[2008,13],[2011.4,14.31],[2022.25,21.912],[2026.9,22.57]]],
 [116,-1,[[2020,13],[2024.5,14.42],[2038.6,21.99],[2044.9,22.57]]],
 [117,1,[[2464.2,22.6],[2471.3,21.64],[2484,14.32],[2488,13]]],
 [117,-1,[[2601.3,22.57],[2606,21.93],[2617.5,14.17],[2620,13]]],
 [124,-1,[[4011,13],[4048,17.18],[4082,21.02],[4112,22.36]]],
 [125,-1,[[4650,22.36],[4675,21.31],[4693,13]]],
 [125,1,[[4561,22.44],[4641.3,22.44],[4668,20.11],[4695,13]]],
 [124,1,[[3991,13],[4006,20.22],[4018,22.44]]]
];
export function flareWidth(e,t,side){
 if(!e.flares)return 0;
 for(const f of e.flares)if(f.side===side&&t>=f.l-.001&&t<=f.h+.001)
  return f.start+(t-f.l)*f.rate;
 return 0
}
function installFlares(e,index){
 for(const [id,side,P] of expanded){
  if(id!==index)continue;
  for(let i=1;i<P.length;i++){
   const [x0,w0]=P[i-1],[x1,w1]=P[i],rate=(w1-w0)/(x1-x0)*e.u;
   const a=(x0-e.a.x)/e.u,b=(x1-e.a.x)/e.u;
   const l=Math.max(0,a),h=Math.min(e.L,b);
   if(h-l<.004)continue;
   (e.flares??=[]).push({side,l,h,start:w0-e.w*.5+(l-a)*rate,rate})
  }
 }
}
export function configureService(streets,segment,register){
 prepareNanxiangWest(streets);
 const axes=new Map();
 for(const [id,head]of Object.entries(data.heads)){
  const arms=streets.filter(e=>e.index===+id||e.splitOf===+id).sort((a,b)=>a.a.x-b.a.x);
  let L=0;
  const a=arms[0].a,b=arms.at(-1).b;
  if(a.i!==head.was[0]||b.i!==head.was[1])throw Error('Broken frontage axis '+id);
  for(const f of arms){f.station=L;L+=f.L}
  axes.set(+id,{a,b,L})
 }
 for(const e of streets){
  if(e.slip){
   const path=e.transfer=slipPath(e);
   const n=Math.ceil(path.length/1.6);
   e.driveway=[];
   for(let j=0;j<n;j++){
    const a=path.point(j/n),b=path.point((j+1)/n);
    const q=segment(a,b,e.w,e.name);q.slipLane=true;q.owner=e;
    register('turns',q,q.x,q.z,9,9);e.driveway.push(q)
   }
   continue
  }
  const index=e.splitOf??e.index;
  if(e.oneWay||!data.heads[index])continue;
  // Split each measured strip against its owner. Collisions, paper map
  // and drawn stone noses use precisely the same clipped intervals.
  e.controlled=index;e.axis=axes.get(index);
  installFlares(e,index);
  const reserve=(x,y,off,w)=>{
   const a=Math.max(0,(x-e.a.x)/e.u),b=Math.min(e.L,(y-e.a.x)/e.u);
   if(b>a)(e.motorOnly??=[]).push({a,b,off,w})
  };
  if(index===60){
   reserve(2212.36,2219.66,0,.102);
   reserve(2212.27,2242.89,8.2,1.036)
  }
  if(index===124||index===125){
   reserve(4308.62,4330.1,0,.867);
   reserve(4308.5,4315.1,14.17,1.11);
   reserve(4323.7,4330.4,-14.145,1.115);
   if(index===125)for(const [x1,x2,d]of [[4314.32,4329.44,.843],[4309.19,4324.32,-.843]]){
    const a=(x1-e.a.x)/e.u,b=(x2-e.a.x)/e.u;
    const bar=segment(e.point(a,d),e.point(b,d),.132,'过街安全岛');
    (e.refugeRails??=[]).push({...bar,lo:a,hi:b,d})
   }
  }
  for(const f of data.islands){
   if(f.axis!==index)continue;
   const start=Math.max(0,(f.x0-e.a.x)/e.u),end=Math.min(e.L,(f.x1-e.a.x)/e.u);
   if(end-start>.005)(e.outerIslands??=[]).push({...f,start,end,service:true})
  }
 }
}
export function serviceMedians(e){
 if(!e.controlled)return null;
 if(e.westRail)return [];
 const k=e.controlled,north=k===59||k===60;
 if(north&&e.a.x>=2322.99)return [];
 const {a,b,L}=e.axis;
 const l=Math.max(0,(a.turnback?.half??(a.links.length>2?a.w*.53+9.38:0))-e.station);
 const h=Math.min(e.L,L-e.station-(b.links.length>2?b.w*.53+9.38:0));
 if(h-l<.18)return [];
 const spans=[[l,h]];
 // The two zebra crossings on Dahuang's approach are staggered, not
 // a gap for motor traffic. The middle refuge is rendered separately.
 for(const [x,r] of north?[[2216,3.35]]:k===124||k===125?[[4319.5,10.48]]:[]){
  const t=(x-e.a.x)/e.u;
  for(let i=spans.length-1;i>=0;i--){
   const [a,b]=spans[i];if(t+r<=a||t-r>=b)continue;
   spans.splice(i,1,...[[a,Math.min(b,t-r)],[Math.max(a,t+r),b]].filter(p=>p[1]-p[0]>.05))
  }
 }
 return spans
}
