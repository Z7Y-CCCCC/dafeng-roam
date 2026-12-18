// The middle fence is continuous at the gate. Projecting a walker onto
// the road centreline would point through the fence and understate the
// remaining walk by up to 190 m. Only refine the local leg, never a ride.
import {streets,joinRoute,dist} from './town.js';
const north=50.33,south=83.39;
const pt=(x,z)=>({x,z});
export const xfWalkZone=(p,dest)=>dest?.id==='xf'&&p.x>=3497.1&&p.x<=3700.66&&p.z>=42&&p.z<=93.1&&!(p.h>.57);
// Find a short way onto the pavement from a car door, a shop entrance,
// or either side of a bus stop. Both pavement spines are swept in QA.
function approach(p,z,forward,hit){
 const clear=(a,b)=>{
  const n=Math.ceil(dist(a,b)/.173);
  for(let j=1;j<=n;j++)if(hit(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,0,.332))return false;
  return true
 };
 for(let k=0;k<=14;k++)for(const sign of k?[forward,-forward]:[1]){
  const x=p.x+k*.55*sign;
  if(x<3497.04||x>3701)continue;
  const end=pt(x,z);
  if(clear(p,end))return [end];
  if(!k)continue;
  const elbow=pt(x,p.z);
  if(clear(p,elbow)&&clear(elbow,end))return [elbow,end]
 }
 // On the roadway side of a long, solid shelter back, first pass
 // around its nearer end rather than drawing a segment through the seat.
 if(z===south&&p.x>3641&&p.x<3651&&p.z<80.62){
  for(const x of p.x<3645.55?[3640.6,3650.6]:[3650.6,3640.6]){
   const a=pt(p.x,78.28),b=pt(x,a.z),c=pt(x,z);
   if(clear(p,a)&&clear(a,b)&&clear(b,c))return [a,b,c]
  }
 }
 return null
}
export function xfWalk(p,dest,hit){
 if(!xfWalkZone(p,dest))return null;
 const e=streets[34],goal=dest.jump;
 if(e.a.i!==34||e.b.i!==35||!goal)return null;
 const across=p.z>e.a.z+(p.x-e.a.x)*e.v/e.u;
 const cost=v=>Math.abs(p.x-v.x)+Math.abs(goal.x-v.x);
 const cross=cost(e.b)<cost(e.a)?e.b:e.a;
 const points=[pt(p.x,p.z)];
 // A walker who is already on the marked crossing keeps going, instead
 // of backtracking across traffic to join the pavement.
 const zebra=[e.a,e.b].find(q=>Math.abs(p.x-q.x)<2.38&&p.z>=north&&p.z<=south);
 if(zebra)points.push(pt(zebra.x,north));
 else if(!across&&Math.abs(p.x-goal.x)<3.38&&p.z<53){
  points.push(pt(goal.x,p.z))
 }else{
  const along=across?cross.x:goal.x;
  const lead=approach(p,across?south:north,Math.sign(along-p.x)||1,hit);
  if(!lead)return null;
  points.push(...lead);
  if(across)points.push(pt(cross.x,south),pt(cross.x,north))
 }
 if(points.at(-1).z===north)points.push(pt(goal.x,north));
 points.push(pt(goal.x,goal.z));
 const lane={index:e.index,w:2.56,profile:e.profile,returnPath:true,name:'校前人行道'};
 const nodes=points.map((point,i)=>{
  const crossing=i&&point.z===north&&points[i-1].z>north+2.5&&Math.abs(point.x-(zebra||cross).x)<.2;
  return {...point,e:crossing?{...lane,name:'斑马线'}:lane}
 });
 const nav=joinRoute(nodes,nodes[0],{...goal,e:lane},dest);
 Object.assign(nav,{transfer:true,xfWalk:true,marker:goal,xfCrossing:across?(zebra||cross).i:null});
 return nav
}
