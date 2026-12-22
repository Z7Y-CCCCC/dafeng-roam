// Bus platforms are game locations, not claims about real stops or services.
// City paths share town.js edges, legal turns and driverPath's lane geometry.
// Outbound paths use only the existing mapped centreline runs in remotePaths.
// Never route from a remote POI centroid (it can be inside a lake or building).
import {sites,streets,dist,joinRoute,legalTurn,onRoad,collisionCity,project,angle} from './town.js';
import {remotePaths} from './remotePaths.js';
import {driverPath} from './drivePath.js';
import {clamp} from './layout.js';

// [road index, direction along its surveyed axis, optional chainage in m].
// One direction per platform, including shared stops. In particular, use
// the campus side of the median, not a platform across the white railing.
const platforms = {
  fz:[12,-1,425], chinese_medicine_hospital:[559,1,34], lib:[773,1,53],
  wy:[140,-1], rt:[28,1], hd:[1302,-1], hs:[336,-1], jf:[334,-1,209],
  museum:[774,1,22], maoyou:[775,1,32], xf:[34,-1], renmin:[359,1,37],
  baihuo:[61,-1,44], sa:[31,1,32], sd:[254,-1], yx:[216,1],
  ml:[1348,-1], hh:[671,1,43]
};
// Last urban overlap of each already-rendered outbound corridor. The local
// and outbound surveys differ by at most one lane at these four joins.
const gateways = {
  port:[57,265,1], milu:[63,432,1], wild:[59,619,1], dream:[30,267,-1]
};
// Distances back from the surveyed end: keep the turn pocket and shelter
// outside the port warehouses, lake water, and park buildings.
const termini = {
  port:['port',119], 'port-zoo':['port',645], 'port-ocean':['port',249],
  zhiqing:['port',44], daymoon:['port',111],
  milu:['milu',114], hope:['milu',530], 'milu-town':['milu',494], hengbei:['milu',200],
  wild:['wild',990], dream:['dream',804], 'water-margin':['dream',83]
};

const axes = (e, dir) => ({fx:e.u*dir,fz:e.v*dir});
const pointAt = (e,t,facing) => ({...e.point(t),e,t,facing});
const along = (p,metres,side=0) => ({
  x:p.x + p.fx*metres - p.fz*side, z:p.z + p.fz*metres + p.fx*side
});
const near = (a,b) => dist(a,b)<.01;

function platform(id,name,road,port,width,remote=null) {
  const base = {...port,...axes(port.e,port.facing)};
  const radius = width/2;
  const bay = along(base,0,radius-1.83);
  const shelter = along(base,0,radius+2.03);
  const waiting = along(base,2.96,radius+.72);
  // A stop is never moved to a different street to make a failed route work.
  if ([bay,waiting,shelter].some(p=>collisionCity(p.x,p.z,.44))) return null;
  if (!remote && (onRoad(shelter.x,shelter.z,.1) || !onRoad(bay.x,bay.z,0,true))) return null;
  return {id,name,road,port,remote,lines:[],lineIds:[],x:shelter.x,z:shelter.z,
    bayX:bay.x,bayZ:bay.z,waitX:waiting.x,waitZ:waiting.z,fx:base.fx,fz:base.fz,
    nativeYaw:Math.atan2(base.fx,-base.fz),meshYaw:Math.atan2(base.fx,base.fz)};
}

function cityPlatform(id,place) {
  if (!platforms[id] || !place?.stop) return null;
  const [index,dir,at]=platforms[id], e=streets[index];
  if (!e || e.walkStreet || e.w<7 || (e.oneWay&&dir<0)) return null;
  const t=at??project(e,place.stop.x,place.stop.z);
  for (const offset of [0,4,-4,8,-8,12,-12,16,-16,24,-24,32,-32,40,-40]) {
    const u=clamp(t+offset,Math.min(17,e.L*.42),Math.max(e.L-17,e.L*.58));
    const q=platform(id,place.name,e.name,pointAt(e,u,dir),e.w);
    if(q)return q;
  }
  return null;
}

// Construct a driverPath-compatible edge, including a finite lane profile.
// town.buildPolylineRoute only supplies map metadata and isn't a lane graph.
function corridor(a,b) {
  const L=dist(a,b),u=(b.x-a.x)/L,v=(b.z-a.z)/L;
  return {a,b,u,v,L,name:'出城公路',w:9.2,outbound:true,
    profile:{type:'edge',lane0:0,lane1:3.36,lanes:1,mark:'none'},
    point:(t,side=0)=>({x:a.x+u*t-v*side,z:a.z+v*t+u*side})};
}

function outerPlatform(id,place) {
  if (!termini[id] || !remotePaths[id] || !place?.remote) return null;
  const [gateId,reserve]=termini[id], [k,index,dir]=gateways[gateId];
  const e=streets[index], way=remotePaths[id].slice(k).map(([x,z])=>({x,z}));
  if (way.length<2) return null;
  const g=way[0], t=project(e,g.x,g.z), gate=pointAt(e,t,dir);
  if(dist(gate,g)>5.7)return null;
  // The merge stays within the overlapping approaches. Do not offset an
  // entire kilometre-long road just because one surveyed vertex differs.
  if(dist(gate,g)>.05) {
    const next=way[1], f=Math.min(.6,32/dist(g,next));
    way.splice(1,0,{x:g.x+f*(next.x-g.x),z:g.z+f*(next.z-g.z)});
  }
  way[0]={x:gate.x,z:gate.z};
  let back=reserve;
  while(way.length>1) {
    const n=way.length, a=way[n-2], b=way[n-1], L=dist(a,b);
    if(back>=L){back-=L;way.pop();continue}
    const axis=corridor(a,b), at=L-back;
    if(at<5||back<15)return null;
    const port=pointAt(axis,at,1);
    way[n-1]={x:port.x,z:port.z};
    const remote={gateId,gate,way,turn:axis.point(at+12)};
    return platform(id,place.name,'出城公路',port,9.2,remote);
  }
  return null;
}

