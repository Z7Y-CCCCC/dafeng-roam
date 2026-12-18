// Local path graph. Generated from the same polylines that draw the paths,
// arches and boardwalks. Following it never moves or rotates the player.
import {groundHeight} from './layout.js';
import {sites} from './town.js';

const memo=new WeakMap(),space=6.2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const isGarden=s=>['sa','sd','yx'].includes(s?.id);

export function footLine(a,b,hit,r=.335){
 const n=Math.max(1,Math.ceil(dist(a,b)/(r>.37?.077:.16)));
 let h=a.h;
 for(let i=1;i<=n;i++){
  const f=i/n,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,y=groundHeight(x,z,h);
  if(Math.abs(h-y)>.438||hit(x,z,Math.max(y,h),r))return false;
  h=y
 }
 return Math.abs(h-b.h)<.19
}
function graph(s){
 const nodes=[],bins=new Map();
 function link(a,b,d){
  const pair={valid:null};
  a.edges.push([b,d,pair]);b.edges.push([a,d,pair])
 }
 const add=(x,z,route,prev)=>{
  const a=s.world(x,z),id=nodes.length;
  const q={...a,h:groundHeight(a.x,a.z,0),edges:[],id,route};
  const u=Math.floor(q.x/space),v=Math.floor(q.z/space);
  if(prev)link(prev,q,dist(prev,q));
  // Two independently smoothed paths at an intersection rarely share
  // exactly the same vertex. Only join them over a *walkable* segment.
  for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
   const arr=bins.get(i*10000+j);
   if(!arr)continue;
   for(const p of arr){
    if(p.route===route)continue;
    const d=dist(q,p);
    if(d<=space)link(p,q,d*1.09+.07)
   }
  }
  const k=u*10000+v;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(q);nodes.push(q);return q
 };
 const lines=s.walkPlan?.map(a=>a.P)||s.routes.map(([a])=>a);
 for(let [route,P] of lines.entries()){
  let prev=add(...P[0],route,null),first=prev;
  for(let i=1;i<P.length;i++){
   const [x,z]=P[i-1],[u,v]=P[i],n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/4.3));
   for(let j=1;j<=n;j++)prev=add(x+(u-x)*j/n,z+(v-z)*j/n,route,prev)
  }
  if(dist(first,prev)<5.1)link(first,prev,dist(first,prev))
 }
 memo.set(s,nodes);return nodes
}
function approaches(q,nodes,hit){
 const near=[];
 for(const n of nodes){
  const d=dist(q,n);if(d<91)near.push({n,d})
 }
 near.sort((a,b)=>a.d-b.d);
 const result=[];
 for(let {n,d} of near){
  if(result.length>=7||result.length&&d>result[0].d+7.9)break;
  if(footLine(q,n,hit,.391))result.push({n,d})
 }
 return result
}
function enqueue(Q,item){
 let i=Q.length;
 while(i>0){
  const k=(i-1)>>1;
  if(Q[k][0]<=item[0])break;
  Q[i]=Q[k];i=k
 }
 Q[i]=item
}
function pop(Q){
 const top=Q[0],v=Q.pop();
 if(Q.length){
  let i=0;
  while(i*2+1<Q.length){
   let k=2*i+1;if(k+1<Q.length&&Q[k+1][0]<Q[k][0])k++;
   if(Q[k][0]>=v[0])break;
   Q[i]=Q[k];i=k
  }
  Q[i]=v
 }
 return top
}
const xyz=p=>({x:p.x,z:p.z,h:p.h});
export function gardenWay(a,b,hit){
 const s=sites[b.site];
 if(!s||!s.root||!isGarden(s)||s.gap(a.x,a.z)>18||a.h>3||a.h<-.6)return null;
 const start=xyz(a),end={x:b.x,z:b.z,h:groundHeight(b.x,b.z,b.level||0)};
 if(dist(start,end)<22&&footLine(start,end,hit,.381))return [start,end];
 const nodes=memo.get(s)||graph(s);
 const from=approaches(start,nodes,hit),to=approaches(end,nodes,hit);
 if(!from.length||!to.length)return null;
 const goal=new Map(to.map(({n,d})=>[n.id,d]));
 const cost=new Float64Array(nodes.length).fill(Infinity),parent=new Int32Array(nodes.length).fill(-1),queue=[];
 const push=(n,score,prev)=>{
  const i=n.id;if(score>=cost[i])return;
  cost[i]=score;parent[i]=prev;enqueue(queue,[score+dist(n,end),n,score])
 };
 for(const {n,d} of from)push(n,d,-1);
 let last=-1;
 while(queue.length){
  const [,n,score]=pop(queue);
  if(score>cost[n.id])continue;
  if(goal.has(n.id)){last=n.id;break}
  for(const [k,d,pair]of n.edges){
   if(cost[k.id]<=score+d)continue;
   if(pair.valid===null)pair.valid=footLine(n,k,hit,.33);
   if(pair.valid)push(k,score+d,n.id)
  }
 }
 if(last<0)return null;
 const raw=[end];
 for(let i=last;i!==-1;i=parent[i])raw.push(xyz(nodes[i]));
 raw.push(start);raw.reverse();
 // Keep the actual bend of each path, rather than taking shortcuts over
 // lawns. Fewer legs also makes the bearing arrow stable at a junction.
 const route=[start];
 for(let i=0;i<raw.length-1;){
  let next=i+1;
  for(let j=i+2;j<Math.min(i+13,raw.length);j++){
   const u=raw[i],v=raw[j],dx=v.x-u.x,dz=v.z-u.z,L=dist(u,v);
   if(L>19||L<.03)break;
   let ok=true;
   for(let m=i+1;m<j;m++)if(Math.abs((raw[m].x-u.x)*dz-(raw[m].z-u.z)*dx)>.67*L){ok=false;break}
   if(!ok)break;
   next=j
  }
  if(next>i+1&&!footLine(raw[i],raw[next],hit,.359))next=i+1;
  if(dist(raw[next],route.at(-1))>.08||next===raw.length-1)route.push(raw[next]);i=next
 }
 return route
}
