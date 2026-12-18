// Road labels use centreline chainage. Tyres follow a separate, continuous
// right-hand lane. Cache the relationship: an inside turn is shorter than
// its centreline, a U-turn longer; a fixed speed must cover fixed metres.
import {bxTracks} from './beixingPlan.js';
import {xfTrack} from './xfApproachPlan.js';
import {lanePosition} from './roadProfiles.js';
import {clamp} from './layout.js';
export function driveOffset(s){
 const e=s.road||s;
 if(e.walkStreet)return 0;
 return e.profile?lanePosition(e,0,s.u*e.u+s.v*e.v):Math.min(s.w*.152,2.62)
}
const length=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const fraction=(a,b,x)=>clamp((x-a)/(b-a),0,1);
function bend(a,b){
 if(a.road?.slip||b.road?.slip)return null;
 const A=a.track?a.track(a.L):driveOffset(a),B=b.track?b.track(0):driveOffset(b),P=a.point(a.L,A),Q=b.point(0,B);
 const cross=a.u*b.v-a.v*b.u,dot=a.u*b.u+a.v*b.v,angle=Math.atan2(cross,dot);
 if(Math.abs(angle)<.00008&&length(P,Q)<.001)return null;
 const L=a.L*.479,R=b.L*.479;
 if(Math.min(L,R)<.012)return null;
 let l,r,radius=0,arc=null,theta=angle;
 if(dot<-.998&&a.road===b.road){
  // The next open junction is the legal place to return to the other
  // side of a continuous median. A semicircle, not a one-frame lane swap.
  radius=(A+B)/2;
  l=r=Math.min(L,R,Math.max(3,Math.PI*radius*.5));theta=-Math.PI;
 }else if(Math.abs(cross)>.093&&dot>-.86){
  // Exact intersection of the two OFFSET tangents, not of the map axes.
  const x=Q.x-P.x,z=Q.z-P.z,t=(x*b.v-z*b.u)/cross,s=(x*a.v-z*a.u)/cross;
  const tan=Math.tan(Math.abs(angle)*.5),right=cross>0;
  const allowance=Math.max(2.4,(a.w+b.w)*.5-A-B-2.35);
  // A flared outer lane sits outside the nominal half-width. At Kangping
  // that used to collapse the fitted curve to 2.95 m, forcing a snap while
  // the visible wheels were already at their lock. Both outer ramps have
  // room for a 5.38 m tangent arc (verified with four wheel tracks).
  const pocket=right&&a.road?.bxEnds?.find(f=>f.q===(a.u*a.road.u+a.v*a.road.v>0?1:-1));
  const minRadius=pocket?.gain?5.38:0;
  const preferred=right?Math.max(minRadius,Math.min(9.75,allowance*(dot<-.45?1.089:1.23))):Math.min(13.8,4.68+(a.w+b.w)*.217);
  const T=Math.min(L+t,R-s,Math.max(Math.max(t,-s)+1.38,preferred*tan));
  l=T-t;r=T+s;
  if(Math.min(l,r)>.3&&T>.4)radius=T/tan
 }
 if(radius>0){
  const p=a.point(a.L-l,A),sgn=Math.sign(theta),cx=p.x-a.v*radius*sgn,cz=p.z+a.u*radius*sgn;
  arc=t=>{const v=t*theta,co=Math.cos(v),si=Math.sin(v);
   return {x:cx+(p.x-cx)*co-(p.z-cz)*si,z:cz+(p.x-cx)*si+(p.z-cz)*co}};
  if(length(arc(1),b.point(r,B))<.01)
   return {start:a.end-l,end:a.end+r,len:radius*Math.abs(theta),radius,theta,point:arc};
 }
 // A taper or very short block: use two independent tangent handles and
 // invert a small arc-length table. Even unequal lane widths remain C1.
 // Cross from the middle of three lanes to the receiving inner lane
 // over the open junction. A short connector would feel like a swerve.
 const extent=a.road?.index===32&&b.road?.index===31?16.46:Math.min(16,4.2+length(P,Q)*3.1);
 l=Math.min(L,extent);r=Math.min(R,extent);
 const p=a.point(a.L-l,A),q=b.point(r,B),handle=Math.min(length(p,q)*.45,(l+r)*.46);
 const u=a.point(a.L-l+Math.min(handle,l*.95),A),v=b.point(r-Math.min(handle,r*.95),B);
 function curve(t){
  const f=1-t,m=f*f*f,n=3*t*f*f,i=3*t*t*f,j=t*t*t;
  return {x:m*p.x+n*u.x+i*v.x+j*q.x,z:m*p.z+n*u.z+i*v.z+j*q.z}
 }
 const d=[0],N=20;let prev=p;
 for(let i=1;i<=N;i++){const pos=curve(i/N);d[i]=d[i-1]+length(prev,pos);prev=pos}
 if(d[N]<.01)return null;
 return {start:a.end-l,end:a.end+r,len:d[N],radius:d[N]/Math.max(.015,Math.abs(theta)),theta,point:f=>{
  const s=f*d[N];let i=1;while(i<N&&d[i]<s)i++;
  return curve((i-1+fraction(d[i-1],d[i],s))/N)
 }}
}
export function driverPath(route){
 if(route.driver)return route.driver;
 const bends=[],segs=route.segments;
 for(let i=0;i<segs.length;i++){
  const s=segs[i];
  if(s.road?.bxEnds)s.track=bxTracks(s,segs[i+1]);
  else if(s.road?.index===32&&s.u<0)s.track=xfTrack(s,segs[i+1])
 }
 let correction=0;
 for(let i=0;i<segs.length;i++){
  const s=segs[i],t=s.road?.transfer;
  let q;
  if(t){
   const start=clamp(length(s.a,s.road.a)/s.road.L,0,1),f=s.L/s.road.L;
   q={start:s.start,end:s.end,len:t.length*f,radius:s.road.series==='H'?6.37:8.19,theta:(t.entering?1:-1)*.67,point:u=>t.point(start+u*f)}
  }else if(i)q=bend(segs[i-1],segs[i]);
  if(q)bends.push(q)
 }
 // Give lane changes actual length. Exclude both junction arcs: a smooth
 // 12m wheel path is never replaced by a shortcut between its endpoints.
 const changes=[];
 for(const s of segs)if(s.track){
  let l=s.start,r=s.end;
  for(const b of bends){if(b.end>l&&b.start<=l)l=b.end;if(b.start<r&&b.end>=r)r=b.start}
  if(r-l<.001)continue;
  const N=Math.ceil((r-l)/1.9),ds=(r-l)/N,D=[0],point=t=>s.point(t,s.track(t));
  let prev=point(l-s.start);
  for(let j=1;j<=N;j++){const p=point(l-s.start+j*ds);D.push(D[j-1]+length(p,prev));prev=p}
  const len=D[N];
  changes.push({start:l,end:r,len,theta:0,radius:Infinity,track:true,point:f=>{
   const d=f*len;let a=0,b=N;
   while(a+1<b){const i=(a+b)>>1;if(D[i]<d)a=i;else b=i}
   return point(l-s.start+ds*(a+fraction(D[a],D[b],d)))
  }})
 }
 if(changes.length){bends.push(...changes);bends.sort((a,b)=>a.start-b.start)}
 for(const q of bends){
  q.a=q.start+correction;q.b=q.a+q.len;
  correction=q.b-q.end;q.shift=correction;
 }
 const total=route.length+correction;
 function metres(t){
  let add=0;
  for(const q of bends){
   if(t<q.start)break;
   if(t<q.end)return q.a+q.len*fraction(q.start,q.end,t);
   add=q.shift
  }
  return t+add
 }
 function raw(m){
  let sub=0;
  for(const q of bends){
   if(m<q.a)break;
   if(m<q.b)return q.start+(q.end-q.start)*fraction(q.a,q.b,m);
   sub=q.shift
  }
  return m-sub
 }
 function at(m){
  m=clamp(m,0,total);let sub=0;
  for(const q of bends){
   if(m<q.a)break;
   if(m<=q.b+.0000001)return q.point(fraction(q.a,q.b,m));
   sub=q.shift
  }
  const t=m-sub,s=segs.find(e=>e.end>t)||segs.at(-1);
  return s?s.point(clamp(t-s.start,0,s.L),driveOffset(s)):route.stop
 }
 return route.driver={bends,total,metres,raw,at}
}
// These are game comfort speeds, not claims about posted limits.
export function roadPace(e,mode,boost){
 if(e.walkStreet)return mode===1?(boost?3.61:3.06):1.52;
 const bus=mode===3,cycle=mode===1,p=e.profile;
 let v=e.slip?6.32:e.oneWay?(e.w<5?5.82:10.25):e.kind==='gravel'?4.1:p.softShoulder?5.55:e.w<4?2.7:e.w<6.7?5.85:
  e.w<8.6||p.type==='lane'?7.22:p.type==='old'?8.6:p.type==='works'&&e.w<13?10.92:
  e.w<13?11.82:p.type==='trunk'?22.9:e.w<17?13.74:e.w<23?16.4:18.67;
 if(bus)v=Math.min(v*.9,15.27);
 if(cycle)v=Math.min(8.66,v*.85);
 return v*(boost?(v<7?1.16:cycle?1.49:bus?1.42:1.53):1)
}
export function bendPace(driver,m,mode,desired){
 const decel=mode===3?2.5:mode===2?4.04:2.86,lat=mode===3?2.05:mode===2?3.08:2.28;
 for(const q of driver.bends){
  if(m>q.b+.25)continue;
  const d=Math.max(0,q.a-m-1.62);
  if(d*decel*2>desired*desired)break;
  if(Math.abs(q.theta)<.087)continue;
  const v2=clamp(q.radius*lat,mode===3?5.3:7.15,930);
  desired=Math.min(desired,Math.sqrt(v2+2*decel*d))
 }
 return desired
}