export function resolveBusPlatform(id,place) {
  return place?.remote?.id ? outerPlatform(id,place) : cityPlatform(id,place);
}

// A passenger line must arrive AND depart on the platform side. The normal
// shortest-path solver can arrive on either side, which is correct for cars
// but would put passengers across a median. Keep direction in the search.
function cityNodes(A,B) {
  if (!A?.e||!B?.e)return null;
  const start={x:A.x,z:A.z,e:A.e}, end={x:B.x,z:B.z,e:B.e};
  const f=A.facing, d=B.facing;
  if(A.e===B.e&&f===d&&(B.t-A.t)*f>0)return [start,end];
  const target=d===1?B.e.a:B.e.b;
  const queue=[], best=new Map();
  function offer(v,e,prev,g){
    const key=e.index*2+Number(v===e.b);
    if(g>=(best.get(key)??Infinity))return;
    best.set(key,g);
    queue.push({v,e,prev,g,key,score:g+dist(v,target)});
  }
  const head=f===1?A.e.b:A.e.a;
  offer(head,A.e,null,dist(A,head));
  while(queue.length){
    let k=0;
    for(let j=1;j<queue.length;j++)if(queue[j].score<queue[k].score)k=j;
    const item=queue[k], {v,e,g,key}=item;
    queue[k]=queue.at(-1);queue.pop();
    if(g>best.get(key))continue;
    const allowed=next=>legalTurn(v,e,next)&&(e!==next||v.turnback||v.links.length>=3);
    if(v===target&&allowed(B.e)){
      const nodes=[end];
      for(let p=item;p;p=p.prev)nodes.push({x:p.v.x,z:p.v.z,e:p.e});
      nodes.push(start);return nodes.reverse();
    }
    for(const {e:next,to} of v.links){
      if(next.walkStreet||next.w<7||next.slip||(next.oneWay&&next.a!==v)||!allowed(next))continue;
      const bend=1-(e.u*next.u+e.v*next.v)*(v===e.b?1:-1)*(v===next.a?1:-1);
      offer(to,next,item,g+next.L*(next.w<10?1.3:1)+bend*14+(e===next?140:0));
    }
  }
  return null;
}

function rawLeg(a,b) {
  const A=a.remote, B=b.remote;
  if(!A&&!B)return cityNodes(a.port,b.port);
  const nodes=[{x:a.port.x,z:a.port.z,e:a.port.e}];
  const append=p=>{
    const prev=nodes.at(-1);
    if(!near(p,prev))nodes.push({x:p.x,z:p.z,e:corridor(prev,p)});
  };
  let fork=0;
  const common=A&&B&&A.gateId===B.gateId;
  if(common){
    while(fork+1<Math.min(A.way.length,B.way.length)&&near(A.way[fork+1],B.way[fork+1]))fork++;
    // Hengbei is a through stop on the longer southbound road.
    if(fork===A.way.length-2) {
      const next=B.way[fork+1], before=A.way[fork];
      if(next&&Math.abs(dist(before,next)-dist(before,a.port)-dist(next,a.port))<.02){
        B.way.slice(fork+1).forEach(append);return nodes;
      }
    }
  }
  if(A) {
    append(A.turn);
    for(let k=A.way.length-2;k>=fork;k--)append(A.way[k]);
  }
  if(!common) {
    const src=A?{...A.gate,facing:-A.gate.facing}:a.port;
    const dst=B?B.gate:b.port;
    const lead=cityNodes(src,dst);
    if(!lead)return null;
    for(const p of lead.slice(1))nodes.push(p);
  }
  if(B)B.way.slice(fork+1).forEach(append);
  return nodes;
}

export function busLeg(a,b) {
  const nodes=rawLeg(a,b);
  if(!nodes||nodes.length<2)return null;
  const nav=joinRoute(nodes,a.port,b.port,b);
  if(nav.length<8)return null;
  nav.remote=!!(a.remote||b.remote);
  const driver=driverPath(nav);
  if(!Number.isFinite(driver.total)||driver.total<8)return null;
  const start=driver.at(0),end=driver.at(driver.total);
  const curbFrom={x:a.bayX-start.x,z:a.bayZ-start.z};
  const curbTo={x:b.bayX-end.x,z:b.bayZ-end.z};
  const fade=Math.min(35,driver.total*.43);
  const ease=m=>{const f=clamp(1-m/fade,0,1);return f*f*(3-2*f)};
  // Offset only the last few metres within the actual approach lane.
  const at=m=>{
    const p=driver.at(m),r=ease(m),s=ease(driver.total-m);
    return {x:p.x+curbFrom.x*r+curbTo.x*s,z:p.z+curbFrom.z*r+curbTo.z*s};
  };
  const path={...driver,at};
  nav.driver=path;
  if(![at(0),at(driver.total),at(driver.total*.5)].every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)))return null;
  return {path,nav,fromStop:a,toStop:b,stopS:path.total};
}

