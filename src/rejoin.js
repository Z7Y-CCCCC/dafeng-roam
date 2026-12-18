// Reacquiring cruise must not relocate the driver to the centre line or
// throw away the current speed and camera. Search on the actual tyre arc,
// including a possible hairpin; project onto the nearest forward tangent.
import {clamp} from './layout.js';
import {driveRoute,joinRoute,routeProgress,d2,project,norm,angle,dist,closestRoad,onRoad,pedestrianReserve} from './town.js';
import {driverPath} from './drivePath.js';
import {axleFront,axleRear,halfTrack} from './carDynamics.js';
// A walking/cycle shortcut can leave a pedestrian street in the direction
// opposite to a parked bicycle. Only there, and only from rest, a tangent
// half-turn can connect the actual bike to the central two-way cycle path.
// The rim, bars and rear wheel all have to clear the same pedestrian paving.
function cycleReturn(q,p,blocked){
 const route=q.nav,s=route?.segments[0],e=s?.road;
 if(q.mode!==1||!e?.walkStreet||e.returnPath||Math.abs(q.speed)>.03||q.progress>.001||
    Math.cos(q.heading-s.yaw)>-.9999)return null;
 const dx=p.x-s.a.x,dz=p.z-s.a.z,r=Math.hypot(dx,dz)*.5;
 if(r<1.55||2*r>e.w*.5-.4||Math.abs(dx*s.u+dz*s.v)>.015)return null;
 const x=s.a.x+dx*.5,z=s.a.z+dz*.5,n=16,step=Math.PI/n,scale=1/Math.cos(step*.5);
 const nodes=[{x:p.x,z:p.z,e}];
 // Intersections of consecutive tangents keep both endpoint headings exact.
 for(let i=0;i<n;i++){
  const t=(i+.5)*step,a=.5*Math.cos(t)*scale,b=r*Math.sin(t)*scale;
  nodes.push({x:x+dx*a-s.u*b,z:z+dz*a-s.v*b,e})
 }
 const nav=joinRoute([...nodes,...route.nodes],nodes[0],route.stop,q.dest),g=driverPath(nav);
 for(let m=0;m<Math.PI*r+1;m+=.117){
  const u=g.at(m),h=angle(g.at(m-.12),g.at(m+.12));
  for(const l of [-.684,0,.684]){
   const X=u.x+Math.sin(h)*l,Z=u.z-Math.cos(h)*l;
   const along=(X-e.a.x)*e.u+(Z-e.a.z)*e.v,side=(Z-e.a.z)*e.u-(X-e.a.x)*e.v;
   if(along<.35||along>e.L-.35||Math.abs(side)>e.w*.5-.332||blocked(X,Z,0,.336))return null
  }
 }
 return nav
}
export function rejoinAt(driver,m,join){
 const p=driver.at(m);
 if(!join||m>=join.end)return p;
 const l=join.end-join.start,t=clamp((m-join.start)/l,0,1),u=1-t;
 const s=u*u*(1+2*t),d=t*u*u*l;
 return {x:p.x+join.x*s+join.tx*d,z:p.z+join.z*s+join.tz*d}
}
// The two legs of a U-turn can share a centreline for hundreds of metres.
// Break distance ties on the same road by vehicle heading. Both the HUD
// and cruise must pick the same leg, including after the driver takes over.
export function directedProgress(nav,p,heading,info=routeProgress(nav,p.x,p.z)){
 const s=info.seg;
 if(s&&Math.cos(heading-s.yaw)<-.59){
  const forward=nav.segments.find(t=>t.road===s.road&&Math.cos(heading-t.yaw)>.59&&
   d2(t,p.x,p.z)<=info.d*info.d+1e-6);
  if(forward)return forward.start+project(forward,p.x,p.z)
 }
 return info.progress
}
export function rejoinRoute(q,p,blocked){
 if(q.speed<-.13)return false;
 function nearest(nav){
  if(!nav?.segments?.length)return false;
  const driver=driverPath(nav),first=nav.segments[0];
  // A route that starts with a U-turn has overlapping centre-lines. A few
  // ulps of projection error can otherwise select the RETURN leg hundreds of
  // metres ahead. On a fresh, stationary pickup we know the exact origin,
  // orientation and side of the first segment. Never move a resumed trip back.
  const X=p.x-first.a.x,Z=p.z-first.a.z,along=X*first.u+Z*first.v,side=Z*first.u-X*first.v;
  const departure=Math.abs(q.speed)<.3&&q.progress<.01&&Math.abs(along)<.075&&
    Math.abs(side)<first.w*.5+.45&&(first.road.oneWay||first.road.walkStreet||side>=-.08)&&
    Math.abs(norm(q.heading-first.yaw))<.24;
  const hint=departure?0:driver.metres(directedProgress(nav,p,q.heading));
  const score=m=>{
   const da=norm(q.heading-angle(driver.at(m-.27),driver.at(m+.27)));
   return dist(driver.at(m),p)**2+3.61*da*da
  };
  let m=hint,low=score(m);
  for(let j=Math.max(0,hint-21);!departure&&j<Math.min(driver.total,hint+21);j+=.61){
   const cost=score(j);if(cost<low){low=cost;m=j}
  }
  for(let h=.31;!departure&&h>.0006;h*=.5){
   const a=clamp(m-h,0,driver.total),b=clamp(m+h,0,driver.total);
   if(score(a)<low){low=score(a);m=a}
   if(score(b)<low){low=score(b);m=b}
  }
  const origin=driver.at(m),yaw=angle(driver.at(m-.34),driver.at(m+.34));
  const d=dist(p,origin),a=norm(q.heading-yaw);
  const pullOut=Math.abs(q.speed)<.3&&m<3&&Math.abs(a)<.56&&
    dist(first.a,p)<=first.w*.5+1.21;
  // A curbside cycle is farther than 5.8 m from the driving ribbon of a
  // six-lane street. Allow only an aligned, stationary departure to span
  // that distance, and test the whole join, including narrow island gaps.
  const reach=pullOut?Math.max(7.2,first.w*.5+.45):q.mode===1?5.8:7.2;
  if(d>reach||Math.abs(a)>1.12||driver.total-m<Math.max(1,d*1.68))return false;
  const length=clamp(5.2+(pullOut?2.24:1.7)*d+q.speed*.47+Math.abs(a)*5.8,5.2,pullOut?36:24.4);
  attempt:for(const k of pullOut?[1,1.32,.78,1.68,.61]:[1]){
   const end=Math.min(driver.total,m+length*k);
   const join={x:p.x-origin.x,z:p.z-origin.z,tx:Math.sin(q.heading)-Math.sin(yaw),
     tz:Math.cos(yaw)-Math.cos(q.heading),start:m,end};
   const count=Math.ceil((end-m)/.205);
   for(let i=0;i<=count;i++){
    const j=m+(end-m)*i/count;
    const u=rejoinAt(driver,j,join);
    if(blocked(u.x,u.z,0,q.mode===2?.868:.362))continue attempt;
    if(q.mode===2){
     if(!onRoad(u.x,u.z,-.39,true)||pedestrianReserve(u.x,u.z,.86))continue attempt;
     const ahead=rejoinAt(driver,Math.min(driver.total,j+.125),join);
     const back=rejoinAt(driver,Math.max(m,j-.125),join);
     const h=i?angle(back,ahead):q.heading,si=Math.sin(h),co=Math.cos(h);
     for(const r of [-halfTrack,halfTrack])for(const t of [axleFront,-axleRear]){
      const x=u.x+co*r+si*t,z=u.z+si*r-co*t;
      if(!onRoad(x,z,-.116,true)||blocked(x,z,0,.123)||pedestrianReserve(x,z,.123))continue attempt
     }
    }
   }
   q.nav=nav;q.progress=driver.raw(m);q.rejoin=join;q.remaining=nav.length-q.progress;
   return true
  }
  return false
 }
 if(nearest(q.nav))return true;
 const turn=cycleReturn(q,p,blocked);if(turn&&nearest(turn))return true;
 const near=closestRoad(p.x,p.z);if(!near||near.d>near.e.w*.5+1)return false;
 const forward=Math.cos(angle(near.e.a,near.e.b)-q.heading);
 if(Math.abs(forward)>.59&&!near.e.oneWay)near.facing=forward<0?-1:1;
 return nearest(driveRoute(near,q.dest,q.mode))
}
