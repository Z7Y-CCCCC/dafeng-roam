import {bxDrive} from './beixingPlan.js';
import {xfTraffic} from './xfApproachPlan.js';
import {byFrontage} from './frontageTraffic.js';
import {lanePosition} from './roadProfiles.js';
import {gateFor,lightAt,frontMargin} from './trafficSignals.js';
import {roadMix} from './audio.js';
import {trafficWheels} from './fleetRig.js';
import {carRoadY} from './fleetContact.js';
import {bridgeLift,roadPitch,roadRoll} from './defengGrade.js';
import {terrainY} from './terrain.js';
// Pair road arms into uninterrupted, two-way ribbons. The same street
// vertices drive routing, lane geometry, junction lights and local traffic.
import {T,sim,scene,cam,material,mats,canvas,plane,chunkGroup,software} from './gfx.js';
import {PI,TAU,seeded,clamp} from './layout.js';
import {streets,bin,sites,vertices,dist,angle,d2,project,norm} from './town.js';
const close=new Set(),active=new Set(),meshes=new Map(),pool=[],lines=[];
let px=9e6,pz=9e6,headlights=null;
const ease=t=>t*t*(3-2*t);
const times=x=>Math.hypot(x.x,x.z);
function corridors(){
 const next=new Map(),used=new Set(),res=[];
 const key=(e,v)=>e.index*2+(e.a===v?1:0);
 function arm(e,v){const a=e.a===v?1:-1;return [e.u*a,e.v*a]}
 const allow=e=>!e.walkStreet&&!e.oneWay&&e.w>=10&&e.L>1.27;
 for(const v of vertices){
  const road=v.links.map(t=>t.e).filter(allow),list=[];
  for(let i=0;i<road.length-1;i++)for(let j=i+1;j<road.length;j++){
   const a=road[i],b=road[j],[ax,az]=arm(a,v),[bx,bz]=arm(b,v);
   if(v.rightOnly!=null&&(a.k!==v.rightOnly||b.k!==v.rightOnly))continue;
   const cosine=-(ax*bx+az*bz),match=a.k===b.k;
   if(cosine<.414&&v.links.length>2&&(!match||cosine<-.106))continue;
   if(cosine<-.24)continue;
   list.push({a,b,value:cosine+(match?.632:0)-Math.abs(a.w-b.w)*.013})
  }
  list.sort((u,v)=>v.value-u.value);
  for(let {a,b}of list){
   const i=key(a,v),j=key(b,v);
   if(next.has(i)||next.has(j))continue;
   next.set(i,b);next.set(j,a)
  }
 }
 function collect(e,v){
  if(used.has(e))return;
  const A=[];let total=0,loop=false;
  for(;;){
   used.add(e);const to=e.a===v?e.b:e.a;
   A.push({e,from:v,to,sign:v===e.a?1:-1});total+=e.L;
   const n=next.get(key(e,to));
   if(!n||used.has(n)){loop=n===A[0].e&&to===A[0].from;break}
   v=to;e=n
  }
  if(total>117)res.push({A,total,loop})
 }
 for(const e of streets)if(allow(e)&&!used.has(e)){
  const v=!next.has(key(e,e.a))?e.a:!next.has(key(e,e.b))?e.b:null;
  if(v)collect(e,v)
 }
 for(const e of streets)if(allow(e))collect(e,e.a);
 return res
}
const at=(a,s,off)=>a.e.point(a.sign===1?s:a.e.L-s,off*a.sign);
const blend=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
function ribbon(c,cycle){
 const points=[],gates=[],edges=[],segments=[];
 let L=0;
 function push(p){
  const a=points.at(-1);
  if(a){
   const len=dist(a,p);
   if(len<.001)return;
   segments.push({x:a.x,z:a.z,s:L,end:L+len,u:(p.x-a.x)/len,v:(p.z-a.z)/len,yaw:angle(a,p)});
   L+=len
  }
  points.push(p)
 }
 // Offset lanes round the split rather than following the centreline.
 // Recover the stop station from the actual painted plane; subtracting
 // centreline metres can carry an outside lane a metre into the crossing.
 function previousStop(A,i,gap){
  const axis=A[i].e.axis;
  for(let k=i-1;k>=0&&A[k].e.axis===axis;k--){
   const a=A[k],e=a.e;
   if(gap>e.L){gap-=e.L;continue}
   const t=at(a,e.L-gap,0),u=e.u*a.sign,v=e.v*a.sign;
   for(let j=segments.length-1;j>=0;j--){
    const p=segments[j];if(L-p.end>axis.L+12)break;
    const rate=u*p.u+v*p.v;if(rate<.65)continue;
    const ds=((t.x-p.x)*u+(t.z-p.z)*v)/rate;
    if(ds>=-.0001&&p.s+ds<=p.end+.0001)return p.s+Math.max(0,ds)
   }
   break
  }
  return null
 }
 function path(A){
  let prev=null,next=null;
  for(let i=0;i<A.length;i++){
   const a=A[i],e=a.e,w=e.w;
   const regular=cycle?Math.max(1.95,w*.5-1.113):lanePosition(e,e.profile.lanes-1);
   const laneAt=d=>e.bxEnds?bxDrive(e,a.sign>0?d:e.L-d,a.sign,0,cycle,true):xfTraffic(e,e.L-d,a.sign,regular,cycle);
   const back=i>0?Math.min(9.74,e.L*.31):Math.min(10,e.L*.298),end=e.L-(i===A.length-1?Math.min(10,e.L*.354):Math.min(9.74,e.L*.31));
   const startOffset=laneAt(back),off=laneAt(end),first=at(a,back,startOffset);
   if(i===0)push(first);
   else{
    const m=blend(at(prev,prev.e.L,prev.off),at(a,0,startOffset),.5),last=points.at(-1);
    for(let j=1;j<=8;j++){const h=j/8;push(blend(blend(last,m,h),blend(m,first,h),h))}
   }
   const head=gateFor(e,a.to);
   if(e.bxEnds||e.index===32&&a.sign<0){
    // Follow the measured taper; use travelled metres for the stop bar.
    const stops=[];
    for(let d=back+3;d<end;d+=3)if(d<152||d>e.L-152)stops.push(d);
    const bar=head?e.L-head.bar:-1;
    if(bar>back&&bar<end)stops.push(bar);
    for(const d of stops.sort((a,b)=>a-b)){
     push(at(a,d,laneAt(d)));
     if(d===bar)gates.push({s:L,axis:head.axis,v:a.to.i})
    }
   }else if(head&&(e.L>head.bar+back+1||e.axis&&prev?.e.axis===e.axis&&L+e.L>head.bar+back)){
    const measured=head.bar>e.L?previousStop(A,i,head.bar-e.L):null;
    gates.push({s:measured??L+(e.L-head.bar-back),axis:head.axis,v:a.to.i})
   }
   push(at(a,end,off));prev={...a,off};edges.push(e);
   if(i===A.length-1){
    // The signal and the U-turn use the same opening on the main line.
    const terminal=e.bxEnds?.some(f=>f.terminal&&f.node===a.to.i);
    const loop=e.westSignal&&a.to===e.a||terminal?e.L:end;
    if(loop!==end)push(at(a,loop,off));
    const backOff=terminal?bxDrive(e,a.sign>0?e.L:0,-a.sign,0,cycle,true):off;
    const radius=(off+backOff)/2,u=e.u*a.sign,v=e.v*a.sign,o=at(a,loop,(off-backOff)/2);
    for(let j=1;j<=14;j++){
     const t=PI*j/14,lat=Math.cos(t)*radius,d=Math.sin(t)*radius;
     push({x:o.x+d*u-lat*v,z:o.z+d*v+lat*u})
    }
   }
  }
 }
 path(c.A);path(c.A.slice().reverse().map(a=>({e:a.e,sign:-a.sign,from:a.to,to:a.from})));push(points[0]);
 const lane={segments,L,gates,cycle,agents:[],total:c.total,id:lines.length};
 for(let a of c.A){if(!a.e.flow)a.e.flow=[];a.e.flow.push(lane)}
 lines.push(lane);return lane
}
function sample(lane,d){
 const s=lane.segments;let i=0,j=s.length-1;
 while(i<j){let k=(i+j)>>1;if(s[k].end<=d)i=k+1;else j=k}
 const p=s[i],u=d-p.s;
 return {x:p.x+p.u*u,z:p.z+p.v*u,yaw:p.yaw,seg:p}
}
function follow(q,d){
 const p=sample(q.lane,d);return q.detour?byFrontage(p,q.cycle):p
}
function place(q,t){
 const L=q.lane.L,d=q.d,pt=follow(q,d),p1=follow(q,(d+(q.cycle?.7:2.41))%L),p2=follow(q,(d-(q.cycle?.7:2.41)+L)%L);
 pt.yaw=angle(p2,p1);return pt
}
function wrap(h,L){return (h%L+L)%L}
function animate(lane,t,p,ride){
 const L=lane.L,agents=lane.agents,n=agents.length;
 let dt=t-(lane.time??t);lane.time=t;
 if(dt<0||dt>4){
  for(let q of agents){q.d=wrap(q.offset+t*q.vel,L);q.speed=q.vel;q.travel=t*q.vel;q.amber=null}
  dt=0
 }
 for(let k=0;k<n;k++){
  const q=agents[k],a=agents[(k+1)%n];
  const gate=lane.gates;
  let target=q.vel,stop=1e5;
  if(gate.length){
   let l=0,h=gate.length;
   while(l<h){let m=(l+h)>>1;if(gate[m].s<q.d-.032)l=m+1;else h=m}
   const first=gate[l%gate.length],gap=first.s-q.d+(l===gate.length?L:0);
   const phase=lightAt(t,first.axis,first.v),clearance=gap-frontMargin(q.cycle?1:q.idx===8?3:2);
   if(q.amber!==first||phase==='green')q.amber=null;
   if(phase==='amber'&&q.speed>.5&&clearance<q.speed*q.speed/(q.cycle?4.48:6.72)+q.speed*.126&&gap<q.speed*2.55)q.amber=first;
   if(phase!=='green'&&q.amber!==first&&gap<53&&clearance>-.12)stop=Math.min(stop,Math.max(0,clearance))
  }
  if(n>1)stop=Math.min(stop,wrap(a.d-q.d,L)-(q.cycle?3.176:q.idx===8||a.idx===8?10.76:6.711));
  if(!q.cycle&&q.dist<42){
   const here=sample(lane,q.d).seg,dx=p.x-q.x,dz=p.z-q.z,long=dx*here.u+dz*here.v,lat=Math.abs(dx*here.v-dz*here.u);
   if(long>=.087&&long<34&&lat<(ride.mode>=2?2.143:1.63))stop=Math.min(stop,long-(q.idx===8?6.5:4.4))
  }
  if(ride.parked?.[1]||ride.parked?.[2]){
   const here=sample(lane,q.d).seg;
   for(const v of ride.parked){
    if(!v||Math.abs(v.x-q.x)>36||Math.abs(v.z-q.z)>36)continue;
    const dx=v.x-q.x,dz=v.z-q.z,long=dx*here.u+dz*here.v,lat=Math.abs(dx*here.v-dz*here.u);
    const along=Math.abs(here.u*v.si-here.v*v.co),across=Math.abs(here.u*v.co+here.v*v.si);
    if(long>.04&&long<34&&lat<v.width*along+v.length*across+(q.cycle?.43:1.15)){
     stop=Math.min(stop,long-(q.cycle?1.29:q.idx===8?4.92:2.62)-v.length*along-v.width*across)
    }
   }
  }
  const slope=lane.cycle?1.83:3.42;
  if(stop<46)target=Math.min(target,Math.sqrt(Math.max(0,(stop-.235)*slope*1.64)));
  q.speed+=clamp(target-q.speed,-dt*slope*1.5,dt*(lane.cycle?1.14:2.32));
  const ds=Math.max(0,Math.min(dt*q.speed,stop-.058));
  q.d=wrap(q.d+ds,L);q.travel+=ds;
  if(ds<.001&&dt>.003)q.speed=0;
  const pt=follow(q,q.d);
  q.x=pt.x;q.z=pt.z;q.dist=dist(pt,p);
 }
}
function headbeam(){
 const mat=material('carLampSpill',canvas(384,512,(g,w,h)=>{
  for(let s of [-1,1]){
   const d=g.createRadialGradient(192+s*44,138,0,192+s*44,211,195);
   d.addColorStop(0,'#fffed975');d.addColorStop(.38,'#fff5c05a');d.addColorStop(.91,'#ddf0ff09');d.addColorStop(1,'#dfedff00');
   g.fillStyle=d;g.fillRect(0,0,w,h)
  }
 }),{flat:true,wrap:false,shadow:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 headlights=chunkGroup(()=>plane(0,.086,-10.902,13.9,22.57,'#ffd9b9','carLampSpill'),false);
 headlights.visible=false;scene.add(headlights)
}
export function initTraffic(){
 const r=seeded(13041994);headbeam();
 for(const c of corridors()){
  const middle=c.A[~~(c.A.length*.5)].e,rural=middle.z<-2490,downtown=middle.z> -1740&&middle.z<2100&&middle.x>-1420&&middle.x<4530;
  const service=c.A.some(a=>a.e.controlled);
  for(const cycle of [false,true]){
   if(cycle&&(rural||middle.w<13||!downtown&&r()<.53)&&!service)continue;
   const lane=ribbon(c,cycle),spacing=cycle?(downtown?128:237):rural?368:downtown?(middle.w>=16?87:139):166;
   const n=Math.max(1,Math.round(lane.L/spacing));
   const vel=cycle?4.43+r()*1.73:rural?12.73:middle.w>=16?8.3+r()*1.986:6.331+r();
   for(let j=0;j<n;j++){
    const offset=(j+.132+r()*.666)*lane.L/n;
    let idx=cycle?~~(r()*3):middle.w>=17&&r()<.078?8:~~(r()*8);
    const detour=service&&(cycle||j%3===1&&idx!==8);
    lane.agents.push({idx,cycle,lane,detour,offset,d:offset,vel,speed:vel,travel:0,dist:1e5})
   }
  }
 }
}
export const flowStats={cars:0,bikes:0,red:0,lines:0};
export function flowFrame(t,p,ride,models,pedal){
 if(Math.abs(p.x-px)+Math.abs(p.z-pz)>45.14){
  px=p.x;pz=p.z;close.clear();
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)for(const e of bin(p.x+i*78,p.z+j*78).streets)if(e.flow)close.add(e)
 }
 const far=software?146:sim.quality<1?184:236;
 active.clear();let cars=0,bikes=0,red=0;
 for(const e of close)if(d2(e,p.x,p.z)<(far+29)**2)for(let lane of e.flow)active.add(lane);
 const now=new Set();
 let gain=0,pan=0,speed=0;const C=Math.cos(p.yaw),S=Math.sin(p.yaw);
 for(const lane of active){
  animate(lane,t,p,ride);
  for(const q of lane.agents){
   if(q.dist>far)continue;
   const pt=place(q,t);
   if(ride.parked?.some(v=>v&&Math.abs(pt.x-v.x)<9&&Math.abs(pt.z-v.z)<9&&
      Math.abs((pt.x-v.x)*v.co+(pt.z-v.z)*v.si)<v.width+(q.cycle?.38:1.04)&&
      Math.abs((pt.x-v.x)*v.si-(pt.z-v.z)*v.co)<v.length+(q.cycle?.92:q.idx===8?4.67:2.25)))continue;
   if(q.cycle){
    if(q.dist>Math.min(114,far)||q.dist<(ride.mode===3?3.12:ride.mode>=2?2.175:1.003))continue;
    pedal(q.idx,pt.x,pt.z,pt.yaw,q.travel,clamp(q.speed/2,0,1));bikes++;continue
   }
   const sin=Math.sin(pt.yaw),cos=Math.cos(pt.yaw),dx=p.x-pt.x,dz=p.z-pt.z;
   const x=dx*cos+dz*sin,z=dx*sin-dz*cos;
   if(Math.abs(x)<(ride.mode===3?2.41:ride.mode===2?1.698:1.186)&&Math.abs(z)<(q.idx===8?5.18:2.874)+(ride.mode===3?1.58:0))continue;
   if(q.dist<51){
    let w=(1-q.dist/51)**2*(q.idx===8?1.284:.771)*(.328+.0725*q.speed);
    gain+=w;pan+=w*clamp((-dx*C-dz*S)/(q.dist+.72),-1,1);speed+=w*q.speed
   }
   now.add(q);let mesh=meshes.get(q);
   if(!mesh){
    if(!pool[q.idx])pool[q.idx]=[];
    mesh=pool[q.idx].pop()||models[q.idx].clone();scene.add(mesh);meshes.set(q,mesh)
   }
   mesh.position.set(pt.x,bridgeLift(pt.x,pt.z)+terrainY(pt.x,pt.z)+(q.idx===8?0:carRoadY),pt.z);
   mesh.rotation.set(roadPitch(pt.x,pt.z,pt.yaw),-pt.yaw,roadRoll(pt.x,pt.z,pt.yaw),'YXZ');
   if(q.idx!==8)trafficWheels(mesh,q);
   if(q.speed<.27)red++;cars++
  }
 }
 for(const [o,g]of meshes)if(!now.has(o)){g.removeFromParent();meshes.delete(o);pool[o.idx].push(g)}
 headlights.visible=ride.mode!==0&&(sim.sunset||sim.night);
 if(headlights.visible){
   headlights.position.set(p.x,bridgeLift(p.x,p.z)+terrainY(p.x,p.z),p.z);
   headlights.rotation.set(roadPitch(p.x,p.z,ride.heading),-ride.heading,roadRoll(p.x,p.z,ride.heading),'YXZ');
  headlights.scale.set(ride.mode===1?.482:1,1,ride.mode===1?.549:1);
  mats.carLampSpill.opacity=(sim.night?.766:.158)*(ride.mode===1?.683:1)
 }
 roadMix(gain,pan/(gain||1),speed/(gain||1),ride.mode>=2);
 Object.assign(flowStats,{cars,bikes,red,lines:active.size})
}
export function trafficAudit(){
 let breaks=0,vehicles=0,single=0,signals=0,crossings=0,worst=0;
 for(let lane of lines){
  vehicles+=lane.agents.length;signals+=lane.gates.length;
  for(let j=0;j<lane.segments.length;j++){
   const a=lane.segments[j],b=lane.segments[(j+1)%lane.segments.length];
   let delta=Math.hypot(a.x+a.u*(a.end-a.s)-b.x,a.z+a.v*(a.end-a.s)-b.z);
   worst=Math.max(worst,delta);if(delta>.01)breaks++
  }
  crossings+=lane.segments.length
 }
 return {ribbons:lines.length,vehicles,signals,segments:crossings,breaks,worst}
}
