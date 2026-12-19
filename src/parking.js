// A vehicle and its driver have independent transforms. Collision, the map,
// the approach prompt and the visible model all read the same parked pose.
import {clamp,groundHeight} from './layout.js';
import {angle,bin,closestRoad,departureAt,dist,motorStop,norm,onFootbridge,onRoad,pedestrianReserve,project,siteAt,wet} from './town.js';
import {bridgeLift,onDeck} from './defengGrade.js';

export const parked=[null,null,null,null,null];
export function clearParking(){parked[1]=parked[2]=parked[4]=null}
export function pose(mode,p,heading){
 return {mode,x:p.x,z:p.z,h:p.h,heading,co:Math.cos(heading),si:Math.sin(heading),
  width:mode===2?.934:.34,length:mode===2?2.234:mode===4?1.55:.904}
}
function at(v,across,forward=0){
 return {x:v.x+v.co*across+v.si*forward,z:v.z+v.si*across-v.co*forward}
}
export function touches(v,x,z,r){
 const dx=x-v.x,dz=z-v.z;
 if(Math.abs(dx)>v.length+v.width+r||Math.abs(dz)>v.length+v.width+r)return false;
 const u=Math.abs(dx*v.co+dz*v.si)-v.width,t=Math.abs(dx*v.si-dz*v.co)-v.length;
 return u<r&&t<r&&(u<=0||t<=0||u*u+t*t<r*r)
}
export function parkedSolid(x,z,h,r,ignore=0){
 for(const i of [1,2,4]){
  const v=parked[i];
  if(!v||i===ignore||h>v.h+(i===1?1.14:1.54)||h+1.67<v.h)continue;
  if(touches(v,x,z,r))return true
 }
 return false
}
// The last step must be possible on THIS floor. Do not offer a door
// through a thin wall, fence, vehicle, or from a room above the street.
function passage(v,b,blocked){
 const n=Math.max(2,Math.ceil(dist(v,b)/.115));
 for(let k=1;k<=n;k++){
  const x=v.x+(b.x-v.x)*k/n,z=v.z+(b.z-v.z)*k/n;
  const h=groundHeight(x,z,v.h);
  if(Math.abs(h-v.h)>.36||blocked(x,z,h,.206,v.mode))return false
 }
 return true
}
export function nearSeat(p,v,blocked){
 if(!v||p.air||p.climbing||Math.abs(p.h-v.h)>.44)return false;
 const dx=p.x-v.x,dz=p.z-v.z;
 if(dx*dx+dz*dz>(v.mode===2?2.54:1.58)**2)return false;
 const side=Math.abs(dx*v.co+dz*v.si),fore=Math.abs(dx*v.si-dz*v.co);
 if(v.mode===2?(side>2.19||fore>1.48||side<.82):(side>(v.mode===4?1.55:1.34)||fore>(v.mode===4?1.45:1.29)))return false;
 return passage(v,p,blocked)
}
export function exitPlace(v,blocked){
 // Only search the two doors. Prefer the kerb when beside it, the
 // driver's side out in the road. No radial search and no closestRoad warp.
 const car=v.mode===2,edge=closestRoad(v.x,v.z,false);
 const outward=edge?((v.x-edge.x)*v.co+(v.z-edge.z)*v.si):0;
 const first=edge&&Math.abs(outward)>edge.e.w*.5-2.85?Math.sign(outward)||-1:-1;
 for(const side of [first,-first])for(const front of car?[.27,-.28,.74,-.83,1.12]:[0,-.37,.44,-.68]){
  for(const d of car?[1.58,1.41,1.87]:[.882,.734,1.08]){
   const b=at(v,side*d,front);b.h=groundHeight(b.x,b.z,v.h);
   if(Math.abs(b.h-v.h)>.36||blocked(b.x,b.z,b.h,.353,v.mode)||onDeck(v.x,v.z)!==onDeck(b.x,b.z))continue;
   if(!touches(v,b.x,b.z,.354)&&passage(v,b,blocked))return b
  }
 }
 return null
}
function clearBody(v,blocked,wheels){
 const car=v.mode===2;
 if(onDeck(v.x,v.z)||onFootbridge(v.x,v.z,v.length)||wet(v.x,v.z,v.width))return false;
 if(car&&wheels(v.x,v.z,v.heading,2)>0)return false;
 // Cover the corners and bumper, not just the origin or the four tyres.
 const reaches=car?[-1.925,-1.03,0,1.03,1.925]:[-.684,0,.684];
 for(const t of reaches)for(const s of car?[-.663,0,.663]:[0]){
  const p=at(v,s,t),pad=car?.379:.324;
  if(!onRoad(p.x,p.z,-.098,car)||blocked(p.x,p.z,0,pad,v.mode)||
      Math.abs(groundHeight(p.x,p.z,0)-v.h)>.24||car&&pedestrianReserve(p.x,p.z,pad))return false
 }
 return !!exitPlace(v,blocked)
}
function crosses(e,t,car){
 const pad=car?2.48:1.13;
 const junction=v=>v.links.length>=3||v.links.some(a=>a.e.k!==e.k);
 const end=v=>pad+(junction(v)?Math.min(18,v.w*.54+5.7):.43);
 if(t<end(e.a)||t>e.L-end(e.b)||e.crossings?.some(u=>Math.abs(u-t)<3.55+pad))return true;
 // Aprons also encode long stretches of flush kerb, not just entrances.
 // Exclude actual crossings / mouths independently, including the separate
 // cycle gap at the pedestrian transfer. A continuous low pavement is not
 // itself a no-parking zone. Body, wheels and door clearance still apply.
 if(e.aprons?.some(([u,w])=>w<=20&&Math.abs(u-t)<w+pad-.04))return true;
 return false
}
function approach(v,p,blocked){
 const distance=dist(v,p);
 if(distance>38||Math.abs(p.h-v.h)>.35)return false;
 const n=Math.ceil(distance/.36);
 for(let k=1;k<n;k++){
  const x=p.x+(v.x-p.x)*k/n,z=p.z+(v.z-p.z)*k/n;
  if(blocked(x,z,groundHeight(x,z,0),.33,v.mode))return false
 }
 return true
}
// Use the actual entrance road inside a site. Outside, search neighbouring
// sections as well, so standing on a junction doesn't spawn a car in it.
export function curbFor(p,mode,blocked,wheels,port=null){
 const car=mode===2,near=closestRoad(p.x,p.z),site=siteAt(p.x,p.z);
 if(!near||onDeck(p.x,p.z)||onFootbridge(p.x,p.z,.14))return null;
 const here=near.d<near.e.w*.5+3.7?near:departureAt(p.x,p.z);
 const origin=port||(car?motorStop(here):here);
 if(!origin||!site&&!port&&!origin.walkFrom&&dist(p,origin)>96)return null;
 const anchor=port||origin.walkFrom||dist(p,origin)>34?origin:p;
 const edges=new Set([origin.e,...bin(origin.x,origin.z).streets]);
 const choices=[];
 for(const e of edges){
  if(e.slip||e.w<(car?4.6:2.1)||car&&e.walkStreet)continue;
  if((port||origin.walkFrom)&&e.k!==origin.e.k)continue;
  const start=project(e,anchor.x,anchor.z);
  const lateral=(p.z-e.a.z)*e.u-(p.x-e.a.x)*e.v;
  const roadCost=e===origin.e?0:e.k===origin.e.k?1.7:10.4;
  if(dist(e.point(start),anchor)>Math.max(41,e.w*.7))continue;
  const preferred=Math.abs(lateral)<.69?(Math.cos(p.yaw-angle(e.a,e.b))>=0?1:-1):Math.sign(lateral);
  for(const side of e.oneWay?[1]:[preferred,-preferred]){
   const heading=norm(angle(e.a,e.b)+(side<0?Math.PI:0)),margin=car?1.32:.735;
   const edge=Math.max(.42,e.w*.5-margin);
   for(let i=0;i<=42;i++){
    const t=start+(i%2?1:-1)*Math.ceil(i*.5)*(car?2.08:1.56);
    if(crosses(e,t,car))continue;
    const pos=e.point(t,side*edge),d=dist(pos,p),nearby=dist(pos,anchor);
    if(d<(car?4.88:3.53)||nearby>49||(!site&&!port&&!origin.walkFrom&&d>99))continue;
    const v=pose(mode,{...pos,h:car?bridgeLift(pos.x,pos.z):Math.max(.036,groundHeight(pos.x,pos.z,0))},heading);
    const turn=Math.abs(norm(angle(p,pos)-p.yaw));
    const opposite=side===preferred?0:Math.abs(lateral)>.69?29:2.2;
    const score=nearby*.74+Math.min(d,76)*.26+roadCost+opposite+turn*1.47+Math.max(0,5-Math.abs(t-start))*.26;
    choices.push({score,v,e,t,side})
   }
  }
 }
 choices.sort((a,b)=>a.score-b.score);
 let best=null;
 for(const item of choices){
  const {score,v,e,t,side}=item;
  if(best&&score>=best.cost)break;
  if(!clearBody(v,blocked,wheels))continue;
  const cost=score+(approach(v,p,blocked)?0:13.8);
  if(!best||cost<best.cost)best={cost,slot:{...v,edge:e.index,road:e.name,t,side}}
 }
 return best?.slot||null
}
export function parkedInfo(p,v,blocked){
 return v&&{mode:v.mode,x:v.x,z:v.z,h:v.h,heading:v.heading,road:v.road,edge:v.edge,
  distance:+dist(p,v).toFixed(2),canBoard:nearSeat(p,v,blocked)}
}
