// Low-speed sightseeing cars for parks and named attractions.
//
// This module is deliberately renderer- and input-agnostic.  The main transit
// controller owns the player and collision world; it can use this state machine
// to board a car without moving the player, advance along an inspected park
// path, pause for views, and disembark at a real stop.  No connecting roads or
// outside scenery are invented here.
const PARK_IDS=new Set(['sa','sd','yx','hh','lib','port','port-zoo','port-ocean','zhiqing','milu','hope','wild','dream','water-margin','daymoon','hengbei','milu-town']);
const dist=(a,b)=>Math.hypot((a.x||0)-(b.x||0),(a.z||0)-(b.z||0));
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,h:(a.h||0)+((b.h||0)-(a.h||0))*t});
const cleanLine=P=>P.filter(q=>Array.isArray(q)?Number.isFinite(q[0])&&Number.isFinite(q[1]):Number.isFinite(q?.x)&&Number.isFinite(q?.z));
const point=q=>Array.isArray(q)?{x:q[0],z:q[1],h:q[2]||0}:{x:q.x,z:q.z,h:q.h||0};

function worldLine(site,line,local=false){
 const P=cleanLine(line).map(point);
 // Park builders store both walkPlan and routes in site-local coordinates;
 // district paths are already world points (the district painter translates
 // them itself).
 return P.map(q=>local&&site.world?site.world(q.x,q.z):q);
}
function rectangle(site){
 const x0=Number.isFinite(site.x0)?site.x0:-(site.w||80)/2,x1=Number.isFinite(site.x1)?site.x1:(site.w||80)/2;
 const z0=Number.isFinite(site.z0)?site.z0:-(site.d||50)/2,z1=Number.isFinite(site.z1)?site.z1:(site.d||50)/2;
 const pad=Math.min(4,Math.max(1.4,Math.min(Math.abs(x1-x0),Math.abs(z1-z0))*.12));
 const local=[[x0+pad,z0+pad],[x1-pad,z0+pad],[x1-pad,z1-pad],[x0+pad,z1-pad]];
 return local.map(q=>site.world?site.world(...q):{x:(site.x||0)+q[0],z:(site.z||0)+q[1],h:0});
}
function routePoints(site){
 if(!site||!PARK_IDS.has(site.id))return [];
 const candidates=[];
 for(const q of site.walkPlan||[])if(Array.isArray(q?.P)&&q.P.length>1)candidates.push(worldLine(site,q.P,true));
 for(const q of site.district?.paths||[])if(Array.isArray(q)&&q.length>1)candidates.push(worldLine(site,q));
 for(const q of site.routes||[]){
  // Park builders store paths as [points,width,material]; lake/market
  // builders use the same tuple while walkPlan stores {P}. Consume only the
  // point list, never the width/material metadata.
  const P=Array.isArray(q?.[0])&&Array.isArray(q[0][0])?q[0]:q;
  if(Array.isArray(P)&&P.length>1)candidates.push(worldLine(site,P,true));
 }
 let line=candidates.sort((a,b)=>b.length-a.length)[0]||rectangle(site);
 if(line.length<2)return [];
 // Keep only a manageable, smooth centreline and make it a closed loop. The
 // vehicle never jumps: each frame advances one segment by distance.
 const out=[];for(const p of line){if(!out.length||dist(p,out.at(-1))>.35)out.push(p)}
 if(out.length>2&&dist(out[0],out.at(-1))>.35)out.push({...out[0]});
 return out;
}
function distances(route){
 const d=[0];for(let i=1;i<route.length;i++)d[i]=d[i-1]+dist(route[i-1],route[i]);
 return {d,total:d.at(-1)||0};
}
function sample(state){
 const {route,distances:ds}=state;if(!route.length||ds.total<=0)return null;
 let s=((state.distance%ds.total)+ds.total)%ds.total;
 let i=1;while(i<ds.d.length&&ds.d[i]<s)i++;
 const a=route[Math.max(0,i-1)],b=route[i%route.length],span=Math.max(.001,ds.d[i]-ds.d[i-1]);
 const p=lerp(a,b,(s-ds.d[i-1])/span);
 // Engine heading convention: forward = (+sin yaw, -cos yaw), matching town.angle(a,b) = atan2(b.x-a.x, a.z-b.z).
 p.yaw=Math.atan2(b.x-a.x,a.z-b.z);p.segment=i-1;return p;
}
const normAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function isScenicSite(site){return !!site&&PARK_IDS.has(site.id)}
export function scenicRoute(site){return routePoints(site)}
export function createScenicRide(site,{speed=3.25,loop=true}={}){
 const route=routePoints(site),ds=distances(route);
 const state={kind:'scenic',siteId:site?.id||'',siteName:site?.name||'景区观光车',route,distances:ds,distance:0,speed,loop,paused:true,boarded:false,window:0,stopIndex:0,lastStop:0,dwell:0,yaw:0,position:route[0]||null,stops:route.length?makeStops(route,site):[],error:null};
 const p=sample(state);
 if(p){state.position=p;state.yaw=p.yaw;if(route[0])route[0].yaw=p.yaw}
 return state
}
function makeStops(route,site){
 const n=Math.min(5,Math.max(2,Math.floor(route.length/16)||2)),out=[];
 for(let i=0;i<n;i++){const k=Math.floor(i*(route.length-1)/n),p=route[k];out.push({index:k,x:p.x,z:p.z,name:(site?.name||'景区')+' · '+(i?'观景点 '+(i+1):'入口站')})}
 return out
}
export function scenicState(s){return {kind:s.kind,siteId:s.siteId,siteName:s.siteName,boarded:s.boarded,paused:s.paused,window:s.window,stopIndex:s.stopIndex,stopName:s.stops?.[s.stopIndex]?.name||s.siteName,stopCount:s.stops?.length||0,dwell:+(s.dwell||0).toFixed(2),distance:+s.distance.toFixed(2),speed:+s.speed.toFixed(2),position:s.position&&{x:+s.position.x.toFixed(2),z:+s.position.z.toFixed(2),yaw:+(s.position.yaw||0).toFixed(3)},stops:s.stops.map(q=>q.name)}}
export function scenicBoard(s,player,{radius=5.2}={}){
 if(!s||!s.route.length||!player||dist(player,s.position)>radius||player.air||player.climbing)return false;
 let nearest=0,best=Infinity;
 for(let i=0;i<s.route.length;i++){const d=dist(player,s.route[i]);if(d<best){best=d;nearest=i}}
 s.distance=s.distances.d[nearest]||0;
 const p=sample(s);
 if(p){s.yaw=p.yaw;s.position={x:p.x,z:p.z,h:player.h||0,yaw:p.yaw,segment:p.segment}}
 else s.position={x:player.x,z:player.z,h:player.h||0,yaw:s.position?.yaw||0};
 let nearStop=0,bestStop=Infinity;
 for(let i=0;i<s.stops.length;i++){const d=Math.abs(s.distances.d[s.stops[i].index]-s.distance);if(d<bestStop){bestStop=d;nearStop=i}}
 s.stopIndex=nearStop;s.lastStop=nearStop;s.dwell=0;
 s.boarded=true;s.paused=false;s.error=null;return true
}
export function scenicPause(s,pause=!s.paused){if(!s?.boarded)return false;s.paused=!!pause;if(!s.paused)s.dwell=0;return s.paused}
export function scenicWindow(s){if(!s?.boarded)return 0;s.window=(s.window+1)%3;return s.window}
export function scenicDisembark(s,player,{radius=3.2,collides=()=>false}={}){
 if(!s?.boarded||!s.position||!player)return false;
 if(Math.abs(s.speed)>.01&&!s.paused){s.paused=true;return false}
 // Right-hand normal perpendicular to forward (+sin yaw, -cos yaw) is (+cos yaw, +sin yaw).
 const p=s.position,dx=Math.cos(p.yaw||0),dz=Math.sin(p.yaw||0);
 const candidates=[];
 for(const side of [1.05,-1.05,1.65,-1.65])candidates.push({x:p.x+dx*side,z:p.z+dz*side});
 candidates.push({x:p.x,z:p.z});
 const q=candidates.find(a=>!collides(a.x,a.z,0,.32)&&dist(a,player)<radius+2.2)||candidates.find(a=>!collides(a.x,a.z,0,.32))||candidates.at(-1);
 if(!q)return false;Object.assign(player,q);s.boarded=false;s.paused=true;s.dwell=0;return true;
}
export function scenicStep(s,dt,{brake=false,look=0}={}){
 if(!s?.boarded||s.paused||!s.route.length)return s?.position||null;
 if(s.dwell>0){
  s.dwell=Math.max(0,s.dwell-dt);s.speed=Math.max(0,s.speed-3.2*dt);
  if(Number.isFinite(look))s.window=look;
  return s.position;
 }
 s.speed+=(brake?-2.8:s.speed<3.25?1.1:-.8)*dt;s.speed=Math.max(.55,Math.min(4.6,s.speed));
 s.distance+=s.speed*dt;
 if(s.distance>=s.distances.total){if(s.loop)s.distance%=s.distances.total;else{s.distance=s.distances.total;s.paused=true}}
 const target=sample(s);
 if(target){
  const err=normAngle(target.yaw-(s.yaw??target.yaw));
  const stepYaw=Math.max(-1.95*dt,Math.min(1.95*dt,err*(1-Math.exp(-dt*6.8))));
  s.yaw=normAngle((s.yaw??target.yaw)+stepYaw);
  target.yaw=s.yaw;
  s.position=target;
 }
 let nearest=0,best=Infinity;
 for(let i=0;i<s.stops.length;i++){
  const sd=s.distances.d[s.stops[i].index];
  const raw=Math.abs(sd-s.distance),d=Math.min(raw,Math.abs(s.distances.total-raw));
  if(d<best){best=d;nearest=i}
 }
 if(nearest!==s.lastStop&&best<1.6){s.stopIndex=nearest;s.lastStop=nearest;s.dwell=2.2}
 else s.stopIndex=nearest;
 if(Number.isFinite(look))s.window=look;
 return s.position;
}
export const scenicPrompt=s=>s?.boarded?(s.paused?'观光车已停 · Y 继续 · E 看窗外 · Z 下车':s.dwell>0?'观景站点停靠中 · Y 立即发车 · Z 下车':'观光车行驶中 · Y 暂停 · E 看窗外 · Z 下车'):'走到景区敞篷游览车旁按 E 上车';
